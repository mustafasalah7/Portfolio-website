
// Local analytics studio. Data are synthetic and immutable. No remote services.
'use strict';
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const icon=k=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${symbols[k]||symbols.activity}</svg>`;
const num=n=>Math.round(n).toLocaleString('en-US'), money=n=>(n<0?'−':'')+'$'+num(Math.abs(n)), short=n=>(n<0?'−':'')+'$'+(Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(2)+'M':Math.abs(n)>=1e3?(Math.abs(n)/1000).toFixed(1)+'K':num(Math.abs(n))), pct=v=>v==null?'—':(v*100).toFixed(1)+'%', ratio=(a,b)=>b?a/b:null, change=(a,b)=>b?a/b-1:0, sign=n=>n>0?'+':'', dif=n=>sign(n)+short(n), tone=n=>n>0?'good':n<0?'bad':'', points=n=>sign(n)+(n*100).toFixed(1)+' pp',mult=n=>n.toFixed(2)+'×';
const sum=(rows,key)=>rows.reduce((v,r)=>v+(key==null?r:typeof key==='function'?key(r):r[key]),0);
const seq=n=>Array.from({length:n},(_,i)=>i),cum=a=>{let n=0;return a.map(x=>x==null?null:n+=x)};
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const areas=[
 ['Sales Intelligence','#76abff','chart-no-axes-combined',[
 ['overview','Command Center','layout-dashboard'],['drivers','Revenue Drivers','chart-column'],['forecasting','Forecasting','activity'],['referral','Referral Growth','network'],['allocation','Lead Allocation','scan-line'],['funnel','Conversion Funnel','funnel'],['performance','Sales Performance','users-round']]],
 ['Customer Success','#48dec9','users',[
 ['success','Command Center','layout-dashboard'],['renewals','Retention & Renewals','refresh-cw'],['engagement','Product Engagement','activity'],['managers','Team Performance','users-round']]],
 ['Marketing Intelligence','#b39aff','megaphone',[
 ['acquisition','Marketing Overview','layout-dashboard'],['quality','Channel Efficiency','target']]],
 ['Messaging Intelligence','#53dca3','messages-square',[
 ['messaging','Messaging Overview','layout-dashboard'],['journeys','Customer Journeys','route'],['library','Template Intelligence','layers']]]];
const deps=['cc','ss','marketing','whatsapp'];
const all=areas.flatMap(([name,color,,links],dept)=>links.map(([id,title,symbol])=>({id,title,symbol,name,dept,color})));
let D,A,B,V,region=4,tab=0,metric=0,mode=0,plots=[],tables=[],acts=[],labels,current,prev,teams,agents,quota,weights,budget,ref,scope,actual,prior,model,cashDaily,planToDate,dayPlan,refDaily;
const blues=['#639dff','#ab91ff','#5dd9c1','#ffb36b','#71c9f8','#fa89ab'];
const button=(title,fn,cls='btn',attr='')=>`<button class="${cls}" data-action="${acts.push(fn)-1}" ${attr}>${title}</button>`;
const tiny=(name,title,fn)=>button(icon(name),fn,'square',`title="${title}" aria-label="${title}"`);
const link=(title,id)=>button(title+icon('arrow-right'),()=>navigate(id),'link');
function segments(names,selected,fn){return '<div class="segments">'+names.map((s,i)=>button(s,()=>fn(i),'',`aria-pressed="${selected===i}"`)).join('')+'</div>'}
function subTabs(names){return segments(names,tab,i=>{tab=i;render(false)})}
function intro(title,desc,btn=''){return `<div class="intro"><div><h1>${title}</h1><p>${desc}</p></div>${btn}</div>`}
const tip=(msg,k='info')=>`<div class="note">${icon(k)}<div>${msg}</div></div>`;
const block=(title,body,tools='',sub='',cls='')=>`<section class="panel ${cls}"><div class="cap"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${tools}</div>${body}</section>`;
const grid=(a,b,cls='')=>`<div class="pair ${cls}">${a+b}</div>`;
const facts=rows=>rows.map(([k,v,c])=>`<div class="fact"><span>${k}</span><strong class="${c||''}">${v}</strong></div>`).join('');
const label=(s,c='')=>`<span class="tag ${c}">${s}</span>`;
const summary=(s,v)=>`<div class="heroNum">${s}<small>${v}</small></div>`;
const delta=v=>`<b class="delta ${tone(v)}">${icon(v>=0?'arrow-up-right':'arrow-down-right')}${pct(Math.abs(v))}</b>`;
const vs=(a,b)=>delta(change(a,b))+' vs '+mon(B.month)+' 1–'+cut;
function spark(series,i){
 const a=Math.min(...series),b=Math.max(...series),x=105/(series.length-1||1);
 const d=series.map((v,j)=>(j?'L':'M')+(x*j).toFixed(1)+' '+(33-28*(v-a)/(b-a||1)).toFixed(1)).join(' ');
 return `<svg class="spark" aria-hidden="true" viewBox="0 0 106 40" preserveAspectRatio="none"><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d}V40H0Z" fill="url(#g${i})"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`
}
function kpis(cards,active=-1){
 return `<div class="kpis" style="--count:${cards.length}">${cards.map(([title,v,sub,ic,line,fn],i)=>{
  const content=`<span class="key">${icon(ic)}${title}</span><span class="value">${v}${line?spark(line,i):''}</span><span class="meta">${sub}</span>`;
  const attr=`style="--k:${i?[null,'#53d6c4','#b69bff','#f3b46b'][i]:'var(--accent)'}"`;
  return fn?button(content,fn,'kpi',attr+` aria-pressed="${active===i}"`):`<article class="kpi" ${attr}>${content}</article>`
 }).join('')}</div>`;
}
const sheet=$('#sheet');
function show(title,body,wide=false){
 sheet.className=wide?'wide':'';
 sheet.innerHTML=`<div class="inside"><div class="cap"><h2 id="drawerTitle">${title}</h2>${tiny('x','Close',()=>sheet.close())}</div>${body}</div>`;
 sheet.setAttribute('aria-labelledby','drawerTitle');
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
function choose(name,items,selected,fn){
 return button(icon('globe')+items[selected]+icon('chevron-down'),()=>show(name,items.map((t,i)=>button(t+(i===selected?icon('check'):''),()=>{sheet.close();fn(i)},'option')).join('')),'btn select')
}
function drawNav(){
 const logo=`<a class="brand" href="${portfolioHome}"><svg viewBox="0 0 36 36"><g transform="translate(6,0)skewX(-12)"><rect x="0" y="16" width="7" height="15" rx="2" fill="#71c6ff"/><rect x="10" y="10" width="7" height="21" rx="2" fill="#659aff"/><rect x="20" y="3" width="7" height="28" rx="2" fill="#8f80ff"/></g></svg><b>Revenue Analytics</b></a>`;
 $('#rail').innerHTML=logo+'<nav>'+areas.map(([name,c,k,links],i)=>`<div class="dept ${i===V.dept?'open':''}" style="--t:${String(c)}">${button(icon(k)+'<span>'+name+'</span>'+icon('chevron-right'),()=>navigate(links[0][0]),'group',`title="${String(name)}"`)}${i===V.dept?links.map(([id,t,ic])=>button(icon(ic)+'<span>'+t+'</span>',()=>navigate(id),'item',`title="${String(t)}" ${id===V.id?'aria-current="page"':''}`)).join(''):''}</div>`).join('')+'</nav>'+`<div class="railfoot"><a href="${portfolioHome}#challenge" title="Forecast challenge">${icon('zap')}<span>Forecast challenge</span></a><a href="${portfolioHome}#inside" title="Inside the platform">${icon('layers')}<span>Inside the platform</span></a><a href="../index.html${roleParam?'?'+roleParam:''}#showcase" title="Back to portfolio">${icon('arrow-left')}<span>Mustafa’s portfolio</span></a><div class="demo"><i></i><span>Synthetic data</span></div></div>`;
 $('#bar').innerHTML=tiny('panel-left','Toggle navigation',toggleMenu)+`<div class="crumb">${V.name} ${icon('chevron-right')} <b>${V.title}</b></div>`+button(icon('search')+'<span>Find a view</span><kbd>Ctrl K</kbd>',search,'search','aria-label="Find a view"')+choose('Region',[...D.regions,'All regions'],region,i=>{region=i;tab=metric=mode=0;history.replaceState({},'',url(V.id));render()})+`<span class="period">${icon('calendar-days')} ${stamp()}</span>`;
}
function toggleMenu(){document.body.classList.toggle(innerWidth<=970?'menu':'small');requestAnimationFrame(resize)}
function search(){
 show('Find a view',`<input id="find" placeholder="Search across workspaces" aria-label="Search views">${all.map(v=>button(icon(v.symbol)+`<span>${v.title}<small>${v.name}</small></span>`,()=>navigate(v.id),'option')).join('')}`);
 const input=$('#find');input.focus();input.oninput=()=>$$('.option',sheet).forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(input.value.toLowerCase()));
 input.onkeydown=e=>{if(e.key==='Enter')$('.option:not([hidden])',sheet)?.click()}
}
const focusKey=new URLSearchParams(location.search).get('focus')
const roleParam=['revops','analytics','automation','product'].includes(focusKey)?'focus='+focusKey:''
const portfolioHome=roleParam?'./?'+roleParam:'./'
function url(id){return 'workspace.html?department='+deps[all.find(v=>v.id===id).dept]+(region<4?'&region='+region:'')+'&month='+month+'&day='+cut+'&compare='+comparison+(roleParam?'&'+roleParam:'')+'#'+id}
function navigate(id){history.pushState({},'',url(id));route()}
function route(){
 const query=new URLSearchParams(location.search);
 month=T.dates.includes(query.get('month'))?query.get('month'):T.dates.at(-1);
 cut=stops.includes(+query.get('day'))?+query.get('day'):25;
 comparison=/^[0-3]$/.test(query.get('compare'))?+query.get('compare'):0;
 region=/^[0-3]$/.test(query.get('region'))?+query.get('region'):4;
 V=all.find(v=>v.id===location.hash.slice(1))||all.find(v=>deps[v.dept]===query.get('department'))||all[0];
 tab=metric=mode=0;document.body.classList.remove('menu');render()
}
window.onpopstate=route;
$('#shade').onclick=()=>document.body.classList.remove('menu');
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el)acts[el.dataset.action]?.(e)});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}if(e.key==='Escape')document.body.classList.remove('menu')});



