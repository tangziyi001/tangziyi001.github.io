(()=>{
const el=document.querySelector('#strings'),c=el.querySelector('canvas'),ctx=c.getContext('2d'),motion=document.querySelector('#motion'),play=document.querySelector('#play');
const {sin,cos,PI,exp}=Math, tau=2*PI;
let t=0,live=true,inView=true,w,h,grad,voices=[],frame,prev=-1,ac,master,last=-1,press=false,lastTime=-1000;
const N=164,M=184,mesh=new Float32Array(N*M*2);
function fit(){
 const dpr=Math.min(devicePixelRatio||1,2.5);
 w=c.width=Math.round(el.clientWidth*dpr);h=c.height=Math.round(el.clientHeight*dpr);
 grad=ctx.createLinearGradient(.08*w,.7*h,.89*w,.22*h);
 ['#f95516','#ff3510','#ee2772','#9943b7','#4935e6','#192bd2','#172585'].forEach((v,i)=>grad.addColorStop(i/6,v));
 start()
}
function draw(now){
 frame=0;
 if(!inView||document.hidden||w<1)return;
 if(prev>0&&now-prev<32){start();return}
 if(live&&prev>0)t+=Math.min(now-prev,65)*.00085;
 prev=now;
 voices=voices.filter(v=>now-v.time<2200)
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,idx=0;
 const phase=.55*sin(t),twist=.43*cos(.71*t);
 for(let i=0;i<N;i++){
  let a=i*tau/N,u=cos(a),v=sin(a);
  let pulse=0;
  for(let q of voices){
   const age=(now-q.time)/1000;if(age<0)continue;
   pulse+=.13*exp(-2.6*age)*sin(17*age-4*u+2*v)*(.6+.4*cos(q.a-a));
  }
  for(let j=0;j<M;j++){
   const b=tau*j/M;
   const g=a+3*b+twist;
   let r=1+.18*cos(3*b+phase);
   let x=r*(sin(b)+1.76*sin(2*b)) + (.65+pulse)*cos(g)+.34*u;
   let y=r*(cos(b)-1.57*cos(2*b)) + (.81+pulse)*sin(g)+.30*v;
   y=-y-.19*x+.12*sin(a+phase);
   mesh[idx++]=x;mesh[idx++]=y;
   x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
  }
 }
 ctx.clearRect(0,0,w,h);ctx.lineWidth=w/1030;ctx.strokeStyle=grad;ctx.globalAlpha=.76;
 idx=0;
 for(let i=0;i<N;i++){
  ctx.beginPath();
  for(let j=0;j<M;j++){
   const x=.052*w+.896*w*(mesh[idx++]-x0)/(x1-x0),y=.047*h+.90*h*(mesh[idx++]-y0)/(y1-y0);
   if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
  }
  ctx.closePath();ctx.stroke();
 }
 if(!el.classList.contains("drawn")){c.style.opacity=1;el.style.backgroundImage="none";el.classList.add("drawn")}if(live||voices.length)start()
}
function start(){if(!frame&&inView&&!document.hidden)frame=requestAnimationFrame(draw)}
fit();
if(window.ResizeObserver)new ResizeObserver(fit).observe(el);else window.addEventListener('resize',fit);
if(window.IntersectionObserver)new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)start()}).observe(el);
document.addEventListener('visibilitychange',start);
window.addEventListener('pageshow',fit);
function label(){
 const name=live?'Pause motion':'Resume motion';motion.setAttribute('aria-label',name);motion.title=name;motion.textContent=live?'Ⅱ':'▷'
}
label();
motion.onclick=()=>{live=!live;label();start()};
const notes=[45,52,56,59,61,64,68,71,73,76,80,83];
function strike(n,delay=0){
 if(live)voices.push({a:n*.53,time:performance.now()+delay*1000});
 start();
 if(!window.AudioContext&&!window.webkitAudioContext)return;
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createDynamicsCompressor();master.connect(ac.destination)}
 if(ac.state!=='running')ac.resume();
 const now=ac.currentTime+delay,f=440*2**((notes[n]-69)/12);
 for(const [multiple,level,life] of [[1,.095,3.5],[2.002,.037,1.6],[3.001,.015,.84],[4.015,.009,.42]]){
  const osc=ac.createOscillator(),g=ac.createGain();
  osc.frequency.value=multiple*f;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(level,now+.009);
  g.gain.exponentialRampToValueAtTime(.00001,now+life);
  osc.connect(g).connect(master);osc.start(now);osc.stop(now+life+.04);
 }
}
function strum(e){
 const r=c.getBoundingClientRect(),key=Math.max(0,Math.min(11,Math.floor(12*(e.clientX-r.left)/r.width)));
 if(key===last||performance.now()-lastTime<52)return;
 lastTime=performance.now();last=key;strike(key)
}
el.onpointerdown=e=>{press=true;last=-1;el.setPointerCapture(e.pointerId);strum(e)};
el.onpointermove=e=>{if(press)strum(e)};
el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>{press=false};
el.onclick=e=>{if(!e.detail)strike(5)};
el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();last=(Math.max(0,last)+(e.key==='ArrowLeft'?11:1))%12;strike(last)}};
let run=0;
play.onclick=()=>{
 if(play.disabled)return;play.disabled=true;
 const seq=[[0,2,5,7,8,6,4,5],[1,3,4,6,9,8,7,4]][run++%2];
 seq.forEach((n,i)=>strike(n,[0,.09,.17,.32,.63,.97,1.16,1.52][i]));
 play.lastChild.textContent='Playing';setTimeout(()=>{play.disabled=false;play.lastChild.textContent='Play sound'},2450);
};
})();
