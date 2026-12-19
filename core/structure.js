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
          const match=get(found,key,()=>({a,b,routes:[],ends:new Set(),walks:0,example:[start,mid,end]}));
          if(b)match.routes.push([start,mid,end]);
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
            steps:m.b?2:1,origins:0,pairs:0,walks:0,max:0,overlap:0,routes:[],targets:new Set(),examples:[]
          }));
          for(const route of m.routes)p.routes.push([...route,direct.has(route[2])]);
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
    const comparison=partial?null:compare(rows);
    for(const p of rows)delete p.routes;
    return {rows,scanned,total,partial,comparison};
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
  function explain(ids,steps){
    const facts=steps.map(({forward,property},i)=>({
      owner:ids[forward?i:i+1],property,value:ids[forward?i+1:i]
    }));
    const extra=[];
    if(ids.length===3)for(const link of neighbors.get(ids[0])||[]){
      if(link.to!==ids[2])continue;
      const forward=link.arrow==='→';
      extra.push({owner:ids[forward?0:2],property:props.get(link.key),value:ids[forward?2:0]});
    }
    const [a,b]=facts;
    const shared=b&&a.value===b.value&&a.property===b.property?true:
      b&&a.owner===b.owner?false:null;
    return {facts,extra,shared};
  }
  return {names,starts,edges,props,analyze,together,explain};
}
// Compare the same unseen, directed pairs under each rule. Multiple tags
// and multiple intermediates can explain a pair but never earn extra slots.
function compare(rows){
  const pools=new Map(),all=new Set();
  for(const p of rows){
    if(p.steps!==2)continue;
    const targets=new Map(),bridges=new Map();
    for(const [a,b,c] of p.routes){
      get(targets,c,()=>new Set()).add(a);
      get(bridges,b,()=>new Set()).add(a+','+c);
      all.add(a+','+c);
    }
    p.coverage=p.origins/p.base;
    p.redundancy=p.overlap/p.pairs;
    p.concentration=0;
    for(const pairs of bridges.values())p.concentration=Math.max(p.concentration,pairs.size/p.pairs);
    p.specificity=0;
    for(const sources of targets.values())if(sources.size===1)p.specificity++;
    p.specificity/=p.pairs;
    for(const [a,b,c,direct] of p.routes){
      if(direct)continue;
      const pool=get(pools,a,()=>new Map());
      const item=get(pool,c,()=>({scores:[-1,-1,-1],choices:[],mask:0}));
      const focus=p.score*(1-p.concentration/2)/Math.sqrt(targets.get(c).size)*p.origins/(p.origins+2);
      [p.coverage,p.score,focus].forEach((v,i)=>{
        if(v>item.scores[i]){
          item.scores[i]=v;
          item.choices[i]={p,ids:[a,b,c]};
        }
      });
    }
  }
  const rules=['Most common','Current suggestions','Focused'].map(name=>({name,count:0,unique:0,hub:0}));
  const candidates=[];
  let unseen=0,overflow=0;
  for(const pool of pools.values()){
    const items=[...pool.values()];
    unseen+=items.length;
    if(items.length>3)overflow++;
    rules.forEach((rule,i)=>{
      const best=items.slice().sort((a,b)=>b.scores[i]-a.scores[i]||a.choices[i].ids[2]-b.choices[i].ids[2]).slice(0,3);
      for(const item of best){
        item.mask|=1<<i;
        const p=item.choices[i].p;
        rule.count++;
        rule.unique+=p.specificity;
        rule.hub+=p.concentration;
      }
    });
    for(const item of items)if(item.mask){
      const choice=item.choices[item.mask&4?2:item.mask&2?1:0];
      candidates.push({...choice,mask:item.mask});
    }
  }
  const agree=candidates.filter(c=>c.mask===7).length;
  return {rules,candidates,agree,unseen,overflow,starts:pools.size,total:all.size};
}
const api={index};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else (root.PluginDoor ||= {}).structure = api;
})(typeof window!=='undefined'?window:globalThis);