// Shared data grid, with an exact-value alternative for charts.
function exportCSV(name,headers,rows){
 const csv=[headers,...rows].map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=name.replace(/\W+/g,'-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function table(name,headers,rows,formats=[],desc='',inspect=null){
 const i=tables.length;tables.push({name,headers,rows,formats,inspect,hidden:new Set(),q:'',sort:-1,dir:1,limit:12});
 const cols=()=>{show('Visible columns',headers.slice(1).map((h,j)=>`<label class="column"><input type="checkbox" data-col="${j+1}" ${tables[i].hidden.has(j+1)?'':'checked'}>${h}</label>`).join(''));$$('input',sheet).forEach(el=>el.onchange=()=>{const x=tables[i];x.hidden[el.checked?'delete':'add'](+el.dataset.col);update(i)})};
 return block(name,`<div id="table${i}" class="tabular"></div>`,(rows.length>6?`<input class="filter" data-search="${i}" placeholder="Search…" aria-label="Search ${name}">`:'')+tiny('columns-3','Choose columns',cols)+tiny('download','Export filtered CSV',()=>{const x=tables[i];exportCSV(name,headers,x.matches)}),desc,'tablepanel');
}
function update(i){
 const t=tables[i],{headers,formats,inspect,hidden}=t,display=(v,j,row)=>v==null?'—':cell(t,j,v,formats[j]?formats[j](v):esc(v),row);
 const list=t.rows.filter(r=>r.some(x=>String(x).toLowerCase().includes(t.q)));
 if(t.sort>=0)list.sort((a,b)=>{const k=t.sort;return t.dir*(typeof a[k]==='string'?a[k].localeCompare(b[k],undefined,{numeric:true}):a[k]-b[k])});
 t.matches=list;
 const cols=headers.map((_,j)=>j).filter(j=>!hidden.has(j));
 const open=row=>{if(inspect)return inspect(row);show(esc(row[0]),`<p>${t.name} · ${scope}</p>`+facts(headers.slice(1).map((h,j)=>[h,display(row[j+1],j+1)])))};
 $('#table'+i).innerHTML=`<div class="scroll"><table><thead><tr>${cols.map(j=>`<th aria-sort="${j!==t.sort?'none':t.dir===1?'ascending':'descending'}">${button(headers[j]+(j===t.sort?t.dir===1?' ↑':' ↓':icon('chevrons-up-down')),()=>{t.dir=t.sort===j?-t.dir:j?-1:1;t.sort=j;update(i)},'sort')}</th>`).join('')}</tr></thead><tbody>${list.slice(0,t.limit).map(row=>'<tr>'+cols.map(j=>'<td>'+(j?display(row[j],j,row):button(esc(row[0])+icon('chevron-right'),()=>open(row),'rowname'))+'</td>').join('')+'</tr>').join('')}</tbody></table></div><div class="tablefoot"><span>${Math.min(t.limit,list.length)} of ${list.length} rows</span>${list.length>t.limit?button('Show more',()=>{t.limit+=24;update(i)},'link'):''}</div>`;
}
document.oninput=e=>{if(e.target.dataset.search!=null){const i=e.target.dataset.search;tables[i].q=e.target.value.toLowerCase();update(i)}};
function ranked(rows,format=num){
 const max=Math.max(...rows.map(r=>Math.abs(r[1])),1),diverging=rows.some(r=>r[1]<0);
 return '<div class="ranking">'+rows.map(([name,v,fn,col])=>{
  const content=`<span>${name}</span><i class="${diverging?'diverge':''}"><b style="width:${(diverging?50:100)*Math.abs(v)/max}%;background:${col||(diverging?(v>=0?'var(--up)':'var(--down)'):'var(--accent)')};${diverging?(v<0?'right:50%':'left:50%'):''}"></b></i><strong class="${diverging?tone(v):''}">${format(v)}</strong>`;
  return fn?button(content,fn,'rank'):`<div class="rank">${content}</div>`
 }).join('')+'</div>'
}
// chartSource: tremor:AreaChart, story-analytics:LineChart, story-analytics:BarChart
function plot(title,x,lines,fmt,sub='',controls='',opts={}){
 const id=plots.length,keys=['Period',...lines.map(l=>l[0])],values=x.map((v,i)=>[v,...lines.map(l=>l[1][i])]);
 const spec={title,x,lines,fmt,opts};plots.push(spec);
 const tools=tiny('table-2','Exact values',()=>show(title,`<div class="scroll"><table><thead><tr>${keys.map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody>${values.map(r=>'<tr>'+r.map((v,i)=>'<td>'+(!i?v:v==null?'—':fmt===short?money(v):fmt(v))+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`+button('Download CSV',()=>exportCSV(title,keys,values),'btn')))+tiny('maximize-2','Enlarge chart',()=>{show(title,`<div class="plot enlarged"></div>`,true);const chart=paint($('.enlarged',sheet),spec);sheet.addEventListener('close',()=>chart.dispose(),{once:true})});
 return block(title,`<div class="legend">${lines.map(([k,,color,type])=>`<span><i style="--series:${color};border-top-style:${type==='dash'?'dashed':'solid'}"></i>${k}</span>`).join('')}</div><div role="img" aria-label="${title}" id="plot${id}" class="plot"></div>${opts.footer||''}`,controls+tools,sub,'plotcard');
}
function paint(host,{x,lines,fmt,opts}){
 const chart=echarts.init(host,null,{renderer:'canvas'}),small=host.clientWidth<460;
 const axis={color:'#91a2bb',fontSize:11,hideOverlap:true};
 const series=lines.map(([name,values,color,kind],i)=>{
  const bar=kind==='bar',dash=kind==='dash';
  const line={type:bar?'bar':'line',name,data:values,barMaxWidth:30,symbol:'circle',symbolSize:7,showSymbol:false,itemStyle:{color,borderRadius:bar?[4,4,0,0]:0},lineStyle:{type:dash?[5,5]:'solid',width:kind==='base'?1.7:2.8,color,shadowBlur:kind==='area'?8:0,shadowColor:color+'55'},z:kind==='base'?1:4};
  if(kind==='area')line.areaStyle={origin:'start',color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:color+'90'},{offset:1,color:color+'02'}])};
  if(opts.end&&i!==1){
   const idx=values.findLastIndex(v=>v!=null);
   if(idx>=0)line.markPoint={symbol:'circle',symbolSize:10,itemStyle:{color,borderColor:'#111b2c',borderWidth:2},data:[{coord:[x[idx],values[idx]]}],label:{show:!small||i===2,color:'#fff',fontWeight:570,formatter:fmt(values[idx]),position:'top',offset:[-23,-2],backgroundColor:i?'#4d3877':'#27578e',padding:[4,7],borderRadius:5}}
  }
  if(opts.cut&&i===0){
   line.markLine={symbol:'none',silent:true,lineStyle:{color:'#677991',type:'dashed'},label:{show:false},data:[{xAxis:x[opts.cut]}]};
   line.markArea={silent:true,itemStyle:{color:'#9f81ff0c'},data:[[{xAxis:x[opts.cut]},{xAxis:x.at(-1)}]]}
  }
  return line
 });
 chart.setOption({animationDuration:360,animation:!matchMedia('(prefers-reduced-motion: reduce)').matches,textStyle:{fontFamily:'ME Geist, Segoe UI,sans-serif'},grid:{left:12,right:18,top:opts.end?36:18,bottom:6,containLabel:true},
  tooltip:{trigger:'axis',confine:true,backgroundColor:'#111d31',borderColor:'#38506f',textStyle:{color:'#eef5ff',fontSize:12},formatter:items=>items[0].axisValue+items.filter(o=>o.value!=null&&!(o.dataIndex===opts.cut&&o.seriesIndex===2)).map(o=>'<br>'+o.marker+o.seriesName+' &nbsp; <b>'+(fmt===short?money(o.value):fmt(o.value))+'</b>').join('')},
  xAxis:{type:'category',data:x,boundaryGap:lines.some(l=>l[3]==='bar'),axisTick:{show:false},axisLine:{show:false},axisLabel:{...axis,margin:12,interval:Math.max(0,Math.ceil(x.length/(small?4:7))-1)}},
  yAxis:{type:'value',scale:!!opts.zoom,splitNumber:4,axisLabel:{...axis,formatter:v=>fmt(v).replace('.00M','M').replace('.0K','K').replace('.0%','%')},splitLine:{lineStyle:{color:'#243148',type:'dashed'}}},series});
 return chart
}
function resize(){plots.forEach(p=>p.chart?.resize())}
window.addEventListener('resize',resize);
function roll(rows){
 const [l,b,a,p,o,g,c,...other]=seq(15).map(j=>sum(rows,j+1));
 return {l,b,a,p,o,g,c,d7:sum(rows,16),book:ratio(b,l),att:ratio(a,b),conv:ratio(p,l),close:ratio(p,a),price:ratio(g,o),personas:other.slice(0,4),mature:other[4],paid7:other[5],c7:ratio(other[5],other[4]),book7:other[6],att7:other[7]}
}
const teamName=i=>D.regions[Math.floor(i/6)]+' '+String(i%6+1).padStart(2,'0'),repName=i=>'Rep '+String(i+1).padStart(3,'0');
const within=r=>region===4||region===r;
const rowsOf=p=>p.mix.filter(x=>within(Math.floor(x[0]/60)));
const day=(p,j,g=-1)=>seq(cut).map(i=>sum(p.daily.filter((_,r)=>within(r)),row=>sum(row.filter((_,k)=>g<0||k===g),arr=>arr[i][j])));
function prepare(){
 setFrame();
 scope=D.regions[region]||'All regions';
 current=rowsOf(A);prev=rowsOf(B);actual=roll(current);prior=roll(prev);model=D.models[region].model;
 weights=A.weights.map(v=>v/sum(A.weights));labels=seq(A.weights.length).map(i=>mon(month)+' '+(i+1));
 teams=seq(24).filter(i=>within(Math.floor(i/6))).map(i=>({name:teamName(i),i,target:D.quota[i],...roll(current.filter(x=>Math.floor(x[0]/10)===i))}));
 agents=A.reps.filter(x=>within(Math.floor(x[0]/60))).map(x=>({name:repName(x[0]),i:x[0],...roll([x])}));
 quota=sum(teams,'target');budget=sum(teams,t=>D.budget[t.i]);dayPlan=weights.map(w=>w*quota);planToDate=sum(dayPlan.slice(0,cut));cashDaily=day(A,5);refDaily=day(A,5,1);ref=roll(current.filter(x=>x[0]%10>=6));
}



