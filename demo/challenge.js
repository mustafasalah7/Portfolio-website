'use strict';
const dateLabel=s=>new Date(s+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const historical=Object.fromEntries(Object.entries(light.history).map(([m,cashUsd])=>[m,{cashUsd}]));
let resizeGame;
const replays=[];
function difficulty(d){
  $$('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cut===d)));
  replays.splice(0,replays.length,...light.difficulty[d]);
  challenge()
}
$$('[data-cut]').forEach(b=>b.onclick=()=>difficulty(+b.dataset.cut));
difficulty(25);
function challenge(round=0,wins=0,ties=0){
 resizeGame?.disconnect();
 const replay=replays[round];
 const game=$('#ra-game');
 if(!replay){game.innerHTML=links('Open Forecasting','forecasting');return}
 const series=historical[replay.month]||snapshot.data[replay.month].series.All;
 const actuals=cumulative(series.cashUsd), cutoff=replay.cut||25, banked=actuals[cutoff-1], final=actuals.length;
 if(Math.abs(actuals.at(-1)-replay.actual)>.01)throw Error('Replay and month-end amounts differ');
 const floor=Math.ceil(banked/100)*100,ceil=Math.ceil(banked*final/cutoff*1.38/5000)*5000;
 const initial=Math.round(banked*final/cutoff/100)*100;
 const shortMonth=new Date(replay.month+'-01T12:00Z').toLocaleDateString('en-US',{month:'short',timeZone:'UTC'});
 game.innerHTML=`<div class="ra-game-grid">
  <div class="ra-play">
   <div class="ra-caption"><b>Round ${round+1} / ${replays.length}</b> ${dateLabel(replay.month+'-'+String(cutoff).padStart(2,'0'))} · ${final-cutoff} days left</div>
   <div class="ra-banked">${money(banked)}</div>
   <p>GMV so far. Where will the month finish?</p>
   <div id="ra-entry">
    <label for="ra-guess">Your prediction <output for="ra-guess"></output></label>
    <input id="ra-guess" type="range" min="${floor}" max="${ceil}" step="100" value="${initial}">
    <p class="ra-hint">Starts at the current pace. Drag the dot or move the slider.</p>
    <button class="ra-cta" id="ra-reveal">Reveal the result ${icon('right')}</button>
   </div>
   <div id="ra-result" hidden aria-live="polite"></div>
  </div>
  <div class="ra-plot-side">
   <div class="ra-legend"><span>Actual GMV</span><span>Your prediction</span><span hidden>Model forecast</span></div>
   <div id="ra-plot"></div>
  </div>
 </div>
 <div class="ra-game-foot"><span>Historical replay · Synthetic data · Forecast made with data through day ${cutoff}</span>${links('Explore Forecasting','forecasting')}</div>`;
 const slider=$('#ra-guess'),box=$('#ra-plot'),result=$('#ra-result'),entry=$('#ra-entry');
 let revealed=false,drag=false;
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
 function draw(){
  const guess=+slider.value;
  $('#ra-entry output').textContent=money(guess);
  slider.setAttribute('aria-valuetext',money(guess));
  slider.style.setProperty('--pct',(100*(guess-floor)/(ceil-floor))+'%');
  const w=Math.max(260,box.clientWidth), h=Math.max(205,box.clientHeight);
  const x=i=>44+(w-67)*i/(final-1), y=v=>h-30-(h-55)*v/ceil;
  const X=x(cutoff-1),Y=y(banked),end=x(final-1),bottom=y(0);
  const ticks=w<420?[0,9,18,final-1]:[0,5,11,17,24,final-1];
  const path=trace(actuals.slice(0,cutoff),x,y);
  box.innerHTML=svgBox('Cumulative GMV and your month-end prediction of '+money(guess),`
   <defs><linearGradient id="playFill" x2="0" y2="1"><stop stop-color="#469aff" stop-opacity=".31"/><stop offset="1" stop-color="#469aff" stop-opacity="0"/></linearGradient></defs>
   <rect x="${X}" y="14" width="${end-X}" height="${bottom-14}" fill="#987aff" fill-opacity=".065" rx="5"/>
   ${Array.from({length:Math.floor(ceil/4000000)+1},(_,i)=>`<text x="33" y="${y(i*4000000)+4}" text-anchor="end">$${i*4}M</text><path d="M44 ${y(i*4000000)}H${end}" stroke="#283146" stroke-dasharray="3 4"/>`).join('')}
   ${ticks.map(i=>`<text x="${x(i)}" y="${h-7}" text-anchor="middle">${shortMonth} ${i+1}</text>`).join('')}
   <path d="${path}V${bottom}H44Z" fill="url(#playFill)"/>
   <path d="M${X} 12V${bottom}" stroke="#7787ac" stroke-opacity=".65" stroke-dasharray="3 4"/>
   <path d="${path}" fill="none" stroke="#6bb5ff" stroke-width="3" stroke-linejoin="round"/>
   <path d="M${X} ${Y}L${end} ${y(guess)}" stroke="#b592ff" stroke-width="2.5" stroke-dasharray="5 5"/>
   <circle cx="${X}" cy="${Y}" r="4" fill="#9bd8ff"/>
   <circle cx="${end}" cy="${y(guess)}" r="${revealed?5:8}" fill="#ad83ff" stroke="#f5eaff" stroke-width="2"/>
   ${revealed?`<path class="ra-trace" d="M${X} ${Y}L${end} ${y(replay.forecast)}" stroke="#4fe1bf" stroke-width="2" pathLength="1"/>
    <circle cx="${end}" cy="${y(replay.forecast)}" r="4" fill="#4fe1bf"/>
    <path class="ra-trace" d="${trace(actuals.slice(cutoff-1),i=>x(i+cutoff-1),y)}" fill="none" stroke="#6bb5ff" stroke-width="3" stroke-linejoin="round" pathLength="1"/>
    <circle cx="${end}" cy="${y(replay.actual)}" r="4.5" fill="#8ac6ff" stroke="#fff"/>`:`<circle cx="${end}" cy="${y(guess)}" r="17" fill="#b18cff" opacity=".23"/>`}`,`0 0 ${w} ${h}`);
 }
 function move(e){
  const r=box.getBoundingClientRect();
  slider.value=String(clamp(Math.round((r.bottom-e.clientY-30)/(r.height-55)*ceil/100)*100,floor,ceil));draw();
 }
 box.onpointerdown=e=>{if(revealed||e.button!==0||e.clientX<box.getBoundingClientRect().right-Math.max(68,box.clientWidth*.27))return;drag=true;box.setPointerCapture(e.pointerId);move(e)};
 box.onpointermove=e=>{if(drag&&!revealed)move(e)};
 box.onlostpointercapture=()=>drag=false;
 slider.oninput=draw;
 const show=()=>{
  revealed=true;result.hidden=false;entry.hidden=true;
  $$('#ra-game .ra-legend span')[2].hidden=false;
  box.classList.add('revealed');
  const replayLink=game.querySelector('.ra-game-foot a');
  replayLink.href='workspace.html?department=cc&month='+replay.month+'&day='+cutoff+'#forecasting';
  replayLink.innerHTML='Review in Time Machine '+icon('up');
   const guess=+slider.value,a=replay.actual,b=replay.forecast,diff=Math.abs(a-guess)-Math.abs(a-b);
   const error=v=>(Math.abs(v/a-1)*100).toFixed(1)+'%';
   const won=diff<-.5, tied=Math.abs(diff)<=.5;
   const score=wins+Number(won), draws=ties+Number(tied);
   result.innerHTML=`<h3 tabindex="-1">${Math.abs(diff)<.5?'It’s a tie.':(diff<0?'You were':'The model was')+' closer by '+money(Math.abs(diff))+'.'}</h3>
    <div><span>Final GMV</span><strong>${money(a)}</strong></div>
    <div><span>Your prediction</span><strong>${money(guess)}</strong><small>${error(guess)} off</small></div>
    <div><span>Model forecast</span><strong>${money(b)}</strong><small>${error(b)} off</small></div>
    <div class="ra-score">You ${score} · Model ${round+1-score-draws}${draws?' · Tied '+draws:''}</div>
    <button id="ra-reset">${round+1<replays.length?'Next round →':'Play again ↻'}</button>`;
   $('#ra-reset').onclick=()=>{
    if(round+1<replays.length)challenge(round+1,score,draws);
    else challenge();
    $('#ra-guess').focus({preventScroll:true});
   };result.querySelector('h3').focus({preventScroll:true});
  draw();
 };
 $('#ra-reveal').onclick=show;
 resizeGame=new ResizeObserver(draw);resizeGame.observe(box);draw();
}
