/* Count paths while one origin is in hand. Distinct endpoints, rather than walks,
   matter for how long a list will be. A hub must never allocate its cross product. */
(function(root){
const get = (map,key,make) => {
  if (!map.has(key)) map.set(key,make());
  return map.get(key);
};
function index({members,properties,links,fields}){
  const names=new Map(), tags=new Map(), starts=new Map(), neighbors=new Map(), columns=new Map();
  const props=new Map(properties.map(([key,label])=>[key,label]));
  for(const [id,tag,name] of members){
    names.set(tag,name);
    get(tags,id,()=>new Set()).add(tag);
    get(starts,tag,()=>new Set()).add(id);
  }
  for(const [id,key] of fields) get(columns,id,()=>new Set()).add(key);
  let edges=0;
  function connect(a,key,b,arrow){
    get(neighbors,a,()=>[]).push({to:b,key,arrow});
  }
  for(const [a,key,b] of links){
    if(a===b || !props.has(key)) continue;
    connect(a,key,b,'→'); connect(b,key,a,'←'); edges++;
  }
  const kinds=id=>tags.get(id)||[null];
  const title=t=>names.get(t)||'Untagged';
  const paths=step=>[step.arrow,step.key,step.tag];
  const label=step=>step.arrow+' '+props.get(step.key)+' · '+title(step.tag);
  async function analyze(tag, pause=async()=>{}, budget=400000){
    const pools=tag===null?[...starts]:[[tag,starts.get(tag)||new Set()]];
    const total=pools.reduce((sum,[,pool])=>sum+pool.size,0),patterns=new Map();
    const bases=new Map();
    let scanned=0,work=0,partial=false;
    outer: for(const [origin,pool] of pools){
      for(const start of pool){
        const found=new Map(),near=neighbors.get(start)||[],direct=new Set(near.map(x=>x.to));
        function count(a,b,end,mid){
          const key=JSON.stringify([origin,...paths(a),...(b?paths(b):[])]);
          const match=get(found,key,()=>({a,b,ends:new Set(),walks:0,example:[start,mid,end]}));
          match.ends.add(end); match.walks++;
        }
        for(const first of near){
          for(const type of kinds(first.to)){
            if(++work>budget)break;
            const a={...first,tag:type};
            count(a,null,first.to,null);
            for(const second of neighbors.get(first.to)||[]){
              if(++work>budget)break;
              if(second.to===start)continue;
              for(const last of kinds(second.to)){
                if(++work>budget)break;
                count(a,{...second,tag:last},second.to,first.to);
              }
            }
            if(work>budget)break;
          }
          if(work>budget)break;
        }
        if(work>budget||patterns.size+found.size>30000){partial=true;break outer}
        for(const [key,m] of found){
          const p=get(patterns,key,()=>({
            via:m.b?title(m.a.tag):null,destination:title((m.b||m.a).tag),
            stepsInfo:[m.a,m.b].filter(Boolean).map(s=>({forward:s.arrow==="→",property:props.get(s.key),type:title(s.tag)})),
            origin,text:[title(origin),label(m.a),...(m.b?[label(m.b)]:[])].join('  '),
            steps:m.b?2:1,origins:0,pairs:0,walks:0,max:0,overlap:0,targets:new Set(),examples:[]
          }));
          p.origins++; p.pairs+=m.ends.size; p.walks+=m.walks;
          p.max=Math.max(p.max,m.ends.size);
          if(p.examples.length<3)p.examples.push(m.example.filter(x=>x!=null));
          for(const id of m.ends){
            p.targets.add(id);
            if(m.b&&direct.has(id))p.overlap++;
          }
        }
        bases.set(origin,(bases.get(origin)||0)+1); scanned++;
        if(scanned%100===0)await pause();
      }
    }
    const rows=[...patterns.values()];
    for(const p of rows){
      p.mean=p.pairs/p.origins;
      p.base=bases.get(p.origin);
      p.score=p.origins/p.base*(1-p.overlap/p.pairs)/Math.sqrt(p.mean);
    }
    rows.sort((a,b)=>b.score-a.score||b.origins-a.origins||a.text.localeCompare(b.text));
    return {rows,scanned,total,partial};
  }
  // Count actual co-occurrences on distinct results. Limit the number of
  // candidates before pairing, so very wide schemas cannot dominate.
  function together(p){
    const counts=new Map();
    for(const id of p.targets)for(const key of columns.get(id)||[])counts.set(key,(counts.get(key)||0)+1);
    const top=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,10);
    const combos=[];
    for(let i=0;i<top.length;i++)for(const b of top.slice(i+1)){
      const a=top[i];let n=0;
      for(const id of p.targets)if(columns.get(id)?.has(a)&&columns.get(id).has(b))n++;
      if(n)combos.push({a:props.get(a),b:props.get(b),n});
    }
    return combos.sort((a,b)=>b.n-a.n).slice(0,3);
  }
  return {names,starts,edges,props,analyze,together};
}
const api={index};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else (root.PluginDoor ||= {}).structure = api;
})(typeof window!=='undefined'?window:globalThis);