function teamSheet(t){
 show(t.name,summary(money(t.g),'GMV through '+mon(month)+' '+cut)+facts([['Monthly target',money(t.target)],['Gap to plan',dif(t.g-t.target*planToDate/quota)],['Leads',num(t.l)],['Bookings',num(t.b)],['Attended',num(t.a)],['Cohort customers',num(t.p)],['Conversion',pct(t.conv)],['Order value',money(t.price)]])+`<h3>GMV by representative</h3>`+ranked(agents.filter(a=>Math.floor(a.i/10)===t.i).sort((a,b)=>b.g-a.g).map(a=>[a.name,a.g,()=>agentSheet(a)]),short))
}
function agentSheet(a){
 show(a.name,summary(money(a.g),teamName(Math.floor(a.i/10)))+facts([['Leads',num(a.l)],['Booked',num(a.b)],['Attended',num(a.a)],['Converted',num(a.p)],['Leads to paid',pct(a.conv)],['7-day conversion',pct(a.c7)],['Mature leads',num(a.mature)],['Paid orders',num(a.o)],['Average order',money(a.price)]]))
}
function impact(){
 const sorted=teams.slice().sort((a,b)=>b.g-b.target*planToDate/quota-(a.g-a.target*planToDate/quota));
 let net=0;const steps=sorted.map(t=>{const start=net;net+=t.g-t.target*planToDate/quota;return [t,start,net]});
 const min=Math.min(0,net),max=Math.max(0,...steps.map(s=>s[2])),x=v=>100*(v-min)/(max-min||1);
 show('Team contribution',summary(dif(net),'Net gap to plan')+'<p>Each step adds a team’s contribution. Choose a team to inspect its results.</p>'+steps.map(([t,a,b])=>button(`<span>${t.name}</span><i><b class="${tone(b-a)}" style="left:${x(Math.min(a,b))}%;width:${Math.abs(x(a)-x(b))}%"></b></i><strong class="${tone(b-a)}">${dif(b-a)}</strong>`,()=>teamSheet(t),'rank water')).join(''))
}
function trajectory(focus=false){
 const first=focus?Math.max(0,cut-7):0,perc=metric===1||metric===3,isRef=metric===3,variance=mode===2,byDay=mode===1;
 let a=byDay?cashDaily:cum(cashDaily),b=byDay?dayPlan:cum(dayPlan),c=model.daily.map(v=>byDay?v.projectedGmv:v.forecast);
 c[cut-1]=a[cut-1];
 if(isRef){a=(byDay?refDaily:cum(refDaily)).map((v,i)=>v/a[i]);b=seq(A.weights.length).map(()=>.18)}
 else if(perc){a=a.map(v=>v/quota);b=b.map(v=>v/quota);c=c.map(v=>v==null?null:v/quota)}
 if(variance){a=a.map((v,i)=>v-b[i]);c=c.map((v,i)=>v==null?null:v-b[i])}
 const lines=[[variance?'Gap to plan':'Actual',a.slice(first),'#64a6ff',byDay?'bar':'area']];
 if(!variance)lines.push([isRef?'Goal':'Plan',b.slice(first),'#91a6c3','base']);
 if(!isRef)lines.push(['Forecast',c.slice(first),'#bb9bff','dash']);
 return plot(['GMV trajectory','Target achievement','Month-end outlook','Referral share'][focus?2:metric],labels.slice(first),lines,perc?(variance?points:pct):short,'',segments(['Cumulative','Daily','Variance'],mode,i=>{mode=i;render(false)}),{end:!byDay&&!variance,cut:cut-1-first,zoom:focus&&!byDay&&!variance,footer:`<div class="caption">${isRef?'Referral GMV <b>'+money(ref.g)+'</b> · Goal <b>18%</b>':focus?'Expected remaining <b>'+money(model.remaining)+'</b> · Month-end gap <b>'+dif(model.forecast-quota)+'</b>':'Plan to date <b>'+money(planToDate)+'</b> <span>Monthly target <b>'+money(quota)+'</b></span>'}</div>`})
}
function home(){
 const gap=actual.g-planToDate,parts=teams.map(t=>[t.name,t.g-planToDate*t.target/quota,()=>teamSheet(t)]).sort((a,b)=>b[1]-a[1]);
 const set=i=>()=>{metric=i;mode=0;render(false)};
 const driver=block('Team impact',summary(dif(gap),'vs plan to date')+ranked([...parts.slice(0,3),...parts.slice(-3)],dif)+button('Explore all '+teams.length+' teams '+icon('arrow-right'),impact,'link'),tiny('arrow-up-right','Inspect contributions',impact),'Highest and lowest contributions',gap>=0?'impact':'impact negative');
 return intro('Sales overview','Sales GMV and conversion across '+teams.length+' teams · '+agents.length+' representatives',link('Explore forecast','forecasting'))+
 kpis([['Sales GMV',short(actual.g),vs(actual.g,prior.g),'wallet',cashDaily,set(0)],['Target achieved',pct(actual.g/quota),label(pct(actual.g/planToDate)+' of plan',tone(gap))+' to date','target',cum(cashDaily).map((v,i)=>v/cum(dayPlan)[i]),set(1)],['Month-end forecast',short(model.forecast),label(pct(model.forecast/quota),tone(model.forecast-quota))+' of target','trending-up',model.daily.map(v=>v.actual??v.forecast),set(2)],['Referral share',pct(ref.g/actual.g),label(points(ref.g/actual.g-.18),tone(ref.g/actual.g-.18))+' vs 18% goal','network',refDaily.map((v,i)=>v/cashDaily[i]),set(3)]],metric)+
 grid(trajectory(metric===2),driver,'split')+
 grid(block('Conversion funnel',flow(actual),link('View funnel','funnel'),mon(month)+' registrations · outcomes through day '+cut),block('Where to look next',actions(),'',scope))+
 teamTable()
}
function actions(){return watch()}
function flow(t){
 const rows=[['Registered',t.l],['Booked',t.b],['Attended',t.a],['Paid',t.p]];
 return rows.map(([k,v],i)=>`<div class="stage"><span>${k}</span><i><b style="width:${v/t.l*100}%;opacity:${1-i*.12}"></b></i><strong>${num(v)}</strong><em>${i?pct(v/rows[i-1][1]):'100%'}</em></div>`).join('')+'<p class="caption">Rates use the previous stage. Overall conversion <b>'+pct(t.conv)+'</b></p>'
}
function teamTable(){return teamComparison()}
const colGap=v=>`<b class="${tone(v)}">${sign(v)+money(v)}</b>`;
function channels(rows=current){return D.sources.map((name,i)=>({name,i,...roll(rows.filter(r=>r[0]%10===i))}))}
function drivers(){
 const order=(actual.o-prior.o)*prior.price,price=(actual.price-prior.price)*actual.o;
 const old=channels(prev),src=channels();
 return intro('Revenue drivers',mon(B.month)+' vs '+mon(month)+' · first '+cut+' days of each month',link('Team performance','performance'))+
 kpis([['GMV change',dif(actual.g-prior.g),vs(actual.g,prior.g),'trending-up'],['Order impact',dif(order),'At the prior month’s average price','chart-column'],['Price impact',dif(price),'At this month’s order volume','wallet'],['Paid orders',num(actual.o),vs(actual.o,prior.o),'badge-dollar-sign']])+
 grid(plot('Daily sales',labels.slice(0,cut),[[mon(month),cashDaily,blues[0],'area'],[mon(B.month)+' · same day number',day(B,5),'#a8b8d3','base']],short,'By payment day'),block('Contribution by source',ranked(src.map((s,i)=>[s.name,s.g-old[i].g]).sort((a,b)=>b[1]-a[1]),dif),'','Change in GMV vs '+mon(B.month)))+
 tip('Order impact + price impact = change in GMV. This accounting breakdown does not establish why customer behaviour changed.')+
 cohortBridge()+table('Revenue bridge',['Source',mon(B.month)+' GMV',mon(month)+' GMV','Change','Order impact','Price impact'],src.map((s,i)=>[s.name,old[i].g,s.g,s.g-old[i].g,(s.o-old[i].o)*old[i].price,(s.price-old[i].price)*s.o]),[null,money,money,colGap,colGap,colGap])
}
function forecasts(){
 const history=D.models[region].history,err=(r,k)=>Math.abs(r[k]/r.actual-1),mean=k=>sum(history,r=>err(r,k))/history.length;
 const wins=history.filter(r=>err(r,'forecast')<err(r,'baseline')).length;
 const risk=Math.max(...history.map(r=>err(r,'forecast')));
 return intro('Revenue forecast','Day '+cut+' projection · lead age, expected arrivals, weekdays and payday effects','<a class="btn primary" href="'+portfolioHome+'#challenge">'+icon('zap')+' Forecast challenge</a>')+
 kpis([['Forecast GMV',short(model.forecast),pct(model.forecast/quota)+' of target','trending-up'],['Remaining GMV',short(model.remaining),'Across '+(labels.length-cut)+' days','calendar-days'],['Mean absolute % error',pct(mean('forecast')),'6 synthetic months','target'],['Better than pace',wins+' / 6','Closed months','activity']])+
 grid(trajectory(true),block('Test a scenario',`<div class="sliders">${[['Incoming lead volume',35],['Payment propensity',25],['Order value',20]].map(([k,max],i)=>`<label>${k}<output>0%</output><input type="range" min="-${max}" max="${max}" value="0" data-sim="${i}"></label>`).join('')}</div><div id="estimate"></div>`,tiny('rotate-ccw','Reset scenario',()=>{$$('[data-sim]').forEach(x=>x.value=0);scenario()}),'Changes apply to future sales only.'),'split')+
 grid(block('What remains',facts([['GMV already earned',money(model.actual)],['From existing leads',money(model.existingLeadsGmv)],['From future leads',money(model.incomingLeadsGmv)],['Estimated payday factor',mult(model.payday.factor)]])),block('Historical sensitivity',summary(short(model.forecast*(1-risk))+' – '+short(model.forecast*(1+risk)),'')+`<p>Forecast ± the largest absolute percentage error in six replays (${pct(risk)}). This stress test is not a confidence interval.</p>`))+
 auditTiming()+plot('Historical backtest',history.map(x=>x.month),[['Model error',history.map(r=>err(r,'forecast')),blues[0],'bar'],['Straight-line error',history.map(r=>err(r,'baseline')),blues[1],'bar']],pct,'Mean absolute percentage error · Model '+pct(mean('forecast'))+' · Pace '+pct(mean('baseline'))+' · Lower is better')+
 table('Forecast audit',['Month','Actual','Model','Straight line','Model error','Pace error','Error without payday'],history.map(r=>[r.month,r.actual,r.forecast,r.baseline,err(r,'forecast'),err(r,'baseline'),err(r,'plain')]),[null,money,money,money,pct,pct,pct],'Day '+cut+' forecasts versus final GMV. Straight line extrapolates the average daily GMV. Errors are absolute.')
}
function scenario(){
 const fields=$$('[data-sim]');
 if(!fields.length)return;
 const [a,b,c]=fields.map(x=>{x.previousElementSibling.textContent=sign(+x.value)+x.value+'%';x.oninput=scenario;return 1+x.value/100});
 const v=model.forecast+(model.existingLeadsGmv+model.incomingLeadsGmv*a)*b*c-model.existingLeadsGmv-model.incomingLeadsGmv;
 $('#estimate').innerHTML=summary(short(v),pct(v/quota)+' of target')+facts([['vs model',dif(Math.round(v-model.forecast))]])
}
function weekTrend(start,end,title){
 const weekly=D.weekly.map(([k,rows])=>[k,rows.filter((_,i)=>within(Math.floor(i/10))&&i%10>=start&&i%10<end)]);
 return plot(title,weekly.map(([k])=>k.slice(5)),[['Booking',weekly.map(([,r])=>sum(r,1)/sum(r,0)),blues[0]],['Attendance',weekly.map(([,r])=>sum(r,2)/sum(r,1)),blues[2]],['Leads to paid',weekly.map(([,r])=>sum(r,3)/sum(r,0)),blues[1]]],pct,'Week starting MM-DD · first seven days per lead, including signup day · attendance uses bookings')
}
function sourceTable(src,name){
 return table(name,['Source','Leads','Lead share','Booking','Attendance','Show to paid','Lead to paid','Cohort paid','Paid orders','GMV','GMV share','Avg. order'],src.map(s=>[s.name,s.l,s.l/sum(src,'l'),s.book,s.att,s.close,s.conv,s.p,s.o,s.g,s.g/sum(src,'g'),s.price]),[null,num,pct,pct,pct,pct,pct,num,num,money,pct,money],'Conversion follows registrations. Orders and GMV follow payments, including prior leads.')
}
function referrals(){
 const s=channels().slice(6),pools=D.pools.map((k,i)=>{const r=A.pools.filter(x=>within(x[0])&&x[1]===i);return [k,sum(r,2),sum(r,3),sum(r,3)/sum(r,2),sum(r,4),sum(r,5)]});
 return intro('Referral growth','Compare what each source attracts with what it earns.',subTabs(['Leads','GMV']))+
 kpis([['Referral leads',num(ref.l),pct(ref.l/actual.l)+' of all leads','users'],['Leads to paid',pct(ref.conv),num(ref.p)+' from this cohort','target'],['Paid customers',num(ref.o),'All referral payments','badge-dollar-sign'],['Referral share',pct(ref.g/actual.g),short(ref.g)+' in GMV','network']])+
 grid(block('Source mix',ranked(s.map((v,i)=>[v.name,tab?v.g:v.l,null,blues[i]]),tab?short:num),'',tab?'By payment date':'By registration date'),block('Lead quality',flow(ref),'','Referral registrations this month'))+
 sourceTable(s,'Source performance')+weekTrend(6,10,'Referral conversion by week')+
 table('Advocate segments',['Origin','Referred leads','Cohort paid','Conversion','Orders','GMV'],pools,[null,num,num,pct,num,money],'Each referral carries its advocate’s customer segment.')+
 table('Referral performance by team',['Team','Leads','Cohort paid','Lead to paid','Orders','GMV','Share of team GMV','Monthly goal','Achievement'],teams.map(t=>{const v=roll(current.filter(x=>Math.floor(x[0]/10)===t.i&&x[0]%10>=6));return [t.name,v.l,v.p,v.conv,v.o,v.g,v.g/t.g,t.target*.18,v.g/(t.target*.18)]}),[null,num,num,pct,num,money,pct,money,pct])
}



