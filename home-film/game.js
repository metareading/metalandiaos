import {areas,props,productions,symbols,kinds,propTypes} from './story.js';
import {dial} from './dial.js';

export function makeGame(){
 const $=s=>document.querySelector(s), body=document.body;
 const storage='metalandia.film.1';
 let collected={};
 try{collected=JSON.parse(sessionStorage.getItem(storage)||'{}')||{}}catch{}
 const gear=[...document.querySelectorAll('#equipment button')],counters=[...document.querySelectorAll('.score')];
 let hero=null,active=-1,timer=0,mode='reel',elapsed=0,action=false,area=-1;
 const game={progress:0,effect:0,area:-1,flight:null,found:new Float32Array(12),prop:-1};
 const turn=dial($('#dial'),select);
 const poster=()=>body.classList.contains('poster');
 function counts(){
   counters.forEach((b,k)=>{
     const n=Object.values(collected).filter(v=>v===k).length;
     b.querySelector('b').textContent=n;b.setAttribute('aria-label',kinds[k]+' · '+n);
   });
 }
 function award(id,k,from){
   const key=hero.id+'/'+id;
   if(Object.hasOwn(collected,key))return symbols[k]+' '+kinds[k];
   collected[key]=k;
   try{sessionStorage.setItem(storage,JSON.stringify(collected))}catch{}
   counts();game.flight={kind:k,from,to:counters[k]};
   counters[k].classList.remove('plus');void counters[k].offsetWidth;counters[k].classList.add('plus');
   window.dispatchEvent(new CustomEvent('metalandia:discovery',{detail:{id:key,kind:kinds[k]}}));
   return symbols[k]+' +1 · '+kinds[k];
 }
 function close(){
   clearTimeout(timer);active=-1;game.prop=-1;
   delete body.dataset.explore;
   gear.forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 function show(j){
   if(mode!=='reel'||!hero)return;
   if(active===j){close();return}
   close();active=j;game.prop=j;game.effect=1;
   const b=gear[j];b.dataset.fire='1';b.setAttribute('aria-pressed','true');
   body.dataset.explore=j;
   $('#discovery small').textContent=props[j]+'  ·  '+award('prop/'+j,propTypes[j],b);
   $('#discovery p').textContent=productions[hero.id][j+1];
   timer=setTimeout(close,11000);
 }
 function refresh(){
   if(!hero)return;
   gear.forEach((b,j)=>b.classList.toggle('earned',Object.hasOwn(collected,hero.id+'/prop/'+j)));
   for(let j=0;j<12;j++)game.found[j]=Number(Object.hasOwn(collected,hero.id+'/area/'+j+'/0'))+Number(Object.hasOwn(collected,hero.id+'/area/'+j+'/1'));
   turn(game.area,j=>game.found[j]>0);
 }
 function select(j){
   if(mode!=='mission')return;
   area=game.area=j;action=false;read();
 }
 function read(){
   const k=Number(action),item=areas[area];
   $('#word').textContent=item[0]+'  ·  '+award('area/'+area+'/'+k,k,$('#dial').querySelectorAll('button')[area]);
   $('#prompt').textContent=item[2+k];
   $('#next').textContent=action?'Към въпроса':'Разкрийте задачата';
   refresh();
 }
 $('#next').onclick=()=>{if(area<0)select(game.area);else {action=!action;read()}};
 $('#discovery').onclick=close;
 gear.forEach((b,j)=>{b.setAttribute('aria-label',props[j]);b.onclick=()=>{show(j);refresh()}});
 function lock(on){
   for(const name of ['#stage','.bulbs','#equipment','#pick','#still'])$(name).inert=on;
 }
 function enter(){
   mode='mission';game.progress=1;body.dataset.shot=mode;
   $('#mission').inert=false;$('#mission').setAttribute('aria-hidden','false');
   $('#return').focus({preventScroll:true});
 }
 function pick(h){
   if(mode!=='reel')return;
   close();hero=h;mode='take';body.dataset.shot=mode;elapsed=0;area=-1;
   gear[2].dataset.fire='1';const path=productions[h.id];
   game.area=areas.findIndex(a=>a[0]===path[0]);
   $('#mission h2').textContent=path[5];$('#chapter').textContent=h.name+' · МИСИЯ';
   $('#word').textContent='Метамер';$('#prompt').textContent='Каква дарба носите на света?';
   $('#next').textContent='Открийте област „'+path[0]+'“';refresh();lock(true);
   if(poster())enter();
 }
 function reset(){
   mode='reel';game.progress=0;game.area=-1;delete body.dataset.shot;
   lock(false);game.onReturn?.();
 }
 function back(immediate=false){
   close();if(mode==='reel')return;
   $('#mission').inert=true;$('#mission').setAttribute('aria-hidden','true');
   if(immediate||poster()||!game.progress){reset();return}
   mode='return';body.dataset.shot=mode;
 }
 $('#return').onclick=()=>back();
 function tick(dt){
   game.effect=Math.max(0,game.effect-dt*.72);
   if(mode==='take'){
     elapsed+=dt;
     if(elapsed>1.72){mode='cross';body.dataset.shot=mode}
   }
   if(mode==='cross'){
     game.progress=Math.min(1,game.progress+dt/1.82);
     if(game.progress>=1)enter();
   }else if(mode==='return'){
     game.progress=Math.max(0,game.progress-dt/1.16);
     if(!game.progress)reset();
   }
   if(mode==='cross'||mode==='return')$('#mission').style.setProperty('--reveal',Math.max(0,(game.progress-.64)/.36));
 }
 addEventListener('keydown',e=>{
   if(e.key==='Escape'&&(mode!=='reel'||active>=0)){e.stopImmediatePropagation();back();return}
   if(mode!=='reel'&&['ArrowRight','ArrowLeft','Enter',' '].includes(e.key)){
     e.stopImmediatePropagation();
     if(mode==='mission'&&e.key.startsWith('Arrow'))select((game.area+(e.key==='ArrowRight'?1:11))%12);
   }
 },true);
 counts();$('#mission').inert=true;
 return Object.assign(game,{pick,back,tick,close,set(h){if(hero!==h){close();hero=h;refresh()}},
  busy:()=>mode!=='reel',paused:()=>active>=0||mode!=='reel'});
}
