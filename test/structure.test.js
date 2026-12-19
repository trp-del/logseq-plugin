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
