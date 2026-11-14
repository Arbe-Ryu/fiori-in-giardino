(()=>{const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rv,.pic').forEach(el=>reduce?el.classList.add('in'):io.observe(el));
const bar=document.querySelector('.progress');if(bar){const f=()=>{const h=document.documentElement;bar.style.transform=`scaleX(${Math.min(1,h.scrollTop/(h.scrollHeight-h.clientHeight||1))})`};addEventListener('scroll',f,{passive:true});f()}
const nav=document.querySelector('.nav'),wm=document.querySelector('.cover .wordmark,.ihead .wm');if(nav&&wm){new IntersectionObserver(e=>nav.classList.toggle('show',!e[0].isIntersecting)).observe(wm)}
const g=document.querySelector('.cover');if(!g||reduce)return;
const c=document.createElement('canvas');g.prepend(c);const x=c.getContext('2d');let W,H,dpr=Math.min(2,devicePixelRatio||1),P=[],run=true,t0=performance.now();
const cols=['236,205,212','226,214,236','246,236,214','214,228,206','255,255,255'];
function size(){W=g.clientWidth;H=g.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
function mk(init){const pet=Math.random()<.45;return{x:Math.random()*W*(init?1:.3)-(init?0:W*.15),y:Math.random()*H*.85,r:pet?2.6+Math.random()*3.2:.8+Math.random()*1.4,pet,vx:.12+Math.random()*.28,vy:.03+Math.random()*.1,ph:Math.random()*6.3,rot:Math.random()*6.3,vr:(Math.random()-.5)*.01,a:.25+Math.random()*.45,col:cols[Math.random()*cols.length|0]}}
size();const N=W<600?14:26;for(let i=0;i<N;i++)P.push(mk(true));addEventListener('resize',size);
new IntersectionObserver(e=>{run=e[0].isIntersecting;if(run)requestAnimationFrame(tick)}).observe(g);
function tick(now){if(!run)return;const fade=Math.min(1,(now-t0)/4000);x.clearRect(0,0,W,H);for(const p of P){p.ph+=.012;p.x+=p.vx+Math.sin(p.ph)*.18;p.y+=p.vy+Math.cos(p.ph*.7)*.12;p.rot+=p.vr;if(p.x>W+20||p.y>H+20)Object.assign(p,mk(false));x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=p.a*fade;x.fillStyle=`rgb(${p.col})`;x.beginPath();if(p.pet){x.ellipse(0,0,p.r,p.r*.55,0,0,6.283)}else{x.arc(0,0,p.r,0,6.283)}x.fill();if(p.pet){x.globalAlpha=p.a*fade*.5;x.strokeStyle='rgba(190,160,170,.6)';x.lineWidth=.4;x.stroke()}x.restore()}requestAnimationFrame(tick)}
requestAnimationFrame(tick)})();
