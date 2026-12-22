
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const light=window.portfolioHome;
if(!light.synthetic)throw Error('Synthetic portfolio data required');
const money=v=>(v<0?'−':'')+'$'+Math.round(Math.abs(v)).toLocaleString('en-US');
const num=v=>Math.round(v).toLocaleString('en-US');
const usd=v=>(v<0?'−':'')+'$'+(Math.abs(v)>=1e6?(Math.abs(v)/1e6).toFixed(2)+'M':Math.abs(v)>=1e3?(Math.abs(v)/1e3).toFixed(1)+'K':num(Math.abs(v)));
const signed=v=>(v>0?'+':'')+usd(v),pct=v=>(v*100).toFixed(1)+'%';
const sum=a=>a.reduce((s,v)=>s+v,0);
function cumulative(a){let total=0;return a.map(v=>total+=v)}
const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${symbols[{up:'arrow-up-right',right:'arrow-right'}[k]||k]||symbols.activity}</svg>`;
const links=(s,id,dept='cc',args='')=>`<a class="ra-link" href="workspace.html?department=${dept}${args}#${id}">${s} ${icon('up')}</a>`;
const svgBox=(s,body,view='0 0 280 88')=>`<svg role="img" aria-label="${s}" viewBox="${view}" preserveAspectRatio="none">${body}</svg>`;
const trace=(v,x,y)=>v.map((a,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(a).toFixed(1)).join(' ');
const daily=light.forecast.leadAware.daily,actual=cumulative(daily.slice(0,25).map(r=>r.dailyGmv)),plan=cumulative(light.plan);
const stages=['Leads','Booked','Attended','Paid'],cuts=[7,14,21,25],colors=['#8acbff','#9498ff','#5ddac4','#bd91ff','#ffb273','#fa8bb7'];
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let motionOn=!reduce.matches,replayTimer=null;
function motion(on){
 if(!on&&replayTimer){stopReplay();renderScene(0)}
 motionOn=on;document.body.classList.toggle('paused',!on);
 $('#motion').innerHTML=icon(on?'pause':'play');
 $('#motion').title=on?'Pause motion':'Play motion';$('#motion').setAttribute('aria-label',$('#motion').title);
 window.dispatchEvent(new Event('motionchange'))
}
motion(motionOn);$('#motion').onclick=()=>motion(!motionOn);reduce.onchange=e=>motion(!e.matches);
function menu(open){$('#menu').classList.toggle('open',open);$('#hamburger').setAttribute('aria-expanded',open);$('#hamburger').innerHTML=icon(open?'x':'menu')}
$('#hamburger').onclick=()=>menu(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger')&&$('#menu').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('#banked strong').textContent=usd(actual.at(-1));$('#projected strong').textContent=usd(daily.at(-1).forecast);
const scenes=[
 ['history','Time Machine','Revisit March at four points in time and see what the model knew.'],
 ['chart-spline','Revenue','Trace daily sales against the revenue plan.'],
 ['funnel','Acquisition','Follow each channel from registration to payment.'],
 ['refresh-cw','Retention','See how new and returning subscribers change recurring revenue.'],
 ['sliders-horizontal','Budget simulator','Test a new marketing mix while holding total spend fixed.']
];
const story=$('#explore'),stage=$('#demo'),rail=$('.switch');
let scene=-1,cut=14,showClose=false,channel=-1,shift=15,margin=80;
rail.innerHTML=scenes.map(([ic,name,desc],i)=>`<button data-scene="${i}" aria-controls="demo">${icon(ic)}<span>${name}<small>${desc}</small></span>${icon('chevron-right')}</button>`).join('');
function head(title,date){return `<div class="bar"><h3>${title}</h3><span>${icon('calendar-days')}${date}</span></div>`}
function stats(data){
 return `<div class="stats">${data.map(([k,v,c=''])=>`<div><small>${k}</small><strong class="${c}">${v}</strong></div>`).join('')}</div>`
}
const foot=(desc,a)=>`<div class="foot"><span>${desc}</span>${a}</div>`;
const legend=items=>'<div class="legend">'+items.map(([n,c,d])=>`<span><i style="--line:${c};border-top-style:${d?'dashed':'solid'}"></i>${n}</span>`).join('')+'</div>';
const closed=cumulative(light.history[light.close]);
const transition=(el,from,to,format=usd)=>{
 if(!motionOn||from===to){el.textContent=format(to);return}
 const start=performance.now();
 function step(t){
  if(!el.isConnected)return;
  const p=motionOn?Math.min(1,(t-start)/360):1;
  el.textContent=format(from+(to-from)*(1-(1-p)**3));
  if(p<1)requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
};
function stopReplay(){
 clearTimeout(replayTimer);replayTimer=null
}
function playNext(d){
 const old=cut;cut=d;showClose=false;
 replayTimer=setTimeout(()=>{
  if(scene!==0){stopReplay();return}
  if(cut<25)playNext(cuts[cuts.indexOf(cut)+1]);
  else{stopReplay();showClose=true;renderScene(0,document.activeElement.id==='replay'?'#replay':'')}
 },1850);
 renderScene(0,document.activeElement.id==='replay'?'#replay':'',old)
}
function timeView(){
 const call=light.calls[cut].at(-1).forecast,final=closed.at(-1);
 return head('Month-end forecast','Mar 2025')+
 stats([['Sales to date',usd(closed[cut-1])],['Forecast',usd(call),'lilac'],[showClose?'Forecast error':'Days remaining',showClose?pct(Math.abs(call/final-1)):closed.length-cut]])+
 legend([['Sales GMV','#7bbaff'],['Forecast','#baa1ff',true],...(showClose?[['Final sales','#5adebe']]:[])])+
 '<div class="plot" id="historyPlot"></div>'+
 `<div class="controls"><div class="tabs"><button id="replay" title="${replayTimer?'Pause replay':'Play March replay'}" aria-label="${replayTimer?'Pause replay':'Play March replay'}">${icon(replayTimer?'pause':'play')}</button>${cuts.map(d=>`<button data-day="${d}" aria-pressed="${d===cut}">Day ${d}</button>`).join('')}</div>
 <button class="reveal">${showClose?'Hide close':'Reveal close'} ${icon(showClose?'rotate-ccw':'arrow-right')}</button></div>`+
 foot(showClose?money(final)+' close · '+signed(final-call)+' vs forecast':replayTimer?'Playing March · day '+cut:'Play March or select a day.',links('Open forecasting','forecasting','cc','&month='+light.close+'&day='+cut))
}
function revenueView(){
 const a=actual.at(-1),p=plan[24],gap=a-p;
 return head('Revenue vs plan','Apr 1–25, 2025')+
 stats([['Sales GMV',usd(a)],['Plan to date',usd(p)],['Variance',signed(gap),gap>=0?'mint':'rose']])+
 legend([['Sales GMV','#7bbaff'],['Plan','#a9b6c8',true],['Ahead','#5adebe'],['Behind','#fa8b99']])+
 '<div class="plot" id="salesPlot"></div>'+
 foot('Inspect any day to compare sales with plan.',links('Explore revenue','overview'))
}
function drawPlot(){
 const replay=scene===0,el=stage.querySelector('.plot');if(!el)return;
 const w=Math.max(245,el.clientWidth),h=el.clientHeight,thin=w<450;
 const source=replay?closed:actual,values=replay?light.calls[cut].map(r=>r.actual??r.forecast):plan.slice(0,25);
 const n=values.length,stop=replay?cut:n,month=replay?'Mar':'Apr';
 const l=thin?32:45,r=w-(thin?13:27),bottom=h-29,top=18;
 const max=replay?16000000:12000000;
 const x=i=>l+i/(n-1)*(r-l),y=v=>bottom-(bottom-top)*v/max;
 const path=(arr,start=0)=>trace(arr,i=>x(i+start),y);
 const line=(d,c,dashed=false)=>`<path d="${d}" stroke="${c}" stroke-width="${dashed?2.2:2.7}" fill="none" ${dashed?'stroke-dasharray="6 5"':''} stroke-linejoin="round"/>`;
 const data=source.slice(0,stop),i=stop-1,X=x(i),Y=y(data[i]),tipLabel=usd(data[i]);
 let html=`<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#568eff" stop-opacity=".28"/><stop offset="1" stop-color="#568eff" stop-opacity=".015"/></linearGradient><pattern id="slashes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0,0V6" stroke="#947aff" stroke-opacity=".115"/></pattern></defs>`;
 for(let j=0;j<=4;j++){
  const v=j*max/4;
  html+=`<path d="M${l},${y(v)}H${r}" stroke="#ffffff17" stroke-dasharray="2 4"/><text x="${l-7}" y="${y(v)+4}" text-anchor="end">$${v/1e6}${j?'M':''}</text>`
 }
 const ticks=thin?[0,Math.round(n/3)-1,Math.round(n*2/3)-1,n-1]:replay?[0,6,13,20,24,30]:[0,4,9,14,19,24];
 html+=ticks.map(i=>`<text x="${x(i)}" text-anchor="${i===n-1?'end':'middle'}" y="${h-6}">${month} ${i+1}</text>`).join('');
 if(replay){
  html+=`<rect x="${X}" y="${top}" width="${r-X}" height="${bottom-top}" fill="url(#slashes)"/><path d="M${X} ${top}V${bottom}" stroke="#96abc3" stroke-dasharray="3 4"/>
   <path d="${path(data)}V${bottom}H${l}Z" fill="url(#area)"/>`;
  if(showClose)html+=line(path(source.slice(i),i),'#5adebe');
  html+=line(path(values.slice(i),i),'#b79bff',true);
  const pin=x(n-1),cy=y(values.at(-1));
  html+=`<circle cx="${pin}" cy="${cy}" r="5" fill="#bfabff"/><circle cx="${pin}" cy="${cy}" r="11" fill="#b696ff33"/>`;
  if(showClose)html+=`<circle cx="${pin}" cy="${y(source.at(-1))}" r="4" fill="#5adebe"/>`;
  else html+=`<text class="end-label" x="${pin-10}" y="${cy-10}" text-anchor="end">${usd(values.at(-1))}</text>`
 }else{
  for(let j=1;j<n;j++){
   const a=data[j-1]-values[j-1],b=data[j]-values[j],f=a/(a-b);
   const point=(k,series)=>x(k)+','+y(series[k]);
   const fill=(verts,z)=>`<polygon points="${verts}" fill="${z>=0?'#49e1b4':'#ff8894'}" opacity=".48"/>`;
   if(a*b<0){
    const p=x(j-1+f)+','+y(data[j-1]*(1-f)+data[j]*f);
    for(const k of [j-1,j])html+=fill(point(k,data)+' '+point(k,values)+' '+p,k===j?b:a)
   }else html+=fill([point(j-1,data),point(j,data),point(j,values),point(j-1,values)].join(' '),b||a)
  }
  html+=line(path(values),'#bfc8db',true)
 }
 html+=line(path(data),'#77baff')+`<circle cx="${X}" cy="${Y}" r="11" fill="#509cff33"/><circle cx="${X}" cy="${Y}" r="5" fill="#8bcaff" stroke="#f5faff" stroke-width="1.5"/>`;
 const tagX=Math.min(X,r-114);
 if(replay)html+=`<rect x="${tagX-34}" y="${Y-41}" width="68" height="25" rx="6" fill="#243b63" stroke="#5483bb"/><text class="point" x="${tagX}" y="${Y-24}" text-anchor="middle">${tipLabel}</text>`;
 el.innerHTML=svgBox('Cumulative sales and '+(replay?'forecast':'plan'),html,`0 0 ${w} ${h}`)+'<div class="cursor" hidden></div><div class="inspect" hidden></div>';
 const box=el.querySelector('.inspect'),cursor=el.querySelector('.cursor');
 function inspect(j){
  const lead=replay&&j>=stop?'Forecast':'Sales GMV';
  const detail=replay?(j>=stop&&showClose?'Actual '+money(source[j]):''):'Plan '+money(values[j])+'<br>Gap '+signed(source[j]-values[j]);
  cursor.hidden=box.hidden=false;cursor.style.left=x(j)+'px';
  box.innerHTML=`<b>${month} ${j+1}</b><br>${lead} ${money(replay?values[j]:source[j])}${detail?'<br>'+detail:''}`;
  box.style.left=Math.max(0,Math.min(w-box.offsetWidth,x(j)>w/2?x(j)-box.offsetWidth-9:x(j)+9))+'px';
 }
 let at=i;
 el.tabIndex=0;el.setAttribute('aria-label','Inspect daily values with left and right arrows');box.setAttribute('aria-live','polite');
 el.onpointermove=el.onpointerdown=e=>inspect(at=Math.max(0,Math.min(n-1,Math.round((e.clientX-el.getBoundingClientRect().left-l)/(r-l)*(n-1)))));
 el.onpointerleave=el.onblur=()=>box.hidden=cursor.hidden=true;
 el.onkeydown=e=>{if(e.key==='Escape')box.hidden=cursor.hidden=true;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();inspect(at=Math.max(0,Math.min(n-1,at+(e.key==='ArrowLeft'?-1:1))))}}
}


