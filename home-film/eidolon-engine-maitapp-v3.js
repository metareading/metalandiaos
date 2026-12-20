// v10 adaptation of his-bar/eidolon/eidolon-engine-maitapp-v3.js. The reel supplies the render loop and its camera matrix.
import * as THREE from 'three';

const TAU = Math.PI * 2;

/* ── capability tier ─────────────────────────────────────────── */
/* ?reduced=1 forces the reduced-motion path (mirrors ?nogl=1): the OS setting cannot
   be toggled from a verification harness, so the criterion needs a switch. */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || /[?&]reduced=1/.test(location.search);
const IS_MOBILE = window.matchMedia('(max-width: 899px)').matches;
const LOW_POWER = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
const COUNT = IS_MOBILE ? (LOW_POWER ? 18000 : 30000) : (LOW_POWER ? 34000 : 58000);
const DPR = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 2 : 1.75);

/* ── canonical palette (8 scenes of the metalanguage) ────────── */
const PALETTE_HEX = ['#E8C77E', '#D4895E', '#4A7FA8', '#6FB59A', '#E89556', '#8B5E3C', '#E8C77E', '#7B5EA8'];
const PALETTE = PALETTE_HEX.map(h => new THREE.Color(h));
const BONE = new THREE.Color('#efe7d3');

/* ── deterministic rng (same exhibit → same cloud on every load) */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* ── geometry buffers ────────────────────────────────────────── */
const home = new Float32Array(COUNT * 3);
const dust = new Float32Array(COUNT * 3);
const seed = new Float32Array(COUNT);
const cls = new Float32Array(COUNT);
const data = new Float32Array(COUNT);