function repTable(rows){
 return table('Representative performance',['Representative','Team','Leads','7-day base','7-day conversion','Paid orders','Sales GMV','Avg. order'],rows.map(a=>[a.name,teamName(Math.floor(a.i/10)),a.l,a.mature,a.c7,a.o,a.g,a.price]),[null,null,num,num,pct,num,money,money],'Select a representative for funnel details. Seven-day base excludes recent leads.',r=>agentSheet(rows.find(a=>a.name===r[0])))
}
function allocation(){
 const valid=agents.filter(a=>a.mature>=100),mean=actual.l/agents.length;
 const to=valid.filter(a=>a.c7>actual.c7&&a.l<mean).sort((a,b)=>b.c7-a.c7),from=valid.filter(a=>a.c7<actual.c7&&a.l>mean).sort((a,b)=>a.c7-b.c7);
 const room=sum(to,a=>Math.floor(mean-a.l)),excess=sum(from,a=>Math.floor(a.l-mean));
 const limit=Math.min(room,excess);
 return intro('Lead allocation','Compare lead volume with conversion after seven days.')+
 kpis([['Assigned leads',num(actual.l),num(agents.length)+' representatives','users'],['Leads per rep',num(mean),'Average assignment','layers'],['Below average load',to.length,'Above average conversion','focus'],['Potential transfers',num(limit),'Within average loads','refresh-cw']])+
 grid(block('Review for more leads',!to.length?tip('No qualifying representatives at this cutoff.'):ranked(to.slice(0,7).map(a=>[a.name,a.c7,()=>agentSheet(a)]),pct),'','7-day conversion · minimum 100 mature leads'),
 block('Test a redistribution',`<div class="sliders"><label>Leads to move<output></output><input type="range" min="0" max="${limit}" value="${Math.floor(limit*.4)}" id="move"></label></div><div id="lift"></div>`,'','From high-load, lower conversion reps to low-load, higher conversion reps.'))+
 tip('Transfers are weighted by spare capacity and excess workload. Estimated gains are scenarios. Customer mix and workload can affect actual results. It does not change assignments.')+
 repTable([...to,...from,...agents.filter(a=>!to.includes(a)&&!from.includes(a))])
}
function lift(){
 const el=$('#move');if(!el)return;
 const w=actual.l/agents.length;
 const avg=to=>{const selected=agents.filter(a=>a.mature>=100&&(to?a.l<w&&a.c7>actual.c7:a.l>w&&a.c7<actual.c7));const wt=a=>Math.floor(Math.abs(a.l-w));return ratio(sum(selected,a=>wt(a)*a.c7),sum(selected,wt))||0};
 const a=avg(true),b=avg(false),v=+el.value,{records,shrink}=persistence(),orders=v*(a-b)*shrink;
 el.previousElementSibling.textContent=num(v);el.oninput=lift;
 $('#lift').innerHTML=+el.max?facts([['Observed conversion gap',points(a-b)],['Gap persisting next month',pct(shrink)],['Estimated additional orders',orders.toFixed(1)],['Adjusted GMV',money(orders*actual.price)],['Half-effect scenario',money(orders*actual.price/2)]])+tip('Based on '+records.length+' prior day-25 comparisons. The model discounts the current gap by the share observed one month later for the same groups.') :tip('No eligible transfer pairs. Each group needs representatives with at least 100 mature leads. Try a later date or a larger region.')
}
function funnel(){
 const g=tab-1,rows=current.filter(x=>!tab||(x[0]%10>=6)===(tab===2)),a=roll(rows),lost=[a.l-a.b,a.b-a.a,a.a-a.p];
 return intro('Conversion funnel','Registration cohorts through '+stamp(),subTabs(['All','Marketing','Referral']))+
 kpis([['Leads',num(a.l),'New registrations','users'],['Booking rate',pct(a.book),num(a.b)+' booked','calendar-days'],['Attendance',pct(a.att),num(a.a)+' attended','activity'],['Leads to paid',pct(a.conv),num(a.p)+' customers','target']])+
 grid(block('Customer journey',flow(a)),block('Where leads drop out',ranked(['Before booking','Before attendance','After attendance'].map((s,i)=>[s,lost[i]]))+tip('The largest count is '+num(Math.max(...lost))+' leads. New cohorts still have time to convert.')))+
 weekTrend(tab===2?6:0,tab===1?6:10,'Mature cohort trends')+
 table('Daily registration cohorts',['Date','Leads','Booked','Attended','Cohort paid','Conversion','Show to paid'],labels.slice(0,cut).map((k,i)=>{const [l,b,h,p]=seq(4).map(j=>day(A,j,g)[i]);return [k,l,b,h,p,p/l,ratio(p,h)]}),[null,num,num,num,num,pct,pct])
}
function performance(){
 const list=(tab?agents:teams).slice().sort((a,b)=>b.g-a.g),fn=tab?agentSheet:teamSheet;
 return intro('Sales performance','Choose a row to explore individual performance.',subTabs(['Teams','Representatives']))+
 kpis([['GMV',short(actual.g),vs(actual.g,prior.g),'wallet'],['GMV per rep',short(actual.g/agents.length),num(agents.length)+' reps','users'],['Teams on pace',teams.filter(t=>t.g/t.target>=planToDate/quota).length+' / '+teams.length,'Against plan to date','target'],['7-day conversion',pct(actual.c7),num(actual.mature)+' mature leads','activity']])+
 grid(block('Highest sales GMV',ranked(list.slice(0,7).map(t=>[t.name,t.g,()=>fn(t)]),short)),block('Highest 7-day conversion',ranked(list.slice().sort((a,b)=>b.c7-a.c7).slice(0,7).map(t=>[t.name,t.c7,()=>fn(t)]),pct)))+
 (tab?repTable(list):teamTable())
}
function client(rows){
 const [due,kept,base,renew,extra]=seq(5).map(i=>sum(rows,i+3));
 return {due,kept,base,renew,extra,rate:ratio(kept,due),churn:due-kept,loss:base-renew,nrr:ratio(renew+extra,base)}
}
function success(){
 const rows=D.cs.filter(r=>within(Math.floor(r[0]/6))),a=client(rows),tiers=['Low activity','Regular','Power users'];
 const segment=tiers.map((name,i)=>({name,...client(rows.filter(r=>r[2]===i))}));
 const people=teams.map(t=>({name:'CS '+t.name,...client(rows.filter(r=>r[0]===t.i))}));
 const daily=seq(cut).map(i=>client(rows.filter(r=>r[1]===i)));
 const top=kpis([['Renewal revenue',short(a.renew),pct(a.renew/a.base)+' of value due','wallet',daily.map(v=>v.renew)],['Account retention',pct(a.rate),num(a.kept)+' of '+num(a.due)+' due','refresh-cw',daily.map(v=>v.rate)],['Expansion',short(a.extra),'Upgrades at renewal','trending-up',daily.map(v=>v.extra)],['Due cohort NRR',pct(a.nrr),'Including expansion','target',daily.map(v=>v.nrr)]]);
 const exposure=block('Contract value',facts([['Due for renewal',money(a.base)],['Churn + downgrades',money(a.loss),'bad'],['Retained',money(a.renew)],['Expansion',money(a.extra),'good'],['Total after renewal',money(a.renew+a.extra)]]));
 const trend=()=>plot('Renewal value',labels.slice(0,cut),[['Retained',cum(daily.map(v=>v.renew)),blues[2],'area'],['Due',cum(daily.map(v=>v.base)),'#a2b2d2','dash']],short,'Cumulative contract value, before expansion');
 const detail=x=>show(x.name,summary(money(x.renew),'Retained revenue')+facts([['Contracts due',num(x.due)],['Renewed',num(x.kept)],['Lost accounts',num(x.churn)],['Churn + downgrades',money(x.loss)],['Expansion',money(x.extra)],['Due cohort NRR',pct(x.nrr)]]));
 const scores=(title,data)=>table(title,['Group','Due','Retained','Churned','Retention','Renewal GMV','Churn + cuts','Expansion','Due cohort NRR'],data.map(v=>[v.name,v.due,v.kept,v.churn,v.rate,v.renew,v.loss,v.extra,v.nrr]),[null,num,num,num,pct,money,money,money,pct],'Completed renewal decisions only.',r=>detail(data.find(v=>v.name===r[0])));
 const tierPanel=block('Retention by activity',ranked(segment.map(t=>[t.name,t.rate,()=>detail(t)]),pct),'','Accounts retained ÷ accounts due, by prior activity.');
 if(V.id==='success')return intro('Customer success','Renewal outcomes, expansion and lost contract value.',link('Explore renewals','renewals'))+subscription()+top+grid(trend(),exposure,'split')+scores('Renewal cohorts',segment);
 if(V.id==='engagement')return intro('Product engagement','Activity in the 30 days before renewal · low 0–2 active days, regular 3–12, power 13+.')+kpis([['Accounts due',num(a.due),'With observed outcomes','users'],...segment.map((v,i)=>[v.name,pct(v.due/a.due),num(v.due)+' accounts',['clock','activity','zap'][i]])])+grid(tierPanel,block('Lost contract value',ranked(segment.map(t=>[t.name,t.loss,()=>detail(t)]),short),'','By prior engagement tier'))+tip('Activity and renewal are associated in this simulation. Higher activity alone does not establish the cause of retention.')+scores('Engagement detail',segment);
 if(V.id==='managers')return intro('Team performance','Customer success portfolios · '+people.length+' account managers')+grid(block('Highest renewal revenue',ranked(people.slice().sort((a,b)=>b.renew-a.renew).slice(0,6).map(v=>[v.name,v.renew,()=>detail(v)]),short)),block('Largest losses',ranked(people.slice().sort((a,b)=>b.loss-a.loss).slice(0,6).map(v=>[v.name,v.loss,()=>detail(v)]),short)))+scores('Account managers',people);
 return intro('Retention & renewals','Track the value retained before and after upgrades.')+top+grid(plot('Retention by due date',labels.slice(0,cut),[['Account retention',daily.map(v=>v.rate),blues[2]],['Due cohort NRR',daily.map(v=>v.nrr),blues[1]]],pct,'Daily cohorts of expiring accounts'),tierPanel,'split')+cohorts()+scores('Retention by activity',segment)+table('Renewal ledger',['Date','Due','Renewals','Retained GMV','Churn + cuts','Expansion','Retention'],daily.map((v,i)=>[labels[i],v.due,v.kept,v.renew,v.loss,v.extra,v.rate]),[null,num,num,money,money,money,pct])
}
function marketing(){
 const src=channels().slice(0,6).map((s,i)=>{const cost=sum(current.filter(x=>x[0]%10===i),r=>A.cost[r[0]]);return {...s,cost,roas:s.c/cost,cac:cost/s.p}});
 const test=x=>tab===0?x[0]%10<6:tab===1?x[0]%10===2:x[0]%10<6&&x[0]%10!==2;
 const selected=src.filter(s=>test([s.i])),a=roll(current.filter(test)),old=roll(prev.filter(test)),spend=sum(selected,'cost');
 const volume=day(A,0,0),bench=weights.map(v=>budget*v),plan=sum(bench.slice(0,cut));
 const tools=subTabs(['All channels','Creators','Excl. creators']);
 const comparison=table('Acquisition efficiency',['Channel','Leads','Cohort paid','Conversion','Cost','CAC','Cohort GMV','GMV / cost','7-day conversion'],selected.map(v=>[v.name,v.l,v.p,v.conv,v.cost,v.cac,v.c,v.roas,v.c7]),[null,num,num,pct,money,money,money,mult,pct],'Costs are synthetic acquisition spend. CAC and return use customers from this month’s registrations through the cutoff.');
 const audience=block('Audience mix',ranked(a.personas.map((v,i)=>[D.audiences[i],v/a.l,null,blues[[1,0,2,3][i]]]),pct),'','Share of marketing leads');
 if(V.id==='quality')return intro('Channel efficiency','Acquisition cost and return by lead source.',tools)+kpis([['Marketing spend',short(spend),num(a.l)+' registrations','wallet'],['Customer acquisition cost',money(spend/a.p),num(a.p)+' new customers','users'],['Return on spend',mult(a.c/spend),short(a.c)+' cohort GMV','target'],['Conversion',pct(a.conv),vs(a.p/a.l,old.p/old.l),'activity']])+economics(selected)+grid(block('Return per dollar spent',ranked(selected.map(s=>[s.name,s.roas]),mult)),block('Cost per new customer',ranked(selected.map(s=>[s.name,s.cac]),money)))+comparison+sourceTable(selected,'Channel funnel');
 const mix=(a.personas[2]+a.personas[3])/a.l;
 return intro('Marketing overview','Acquisition plan, audience quality and channel economics.',link('Channel efficiency','quality'))+
 kpis([['Marketing leads',num(a.l),vs(a.l,old.l),'users',volume],['Plan achievement',pct(a.l/plan),sign(a.l-plan)+num(a.l-plan)+' leads vs plan','target'],['Projected leads',num(a.l/plan*budget),pct(a.l/plan)+' of monthly goal','trending-up'],['Priority audience',pct(mix),points(mix-.50)+' vs 50% goal','focus']])+
 grid(plot('Lead pace',labels,[['Registered',cum(volume),blues[1],'area'],['Plan',cum(bench),'#a7b6cf','base'],['Projection',cum(bench).map((v,i)=>i>=cut-1?v*a.l/plan:null),blues[2],'dash']],num,'Current actual-to-plan ratio applied to the remaining schedule.', '',{cut:cut-1,end:true}),audience,'split')+
 tip('Mid-market and enterprise together account for <b>'+num(a.personas[2]+a.personas[3])+'</b> registrations. Full-month lead goal <b>'+num(budget)+'</b>.')+comparison+weekTrend(0,6,'Seven-day channel outcomes')
}



