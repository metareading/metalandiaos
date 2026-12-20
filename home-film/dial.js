import {areas} from './story.js';
export const colours=['#69bcff','#ffd06a','#a7dc68','#b4a0ff','#fe9e77','#d589ff','#55deca','#ff82af','#69ecc2','#ff855b','#79aaff','#ef9af2'];
const tau=2*Math.PI;
export function orbit(i){
 const inner=i>=8, a=inner?(i-8)*90+45:i*45,r=inner?82:153;
 return {a,r,x:r*Math.sin(a*tau/360),y:-r*Math.cos(a*tau/360)};
}
export function dial(el,select){
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const star=(r,k)=>loop(16,i=>[Math.sin(i*tau/16)*(i%2?k:r),-Math.cos(i*tau/16)*(i%2?k:r)].join(',')+' ');
 el.innerHTML=`<svg viewBox="-206 -206 412 412" aria-hidden="true">
 <defs>
 <radialGradient id="depth"><stop stop-color="#80542c"/><stop offset=".34" stop-color="#24190e"/><stop offset=".66" stop-color="#100e0d"/><stop offset="1" stop-color="#2e2011"/></radialGradient>
 <linearGradient id="brass" x2=".95" y2=".38"><stop stop-color="#775026"/><stop offset=".32" stop-color="#ffe2a1"/><stop offset=".54" stop-color="#a36b31"/><stop offset=".82" stop-color="#fbda8d"/><stop offset="1" stop-color="#996332"/></linearGradient>
 </defs>
 <circle r="200" fill="url(#depth)" fill-opacity=".37" stroke="url(#brass)" stroke-width="1"/>
 ${colours.map((tone,i)=>{
   const {a}=orbit(i),r=i<8?151:79;
   const d=(i<8?21:42)*Math.PI/180,x=r*Math.sin(d),y=-r*Math.cos(d);
   return `<path class="sector" transform="rotate(${a})" d="M${-x} ${y}A${r} ${r} 0 0 1 ${x} ${y}" fill="none" stroke="${tone}" stroke-width="${i<8?56:52}" opacity=".115"/>`
 }).join('')}/>
 <g fill="none" stroke="#eac179">
 ${[195,190,122,118,45,38].map(r=>`<circle r="${r}" opacity=".57"/>`).join('')}
 ${loop(120,i=>`<path opacity="${i%5?.4:.85}" transform="rotate(${i*3})" d="M0 -194v${i%5?3:7}"/>`)}
 ${loop(8,i=>`<path opacity=".36" transform="rotate(${i*45+22.5})" d="M0 -122V-190"/>`)}
 ${loop(4,i=>`<path opacity=".28" transform="rotate(${i*90})" d="M0 -45V-118"/>`)}
 <polygon points="${star(130,113)}" stroke="url(#brass)" stroke-width="1.25"/>
 <g class="needle"><path d="M0 -116L5 -47L0 -30L-5 -47Z" fill="url(#brass)"/><circle cy="-116" r="3" fill="#ffefb0"/></g>
 <g class="rose"><polygon points="${star(42,12)}" fill="url(#brass)" stroke="#ffdb8d"/><polygon points="${star(30,8)}" fill="#3c240b"/><circle r="6" fill="#fff5c3"/></g>
 </g></svg>`+areas.map(([name,path],i)=>{
 const {x,y}=orbit(i);
 return `<button style="--tone:${colours[i]};left:${50+x/4.12}%;top:${50+y/4.12}%" aria-pressed="false" aria-label="${name}"><svg viewBox="-18 -18 36 36" aria-hidden="true"><path d="${path}"/></svg><span>${name}</span></button>`
 }).join('');
 const buttons=[...el.querySelectorAll('button')];let angle=0;
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 return (i,found)=>{
   angle+=((orbit(i).a-angle+180)%360+360)%360-180;
   el.querySelector('.needle').style.transform='rotate('+angle+'deg)';
   el.querySelectorAll('.sector').forEach((arc,j)=>arc.setAttribute('opacity',j===i?'.34':found(j)?'.21':'.10'));
   buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.classList.toggle('found',found(j))});
 };
}