function flowView(){
 const chosen=light.channels.filter((_,i)=>channel<0||channel===i),totals=stages.map((_,j)=>sum(chosen.map(c=>c.funnel[j])));
 const bands=chosen.map((s,i)=>{
  const col=colors[light.channels.indexOf(s)];
  const bounds=totals.map((total,j)=>{
   const half=30+62*Math.sqrt(total/totals[0]),prefix=sum(chosen.slice(0,i).map(v=>v.funnel[j]));
   return [100-half+2*half*prefix/total,100-half+2*half*(prefix+s.funnel[j])/total]
  });
  function edge(k){return bounds.map(([a,b],j)=>[j*200,k?b-.6:a+.6])}
  const path=points=>points.map(([x,y],i)=>i?`C${(x+points[i-1][0])/2} ${points[i-1][1]} ${(x+points[i-1][0])/2} ${y} ${x} ${y}`:`${x} ${y}`).join(' ');
  return `<path d="M${path(edge(0))}L${path(edge(1).reverse())}Z" fill="${col}" opacity=".84"><title>${s.name} · ${num(s.funnel[0])} leads</title></path>`
 }).join('');
 return head('Acquisition funnel','Apr 1–25, 2025')+
 `<div class="sources">${['All',...light.channels.map(s=>s.name)].map((s,i)=>`<button data-source="${i-1}" style="--c:${colors[i-1]||'#fff'}" aria-pressed="${channel===i-1}">${s}</button>`).join('')}</div>`+
 stats(stages.map((s,i)=>[s,num(totals[i])]))+
 '<div class="ribbons">'+svgBox('Channel mix at each stage, relative within stage',bands,'0 0 600 200')+'</div>'+
 foot(pct(totals[3]/totals[0])+' lead to paid · Bands show mix within each stage.',links('Open marketing','acquisition','marketing'))
}
function retentionView(){
 const [opening,...v]=light.movements,close=v.pop(),moves=v.map((x,i)=>x/6*(i<3?1:-1)),net=sum(moves);
 const names=['New sales','Expansion','Reactivation','Contraction','Churn'];
 const max=Math.max(...moves.map(Math.abs));
 return head('Recurring revenue','Apr 1–25, 2025')+
 stats([['Opening MRR',usd(opening/6)],['Net change',signed(net),net>=0?'mint':'rose'],['Closing MRR',usd(close/6)]])+
 '<div class="moves">'+moves.map((x,i)=>`<button data-move="${i}"><span>${names[i]}</span><span class="track"><b style="${x<0?'right':'left'}:50%;width:${Math.abs(x)/max*50}%;background:${x>0?'#5adebe':'#ff8d9f'}"></b></span><strong class="${x>0?'mint':'rose'}">${signed(x)}</strong></button>`).join('')+'</div>'+
 foot('<span id="detail">Select a movement to inspect its contribution.</span>',links('Open retention','success','ss'))
}
function budgetView(){
 return head('Marketing spend','Apr 1–25, 2025')+
 '<div id="values"></div><div id="mix"></div>'+
 `<div class="sliders"><label>Channel shift limit <b id="limit"></b><input type="range" min="0" max="20" step="1" value="${shift}" id="shift"></label>
 <label>Gross margin <b id="rate"></b><input type="range" min="40" max="95" step="5" value="${margin}" id="margin"></label></div>`+
 foot('Modeled change · Organic and direct costs fixed.',links('Explore economics','quality','marketing'))
}
function budget(){
 const rows=light.channels.map(({name,cost,sales},i)=>{
  const cap=[3,5].includes(i)?0:shift/100;
  return {name,cost,sales,roas:sales/cost,low:Math.ceil(cost*(1-cap)),high:Math.floor(cost*(1+cap))}
 });
 const total=sum(rows.map(s=>s.cost));
 const plan=(s,k)=>Math.min(s.high,Math.max(s.low,s.cost*Math.pow(.8*s.roas/k,5)));
 let lo=0,hi=1e5;
 for(let i=0;i<70;i++){const mid=(lo+hi)/2;if(sum(rows.map(s=>plan(s,mid)))>total)lo=mid;else hi=mid}
 rows.forEach(s=>s.next=Math.floor(plan(s,hi)));
 let left=total-sum(rows.map(s=>s.next));
 for(const s of rows.slice().sort((a,b)=>b.roas-a.roas)){const inc=Math.min(left,s.high-s.next);s.next+=inc;left-=inc}
 const gain=Math.max(0,sum(rows.map(s=>s.sales*(Math.pow(s.next/s.cost,.8)-1))));
 $('#limit').textContent=shift+'%';$('#rate').textContent=margin+'%';
 $('#values').innerHTML=stats([['Total spend',usd(total)],['GMV change',signed(gain),'mint'],['Gross profit Δ',signed(gain*margin/100),'mint']]);
 $('#mix').innerHTML=`<div class="share">${rows.map((s,i)=>`<span style="width:${s.next/total*100}%;background:${colors[i]}" title="${s.name} · ${money(s.next)}"></span>`).join('')}</div>
 <div class="legend">${rows.map((s,i)=>`<span style="--c:${colors[i]}">${s.name}<strong>${['Organic','Direct'].includes(s.name)?'Fixed':signed(s.next-s.cost)}</strong></span>`).join('')}</div>`
}
const panels=[timeView,revenueView,flowView,retentionView,budgetView];
function renderScene(i,focus='',from=null){
 const changed=scene!==i;scene=i;if(changed)stopReplay();
 $$('.switch button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 stage.innerHTML=panels[i]();stage.dataset.view=i;
 if(motionOn&&changed)stage.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
 if(i<2)drawPlot();
 if(i===0){
  $('#replay').onclick=()=>{if(replayTimer){stopReplay();renderScene(0,'#replay')}else playNext(7)};
  $$('[data-day]').forEach(b=>b.onclick=()=>{
   stopReplay();
   const prev=cut;cut=+b.dataset.day;renderScene(0,'[data-day="'+cut+'"]',prev)
  });
  $('.reveal').onclick=()=>{stopReplay();showClose=!showClose;renderScene(0,'.reveal')};
  if(from){
   if(motionOn)$('#historyPlot svg').animate([{opacity:.45},{opacity:1}],{duration:320});
   const figures=$$('.stats strong');
   transition(figures[0],closed[from-1],closed[cut-1]);transition(figures[1],light.calls[from].at(-1).forecast,light.calls[cut].at(-1).forecast)
  }
 }
 if(i===2)$$('[data-source]').forEach(b=>b.onclick=()=>{channel=+b.dataset.source;renderScene(2,'[data-source="'+channel+'"]')});
 if(i===3)$$('[data-move]').forEach((b,j)=>b.onclick=()=>{
   const v=light.movements[j+1]*(j<3?1:-1);
   $('#detail').textContent=b.firstElementChild.textContent+' · '+signed(v)+' over six months · '+(v>0?'+':'')+pct(v/light.movements[0])+' of opening MRR'
 });
 if(i===4){budget();$('#shift').oninput=$('#margin').oninput=()=>{shift=+$('#shift').value;margin=+$('#margin').value;budget()}}
 if(focus)$(focus)?.focus({preventScroll:true})
}
// Normal document scroll, with shorter manual tabs on phones and short displays.
function scrollRange(){return Math.max(0,story.offsetHeight-$('.sticky').offsetHeight)}
function rangeStart(){return scrollY+story.getBoundingClientRect().top-parseFloat(getComputedStyle($('.sticky')).top||0)}
let pending=false;
function onScroll(){
 pending=false;
 const range=scrollRange();
 if(range<40)return;
 const pos=(scrollY-rangeStart())/range;
 const i=Math.max(0,Math.min(4,Math.round(4*pos)));
 if(scene!==i)renderScene(i);
}
function queueScroll(){if(!pending){pending=true;requestAnimationFrame(onScroll)}}
$$('[data-scene]').forEach((b,i)=>{
 b.onclick=()=>{
  if(scrollRange()>40)scrollTo({top:rangeStart()+scrollRange()*i/4,behavior:'instant'});
  if(!motionOn||!document.startViewTransition){renderScene(i);return}
  document.startViewTransition(()=>renderScene(i))
 }
});
renderScene(0);
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',queueScroll);
new ResizeObserver(drawPlot).observe(stage);



function workspaces(){
 const p=trace(actual,i=>3+222*i/24,v=>76-v/actual.at(-1)*55);
 const a=svgBox('Cumulative sales GMV',`<defs><linearGradient id="salesfill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path fill="url(#salesfill)" d="${p}V80H3Z"/><path d="${p}" stroke="currentColor" stroke-width="2.5" fill="none"/><path d="M225 21L274 7" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><circle cx="225" cy="21" r="4" fill="currentColor"/>`);
 const b=svgBox('Daily renewals',light.renewals.map((x,i)=>{
  const h=x/Math.max(...light.renewals)*74;return `<rect x="${i*11.2}" y="${81-h}" width="7" height="${h}" fill="currentColor" opacity="${.38+h/130}" rx="2"/>`
 }).join(''));
 const volumes=stages.map((s,i)=>sum(light.channels.map(c=>c.funnel[i])));
 const c=svgBox('Marketing leads to paid customers',volumes.map((v,i)=>{
  const h=38*Math.sqrt(v/volumes[0]),e=38*Math.sqrt((volumes[i+1]||v)/volumes[0]);
  return `<path d="M${i*71} ${44-h}l66 ${h-e}v${e*2}l-66 ${h-e}Z" fill="currentColor" opacity="${1-i*.13}"/>`
 }).join(''));
 const d=light.messages.slice(0,3).map((v,i)=>`<div class="send">${['Sent','Delivered','Read'][i]}<i><b style="width:${100*v/light.messages[0]}%"></b></i><span>${i?pct(v/light.messages[0]):'100%'}</span></div>`).join('');
 const values=light.totals;
 $('#tiles').innerHTML=[
 ['cc','Sales','chart-no-axes-combined',money(values.sales),'Sales GMV',a,0],
 ['ss','Customer Success','users',money(values.renewals),'Renewal revenue',b,2],
 ['marketing','Marketing','megaphone',num(values.leads),'Marketing leads',c,3],
 ['whatsapp','Messaging','messages-square',num(values.sent),'Messages sent · share of sends',d,1]
 ].map(([id,name,ic,v,k,preview,index])=>`<a class="ra-tile" data-department="${id}" style="--ink:${colors[index]}" href="workspace.html?department=${id}"><h3>${icon(ic)} ${name} ${icon('up')}</h3><strong>${v}</strong><small>${k}</small><div class="mini">${preview}</div></a>`).join('')
}
workspaces();
const nodes=[
 ['database','Events','Synthetic events','A seeded generator builds sixteen months of leads, orders and targets. Each payment starts a six-month subscription.','Sales events','overview','cc'],
 ['shield-check','Validation','Reconciled totals','Build checks verify file hashes and reconcile sales totals across teams, representatives and payment dates. Subscription movements must balance to closing revenue.','Revenue drivers','drivers','cc'],
 ['code-2','Metrics','Cohort metrics','Sales follow payment dates. Conversion follows registration dates. The seven-day rate includes only leads with a complete observation window.','Conversion funnel','funnel','cc'],
 ['activity','Forecast','Lead-aware forecast','The model uses lead age, weekday patterns and the payday lift learned from prior months. Six historical closes test each forecast against straight-line pace.','Forecast audit','forecasting','cc'],
 ['layout-dashboard','Platform','Four workspaces','Sales, customer success, marketing and messaging share a reporting date and region. A single snapshot keeps the comparisons aligned.','Open platform','overview','cc']
];
const graph=$('#graph');
const positions=[[12,50],[37,50],[63,22],[63,78],[88,50]];
const wires=[[0,1],[1,2],[1,3],[2,4],[3,4]].map(([a,b],i)=>{
 const [x,y]=positions[a],[u,v]=positions[b],mid=(x+u)/2;
 const path=`M${x*8} ${y*3.4} C${mid*8} ${y*3.4} ${mid*8} ${v*3.4} ${u*8} ${v*3.4}`;
 return `<path d="${path}" fill="none" stroke="#41536d" stroke-width="1.4"/><path class="pulse" pathLength="100" stroke-dasharray="9 91" d="${path}" fill="none" stroke="#90caff" stroke-width="2.4" style="animation-delay:-${i*.56}s"/>`
}).join('');
graph.innerHTML=svgBox('Events flow through validation to metrics, forecasts and the platform',wires,'0 0 800 340')+nodes.map(([ic,name],i)=>`<button data-node="${i}" style="left:${positions[i][0]}%;top:${positions[i][1]}%">${icon(ic)}<span>${name}</span></button>`).join('');
function inspectNode(i){
 $$('[data-node]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 const [,,title,desc,label,id,dep]=nodes[i];
 $('#node').innerHTML=`<small>0${i+1} / 05</small><h3>${title}</h3><p>${desc}</p>${links(label,id,dep)}`
}
$$('[data-node]').forEach((el,i)=>el.onclick=()=>inspectNode(i));inspectNode(3);