function messages(){
 const stages=[...new Set(D.templates.map(t=>t[1]))];
 const data=D.messages.filter(x=>within(x[0])&&(!tab||D.templates[x[1]][1]===stages[tab-1]));
 function totals(rows){
  const [s,d,r,c]=seq(4).map(i=>sum(rows,i+4));
  return {s,d,r,c,delivery:ratio(d,s),read:ratio(r,d),click:ratio(c,d)}
 }
 const a=totals(data),daily=seq(cut).map(i=>totals(data.filter(x=>x[2]===i)));
 const list=D.templates.map(([name,stage,audience,text,cta],i)=>({name,stage,audience,text,cta,i,...totals(data.filter(x=>x[1]===i))})).filter(v=>v.s);
 function preview(t){
  const variants=[0,1].map(arm=>totals(data.filter(x=>x[1]===t.i&&x[3]===arm)));
  show(t.name,`<p>${t.stage} · ${t.audience}</p><div class="bubble">${t.text}<strong>${t.cta}</strong></div>`+facts([['Sent',num(t.s)],['Delivered',num(t.d)],['Read',num(t.r)],['Clicked',num(t.c)]])+`<h3>CTA comparison</h3><p>Clicks as a share of delivered messages</p>`+facts(variants.map((u,i)=>[(i?'B · ':'A · ')+(i?D.variants[t.i]:t.cta),pct(u.click)]))+tip('Synthetic variants split message volume evenly. Rates are descriptive.'))
 }
 const listTable=table('Template performance',['Template','Stage','Sent','Delivered','Delivery','Read rate','Click rate','Clicks'],list.map(v=>[v.name,v.stage,v.s,v.d,v.delivery,v.read,v.click,v.c]),[null,null,num,num,pct,pct,pct,num],'Choose a template to compare calls to action.',r=>preview(list.find(t=>t.name===r[0])));
 const cards=kpis([['Messages sent',num(a.s),num(a.s-a.d)+' undelivered','send',daily.map(v=>v.s)],['Delivery rate',pct(a.delivery),num(a.d)+' delivered','circle-check',daily.map(v=>v.delivery)],['Read rate',pct(a.read),num(a.r)+' read','mail',daily.map(v=>v.read)],['Click rate',pct(a.click),num(a.c)+' clicks','mouse-pointer-click',daily.map(v=>v.click)]]);
 const select=subTabs(['All',...stages]);
 if(V.id==='library')return intro('Template intelligence','Select a message to inspect both variants and delivery outcomes.')+select+`<div class="library">${list.map(t=>button(`<span class="key">${icon('message-square')}${t.stage}</span><strong>${t.name}</strong><span>${t.text}</span><small>${pct(t.read)} read · ${pct(t.click)} clicked ${icon('arrow-up-right')}</small>`,()=>preview(t),'template')).join('')}</div>`+listTable;
 if(V.id==='journeys')return intro('Customer journeys','Campaign stages group messages by purpose. Counts represent sends, not unique people.')+select+cards+grid(block('Message progression',ranked([['Sent',a.s],['Delivered',a.d],['Read',a.r],['Clicked',a.c]])),block('Audience & template',list.slice(0,4).map(t=>button(`<span>${t.name}<small>${t.audience} · ${num(t.s)} sent</small></span>${icon('arrow-right')}`,()=>preview(t),'option')).join('')))+listTable;
 const weakest=list.slice().sort((a,b)=>a.delivery-b.delivery)[0];
 const signals=list.map(t=>{
   const by=data.filter(x=>x[1]===t.i),recent=totals(by.filter(x=>x[2]>=cut-7)),prior=totals(by.filter(x=>x[2]>=cut-14&&x[2]<cut-7));
   const diff=prior.s>=500?recent.delivery-prior.delivery:0;
   return [t.name,prior.delivery,recent.delivery,diff,recent.s-recent.d,recent.s];
 }).filter(x=>x[5]>=500&&Math.abs(x[3])>=.02).sort((a,b)=>a[3]-b[3]);
 const alerts=cut<14?tip('Delivery changes need two complete weeks. Advance to day 14 to compare.') :signals.length?table('Delivery changes to review',['Template','Prior 7 days','Latest 7 days','Change','Undelivered','Sent'],signals,[null,pct,pct,points,num,num],'At least 500 sends per window and a change of 2 percentage points or more across equal seven-day windows.',r=>preview(list.find(v=>v.name===r[0]))):tip('No delivery changes of 2 percentage points or more in the latest seven days for templates with at least 500 sends.');
 return intro('Messaging overview','Delivery, reads and clicks across the customer lifecycle.',link('Browse templates','library'))+cards+
 grid(plot('Engagement trends',labels.slice(0,cut),[['Delivery',daily.map(v=>v.delivery),blues[2]],['Read',daily.map(v=>v.read),blues[0]],['Click',daily.map(v=>v.click),blues[1]]],pct,'Read and click rates use delivered messages.'),block('Click rate by stage',ranked(stages.map(k=>[k,totals(data.filter(x=>D.templates[x[1]][1]===k)).click]),pct)+tip(weakest.name+' has the lowest delivery rate at '+pct(weakest.delivery)+'. Review '+num(weakest.s-weakest.d)+' undelivered sends.')),'split')+alerts+listTable
}
function render(top=true){
 if(sheet.open)sheet.close();
 plots.forEach(p=>p.chart.dispose());plots=[];tables=[];acts=[];prepare();
 document.documentElement.style.setProperty('--accent',V.color);
 document.title=V.title+' · '+V.name+' · Revenue Analytics';
 drawNav();
 const views={overview:home,drivers,forecasting:forecasts,referral:referrals,allocation,funnel,performance};
 const view=V.dept?[null,success,marketing,messages][V.dept]:views[V.id];
 $('#page').dataset.period=stamp()+' · Synthetic data';
 $('#page').innerHTML=machine()+view()+`<footer>Portfolio edition · Synthetic data <span>${scope} · ${stamp()}</span></footer>`;
 tables.forEach((t,i)=>update(i));plots.forEach((p,i)=>p.chart=paint($('#plot'+i),p));
 wireTools();scenario();lift();if(top)window.scrollTo({top:0,behavior:'instant'})
}
Promise.all(['enterprise','timeline'].map(k=>fetch('./'+k+'.txt').then(r=>r.json()))).then(([payload,snapshots])=>{
 if(!payload.synthetic||!snapshots.synthetic)throw Error('Expected synthetic snapshot');baseData=payload;T=snapshots;route()
}).catch(e=>{console.error(e);$('#page').textContent='The local portfolio could not load. Refresh to retry.'});



