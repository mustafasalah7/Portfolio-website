

// Decorative revenue terrain. Only the two anchored callouts encode data.
(()=>{
 const canvas=document.querySelector('#veil'),ctx=canvas.getContext('2d'),art=canvas.parentElement;
 const marks=[document.querySelector('#banked'),document.querySelector('#projected')];
 let w,h,scale,visible=false,t=0,frame=0,last=0,hoverX=-1,tilt=0;
 const {sin,cos,exp,pow}=Math, bell=x=>exp(-x*x);
 let seed=902;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const dust=Array.from({length:2100},()=>[rand(),rand(),rand(),rand()]);
 const anchors=[[.335,.32],[.725,.46]];
 function surface(x,z){
  const peak=(u,v,r,d)=>bell((x-u)/r)*bell((z-v)/d);
  return .635+.26*z-.26*peak(.337,.33,.122,.29)-.46*peak(.728,.445,.127,.26)
   -.172*peak(.95,.22,.118,.27)-.21*peak(.535,.185,.101,.24)-.155*peak(.56,.76,.15,.25)
   -.09*peak(.185,.61,.085,.22)
   +.025*sin(28*x+7*z+t)*cos(z*6-1.2*t)+.022*sin(13*x-9*z+t*.62)
   +.013*sin(49*x+13*z-t*.6)+.008*sin(76*x-9*z+t*.45)
   -.043*tilt*bell((x-hoverX)/.135)*sin(3*z);
 }
 function glow(x,y,r,col,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
  ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function draw(){
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  glow(.35*w,h*.54,.38*w,'#105aee',.22);glow(.735*w,h*.435,.41*w,'#5039f9',.24);
  const grad=ctx.createLinearGradient(0,0,w,0);
  for(const [pos,c] of [[0,'#2162f6'],[.21,'#2496ff'],[.35,'#67dbff'],[.5,'#4384ff'],[.65,'#7681ff'],[.75,'#bc98ff'],[.9,'#794aff'],[1,'#3346a6']])grad.addColorStop(pos,c);
  const layers=w<510?76:114,n=w<510?125:206;
  const cols=Array.from({length:n+1},()=>new Path2D());
  for(let i=0;i<=layers;i++){
   const z=i/layers,path=new Path2D();
   for(let j=0;j<=n;j++){
    const u=j/n,x=u+.04*sin(z*4+u*5)*sin(u*Math.PI),y=surface(x,z);
    path.lineTo(x*w,y*h);cols[j].lineTo(x*w,y*h);
   }
   ctx.strokeStyle=grad;
   const b=.15+.75*pow(.5+.5*sin(z*21-t*.38),2),alpha=(.05+.22*b+.18*bell((z-.45)/.1))*(1-z**4);
   ctx.globalAlpha=alpha;ctx.lineWidth=i%9===0?1.3:.67;ctx.stroke(path);
   if(i%8===0){ctx.globalAlpha=.047;ctx.lineWidth=7;ctx.stroke(path)}
  }
  ctx.lineWidth=.6;
  cols.forEach((p,i)=>{ctx.globalAlpha=i%5?.085:.16;ctx.stroke(p)});
  for(let i=0;i<dust.length;i++){
   const [u,z,l,s]=dust[i],x=(u+t*.004*(1+l))%1;
   const y=i<310?z:surface(x,z)-(i%4===0?.21:.038)*s*s;
   ctx.globalAlpha=(.09+.62*l)*(.64+.36*sin(4*t+s*12))*(1-z**6);
   ctx.fillStyle=x<.56?'#abe4ff':'#d5c2ff';
   const size=.4+l**4*1.7;ctx.fillRect(w*x,h*y,size,size);
  }
  for(const [i,[x,z]] of anchors.entries()){
   const X=w*x,Y=h*surface(x,z),c=i?'#ccaaff':'#80dcff';
   glow(X,Y,w*.11,c,.27);glow(X,Y,18,c,.78);
   ctx.globalAlpha=1;ctx.strokeStyle=c;ctx.lineWidth=1;
   ctx.beginPath();ctx.arc(X,Y,7,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.fillStyle='#fff';ctx.arc(X,Y,3.6,0,Math.PI*2);ctx.fill();
   marks[i].style.left=100*x+'%';marks[i].style.top=100*(i?.09:.265)+'%';
   marks[i].style.setProperty('--stem',Math.max(10,Y-h*(i?.09:.265)-marks[i].offsetHeight-7)+'px');
  }
 }
 function loop(at){
  frame=0;
  if(!visible||document.hidden||!motionOn)return;
  if(at-last>40){t+=Math.min(.045,(at-last)*.00052);last=at;tilt+=((hoverX<0?0:1)-tilt)*.1;draw()}
  frame=requestAnimationFrame(loop);
 }
 function start(){if(!frame)frame=requestAnimationFrame(loop)}
 new ResizeObserver(()=>{
  w=art.clientWidth;h=art.clientHeight;scale=Math.min(2,devicePixelRatio||1);
  canvas.width=w*scale;canvas.height=h*scale;draw()
 }).observe(art);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(art);
 document.addEventListener('visibilitychange',start);window.addEventListener('motionchange',start);
 art.onpointermove=e=>{hoverX=(e.clientX-art.getBoundingClientRect().left)/w};art.onpointerleave=()=>hoverX=-1
})();
