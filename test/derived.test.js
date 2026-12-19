const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../core/through');
const options={
  first:'p', members:[2,3], titles:new Map([['p','Group'],['q','Place']]),
  ranges:new Map(), skip:new Set([1,2,3,9]),
  incoming:[[1,'p',2],[4,'p',2],[4,'p',3],[4,'p',3],[5,'q',2],[9,'q',2]],
  outgoing:[[2,'p',6],[3,'q',7],[3,'p',1],[8,'q',10]]
};
test('without a root, both second directions work for both starting directions',()=>{
  for(const outward of [true,false]){
    const all=T.routes({...options,outward});
    assert.equal(all.length,4);
    assert.deepEqual(all.map(c=>c.pairs[0][0]).sort(),[4,5,6,7]);
    assert.equal(new Set(all.map(c=>c.ident)).size,4);
    const shared=all.find(c=>c.title===(outward?'Same Group':'Together in Group'));
    assert.deepEqual(shared.pairs,outward?[[4,2],[4,3]]:[[6,2]]);
    assert.deepEqual(T.rowsFor(all.find(c=>c.pairs[0][0]===4)),[{id:4,under:[{member:2},{member:3}]}]);
    if(!outward)assert.equal(all.find(c=>c.pairs[0][0]===5).ident,'q');
  }
});
test('a root changes priority only, and crowded rootless lists retain singleton routes',()=>{
  const args={...options,outward:true,outgoing:[],incoming:Array.from({length:20},(_,i)=>[i+20,'r'+i,2])};
  const all=T.routes(args);
  assert.equal(all.length,20);
  const ranked=T.routes({...args,happen:new Set([8]),tagsOf:new Map([[39,[8]]])});
  assert.equal(ranked.length,20);
  assert.equal(ranked[0].pairs[0][0],39);
});