// Time Machine. Replay controls operate on the same immutable frame for all departments.
let T,baseData,month,cut,comparison,frame,margin=80,shift=15;
const stops=[7,14,21,25],benchNames=['Plan to date','Prior month','Regional average','Company average'];
const mon=m=>new Date(m+'-01T12:00Z').toLocaleString('en-US',{month:'short',timeZone:'UTC'});
const monthName=m=>mon(m)+' '+m.slice(0,4),stamp=()=>mon(month)+' 1–'+cut+', '+month.slice(0,4);
const pastSix=()=>Object.keys(T.archive).filter(m=>m<month).sort().slice(-6);
function setFrame(){
 frame=T.frames[month+'-'+cut];
 D={...baseData,...frame,models:seq(5).map(r=>({model:T.archive[month][cut][r].model,history:pastSix().map(m=>T.archive[m][cut][r])})),
 messages:(T.messages[month]||baseData.messages).filter(x=>x[2]<cut)};
 [B,A]=D.periods
}
function moveTime(m,d){
 month=m;cut=d;history.pushState({},'',url(V.id));render(false)
}
function machine(){
 const current=month===T.dates.at(-1);
 return `<div class="machine"><div class="timeHead">${icon('clock')}Time Machine</div>
 <select id="period" aria-label="Replay month">${T.dates.slice().reverse().map(m=>`<option value="${m}" ${month===m?'selected':''}>${monthName(m)}</option>`).join('')}</select>
 <div class="ticks">${stops.map(d=>button('Day '+d,()=>moveTime(month,d),'tick','aria-pressed="'+(d===cut)+'"')).join('')}</div>
 ${current?button('Replay March '+icon('rotate-ccw'),()=>moveTime(T.dates.at(-2),7),'link rewind'):button('Reveal close '+icon('arrow-right'),reveal,'link rewind')}
 <div class="extras">${button(icon('layers')+'Saved views',savedViews,'plain')}${button(icon('info')+'Metrics',inspectMetrics,'plain')}</div></div>`
}
function reveal(){
 const r=T.archive[month][cut][region],actual=r.actual;
 if(!actual)return;
 const e=v=>pct(Math.abs(v/actual-1));
 const checkpoint=T.archive[month][25][region].model.actual;
 const expected=cut===25?checkpoint:r.model.daily[24].forecast;
 const early=checkpoint-expected,late=(actual-checkpoint)-(r.forecast-expected);
 const diagnostic='<h3>Where the forecast missed</h3>'+facts([...(cut===25?[]:[['Through day 25',dif(early)]]),['Day 26 to close',dif(late)],['Total actual − forecast',dif(actual-r.forecast)]])+
 '<p>Positive differences mean sales came in above the day '+cut+' forecast. The last interval includes payday from day 27.</p>';
 show(monthName(month)+' · Final result',summary(money(actual),scope+' · sales GMV')+
 facts([['Day '+cut+' forecast',money(r.forecast)],['Close − forecast',dif(actual-r.forecast)],['Forecast error',e(r.forecast)],['Straight-line error',e(r.baseline)],['Without payday',e(r.plain)],['Target achieved',pct(actual/quota)]])+
 diagnostic+'<h3>Forecast minus final GMV</h3>'+ranked(stops.map(d=>['Day '+d,T.archive[month][d][region].forecast-actual,()=>{sheet.close();moveTime(month,d)}]),dif)+
 tip('Positive values mean an overestimate. Select a day to return to the information available then.'))
}
const storeKey='portfolio.views.2';
function savedViews(){
 let items=[];
 try{items=JSON.parse(localStorage.getItem(storeKey)||'[]').filter(x=>x&&all.some(v=>v.id===x.id)&&T.dates.includes(x.month)&&stops.includes(x.cut)&&seq(5).includes(x.region)&&seq(4).includes(x.comparison))}catch{}
 const save=items=>{try{localStorage.setItem(storeKey,JSON.stringify(items));savedViews()}catch{show('Saved views',tip('Browser storage is unavailable. Bookmark this view using its URL.'))}};
 const item={id:V.id,month,cut,region,comparison,tab,metric,mode,margin,shift,scenario:$$('[data-sim]').map(s=>+s.value),move:$('#move')?.value};
 const key=JSON.stringify(item);
 show('Saved views',tip('Saved on this device with the reporting date, region, active tab, team benchmark and scenario controls.')+
 (items.some(x=>JSON.stringify(x)===key)?'<p>Current view saved</p>':button('Save current view',()=>save([item,...items].slice(0,20)),'btn primary'))+
 items.map((x,i)=>`<div class="saved">${button(`<span>${all.find(v=>v.id===x.id).title}<small>${monthName(x.month)} · day ${x.cut} · ${D.regions[x.region]||'All regions'} · ${benchNames[x.comparison]}</small></span>`,()=>{
 ({month,cut,region,comparison}=x);navigate(x.id);
 tab=seq(20).includes(x.tab)?x.tab:0;metric=seq(4).includes(x.metric)?x.metric:0;mode=seq(3).includes(x.mode)?x.mode:0;
 if(Number.isFinite(x.margin))margin=x.margin;if(Number.isFinite(x.shift))shift=x.shift;render(false);
 if(Array.isArray(x.scenario))$$('[data-sim]').forEach((s,i)=>s.value=x.scenario[i]||0);
 if($('#move')&&x.move!=null)$('#move').value=x.move;
 scenario();lift()
 },'option')}${tiny('x','Remove saved view',()=>save(items.filter((_,j)=>j!==i)))} </div>`).join(''))
}
function inspectMetrics(){
 const L=ledger(),a=client(D.cs.filter(r=>within(Math.floor(r[0]/6))));
 const groups=[
 [['Sales GMV',money(actual.g),num(actual.o)+' orders paid during the period, including customers who registered earlier.'],
 ['Lead conversion',pct(actual.conv),num(actual.p)+' paid from '+num(actual.l)+' registrations in this period. Newer leads have had less time to pay.'],
 ['7-day conversion',pct(actual.c7),num(actual.paid7)+' paid within seven days ÷ '+num(actual.mature)+' registrations with a full seven days observed.'],
 ['Plan to date',money(planToDate),money(quota)+' monthly target × '+pct(planToDate/quota)+' scheduled through day '+cut+'.'],
 ['Forecast',money(model.forecast),'Paid GMV plus expected sales from existing and incoming leads. Weekdays, lead age and month-end payday effects are estimated from prior observations.']],
 [['Renewal revenue',money(a.renew),'Value retained on contracts due through the cutoff, after downgrades and before expansion.'],
 ['MRR',money(L[7]/6),'Active six-month subscription value ÷ 6. ARR is 12 times this monthly run rate.'],
 ['NRR',pct((L[1]-L[5]-L[6]+L[3])/L[1]),'Opening recurring revenue less churn and contraction plus expansion, divided by opening revenue. Excludes reactivations and new contracts. GRR also excludes expansion.'],
 ['Due cohort NRR',pct(a.nrr),'Renewed value including expansion ÷ contract value due. Only contracts with a decision enter this rate.']],
 [['CAC','Spend ÷ paid','Spend for registrations through the cutoff divided by customers from those registrations who paid by then.'],
 ['Return on spend','GMV ÷ spend','Uses only sales from those registrations. Late payments can improve this figure.'],
 ['Payback','Months','CAC divided by estimated monthly gross profit per customer. The gross margin is adjustable.']],
 [['Delivery','Delivered ÷ sent','Includes each send, even if a recipient received multiple messages.'],
 ['Read & click rates','Per delivery','Read or clicked messages divided by successfully delivered messages.'],
 ['Delivery watch','7 vs 7 days','Flags changes of at least two percentage points with 500 or more sends in both windows.']]
 ];
 show('Metric inspector',tip(V.name+' · '+scope+' · '+stamp())+groups[V.dept].map(([k,v,d])=>facts([[k,v]])+'<p>'+d+'</p>').join('')+'<h3>Reading the tables</h3><p>Blue bars show relative size. Signed differences use green for favorable and pink for adverse. Arrows compare rates with the pooled rate. Within 0.5 percentage points is neutral, as are differences below 5% for CAC and return. Lower CAC is favorable. Achievement compares with scheduled progress. Rates with fewer than 100 observations stay unmarked.</p>')
}
function wireTools(){
 $('#period').onchange=e=>moveTime(e.target.value,cut);
 if($('#benchmark'))$('#benchmark').onchange=e=>{comparison=+e.target.value;history.replaceState({},'',url(V.id));render(false)};
 if($('#margin')){for(const k of ['margin','shift'])$('#'+k).oninput=()=>{margin=+$('#margin').value;shift=+$('#shift').value;calculateSpend()};calculateSpend()}
}



