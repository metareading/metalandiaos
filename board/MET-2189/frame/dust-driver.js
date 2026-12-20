/* PROTOTYPE MET-2254: driver of the star dust from i4-landing/site/i4-v2/programa/index.html, only the 2 colour slots swapped */
/* MET-1931 · прах под всяка картина · 2D платно (Метамер на „Нова Жена“: злато и светлина, нула WebGL) · първо се сглобява от прах в картината, после се движи · reduced motion: неподвижна картина */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]reduced=1/.test(location.search);
const NOGL=(()=>{ try{ const c=document.createElement('canvas'); return !(c.getContext('webgl2')||c.getContext('webgl')) }catch(e){ return true } })()||/[?&]nogl=1/.test(location.search);   // без WebGL страницата е плакат (билет: „still poster under reduced motion and without WebGL“) · и 2D прахът стои
const STILL=RM||NOGL;
const COL={gold:[212,137,94],light:[239,228,201],red:[224,84,64]};
const reg=[]; let live=0, raf=0;
function bytes(b64){ const t=atob(b64), a=new Uint8Array(t.length); for(let i=0;i<t.length;i++) a[i]=t.charCodeAt(i); return a }
function ease(t){ t=Math.max(0,Math.min(1,t)); return 1-Math.pow(1-t,3) }
function fit(S){   // размерите на платното · точките на дома: яркостта на картината (object-fit:cover · object-position) или ∞ (стена без картина)
  const cv=S.cv, d=Math.min(window.devicePixelRatio||1,2), w=cv.clientWidth, h=cv.clientHeight; if(!w||!h) return false;
  if(S.w!==w||S.h!==h){ S.w=w; S.h=h; cv.width=Math.round(w*d); cv.height=Math.round(h*d); S.ctx.setTransform(d,0,0,d,0,0); S.P=null }
  if(S.P) return true;
  const N=Math.max(220,Math.min(760,Math.round(w*h/320))), P=[], img=S.img, H=S.H;
  let iw=0,ih=0,sc=1,ox=0,oy=0;
  if(img&&H){ iw=img.naturalWidth; ih=img.naturalHeight; if(!iw) return false; const pos=(img.style.objectPosition||'50% 50%').split(' ').map(x=>parseFloat(x)/100); sc=Math.max(w/iw,h/ih); ox=(w-iw*sc)*pos[0]; oy=(h-ih*sc)*pos[1] }
  for(let i=0;i<N;i++){
    let hx,hy;
    if(H){ const j=(i%(H.length/2))*2; hx=ox+H[j]/255*iw*sc; hy=oy+H[j+1]/255*ih*sc; if(hx<0||hx>w||hy<0||hy>h){ hx=Math.random()*w; hy=Math.random()*h } }
    else { const t=i/N*Math.PI*2, k=1/(1+Math.sin(t)*Math.sin(t)); hx=w/2+Math.cos(t)*k*w*0.46+(Math.random()-.5)*14; hy=h*0.5+Math.sin(t)*Math.cos(t)*k*h*0.3+(Math.random()-.5)*14 }
    P.push({hx:hx,hy:hy,x:Math.random()*w,y:Math.random()*h,sx:0,sy:0,dl:Math.random()*0.35,ph:Math.random()*6.283,sp:0.5+Math.random()*0.9,a:3+Math.random()*7,b:0.5+Math.random()*0.5,z:Math.random()<0.2?2.4:1.5}) }
  P.forEach(p=>{ p.sx=p.x; p.sy=p.y }); S.P=P; return true
}
function spread(S){ if(!S.P||!S.P.length) return null; let t=0; S.P.forEach(p=>{ t+=Math.hypot(p.x-p.hx,p.y-p.hy) }); return Math.round(t/S.P.length/Math.hypot(S.w,S.h)*1000)/1000 }
function setPhase(S,ph){ S.phase=ph; S.fig.dataset.phase=ph }
function draw(S,now){
  const ctx=S.ctx, P=S.P; if(!P) return; ctx.clearRect(0,0,S.w,S.h); ctx.globalCompositeOperation='lighter';
  const c=S.col, tm=now/1000;
  if(S.phase==='assembling'){ S.k=Math.min(1,(now-S.t0)/2600) }
  for(let i=0;i<P.length;i++){ const p=P[i]; let al=p.b;
    if(S.phase==='assembling'){ const e=ease((S.k-p.dl)/(1-0.35)); const sw=Math.sin(e*Math.PI)*(24+p.a*3);
      p.x=p.sx+(p.hx-p.sx)*e+Math.cos(p.ph)*sw; p.y=p.sy+(p.hy-p.sy)*e+Math.sin(p.ph)*sw; al=p.b*(0.45+0.55*e) }
    else if(S.phase==='moving'){ const u=tm*p.sp;   // потокът: всяко зрънце кръжи около дома си по полето на токовете · блещука
      p.x=p.hx+Math.sin(u+p.ph+p.hy*0.011)*p.a+Math.cos(tm*0.35+p.hy*0.004)*5; p.y=p.hy+Math.cos(u*0.8+p.ph+p.hx*0.011)*p.a-((tm*6*p.sp+p.ph*9)%14)+7; al=p.b*(0.6+0.4*Math.sin(u*2.1+p.ph)) }
    else { p.x+=Math.sin(tm*p.sp+p.ph)*0.22; p.y+=Math.cos(tm*p.sp*0.8+p.ph)*0.22; al=p.b*0.45 }
    ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+Math.min(1,al).toFixed(2)+')'; ctx.fillRect(p.x,p.y,p.z,p.z) }
  if(S.phase==='assembling'&&S.k>=1) setPhase(S,'moving')
}
function loop(now){ raf=0; let n=0; reg.forEach(S=>{ if(S.on&&S.P){ draw(S,now); n++ } }); if(n) raf=requestAnimationFrame(loop) }
function kick(){ if(!raf&&!STILL) raf=requestAnimationFrame(loop) }
function begin(S){ if(S.phase!=='dust'||!S.ready) return; if(!fit(S)) return; S.t0=performance.now(); S.k=0; setPhase(S,'assembling'); kick() }
document.querySelectorAll('figure.art[data-dust]').forEach(fig=>{
  const cv=fig.querySelector('canvas.dust'); if(!cv) return;
  const S={id:fig.dataset.art, fig:fig, cv:cv, ctx:cv.getContext('2d'), img:fig.querySelector('img'), H:fig.dataset.d?bytes(fig.dataset.d):null, col:COL[fig.dataset.dust]||COL.gold, phase:'dust', k:0, on:false, ready:false, P:null, w:0, h:0, t0:0};
  reg.push(S);
  if(STILL){ setPhase(S,'still'); S.ready=false; return }
  fig.dataset.phase='dust';
  const arm=()=>{ S.ready=true; if(S.vis>=0.3) begin(S) };
  if(!S.img||S.img.complete&&S.img.naturalWidth) arm(); else { S.img.addEventListener('load',arm,{once:true}); S.img.addEventListener('error',arm,{once:true}) }
  new IntersectionObserver(es=>es.forEach(e=>{ S.on=e.isIntersecting; S.vis=e.intersectionRatio; if(S.on){ if(S.phase==='dust'&&S.ready&&e.intersectionRatio>=0.3) begin(S); else if(S.P||fit(S)) { if(!S.P) fit(S); } kick() } }),{threshold:[0,0.15,0.3,0.6]}).observe(fig);
  window.addEventListener('resize',()=>{ S.P=null; if(S.phase!=='dust') fit(S) },{passive:true})
});
window.__i4dust={figs:()=>reg.map(S=>({id:S.id, phase:S.phase, k:Math.round(S.k*100)/100, n:S.P?S.P.length:0, spread:spread(S), on:S.on, pos:S.P?S.P.slice(0,40).map(p=>[Math.round(p.x*10)/10,Math.round(p.y*10)/10]):[], w:S.w, h:S.h, still:STILL})), running:()=>raf?1:0, reduced:RM, nogl:NOGL};
/* MET-2277 · the frame hook: the card's game moment (ADR 0004 decision 3). Only added lines; everything above is the
   MET-2260 driver byte for byte. burst(el, o) lays one dust canvas over a frame for o.ms (about one second) in the
   village colour o.col, moves the grains by o.kind along the frame's veins o.lines ([x0,y0,x1,y1] px in el), calls
   o.onFrame(k 0..1 eased) each frame, then removes the canvas: the frame is still again. Still (reduced motion,
   no WebGL) → no burst, returns null; the caller jumps to the end state. */
