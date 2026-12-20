import * as T from 'three';

// A second lens renders the near edge of the stage in the same WebGL context.
// One world unit per CSS pixel in the foreground. All four marks remain reachable.
export function studio(){
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,3000);
 camera.position.z=1200;
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 const lamp=(x,y,z,c,p)=>{const s=new T.DirectionalLight(c,p);s.position.set(x,y,z);scene.add(s);return s};
 scene.add(new T.HemisphereLight(0xffedcc,0xba8350,1.25));
 lamp(-3,6,3,0xffddb4,2.25); lamp(3,3,-4,0xffb452,3.8);
 const key=lamp(4,1,5,0xfff2d4,1.6);
 const metal=(color,shine=45)=>new T.MeshPhongMaterial({color,specular:0xf9cd7e,shininess:shine});
 const gold=metal(0xbd8242), pale=metal(0xffd989), ebony=metal(0x261e19), bronze=metal(0x714221), ink=metal(0x100e10,14);
 const glow=new T.MeshBasicMaterial({color:0xffe6a3,toneMapped:false});
 const glass=new T.MeshPhongMaterial({color:0x301b12,emissive:0x703100,specular:0xffffff,shininess:25});
 function mesh(p,g,m,x,y,z){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);p.add(obj);return obj}
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const disk=(p,m,x,y,z,r,d)=>{let o=mesh(p,new T.CylinderGeometry(r,r,d,36),m,x,y,z);o.rotation.x=Math.PI/2;return o};
 const rim=(p,m,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,7,48),m,x,y,z);
 const rod=(p,m,a,b,r)=>{const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
 const o=mesh(p,new T.CylinderGeometry(r,r,dir.length(),9),m,...start.lerp(end,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o};
 const root=Array.from({length:4},()=>group(scene));
 const [rig,seat,slate,light]=root;
 function tripod(p,top){
   for(const [x,z] of [[-25,8],[25,8],[0,-19]]){
     const y=-44;rod(p,gold,[x*.1,top,z*.1],[x,y,z],2);
     rod(p,ebony,[x*.58,(top+y)/2,z*.58],[x,y,z],1.2);
     box(p,pale,x,y,z,6,2,4);
   }
   box(p,bronze,0,top,0,19,6,13);box(p,pale,0,top+3,0,24,2,15);
 }
 tripod(rig,-9);
 const head=group(rig,0,7);
 box(head,gold,-5,0,0,48,30,22);box(head,ebony,-5,0,1,45,27,23);
 box(head,bronze,-5,0,13,39,20,1);box(head,ink,-5,0,14,37,18,1);
 for(let i=0;i<5;i++)box(head,gold,-18+i*4,0,15,1.3,12,1);
 disk(head,pale,8,0,15,5,2);disk(head,ink,8,0,16.3,3,1);
 const spools=[];
 for(const x of [-18,9]){
   const spool=group(head,x,26,3);spools.push(spool);
   disk(spool,bronze,0,0,0,13,7);disk(spool,pale,0,0,4,12,2);rim(spool,gold,0,0,5,12,1);
   for(let j=0;j<5;j++)disk(spool,ink,7*Math.sin(1.2566*j),7*Math.cos(1.2566*j),5,3.35,1);
   disk(spool,gold,0,0,5,2,2);
 }
 const lens=group(head,20,0);lens.rotation.y=Math.PI/2;
 for(const [i,r] of [10,8,9,10,12,14].entries())disk(lens,i%2?gold:ebony,0,0,i*3,r,3);
 disk(lens,glass,0,0,17,12,2);rim(lens,pale,0,0,18,13,1);disk(lens,glow,-4,4,18.3,2,1);
 box(head,gold,-33,1,0,8,8,7);
 // Folding legs and stretched black canvas of the director's chair.
 for(const z of [-14,14]){
   for(const sign of [-1,1]) {
     rod(seat,gold,[sign*24,-40,z],[-sign*22,-2,z],2.65);
     rod(seat,bronze,[sign*24,-40,14],[sign*24,-40,-14],1.6);
   }
   disk(seat,pale,0,-21,z,3.4,6);
 }
 for(const x of [-23,23]){
    rod(seat,gold,[x,-5,-14],[x,43,-17],1.85);
    rod(seat,gold,[x,0,13],[x,14,13],1.65);
    box(seat,pale,x,14,0,5,3,34);
 }
 box(seat,ebony,0,0,0,46,5,32);box(seat,gold,0,-1,16,46,2,2);
 box(seat,ink,0,28,-15,46,21,3);
 for(const y of [18,38])box(seat,gold,0,y,-13,46,1.25,2);
 const star=new T.Shape();
 for(let i=0;i<=16;i++){const a=i*Math.PI/8,r=i%2?3:8;star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 mesh(seat,new T.ShapeGeometry(star),pale,0,28,-12);
 // Slate hinge is at the left pin. Stripes on the two halves face one another.
 box(slate,gold,0,-11,0,70,50,5);box(slate,ink,0,-11,2,67,47,3);
 const hinge=group(slate,-34,19,0);
 for(const [p,x,y,k] of [[slate,0,11,1],[hinge,34,0,-1]]){
    box(p,ebony,x,y,1,70,9,7);
    for(let i=-2;i<=2;i++)box(p,pale,x+i*13,y,5,7,10,1).rotation.z=k*.49;
 }
 disk(slate,gold,-31,14,7,5,2);disk(slate,ink,-31,14,8,2,1);
 for(const y of [5,-17,-28])box(slate,gold,0,y,4,62,1,1);
 for(const x of [-11,11])box(slate,gold,x,-6,4,1,21,1);
 mesh(slate,new T.ShapeGeometry(star),pale,0,-6,4.2);
 for(const x of [-22,22])for(let i=-1;i<=1;i++)box(slate,bronze,x+i*4,-6,4,1.8,11,1);
 // Fresnel on a yoke with barn doors.
 tripod(light,-18);rod(light,gold,[0,-17,0],[0,2,0],3);
 const fresnel=group(light,0,14);
 disk(fresnel,ebony,0,0,0,22,32);
 for(let i=-14;i<16;i+=6)rim(fresnel,gold,0,0,i,22,1.2);
 const bulb=new T.MeshBasicMaterial({color:0xffdf98,toneMapped:false});
 disk(fresnel,bulb,0,0,16,19,2);
 for(const r of [7,11,15,20])rim(fresnel,r===20?gold:pale,0,0,17.4,r,r===20?2:.4);
 for(let i=0;i<4;i++){const side=group(fresnel);side.rotation.z=i*Math.PI/2;
   const flap=group(side,0,20,17);flap.rotation.x=1.04;
   box(flap,bronze,0,8,0,31,17,1.3);box(flap,ebony,0,8,1,29,15,1);
 }
 // A widening beam from the Fresnel follows the mark on the painting.
 const shaft=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{power:{value:0},clock:{value:0}},
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float power,clock; varying vec2 v;
     void main(){
       float d=(v.x-.5)/(.05+.44*v.y);
       float edge=1.-smoothstep(.48,1.,abs(d));
       float streak=.8+.11*sin(d*30.+clock)+.09*cos(d*45.-clock*.7);
       gl_FragColor=vec4(1.,.75,.34,power*streak*edge*pow(1.-v.y,1.4));
     }`
 }));
 scene.add(shaft);
 const duration=[1.6,1.7,.8,2], anim=[0,0,0,0]; let old=-1,boot=0,lap=0;
 const buttons=[...document.querySelectorAll('#equipment button')];
 // Focus marks rack inward as the dolly reaches its mark.
 const marks=group(scene),fine=new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,depthWrite:false});
 for(const x of [-1,1])for(const y of [-1,1]){
   box(marks,fine,x*45,y*60,0,20,1.4,1);box(marks,fine,x*55,y*50,0,1.4,21,1);
 }
 const rail=group(scene);
 for(const y of [-4,3])box(rail,bronze,0,y,0,470,2,2);
 for(let i=-12;i<=12;i++)box(rail,ebony,i*18,0,-2,6,14,2);
 const wheels=[-23,23].map(x=>{const hub=group(rig,x,-48);
   disk(hub,ink,0,0,0,6,8);rim(hub,gold,0,0,4,5,1);box(hub,pale,0,0,5,8,1,1);return hub});
 box(rig,ebony,0,-44,0,69,5,19);
 let elapsed=9,was=false;
 function tick(t,dt,i,K,game,travel,dolly=0){
   const take=!!document.body.dataset.hero;
   if(take&&!was)elapsed=0;
   was=take;elapsed+=dt;
   const mix=T.MathUtils.lerp, ease=T.MathUtils.smoothstep, p=game.progress;
   const clap=take?ease(elapsed,0,.32)*(1-ease(elapsed,.55,1.08)):0;
   boot+=dt;lap+=dt*(1.3+Math.max(0,anim[0])*6+K*7);
   if(i!==old){anim[2]=.75;old=i}
   const w=innerWidth,h=innerHeight;
   camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
   const phone=w<900&&h>w, short=h<510;
   const roll=.5+.5*Math.sin(t*1.48-.9),track=roll*.65+travel*.35;
   const span=Math.min(w,h*.54), unit=phone?span:Math.min(w*.52,h);
   const ax=phone?.105+track*.101:.095+track*.119;
   const target=phone?[[ax,.863,.322],[.866,.904,.253],[.53,.929,.242],[.101,.103,.188]]:
    [[ax,.814,.235],[.875,.86,.197],[.68,.892,.16],[.904,.143,.19]];
   // Reserve the gap between the score and the first selector for the lamp.
   // The camera and track occupy the apron below the lower perforations.
   const compact=phone&&!short;
   if(compact){
     target[0][1]=.944;
     target[0][2]=.084*h/unit;
     target[3]=[.194,.04,Math.min(48,.057*h)/unit];
   }
   const call=Math.sin(Math.PI*anim[0]/duration[0]);
   root.forEach((g,j)=>{
     if(buttons[j].dataset.fire){anim[j]=duration[j];delete buttons[j].dataset.fire}
     anim[j]=Math.max(0,anim[j]-dt);
     const a=Math.sin(Math.PI*anim[j]/duration[j]);
     let [x,y,z]=target[j];
     if(j===0){x+=.067*call;y+=p*.059;z*=1+.21*call}
     if(j===1){x-=.05*a;y-=.033*a}
     if(j===2){x=mix(x,.5,clap);y=mix(y+.009*Math.sin(t*2),.545,clap);z*=1+clap*1.42;y+=.23*p}
     if(j===3){x+=.015*Math.sin(t);y+=.008*Math.cos(t*1.2)}
     if(short){y=j===3?.22:.86;z*=.76}
     let size=Math.max(46,z*unit)*(1+a*.105);
     if(compact&&j===0){
       y=mix(.944+.011*dolly,.922,p);
       size=mix(h*(.084-.020*dolly),Math.max(46,.322*unit)*(1+.21*call)*(1+a*.105),p);
     }
     if(compact&&j===3){
       x=mix(.194+.004*Math.sin(t),.101+.015*Math.sin(t),p);
       y=mix(.04+.002*Math.cos(t*1.2),.103+.008*Math.cos(t*1.2),p);
       size=mix(Math.min(48,.057*h)*(1+a*.06),Math.max(46,.188*unit)*(1+a*.105),p);
     }
     const style=buttons[j].style;
     const tx=j===0?(phone?.16:.16):target[j][0];
     style.setProperty('--x',tx*w+'px');style.setProperty('--y',target[j][1]*h+'px');style.setProperty('--size',Math.max(46,target[j][2]*unit*(short?.76:1))+'px');
     g.position.set((x-.5)*w,(.5-y)*h-(j===3?-1:1)*size*1.3*Math.exp(-boot*5),j===2?110:0);
     g.scale.setScalar(size*.01);g.rotation.x=.14;
   });
   light.scale.y*=-1;
   wheels.forEach(o=>o.rotation.z=-rig.position.x/7);
   rail.position.set(-w*.5+80,rig.position.y-54*rig.scale.x,-28);rail.scale.x=w/470*.54;
   const focus=Math.max(travel,call,clap,.52*Math.pow(roll,5))*(1-p);
   fine.opacity=focus*.92;
   marks.scale.setScalar((1.85-.85*focus)*span/310);
   marks.position.set((phone?0:-K*Math.min(540,w*.44)/2),h*.17,55);
   head.rotation.y=-.35+.32*Math.sin(t*1.48)-.79*call-.38*clap;
   head.rotation.z=.21+.13*Math.cos(t*1.48)+.2*call;
   spools.forEach(g=>g.rotation.z=-lap);
   seat.rotation.y=.31+Math.sin(t*.8)*.1+Math.PI*2*(1-Math.cos(Math.PI*anim[1]/duration[1]))/2;
   slate.rotation.y=-.32;slate.rotation.z=.15+.075*Math.sin(t*1.7)-clap*.22;
   hinge.rotation.z=take?.61*(1-ease(elapsed,.32,.415))+.16*ease(elapsed,.47,.77):
     (.4+.14*Math.sin(t*2))*(1-Math.pow(Math.sin(Math.PI*anim[2]/.8),6));
   fresnel.rotation.y=(phone?1:-1)*(.68+.3*Math.sin(t*.82)-.44*Math.sin(Math.PI*anim[3]/2));fresnel.rotation.x=-.48;
   const beam=Math.sin(Math.PI*anim[3]/2);
   const originScale=compact?Math.min(1,Math.abs(light.scale.y)/.73):1;
   const fromX=light.position.x+(phone?8:-8)*originScale,fromY=light.position.y-18*originScale;
   game.projector=[fromX*6/h,fromY*6/h];
   const dx=-fromX+Math.sin(.78*t)*w*.14,dy=-.27*h-fromY;
   shaft.rotation.z=Math.atan2(-dx,dy);
   shaft.position.set(fromX+dx*.5,fromY+dy*.5,-90);
   shaft.scale.set(Math.min(w*.62,470),Math.hypot(dx,dy),1);
   shaft.material.uniforms.power.value=.23+.34*beam+.21*K+.055*Math.sin(t*2);
   shaft.material.uniforms.clock.value=t;
   key.position.x=3+Math.cos(t*.95);bulb.color.set(anim[3]>.3?0xfffbe6:0xffd386);
 }
 return {tick,draw(renderer){
   renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;
 }};
}