// The reference is fixed before search and sorting. Filtering visible rows never moves the benchmark.
function teamComparison(){
 const data=teams.map(t=>{
  const ref=[t.target*planToDate/quota,sum(B.mix.filter(x=>Math.floor(x[0]/10)===t.i),6),sum(A.mix.filter(x=>Math.floor(x[0]/60)===Math.floor(t.i/6)),6)/6,sum(A.mix,6)/24][comparison];
  return [t.name,t.g,ref,t.g-ref,t.g/t.target,t.o,t.price,t.c7]
 }).sort((a,b)=>b[1]-a[1]);
 const selector=`<label class="bench">Compare GMV to <select id="benchmark" aria-label="GMV benchmark">${benchNames.map((n,i)=>`<option value="${i}" ${i===comparison?'selected':''}>${n}</option>`).join('')}</select></label>`;
 return table('Sales by team',['Team','GMV','Benchmark','Variance','Achievement','Orders','Avg. order','7-day conversion'],data,[null,money,money,colGap,pct,num,money,pct],
 selector+' <span>Lines show same-day GMV by month. Achievement uses the monthly target.</span>',r=>teamSheet(teams.find(t=>t.name===r[0])))
}
function trendTeam(name){
 const t=teams.find(x=>x.name===name),g=m=>sum(m.mix.filter(x=>Math.floor(x[0]/10)===t.i),6);
 const trend=[g(T.frames[T.dates[0]+'-'+cut].periods[0]),...T.dates.filter(m=>m<=month).map(m=>g(T.frames[m+'-'+cut].periods[1]))];
 return `<span class="micro" title="GMV through day ${cut} · oldest first · ${trend.map(money).join(' → ')}">${spark(trend,'team'+t.i)}</span>`
}
function cell(t,j,v,txt,row){
 if(!row||typeof v!=='number'||!Number.isFinite(v))return txt;
 const h=t.headers[j],head=k=>t.headers.indexOf(k);
 const chip=(diff,desc,symbol=true)=>`<span class="chip ${tone(diff)}" title="${esc(desc)}">${symbol?(diff>0?'↑ ':diff<0?'↓ ':'≈ '):''}${txt}</span>`;
 const max=()=>Math.max(1,...t.rows.map(r=>Math.abs(r[j]||0)));
 if(h==='Variance')return `<span class="variance">${txt}<i><em style="${v<0?'right':'left'}:50%;width:${Math.abs(v)/max()*50}%;background:var(--${v<0?'down':'up'})"></em></i></span>`;
 if(h==='GMV'&&t.name==='Sales by team')return trendTeam(row[0])+txt;
 if(['Change','Order impact','Price impact'].includes(h))return chip(v,'Signed change',false);
 if(h==='Model error'){const gain=row[t.headers.indexOf('Pace error')]-v;return chip(gain,'Improvement over straight line · '+points(gain),false)}
 if(h==='Account retention'&&t.name==='Subscriber cohorts')return txt;
 if(h==='Achievement')return chip(v-planToDate/quota,points(v-planToDate/quota)+' against scheduled attainment of '+pct(planToDate/quota));
 if(['GMV','Sales GMV','Leads','Sent','Lead share','GMV share','Due','Cohort paid','Active MRR','New MRR','Exposure','Opening MRR','Final spend'].includes(h))
  return `<span class="dataBar" style="--width:${100*v/max()}%">${txt}</span>`;
 const base={'Conversion':'Leads','Lead to paid':'Leads','Booking':'Leads','7-day conversion':'7-day base','Retention':'Due','Delivery':'Sent','CAC':'Cohort paid','GMV / cost':'Cost','Click rate':'Delivered','Read rate':'Delivered','Account retention':'Started'}[h];
 const weight=head(base);
 const weightFor=r=>h==='7-day conversion'&&weight===-1?(t.name==='Sales by team'?teams:channels()).find(x=>x.name===r[0])?.mature:r[weight];
 if(!base||!weightFor(row)||t.rows.length<2)return txt;
 const n=weightFor(row);
 if(n<(h==='CAC'?10:h==='GMV / cost'?1:100))return `<span title="Small base · ${n}">${txt}</span>`;
 const ref=sum(t.rows,r=>(r[j]||0)*weightFor(r))/sum(t.rows,weightFor),gap=v-ref,rate=t.formats[j]===pct;
 const near=Math.abs(gap)<(rate?.005:ref*.05);
 return chip(near?0:(h==='CAC'?-gap:gap),'Pooled '+h+' · '+t.formats[j](ref)+' · '+(rate?points(gap):deltaText(change(v,ref)))+(h==='CAC'?' · lower is better':''))
}
const deltaText=v=>sign(v)+pct(v);
function auditTiming(){
 const h=pastSix(),rows=stops.map(d=>{
  const cases=h.map(m=>T.archive[m][d][region]);
  const mean=k=>sum(cases,r=>Math.abs(r[k]/r.actual-1))/cases.length;
  const bias=sum(cases,r=>r.forecast/r.actual-1)/cases.length;
  const worst=cases.slice().sort((a,b)=>Math.abs(b.forecast/b.actual-1)-Math.abs(a.forecast/a.actual-1))[0];
  return ['Day '+d,mean('forecast'),mean('baseline'),mean('plain'),bias,monthName(worst.month),worst.forecast/worst.actual-1]
 });
 const now=T.archive[month][cut][region],series=stops.filter(d=>d<=cut);
 return grid(block('Forecast revisions',facts(series.map((d,i)=>{
  const f=T.archive[month][d][region].forecast,prior=i?T.archive[month][series[i-1]][region].forecast:null;
  return ['Day '+d,short(f)+(i?'  ·  '+dif(f-prior):'  ·  First call')]
 })), '', 'Historical calls through the selected day'),
 block('What payday changes',summary(dif(model.forecast-now.plain),'vs the same model with no payday uplift')+facts([['Without uplift',money(now.plain)],['Straight-line pace',money(now.baseline)],['Payday factor',mult(model.payday.factor)]])))+
 table('When can we trust the forecast?',['Cutoff','Model error','Pace error','Error without payday','Bias','Worst month','Worst miss'],rows,[null,pct,pct,pct,deltaText,null,deltaText],'Six preceding closed months. Errors are mean absolute percentages. Positive bias means overforecasting. Highlighted model errors compare with straight-line pace.')
}
function persistence(){
 const records=Object.keys(T.validation).sort().filter(m=>m<month).map(m=>T.validation[m][region]).filter(Boolean).slice(-6);
 const shrink=Math.min(1,Math.max(0,ratio(sum(records,2),sum(records,1))||0));
 return {records,shrink}
}
function cohortBridge(){
 const l=channels(),p=channels(prev);
 return table('Revenue quality',['Source','Current leads GMV','Older leads GMV','7-day base','7-day conversion','7-day GMV / lead','Change'],l.map((s,i)=>{
  const val=ratio(s.d7,s.mature),old=ratio(p[i].d7,p[i].mature);
  return [s.name,s.c,s.g-s.c,s.mature,s.c7,val,val!=null&&old!=null&&Math.min(s.mature,p[i].mature)>=100?val-old:null]
 }),[null,money,money,num,pct,money,colGap],'Payment GMV split by registration month. Last column compares seven-day GMV per mature lead with the prior month. Both bases must reach 100.')
}
function watch(){
 const rows=teams.map(t=>[t,t.g-planToDate*t.target/quota]).sort((a,b)=>a[1]-b[1]);
 const weak=teams.filter(x=>x.mature>=100).sort((a,b)=>a.c7-b.c7)[0];
 const [low,gap]=rows[0];
 return [[low.name+(gap<0?' · largest shortfall':' · smallest surplus'),dif(gap)+' against the scheduled target',()=>teamSheet(low)],
 [weak?weak.name+' · lowest 7-day conversion':'Waiting for mature leads',weak?pct(weak.c7)+' vs '+pct(actual.c7)+' across '+scope.toLowerCase()+' · '+num(weak.mature)+' leads':'Minimum 100 per team',()=>weak?teamSheet(weak):navigate('funnel')],
 ['Revenue from earlier registrations',short(actual.g-actual.c)+' · '+pct((actual.g-actual.c)/actual.g)+' of sales GMV',()=>navigate('drivers')]].map(([a,b,fn])=>button(`<span>${String(a)}<small>${String(b)}</small></span>`+icon('arrow-right'),fn,'option')).join('')
}