let mframes=0; const mlog=[];
function rnd(i,s){ const x=Math.sin(i*127.1+s*311.7)*43758.5453; return x-Math.floor(x) }
function along(L,u){ let tot=0; L.forEach(l=>tot+=Math.hypot(l[2]-l[0],l[3]-l[1])); let d=u*tot;
  for(const l of L){ const n=Math.hypot(l[2]-l[0],l[3]-l[1]); if(d<=n||l===L[L.length-1]){ const t=n?Math.min(1,d/n):0; return [l[0]+(l[2]-l[0])*t,l[1]+(l[3]-l[1])*t,(l[2]-l[0])/(n||1),(l[3]-l[1])/(n||1)] } d-=n } }
const KIND={   // grain i of N at time k (0..1) → [x, y, alpha, size] · w, h = the frame box · L = the veins
  ripple(i,N,k,w,h,L){ const l=L[i%L.length], u=Math.floor(i/L.length)/Math.ceil(N/L.length), x=l[0]+(l[2]-l[0])*u, y=l[1]+(l[3]-l[1])*u;
    const nx=-(l[3]-l[1]), ny=l[2]-l[0], nn=Math.hypot(nx,ny)||1, f=Math.exp(-Math.pow((u-(k*1.4-0.2))/0.12,2)), s=Math.sin(u*40-k*18)*3*f;
    return [x+nx/nn*s, y+ny/nn*s, 0.15+0.85*f, 1.5+1.5*f] },
  petals(i,N,k,w,h,L){ const p=along(L,rnd(i,1)), d=k*(18+rnd(i,2)*26), a=rnd(i,3)*6.283;
    return [p[0]+Math.cos(a)*d+Math.sin(k*9+i)*4, p[1]+Math.sin(a)*d+k*k*14, 1-k, 2.4] },
  leaves(i,N,k,w,h,L){ const x=rnd(i,1)*w, y0=-6+rnd(i,2)*h*0.25;
    return [x+Math.sin(k*7+i)*10*k, y0+k*(h*0.35+rnd(i,3)*h*0.3), Math.sin(Math.PI*Math.min(1,k*1.2)), 2.4] },
  page(i,N,k,w,h,L){ const v=rnd(i,1), front=k*1.1*w, x=front-Math.sin(v*Math.PI)*w*0.12*(1-k)+(rnd(i,2)-0.5)*6;
    return [x, v*h, Math.max(0,1-Math.abs(x-front)/(w*0.18))*(1-k*0.6), 1.5] },
  stone(i,N,k,w,h,L){ const x=rnd(i,1)*w, vy=-(20+rnd(i,2)*40), g=150;
    return [x+(rnd(i,3)-0.5)*30*k, h-4+vy*k+g*k*k*0.5, (1-k)*0.9, 1.5+rnd(i,4)] },
  glints(i,N,k,w,h,L){ const g=i%9, p=along(L,rnd(g,1)), t0=rnd(g,2)*0.55, e=Math.max(0,1-Math.abs((k-t0-0.2)/0.2)), r=Math.floor(i/9)%12, arm=r%4, len=(Math.floor(r/4)+1)*4*e;
    const dx=[1,-1,0,0][arm]*len, dy=[0,0,1,-1][arm]*len; return [p[0]+dx, p[1]+dy, e, r<4?2.4:1.5] },
  spiral(i,N,k,w,h,L){ const th=i/N*4*Math.PI, r=2*Math.pow(1.618,th/(Math.PI/2))*Math.min(w,h)/220, a=th+k*Math.PI*1.2;
    return [w/2+Math.cos(a)*r, h*0.31+Math.sin(a)*r, Math.sin(Math.PI*k)*(r<Math.min(w,h)*0.6?1:0), 1.5] },
  gleam(i,N,k,w,h,L){ const u=i/N, p=along(L,u), f=Math.exp(-Math.pow((u-k)/0.06,2));
    return [p[0], p[1], 0.1+0.9*f, 1.5+1.8*f] }
};
function burst(el,o){
  const t0=o.t0!=null?o.t0:performance.now(), rec={id:o.id||'', kind:o.kind, t0:t0, start:null, end:null, frames:0, still:STILL};
  mlog.push(rec); if(STILL||!KIND[o.kind]) { rec.still=true; return null }
  const cv=document.createElement('canvas'); cv.className='dust mf-dust'; cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  el.insertBefore(cv, el.querySelector('.mf-field')||null);
  const d=Math.min(window.devicePixelRatio||1,2), w=cv.clientWidth, h=cv.clientHeight, ctx=cv.getContext('2d');
  cv.width=Math.round(w*d); cv.height=Math.round(h*d); ctx.setTransform(d,0,0,d,0,0);
  const c=o.col||COL.gold, N=o.n||(o.kind==='ripple'||o.kind==='gleam'?480:240), ms=o.ms||1000, L=o.lines&&o.lines.length?o.lines:[[0,0,w,0],[w,0,w,h],[0,h,w,h],[0,0,0,h]], f=KIND[o.kind];
  function step(now){
    if(rec.start==null) rec.start=now;
    const k=Math.min(1,(now-rec.start)/ms); mframes++; rec.frames++;
    ctx.clearRect(0,0,w,h); ctx.globalCompositeOperation='lighter';
    for(let i=0;i<N;i++){ const g=f(i,N,k,w,h,L); const al=Math.max(0,Math.min(1,g[2]))*Math.min(1,k*8,(1-k)*8+0.05);
      if(al<0.02) continue; ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+al.toFixed(2)+')'; ctx.fillRect(g[0],g[1],g[3],g[3]) }
    if(o.onFrame) o.onFrame(ease(k));
    if(k<1) requestAnimationFrame(step); else { rec.end=now; cv.remove(); if(o.onEnd) o.onEnd() }
  }
  requestAnimationFrame(step); return rec
}
window.__i4dust.burst=burst; window.__i4dust.moments=()=>mlog.map(r=>Object.assign({},r)); window.__i4dust.momentFrames=()=>mframes; window.__i4dust.still=STILL;
})();

