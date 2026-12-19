/* An on-demand inspection of the open graph. Nothing survives closing it.
   Only aggregate counts can be copied with the report button. */
(function(){
const G=window.PluginDoor;
const CSS=`
.lk-structure{width:min(640px,93vw);max-height:86vh;overflow:auto;border:1px solid var(--ls-border-color,#8885);border-radius:14px;padding:26px;background:var(--ls-primary-background-color,Canvas);color:var(--ls-primary-text-color,CanvasText);font:14px/1.55 -apple-system,system-ui,sans-serif;box-shadow:0 18px 60px #0003}
.lk-structure::backdrop{background:#1114}
.lk-structure button,.lk-structure select,.lk-structure input{font:inherit;color:inherit;background:transparent;border:1px solid #8886;border-radius:6px;padding:5px 9px;max-width:100%}
.lk-structure button:hover,.lk-structure summary:hover{background:#8881}
.lk-structure option{background:Canvas;color:CanvasText}
.lk-structure .bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.lk-structure strong{font-size:20px;margin-right:auto}
.lk-structure details{border-top:1px solid #8884;overflow-wrap:anywhere}
.lk-structure summary{cursor:pointer;padding:12px 4px;font-weight:550;list-style:none}
.lk-structure small{display:block;font-weight:400;opacity:.76;font-size:13px;margin:3px 0 5px}
.lk-structure details>div{margin:0 4px 16px}
.lk-structure input{width:150px;flex:1}
.lk-structure summary:after{content:"›";float:right;opacity:.65}
.lk-structure details[open]>summary:after{transform:rotate(90deg)}
.lk-structure .sample{background:#8881;border-radius:9px;padding:12px 15px;margin:6px 0 12px}
.lk-structure .sample>div{display:grid;grid-template-columns:minmax(80px,30%) 1fr;gap:12px;padding:3px 0}
.lk-structure .sample span,.lk-structure .count{opacity:.7;font-weight:400}
.lk-structure .count{margin-left:10px;font-size:13px}
.lk-structure .sample .source{margin-top:12px}
.lk-structure .sample .meaning{border-top:1px solid #8884;padding-top:10px;margin-top:12px}
.lk-structure .sample .ask{font-weight:600;margin:14px 0 4px}
.lk-structure .sample summary{font-weight:400;font-size:13px;padding:7px 0}
.lk-structure .sample section{max-height:180px;overflow:auto}
.lk-structure select{appearance:auto}
.lk-structure .foot{margin-top:16px}
.lk-structure .bar button{cursor:pointer}
`;
G.part({
  key:'structure',title:'Graph structure',about:'Find recurring connections and properties that appear together. Only runs when asked.',
  start(base){
    const doc=G.host();
    base.style('structure',CSS);
    let current;
    function close(){current?.close();current?.remove();current=null}
    base.onStop(close);
    base.onStop(G.touch.graphChanged(close));
    function add(parent,tag,text){
      const el=doc.createElement(tag);
      el.textContent=text??'';
      parent.append(el);
      return el;
    }
    function bar(parent){const el=add(parent,'div');el.className='bar';return el}
    function menu(parent,label,items){
      const select=add(parent,'select');
      select.setAttribute('aria-label',label);
      for(const [key,title] of items)add(select,'option',title).value=key;
      return select;
    }
    async function run(){
      close();
      const box=current=add(doc.body,'dialog');
      box.className='lk-structure';
      box.setAttribute('aria-label','Graph structure');
      box.onclose=()=>{if(current===box)close()};
      const head=bar(box);
      add(head,'strong','Explore connections');
      add(head,'button','Refresh').onclick=run;
      add(head,'button','Close').onclick=close;
      const info=add(box,'small','Reading tags and links…');
      box.showModal();
      const begin=performance.now();
      let graph;
      try{graph=G.structure.index(await G.read.structureRows())}
      catch{info.textContent='Could not read the open DB graph. Try Refresh.';return}
      if(box!==current)return;
      const elapsed=Math.round(performance.now()-begin);
      const tags=[...graph.starts].sort((a,b)=>b[1].size-a[1].size||graph.names.get(a[0]).localeCompare(graph.names.get(b[0])));
      info.textContent=tags.length+' tags in use · '+graph.props.size+' properties · '+graph.edges+' node links · read in '+elapsed+' ms';
      if(!tags.length||!graph.edges){add(box,'div','Needs user tags and node properties with linked values.');return}
      info.remove();
      const controls=bar(box);
      add(controls,'span','Start with');
      const tag=menu(controls,'Starting tag',tags.map(([id,set])=>[id,graph.names.get(id)+' ('+set.size+')']));
      add(tag,'option','All tags').value='all';
      const options=add(controls,'button','Filters');
      const tools=bar(box);
      tools.style.display='none';
      options.setAttribute('aria-expanded','false');
      options.onclick=()=>{
        tools.style.display=tools.style.display==='none'?'flex':'none';
        options.setAttribute('aria-expanded',String(tools.style.display==='flex'));
      };
      const depth=menu(tools,'Distance',[[0,'All connections'],[2,'Through another node'],[1,'Direct links']]);
      const order=menu(tools,'Sort by',[['score','Suggested'],['origins','Most common'],['max','Most results'],['overlap','Most already linked']]);
      const filter=add(tools,'input');
      filter.placeholder='Filter paths';
      filter.setAttribute('aria-label',filter.placeholder);
      tag.value='all';
      const reviewPanel=add(box,'div');
      function evidence(card,p,ids,titles,reviewing){
        card.replaceChildren();
        const name=id=>titles.get(id)||'Title unavailable';
        const start=name(ids[0]),end=name(ids.at(-1));
        const {facts,extra,shared}=graph.explain(ids,p.stepsInfo);
        function fact(label,value){
          const line=add(card,'div');
          add(line,'span',label);
          add(line,'b',value);
        }
        function source(owner,lines){
          add(card,'small','On '+name(owner)).className='source';
          for(const line of lines)fact(line.property,name(line.value));
        }
        add(card,'small','Starting point · '+graph.names.get(p.origin));
        add(card,'strong',start);
        const local=facts.filter(f=>f.owner===ids[0]);
        if(local.length)source(ids[0],local);
        else add(card,'small','The first link is recorded on '+name(ids[1])+'.');
        const preview=add(card,'details');
        add(preview,'summary','Check notes and linked properties on '+start);
        preview.ontoggle=async()=>{
          if(!preview.open||preview.children.length>1)return;
          const pane=add(preview,'section','Loading…');
          try{
            const notes=await G.read.structurePreview(ids[0]);
            pane.replaceChildren();
            add(pane,'small','Linked properties');
            if(!notes.links.length)add(pane,'p','No linked properties with titles found.');
            for(const [key,value] of notes.links.slice(0,12))add(pane,'p',key+' — '+value);
            if(notes.links.length>12)add(pane,'small','Showing 12 of '+notes.links.length);
            add(pane,'small','Direct notes');
            if(!notes.notes.length)add(pane,'p','No direct notes with titles found.');
            for(const text of notes.notes.slice(0,5))add(pane,'p','• '+text);
            if(notes.notes.length>5)add(pane,'small','Showing 5 of '+notes.notes.length);
          }catch{pane.textContent='Could not load this preview.'}
        };
        for(const owner of new Set(facts.map(f=>f.owner))){
          if(owner!==ids[0])source(owner,facts.filter(f=>f.owner===owner));
        }
        if(ids.length===3){
          add(card,'p',shared?'Both list '+name(ids[1])+' under “'+facts[0].property+'”.':
            shared===false?name(ids[1])+' lists both '+start+' and '+end+'.':
            start+' and '+end+' are connected through '+name(ids[1])+'.').className='meaning';
          if(extra.length){
            add(card,'small','Also linked directly');
            for(const f of extra)fact('On '+name(f.owner)+' · '+f.property,name(f.value));
          }else add(card,'small','No direct property link in either direction. Notes may still mention either name.');
        }
        if(reviewing)add(card,'p','Would seeing '+end+' help while looking at '+start+'?').className='ask';
      }
    function comparison(parent,result){
      const c=result.comparison;
      if(!c||!c.unseen)return;
      const panel=add(parent,'details');
      add(panel,'summary','Compare suggestions');
      const body=add(panel,'div');
      add(body,'div',c.unseen+' distinct indirect connections across '+c.starts+' starting nodes after removing direct links.');
      add(body,'small','Each method keeps up to three per node. '+c.overflow+' nodes have more than three. All methods agree on '+c.agree+' of '+c.rules[0].count+' picks. Filters only affect the list below.');
      const report=add(body,'details');
      add(report,'summary','How the methods differ');
      const rows=add(report,'div');
      add(rows,'small','Most common favors coverage. Current suggestions also favor shorter lists and fewer direct links. Focused gives less weight to shared results, dominant intermediates and routes seen only a few times.');
      const percent=x=>Math.round(100*x);
      for(const r of c.rules)add(rows,'div',r.name+' · average route specificity '+percent(r.unique/r.count)+'% · concentration '+percent(r.hub/r.count)+'%');
      add(rows,'small','Specificity measures how often a result belongs to just one start on its route. Concentration measures the share of pairs reached through the busiest intermediate node.');
      const review=add(body,'div'),score=add(body,'div');
      const votes=c.rules.map(()=>[0,0]);
      // Sample disagreements first. Keep methods hidden until review ends.
      const sample=c.candidates.map(x=>({x,n:Math.random()+(x.mask===7?1:0)}))
        .sort((a,b)=>a.n-b.n).slice(0,12).map(s=>s.x);
      let cursor=0;
      function done(){
        review.replaceChildren();
        score.replaceChildren();
        c.rules.forEach((r,i)=>add(score,'div',r.name+' · '+votes[i][0]+' useful out of '+votes[i][1]+' rated'));
        add(score,'small','Shared picks count for every method that chose them. This small sample favors disagreements.');
      }
      async function show(){
        review.replaceChildren();
        if(cursor===sample.length)return done();
        const {ids,p,mask}=sample[cursor];
        add(review,'small','Suggestion '+(cursor+1)+' / '+sample.length);
        const card=add(review,'div','Loading…');
        card.className='sample';
        let titles;
        try{titles=await G.read.structureTitles(ids)}catch{titles=new Map()}
        evidence(card,p,ids,titles,true);
        const buttons=bar(review);
        for(const [i,label] of ['Useful','Unhelpful','Skip'].entries()){
          if(i<2&&ids.some(id=>!titles.get(id)))continue;
          add(buttons,'button',label).onclick=()=>{
            if(i<2)votes.forEach((v,j)=>{if(mask&(1<<j)){v[1]++;if(!i)v[0]++}});
            cursor++;show();
          };
        }
        add(buttons,'button','Finish').onclick=done;
      }
      add(review,'button','Review '+sample.length+' examples').onclick=show;
      add(body,'small','Ratings last only for this scan. Copy comparison includes numbers only.');
      const copy=add(body,'button','Copy comparison');
      copy.onclick=async()=>{
        const values=[1,Number(tag.value==='all'),result.scanned,c.total,c.unseen,c.starts,c.overflow,c.agree,cursor];
        c.rules.forEach((r,i)=>values.push(r.count,percent(r.unique/r.count),percent(r.hub/r.count),...votes[i]));
        const paths=result.rows.filter(p=>p.steps===2);
        values.push(paths.length);
        for(const key of ['coverage','specificity','redundancy','concentration']){
          const bins=[0,0,0,0];
          for(const p of paths)bins[Math.min(3,Math.floor(4*p[key]))]++;
          values.push(...bins);
        }
        copy.textContent=await G.touch.copy(values.join(' '))?'Copied':'Copy unavailable';
      };
    }
      const stats=add(box,'div'),list=add(box,'div'),foot=add(box,'details');
      foot.className='foot';
      add(foot,'summary','Scan details');
      const report=add(foot,'div');
      let version=0,result,ms;
      function render(){
        if(!result)return;
        const {rows,scanned,total,partial}=result;
        const indirect=rows.filter(p=>p.steps===2);
        const shown=rows.filter(p=>(!+depth.value||p.steps===+depth.value)&&p.text.toLowerCase().includes(filter.value.trim().toLowerCase()));
        shown.sort((a,b)=>order.value==='origins'?b.origins/b.base-a.origins/a.base:b[order.value]-a[order.value]);
        stats.replaceChildren();list.replaceChildren();
        if(partial)add(stats,'div','Partial scan · reached the work limit. Counts cover only the '+scanned+' completed starting nodes out of '+total+'.');
        report.replaceChildren(info);
        const line=bar(report);
        add(line,'span',(rows.length-indirect.length)+' direct · '+indirect.length+' two-step patterns · '+ms+' ms');
        const copy=add(line,'button','Copy counts');
        copy.title='Aggregate numbers for the selected scope. No names or examples.';
        copy.onclick=async()=>{
          const sum=k=>indirect.reduce((s,p)=>s+p[k],0);
          const counts=[tags.length,graph.props.size,graph.edges,scanned,total,rows.length-indirect.length,indirect.length,sum('pairs'),sum('overlap'),elapsed,ms,Number(partial)];
          copy.textContent=await G.touch.copy(counts.join(' '))?'Copied':'Copy unavailable';
        };
        add(report,'small','Only numbers are copied. Filters do not change the totals.');
        const groups=new Map();
        for(const p of shown){
          if(!groups.has(p.destination))groups.set(p.destination,[]);
          groups.get(p.destination).push(p);
        }
        add(stats,'small',groups.size?'What would you like to find? Choose a tag to see an example.':'No connections found. Try another starting tag or clear the filters.');
        async function example(parent,p){
          const holder=add(parent,'div','Loading example…');
          holder.className='sample';
          try{
            const titles=await G.read.structureTitles(p.examples.flat());
            let index=0;
            function show(){
              const ids=p.examples[index];
              evidence(holder,p,ids,titles,false);
              if(p.examples.length>1)add(holder,'button','Next example').onclick=()=>{index=(index+1)%p.examples.length;show()};
            }
            show();
          }catch{holder.textContent='Example unavailable'}
        }
        function reveal(item,paths){
          const body=add(item,'div');
          let i=0;
          function next(){
            const p=paths[i++];
            const section=add(body,'section');
            if(paths.length>1)add(section,'small',p.stepsInfo.map(s=>s.property).join(' · '));
            example(section,p);
            const details=add(section,'details');
            add(details,'summary','How common is this?');
            const data=add(details,'div');
            add(data,'div',p.origins+' of '+p.base+' nodes tagged '+graph.names.get(p.origin)+' have this connection.');
            add(data,'div','Among those, the average is '+p.mean.toFixed(1)+' results. The most is '+p.max+'.');
            if(p.via)add(data,'div',Math.round(100*p.overlap/p.pairs)+'% of these connections also have a direct link.');
            if(p.via&&!partial)add(data,'small',Math.round(100*p.specificity)+'% of pairs have a result unique to one start. The busiest intermediate accounts for '+Math.round(100*p.concentration)+'% of pairs.');
            for(const c of graph.together(p))add(data,'small',c.n+' of '+p.targets.size+' results have both '+c.a+' and '+c.b+'.');
            if(i<paths.length){
              const button=add(body,'button','Show another route ('+(paths.length-i)+' left)');
              button.onclick=()=>{button.remove();next()};
            }
          }
          next();
        }
        let offset=0;
        const entries=[...groups];
        function more(){
          for(const [name,paths] of entries.slice(offset,offset+20)){
            const item=add(list,'details'),summary=add(item,'summary',name);
            const via=[...new Set(paths.map(p=>p.via?'via '+p.via:'direct'))];
            add(summary,'span',via.slice(0,2).join(' · ')+(via.length>2?' +'+(via.length-2):'')).className='count';
            item.ontoggle=()=>{
              if(item.open&&item.children.length===1)reveal(item,paths);
            };
          }
          offset+=20;
          if(offset<entries.length){const next=add(list,'button','More tags');next.onclick=()=>{next.remove();more()}}
        }
        more();
      }
      async function scan(){
        const ticket=++version, start=performance.now();
        reviewPanel.replaceChildren();result=null;report.replaceChildren();list.replaceChildren();stats.textContent='Counting connections…';
        try{
          const data=await graph.analyze(tag.value==='all'?null:Number(tag.value),async()=>{
            await new Promise(resolve=>setTimeout(resolve,0));
            if(current!==box||ticket!==version)throw Error();
          });
          if(current!==box||ticket!==version)return;
          result=data;ms=Math.round(performance.now()-start);comparison(reviewPanel,result);render();
        }catch{if(current===box&&ticket===version)stats.textContent='Could not count paths. Try another tag.'}
      }
      tag.onchange=()=>{filter.value='';scan()};
      depth.onchange=order.onchange=filter.oninput=render;
      await scan();
    }
    G.touch.command('lk-structure','Analyze graph structure',run);
  }
});
})();
