// The X and the luminous junction are responsive anchors, not screen coordinates.
const q=s=>document.querySelector(s)
const signal=q('#signal'), portrait=q('.portrait img'), hero=q('.cover')
function connect(){
 const r=hero.getBoundingClientRect(),a=q('#junctionX').getBoundingClientRect(),p=portrait.getBoundingClientRect()
 const x=a.left-r.left+a.width*.55,y=a.top-r.top+a.height*.5
 const at=(u,v)=>[p.left-r.left+u*p.width,p.top-r.top+v*p.height]
 const [h,k]=at(.729,.338), [m,n]=at(.335,.475)
 const mobile=matchMedia('(max-width: 720px)').matches
 const start=mobile?'M'+x+','+y+' H'+(r.width*.874)+' Q'+r.width*.955+','+y+' '+r.width*.955+','+(y+r.width*.081)+' V'+(p.top-r.top+.025*p.height)+' Q'+r.width*.955+','+(p.top-r.top+p.height*.12)+' '+r.width*.85+','+(p.top-r.top+p.height*.12)+' C'+at(.69,.12)+' '+at(.59,.19)+' '+at(.61,.31)+' S'+at(.677,.336)+' '+[h,k]
 : 'M'+x+','+y+' H'+(x+.26*(h-x))+' C'+(x+.45*(h-x))+','+y+' '+(m-.16*p.width)+','+n+' '+[m,n]+' H'+at(.498,.475)[0]+' C'+at(.63,.475)+' '+at(.61,.338)+' '+[h,k]
 const fork='M'+at(.497,.475)+' C'+at(.6,.475)+' '+at(.6,.54)+' '+at(.706,.54)
 const dot=mobile?4:Math.max(5,Math.min(9,r.width*.0056))
 const node=([cx,cy],size=dot)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+size+'" fill="#ff500d" stroke="#fff" stroke-width="'+(dot*.39)+'"/>'
 const line=d=>'<path d="'+d+'" pathLength="100" stroke="url(#pathTint)"/><path class="pulse" pathLength="100" d="'+d+'" stroke="#fffbcb"/>'
 signal.innerHTML='<defs><linearGradient id="pathTint"><stop stop-color="#fff2c9"/><stop offset=".19" stop-color="#ff5608"/><stop offset="1" stop-color="#ff8b2a"/></linearGradient></defs>'+line(start)+(mobile?'':line(fork)+node([m,n])+node(at(.638,.524),dot*.8))+node([x,y])+[at(.729,.338),at(.859,.292),at(.947,.205),at(.792,.511)].map(([cx,cy],i)=>'<circle class="star" cx="'+cx+'" cy="'+cy+'" r="'+dot*.85+'" style="animation-delay:'+i*.6+'s"/>').join('')
}
const observer=new ResizeObserver(connect)
observer.observe(hero);observer.observe(portrait)
document.fonts.ready.then(connect)
hero.addEventListener('animationend',e=>{if(e.animationName==='enter'||e.target.classList.contains('next'))connect()})
connect()

// Sculptures built from offset cross-sections. Animation is reserved for hover.
const art=(id,shapes)=>'<svg viewBox="0 0 420 370" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" x2="1" y1=".35" y2=".75">'+(id==='ink'?['#08050d','#38264b','#130f1d','#070509','#32243e']:['#9b171a','#d92a1f','#ff9680','#ff4b37','#aa130d']).map((s,i)=>'<stop offset="'+i/4+'" stop-color="'+s+'"/>').join('')+'</linearGradient></defs>'+shapes+'</svg>'
const ring=Array.from({length:128},(_,i)=>{
 const t=(i/127)*Math.PI*2-1.67
 const x=213+125*Math.cos(t),y=210+141*Math.sin(t)
 const tan=Math.atan2(141*Math.cos(t),-125*Math.sin(t))*180/Math.PI
 return '<ellipse rx="'+(32+11*Math.cos(2*t))+'" ry="'+(77+12*Math.sin(t*3))+'" transform="translate('+x+','+y+') rotate('+(tan+25*Math.sin(t*2))+')" fill="url(#ink)" stroke="#a48bb6" stroke-width=".85"/>'
}).join('')
q('#ribbon').innerHTML=art('ink','<g transform="rotate(31 208 196) skewX(-6)">'+ring+'</g>')
const wave=Array.from({length:66},(_,i)=>{
 const t=i/65, y=t*90, x=t*79, dip=60+t*58
 return '<path fill="url(#heat)" stroke="#ffac96" stroke-width=".96" d="M-75 235 C-18 214 3 '+(80+y)+' 76 '+(100+y)+' S159 '+(319-y*.24)+' 214 '+(176-y*.17)+' S279 '+(-10+dip*.31)+' 346 '+(69+y*.38)+' S477 264 544 87 L544 350 C342 525 173 400 -75 235Z" transform="translate('+x+' '+y+')"/>'
}).join('')
q('#voice').innerHTML=art('heat','<g transform="translate(6 18) rotate(-12 210 190)">'+wave+'</g>')
