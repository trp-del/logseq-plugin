const {test}=require('node:test');
const assert=require('node:assert/strict');
const {index}=require('../core/structure');
const sample={
  members:[[1,10,'A'],[2,10,'A'],[3,20,'B'],[4,20,'B'],[5,30,'C'],[6,30,'C']],
  properties:[['x','member'],['y','source'],['z','owner'],['v','value']],
  links:[[3,'x',1],[4,'x',1],[5,'y',3],[5,'y',4],[5,'z',1],[6,'y',4]],
  fields:[[5,'z'],[5,'v'],[6,'v']]
};
test('paths count one result per start, with real overlap and column co-use',async()=>{
  const g=index(sample), r=await g.analyze(10);
  const p=r.rows.find(p=>p.text==='A  ← member · B  ← source · C');
  assert.deepEqual([p.base,p.origins,p.pairs,p.walks,p.max,p.overlap],[2,1,2,3,2,1]);
  assert.deepEqual(g.together(p),[{a:'value',b:'owner',n:1}]);
  assert(!r.rows.some(p=>p.examples.some(path=>path[0]===path.at(-1))));
});
test('all tags preserves per-tag denominators and both directions',async()=>{
  const g=index(sample),all=await g.analyze(null);
  assert.equal(all.scanned,6);
  assert.equal(all.partial,false);
  for(const id of g.names.keys()){
    assert.deepEqual(all.rows.filter(p=>p.origin===id), (await g.analyze(id)).rows);
  }
  assert(all.rows.some(p=>p.text==='C  → source · B  → member · A'));
});
test('dense graphs stop before reporting partial origins',async()=>{
  const g=index({...sample,links:Array.from({length:10000},(_,i)=>[i+1,'x',20000])});
  const r=await g.analyze(10,async()=>{},100);
  assert(r.partial);assert.equal(r.scanned,0);assert.equal(r.rows.length,0);
});
test('empty graph and untagged intermediates',async()=>{
  assert.equal((await index({...sample,members:[]}).analyze(null)).rows.length,0);
  const graph=index({...sample,links:[[1,'x',42],[42,'y',5]]});
  assert((await graph.analyze(10)).rows.some(p=>p.text.includes('Untagged')&&p.steps===2));
});
test('multiple bridges and tags never give the same suggestion extra slots',async()=>{
  const g=index({...sample,members:[...sample.members,[1,11,'Other']]});
  const {rows,comparison:c}=await g.analyze(null);
  const p=rows.find(p=>p.text==='A  ← member · B  ← source · C');
  assert.deepEqual([p.coverage,p.specificity,p.redundancy,p.concentration],[.5,1,.5,1]);
  assert.equal(c.candidates.filter(x=>x.ids[0]===1&&x.ids[2]===6).length,1);
  assert(!c.candidates.some(x=>x.ids[0]===1&&x.ids[2]===5));
  assert.equal(c.agree,c.unseen);
});
test('focused selection discounts a shared hub and caps suggestions per start',async()=>{
  const members=[[1,10,'A'],[2,10,'A'],[3,20,'B'],[4,20,'B'],[5,20,'B']];
  const links=[[1,'x',3],[2,'x',3],[1,'x',4],[2,'x',5],[4,'y',90],[5,'y',91]];
  for(let i=10;i<15;i++)links.push([3,'y',i]);
  const {rows,comparison:c}=await index({...sample,members,links}).analyze(10);
  const p=rows.find(x=>x.destination==='Untagged'&&x.steps===2);
  assert.equal(p.specificity,2/12);
  assert.equal(p.concentration,10/12);
  assert.equal(c.overflow,2);
  assert.deepEqual(c.rules.map(x=>x.count),[6,6,6]);
  assert.equal(c.candidates.filter(x=>x.ids[2]>=90&&x.mask===4).length,2);
});
test('partial scans withhold comparisons and empty scans produce no picks',async()=>{
  const g=index(sample);
  assert.equal((await g.analyze(null,async()=>{},1)).comparison,null);
  assert.equal((await index({...sample,links:[]}).analyze(null)).comparison.unseen,0);
});
test('explanations identify both owners of a shared value and any separate direct link',async()=>{
  const g=index({...sample,links:[[1,'x',3],[2,'x',3],[2,'y',1]]});
  const p=(await g.analyze(10)).rows.find(p=>p.text==='A  → member · B  ← member · A');
  assert.deepEqual(g.explain([1,3,2],p.stepsInfo),{
    facts:[{owner:1,property:'member',value:3},{owner:2,property:'member',value:3}],
    extra:[{owner:2,property:'source',value:1}],shared:true
  });
});
test('ownership follows each property in both directions for chains and a shared owner',()=>{
  const g=index(sample);
  for(const [a,b] of [[false,true],[true,true],[false,false],[true,false]]){
    const r=g.explain([2,3,6],[{forward:a,property:'first'},{forward:b,property:'second'}]);
    assert.deepEqual(r.facts.map(f=>[f.owner,f.value]),[[a?2:3,a?3:2],[b?3:6,b?6:3]]);
    assert.equal(r.shared,!a&&b?false:null);
    assert.deepEqual(r.extra,[]);
  }
});