{ // stable dust shell + seeds (never rewritten)
  const r = mulberry32(20260712);
  for (let i = 0; i < COUNT; i++) {
    const rad = 2.6 + r() * 4.2;
    const th = r() * TAU, ph = Math.acos(2 * r() - 1);
    dust[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    dust[i * 3 + 1] = rad * Math.sin(ph) * Math.sin(th) * 0.72;
    dust[i * 3 + 2] = rad * Math.cos(ph) * 0.8;
    seed[i] = r();
  }
}
import {orbit,colours} from './dial.js';
const EX_BLOCKS=[`
    vec4 projected=uFrame*vec4(position,1.);
    vec3 portrait=vec3(projected.xy/projected.w*uView,position.z);
    float m=asm2(uProgress,seedv,.08+.14*datv/12.);
    float lift=sin(3.141593*m);
    float twist=lift*(.9+seedv*.75);
    vec2 arc=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*portrait.xy;
    hp=mix(vec3(arc,portrait.z),vec3(uDial.xy+aWheel.xy*uDial.z,aWheel.z),m);
    hp+=dp*lift*.082;
    // The outermost grains travel along the projector cone before joining their arc.
    float flight=fract(tt*.41+seedv*113.);
    vec2 rayEnd=vec2(.14*uView.x*2.*sin(.78*tt),-1.62);
    vec2 shaft=mix(uProjector,rayEnd,flight)+dp.xy*(.008+.105*flight);
    if(seedv<.085){
      hp.xy=mix(hp.xy,shaft,smoothstep(.04,.33,uProgress)*(1.-smoothstep(.42,.85,uProgress)));
    }
    float lit=1.-step(.4,abs(datv-uSelected));
    float found=0.;
    for(int k=0;k<12;k++) if(abs(datv-float(k))<.4)found=uFound[k];
    // 0, 1, 2 discoveries: light the insight arc first, then the action arc.
    found=step(clsv+.5,found);
    vec3 token=mix(uBone,vec3(.22,1.,.75),clsv);
    float pulse=.55+.45*sin(uTime*3.1+seedv*16.);
    hp.xy+=m*(.003+.014*lit)*vec2(sin(uTime+seedv*35.),cos(uTime*.8+seedv*56.));
    a=asm2(uAssembly,seedv,.08);
    col=mix(aPigment,mix(aTint,token,.11+.27*found),m);
    float flash=sin(uAssembly*3.14159);
    float intensity=max(uFocus,uFlash);
    alphaF=mix(.05+flash*.64+intensity*.93+uDemo*.7, .43+.48*lit+.59*found,m);
    alphaF+=lift*.9;
    sizeF=.93+.32*pulse+.35*lift+.38*lit*m;
    col*=.84+.32*pulse+.3*intensity;
    if(seedv<.024){
      hp.xy=shaft;a=1.;sizeF=1.35;alphaF=.85*sin(flight*3.14159);col=mix(uBone,aTint,m);
    }
    // Newly earned grains peel off the chosen sector or instrument and fly to their counter.
    if(abs(clsv-uKind)<.4 && seedv<.09 && (uProgress<.5 || lit>.5) && uFlight>0. && uFlight<1.){
      float f=asm2(uFlight,seedv*10.,.02);
      hp.xy=mix(uFrom,uTo,f)+vec2(.42*sin(f*3.14),.05)*sin(3.14159*f)+dp.xy*.011;
      a=1.;sizeF=1.6;alphaF=2.*sin(f*3.14159);col=token;
    }
`];
function buildVertexShader() {
  const chain = EX_BLOCKS.map((body, i) =>
    `${i ? 'else ' : ''}if (uExhibit < ${i}.5) {\n${body}\n}`).join('\n    ');
  return /* glsl */`
  attribute vec3 aDust;
  attribute vec3 aPigment, aWheel, aTint; uniform vec2 uProjector; uniform mat4 uFrame; uniform vec2 uView,uFrom,uTo; uniform vec3 uDial,uAccent; uniform float uSelected,uFound[12],uKind,uFlight;
  attribute float aSeed;
  attribute float aClass;
  attribute float aData;
  uniform float uTime, uAssembly, uProgress, uFocus, uSwirl, uExhibit, uReduced, uFlash, uDemo, uSizeBase, uPx, uScale;
  uniform vec3 uOffset, uPointer, uBone;
  uniform vec3 uPal[8];
  varying vec3 vColor;
  varying float vAlpha;

  float asm2(float u, float s, float d) {
    return smoothstep(0.0, 1.0, u * (1.35 + d) - (s * 0.35 + d));
  }

  void main() {
    float seedv = aSeed, clsv = aClass, datv = aData;

    // pseudo-curl dust drift: 3 layered sin terms per axis (free on GPU)
    vec3 dp = aDust;
    float tt = uTime * (1.0 - uReduced * 0.94);
    dp.x += 0.55 * sin(tt * 0.11 + aDust.y * 0.70 + seedv * 6.28)
          + 0.20 * sin(tt * 0.23 + aDust.z * 1.30 + seedv * 12.6)
          + 0.09 * sin(tt * 0.37 + aDust.x * 2.10 + seedv * 3.3);
    dp.y += 0.42 * sin(tt * 0.13 + aDust.z * 0.80 + seedv * 4.71)
          + 0.16 * sin(tt * 0.19 + aDust.x * 1.10 + seedv * 8.1)
          + 0.08 * sin(tt * 0.31 + aDust.y * 1.90 + seedv * 5.7);
    dp.z += 0.50 * sin(tt * 0.09 + aDust.x * 0.60 + seedv * 9.42)
          + 0.18 * sin(tt * 0.21 + aDust.y * 1.20 + seedv * 7.3)
          + 0.08 * sin(tt * 0.33 + aDust.z * 2.00 + seedv * 11.1);

    vec3 hp = position;
    float a = 0.0;
    vec3 col = uBone;
    float sizeF = 1.0, alphaF = 1.0;
    // pointer effects only while the pointer is actually alive (swirl decays at rest; focus = deliberate hold)
    // — an idle uPointer at (0,0,0) must never act like a phantom cursor (the template's sentinel lesson)
    float ptrAct = clamp(uSwirl * 2.0 + uFocus, 0.0, 1.0);

    if (clsv < -0.5) { a = 0.0; } // parked points stay dust in EVERY exhibit
    else ${chain}

    vec3 p = mix(dp, hp, a);

    // cursor swirl: Gaussian falloff, tangential push (strong on dust, subtle when assembled)
    vec2 toP = p.xy - uPointer.xy;
    float d2 = dot(toP, toP);
    float g = exp(-d2 * 0.9) * uSwirl;
    vec2 tang = normalize(vec2(-toP.y, toP.x) + vec2(1e-4));
    p.xy += tang * g * mix(0.9, 0.14, a);
    sizeF *= 1.0 + g * 1.4;

    p = p * uScale + uOffset; // mobile: shortened amplitudes — the whole cloud scales into the clean top band
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float ps = uSizeBase * mix(0.55, 1.35, seedv) * sizeF * mix(0.55, 1.15, a) * (uPx * 16.0 / max(1.0, -mv.z));
    gl_PointSize = clamp(ps, 0.75, 6.5);
    gl_Position = projectionMatrix * mv;

    vColor = min(col, vec3(1.6));           // cap additive emission
    // museum dust is sparse: most idle grains near-invisible, a few glimmer
    float dustA = 0.05 + 0.30 * smoothstep(0.72, 1.0, seedv);
    vAlpha = alphaF * mix(dustA, 0.20, a); // assembled grains stay translucent — form = accumulation, not solid fill
  }`;
}

const FRAG = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float m = 1.0-smoothstep(0.10, 0.5, length(uv));
    if (m < 0.01) discard;
    gl_FragColor = vec4(vColor, vAlpha * m);
  }`;

export function eidolon(){
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,3,-3,.1,30);
 camera.position.z=8;
 const state={pointer:new THREE.Vector3(50,50,0),offset:new THREE.Vector3(),focusT:0,focus:0,swirlT:0,swirl:0};
 let points,material,uniforms;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(home, 3));
  geo.setAttribute('aDust', new THREE.BufferAttribute(dust, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aClass', new THREE.BufferAttribute(cls, 1));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 1));

  uniforms = {
    uTime: { value: 0 }, uAssembly: { value: 0 }, uProgress: { value: 0 },
    uFocus: { value: 0 }, uSwirl: { value: 0 }, uExhibit: { value: 0 },
    uReduced: { value: REDUCED ? 1 : 0 }, uFlash: { value: 0 }, uDemo: { value: 0 },
    uSizeBase: { value: IS_MOBILE ? 0.85 : 0.95 }, uPx: { value: DPR },
    uScale: { value: 1 },
    uOffset: { value: state.offset }, uPointer: { value: state.pointer },
    uBone: { value: new THREE.Vector3(BONE.r, BONE.g, BONE.b) },
    uPal: { value: PALETTE.map(c => new THREE.Vector3(c.r, c.g, c.b)) },
  };

  material = new THREE.ShaderMaterial({
    vertexShader: buildVertexShader(),
    fragmentShader: FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  points = new THREE.Points(geo, material);
  points.frustumCulled = false; // real positions live in the shader
 scene.add(points);
 const wheel=new Float32Array(COUNT*3),pigment=new Float32Array(COUNT*3);
 geo.setAttribute('aWheel',new THREE.BufferAttribute(wheel,3));
 geo.setAttribute('aPigment',new THREE.BufferAttribute(pigment,3));
 const tint=new Float32Array(COUNT*3);
 geo.setAttribute('aTint',new THREE.BufferAttribute(tint,3));
 const tones=colours.map(hex=>new THREE.Color(hex).convertLinearToSRGB());
 const u=uniforms;
 const values={uProjector:new THREE.Vector2(),uFrame:new THREE.Matrix4(),uView:new THREE.Vector2(),uDial:new THREE.Vector3(),uAccent:new THREE.Color(),
   uFound:new Float32Array(12),uKind:-1,uFlight:0,uFrom:new THREE.Vector2(),uTo:new THREE.Vector2(),uSelected:-1};
 for(const [name,value] of Object.entries(values))u[name]={value};
 const rand=mulberry32(861);
 for(let i=0;i<COUNT;i++){
   const j=i%12,{x,y,a,r}=orbit(j),k=Math.floor(i/12)%2;
   cls[i]=k;data[i]=j;tones[j].toArray(tint,i*3);
   const theta=(a+(rand()-.5)*(j<8?42:84))*Math.PI/180;
   const radius=(j<8?190:114)-k*6+5*(rand()+rand()-1);
   const phi=rand()*TAU,halo=rand()<.12;
   wheel.set([halo?x+23*Math.sin(phi):radius*Math.sin(theta),halo?-y+23*Math.cos(phi):radius*Math.cos(theta),rand()*.1],i*3);
 }
 function loadHome(c){
   const R=mulberry32(1000+c.i*7919), mask=c.live.uniforms.contour.value.image;
   const W=mask.width,H=mask.height, m=mask.getContext('2d').getImageData(0,0,W,H).data;
   const cv=document.createElement('canvas');cv.width=W;cv.height=H;
   const ctx=cv.getContext('2d');ctx.drawImage(c.art.img,0,0,W,H);
   const px=ctx.getImageData(0,0,W,H).data,L=c.lay;
   // Rejection sampling preserves both dark costumes and the light on the face.
   for(let i=0,n=0;i<COUNT&&n<COUNT*80;n++){
     const x=R(),y=R(),k=4*(Math.floor(x*W)+W*Math.floor(y*H));
     if(R()*255>=m[k])continue;
     home[3*i]=((L.ix+x*L.iw)/780-.5)*1.6;
     home[3*i+1]=(.5-(L.iy+y*L.ih)/1000)*2.05;
     home[3*i+2]=.013+.018*m[k+1]/255+.012*R();
     for(let q=0;q<3;q++)pigment[3*i+q]=Math.pow(px[k+q]/255,1.4)*1.4+[.11,.064,.023][q];
     i++;
   }
   for(const name of ['position','aPigment'])geo.attributes[name].needsUpdate=true;
   u.uAccent.value.copy(c.col);
 }
 const local=(v,x,y)=>v.set((x-innerWidth/2)*6/innerHeight,(innerHeight/2-y)*6/innerHeight,0);
 let start=null;
 addEventListener('pointermove',e=>{
   local(state.pointer,e.clientX,e.clientY);state.swirlT=Math.min(1,state.swirlT+.25);
   if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)start=null;
 },{passive:true});
 addEventListener('pointerdown',e=>{if(e.target.closest('#stage'))start={x:e.clientX,y:e.clientY,t:performance.now()}},{passive:true});
 for(const type of ['pointerup','pointercancel','blur'])addEventListener(type,()=>{start=null});
 let current=null,assembly=0,flight=null;
 const cover=new THREE.Mesh(new THREE.PlaneGeometry(30,12),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,color:0x0b0908}));
 cover.renderOrder=-2;scene.add(cover);
 function tick(dt,t,c,main,aligned,game){
   const p=game.progress,w=innerWidth,h=innerHeight;
   camera.right=3*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();
   u.uView.value.set(camera.right,3);if(game.projector)u.uProjector.value.set(...game.projector);
   if(current!==c && c){current=c;loadHome(c);assembly=0}
   if(!current)return;
   current.plane.updateWorldMatrix(true,false);main.updateMatrixWorld();
   u.uFrame.value.multiplyMatrices(main.projectionMatrix,main.matrixWorldInverse).multiply(current.plane.matrixWorld);
   state.focusT=start&&performance.now()-start.t>160?1:0;
   const k=1-Math.pow(.0018,dt);
   state.focus+=(state.focusT-state.focus)*(1-Math.pow(.001,dt));
   state.swirlT*=Math.pow(.25,dt);state.swirl+=(state.swirlT-state.swirl)*k;
   assembly+=((aligned||p>0?1:0)-assembly)*(1-Math.exp(-dt*(aligned?3.5:9)));
   const dial=document.querySelector('#dial').getBoundingClientRect();
   u.uDial.value.set((dial.left+dial.width/2-w/2)*6/h,(h/2-dial.top-dial.height/2)*6/h,dial.width/412*6/h);
   u.uTime.value=t;u.uProgress.value=p;u.uAssembly.value=assembly;
   u.uSwirl.value=state.swirl*(1-p);u.uFocus.value=state.focus;
   const exposure=Math.sin(Math.PI*current.K*current.K);
   u.uDemo.value=game.effect;u.uFlash.value=exposure*1.85;
   u.uSelected.value=game.area;u.uFound.value.set(game.found);
   u.uSizeBase.value=IS_MOBILE?1.05:1.26;
   if(game.flight&&game.flight!==flight){
     flight=game.flight;u.uFlight.value=.001;u.uKind.value=flight.kind;
     for(const [dest,node] of [[u.uFrom,flight.from],[u.uTo,flight.to]]){
       const r=node.getBoundingClientRect();local(dest.value,r.left+r.width/2,r.top+r.height/2);
     }
   }
   if(u.uFlight.value>0)u.uFlight.value=Math.min(1,u.uFlight.value+dt*1.35);
   cover.material.opacity=.22*THREE.MathUtils.smoothstep(p,.04,.68);
   points.visible=!!c||p>0;
   current.live.uniforms.uSpirit.value=Math.max((1-assembly)*.83,state.focus*.72,game.effect*.56,exposure*.96);
 }
 return {tick,draw(renderer){renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true}};
}