// Monetary ledger is denominated in six-month contracts. Net movements reconcile before rounding.
function ledger(data=frame.ledger){
 const group=data.filter(x=>within(Math.floor(x[0]/10)));
 return seq(18).map(i=>sum(group,i))
}
function subscription(){
 const x=ledger(),net=x[7]-x[1],gross=(x[1]-x[5]-x[6])/x[1],nrr=gross+x[3]/x[1];
 const moves=['New sales','Expansion','Reactivation','Contraction','Churn'].map((k,i)=>[k,x[i+2]/6*(i>2?-1:1)]);
 const past=Object.keys(T.monthly).filter(m=>m<month);
 const series=[...past.map(m=>ledger(T.monthly[m])),x];
 return grid(block('Monthly recurring revenue',summary(short(x[7]/6),'Closing MRR · '+short(x[7]*2)+' annualized')+
 facts([['Opening MRR',money(x[1]/6)]])+ranked(moves,dif)+facts([['Net movement',dif(net/6),tone(net)]]),tiny('info','Inspect subscriptions',inspectMetrics),'Six-month subscriptions · monthly equivalents'),
 block('Retention & exposure',summary(pct(nrr),'Net revenue retention · opening portfolio')+
 facts([['Gross revenue retention',pct(gross)],['Active subscriptions',num(x[9])],['Due in the next month',num(x[15])],['Low-activity accounts due',num(x[13])],['MRR at risk',money(x[14]/6)]])+tip('Exposure covers active subscriptions due through day '+cut+' next month. Low activity flags risk. No losses are assumed.')))+
 (past.length?plot('Recurring revenue history',[...past.map(monthName),mon(month)+' MTD'],[['Closing MRR',series.map(r=>r[7]/6),blues[2],'area'],['Opening MRR',series.map(r=>r[1]/6),blues[0],'base']],short,'Completed month ends and the current snapshot. New subscriptions come directly from paid sales orders.'):'')
}
function cohorts(){
 const rows=T.months.filter(m=>m<=month).map((m,i)=>{
  const g=frame.cohorts.filter((_,r)=>within(r)).map(a=>a[i]),[start,active,initial,now]=seq(4).map(j=>sum(g,j));
  return [monthName(m),T.months.indexOf(month)-i,start,active,active/start,initial/6,now/6,now/initial]
 }).reverse();
 const bySource=D.sources.map((name,i)=>{
  const v=ledger(frame.ledger.filter(x=>x[0]%10===i));
  return [name,v[9],v[15],v[13],v[14]/6,ratio(v[14],v[17])]
 });
 return table('Renewal risk by acquisition source',['Channel','Active','Due next','Low activity','Exposure','At risk share'],bySource.sort((a,b)=>b[4]-a[4]),[null,num,num,num,money,pct],'Exposure is monthly recurring value from low-activity accounts due by day '+cut+' next month. Share uses all MRR due in that window.')+
 table('Subscriber cohorts',['First payment','Age (mo)','Started','Active','Account retention','Opening MRR','Active MRR','Value retained'],rows,[null,num,num,num,pct,money,money,pct],'Age in calendar months. Contracts first renew after six months. Active totals include reactivations. Compare groups at similar ages.')
}
let spendRows=[];
function economics(selected){
 spendRows=selected;
 return grid(block('Acquisition economics',`<div class="sliders"><label>Gross margin<output></output><input id="margin" type="range" min="40" max="95" step="5" value="${margin}"></label></div><div id="unit"></div>`,tiny('info','How unit economics work',inspectMetrics),'Gross profit over up to six terms · 36 months'),
 block('Budget simulator',`<div class="sliders"><label>Maximum change per channel<output></output><input id="shift" type="range" min="0" max="20" value="${shift}"></label></div><div id="budgetResult"></div>`,'','Fixed total spend · organic and direct costs stay fixed'))+
 block('Channel scenarios','<div id="unitTable"></div>','','LTV estimates gross profit using observed renewal rates, flat prices and six-month terms. CAC uses paid customers from this registration cohort. Recent cohorts are still converting.')
}
function calculateSpend(){
 const rows=spendRows,history=Object.keys(T.monthly).filter(m=>m<month).flatMap(m=>T.monthly[m]).concat(frame.ledger);
 const unit=rows.map(s=>{
  const x=ledger(history.filter(r=>r[0]%10===s.i)),survival=ratio(x[16],x[11]),monthly=ratio(s.c,s.p)*margin/600;
  const ltv=survival==null||!monthly?null:monthly*6*sum(seq(6).map(k=>survival**k));
  const cap=[3,5].includes(s.i)?0:shift/100;
  return {...s,ltv,survival,months:ratio(s.cac,monthly),next:s.cost,low:Math.ceil(s.cost*(1-cap)),high:Math.floor(s.cost*(1+cap))}
 });
 const forecast=(s,c)=>s.c*Math.pow(c/s.cost,.8);
 // Concave response. Solve for a common marginal return subject to the per-channel bounds.
 let lo=0,hi=1e5;
 const plan=(s,k)=>Math.min(s.high,Math.max(s.low,s.cost*Math.pow(.8*s.roas/k,5)));
 const budget=sum(unit,'cost');
 for(let i=0;i<70;i++){const mid=(lo+hi)/2;if(sum(unit,s=>plan(s,mid))>budget)lo=mid;else hi=mid}
 unit.forEach(s=>s.next=Math.floor(plan(s,hi)));
 let left=budget-sum(unit,'next');
 for(const s of unit.slice().sort((a,b)=>b.roas-a.roas)){const inc=Math.min(left,s.high-s.next);s.next+=inc;left-=inc}
 const gain=()=>sum(unit,s=>forecast(s,s.next)-s.c);
 if(left||gain()<0)unit.forEach(s=>s.next=s.cost);
 const gross=sum(unit,'c')*margin/100,profit=sum(unit,s=>s.ltv*s.p),transfers=sum(unit,s=>Math.max(0,s.next-s.cost));
 for(const k of ['margin','shift'])$('#'+k).previousElementSibling.textContent=$('#'+k).value+'%';
 $('#unit').innerHTML=facts([['Blended LTV / CAC',profit?mult(profit/budget):'—'],['CAC payback',gross?(6*budget/gross).toFixed(1)+' months':'—'],['First-term gross profit',money(gross)],['After acquisition spend',money(gross-budget),tone(gross-budget)]]);
 $('#budgetResult').innerHTML=facts([['Spend held constant',money(budget)],['Spend reallocated',money(transfers)],['Modeled GMV change',dif(gain()),tone(gain())],['Gross profit change',dif(gain()*margin/100),tone(gain())]]);
 const col=['Channel','Renewal rate','CAC','Est. LTV','LTV / CAC','Payback','Current','Change','Final spend'];
 $('#unitTable').innerHTML=`<div class="scroll"><table><thead><tr>${col.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${unit.map(s=>`<tr>${[s.name,pct(s.survival),s.p?money(s.cac):'—',s.ltv?money(s.ltv):'—',s.ltv?mult(s.ltv/s.cac):'—',s.months?s.months.toFixed(1)+' mo':'—',money(s.cost),sign(s.next-s.cost)+money(s.next-s.cost),money(s.next)].map((x,i)=>'<td class="'+(i===7?tone(s.next-s.cost):'')+'">'+x+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`+
 tip((unit.length===1?'Select multiple channels to reallocate spend. ':'')+'Renewal rates pool observed decisions since Oct 2024 through this cutoff. The simulator maximizes modeled GMV assuming a 1% increase in spend yields about 0.8% more GMV. Validate with a controlled test before moving budget.')
}
