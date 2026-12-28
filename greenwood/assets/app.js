
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const nw=s=>s.replace(/[а-яА-Я\d]+-[а-я]+/g,'<span class="nw" style="white-space:nowrap">$&</span>');
const HY='<span class="nw">';
const SC=[
 ['23:03','Различност','Ражда се Вашият герой','','Фридрих · Странник над морето от мъгла · 1818','През новата година в коя област искате да се разширявате?'],
 ['23:08','ЧудоВище','Осем маски, осем капана','','Врубел · Седнал демон · 1890','Кое Ви тежи?'],
 ['23:13','Вдъхноводещ','Кой ще Ви вдъхнови тази нощ?','','Вермеер · Астрономът · 1668','Кое умение и кой артефакт да спечели Вашата маса?'],
 ['23:17','План','Островърхата шапка','','Рембранд · Аристотел с бюста на Омир · 1653','Как се чувствате, когато правите план?'],
 ['23:24','Призив за действие','Старо и ново','','Фридрих · Жена пред изгряващото слънце · 1818','Как се чувствате, когато действате?'],
 ['23:27','Изпитание','Приказката, която помни','','Ангвисола · Партия шах · 1555','Как се чувствате, когато трябва да помните?'],
 ['23:35','Съкровище','Най-доброто от всяка маса','','Вермеер · Изкуството на живописта · 1668','Вашето листче: една идея за новата година.'],
 ['23:43','Еликсир','Вашата история','','Уотърхаус · Душата на розата · 1908','С какъв спомен да си тръгнат гостите Ви?',[
  ['8a','Приказната история','Историята с 20-те думи от вечерта.','c11'],['8b','Писмо до догодина','Една картичка до себе си: герой, чудовище, едно действие.','c10'],['8c','Тост на Героя','Масите разказват историята си. После вдигаме общ тост.','c8']]]
];
const PROG=[
 [5,'Име на Героя','Прилагателно и животно: „Смелият Таралеж“. И една мисия за новата година.','Не Ви е кеф от нещо? Пробвайте да го правите като друг герой.'],
 [5,'Трите проблема','Масата избира чудовище и пише на три листчета: какво пречи отвън, отвътре и „защо изобщо“.','Името на пречката. Така тя започва да намалява.'],
 [4,'Отключване','Вдъхноводещият дава бърза загадка.','1 умение и 1 артефакт.'],
 [7,'Шапка и приказна история','Масата връзва 5 думи в най-смешната история и пише 2–3 листчета с идеи.','Колкото по-луда, толкова по-добре се помни.'],
 [3,'1 минута креативност','Колко неща можете да направите от „Старо“? Рими, рисунки, нови употреби.','Нещо старо си тръгва. Нещо ново идва.'],
 [8,'20 думи с приказна история','Чувате 20 думи само веднъж. После ги връщате с история.','Да откриете как да използвате паметта си много по-продуктивно и забавно.'],
 [8,'Листчета по масите','Един човек от всяка маса обяснява 3 листчета и чете 1 история или най-забавното.','Пеем, докато говорим. Танцуваме, докато се движим. Рисуваме, докато пишем.','Какво отнасяте от срещата'],
 [5,'Концентрация без стрес','Най-добрият начин да научат нещо е да го предадат нататък, като разкажат историята си от тази вечер.','Променени са, ако са открили как да правят с радост 1 нещо, което преди им е тежало.']];
const prog=i=>{const [m,g,d,t,l]=PROG[i];return `<div class="prog"><p class="pt"><b>${SC[i][0]}</b> · ${m} минути</p><h3>${nw(g)}</h3><p class="pl"><i>На масите</i>${nw(d)}</p>${t?`<p class="pl"><i>${l||'Отнасяте'}</i>${nw(t)}</p>`:''}</div>`};
const FREE='оставяме на Вдъхноводещия';
const FACTS=[['Предприемач','На 19 години стартира софтуерна компания и клуба по предприемачество Start It Smart.'],['Сугестопедагог','От последната група на проф. д-р Георги Лозанов.'],['MetaReading','Памет, концентрация и бързо четене.<br>200+ курса, 2000+ участници'],['За един час','Да откриете как да използвате паметта си много по-продуктивно и забавно.']];
const KEYS=['ego','bega','emo','nema','umcho','uma','stanka','baron'];
const MASK={ego:'speaker',bega:'sleeper',emo:'weeper',nema:'calm',umcho:'wolf',uma:'cat',stanka:'glasses',baron:'crown'};
const TRAP={ego:'Обсъждане',bega:'Отлагане',emo:'Оплакване',nema:'Обясняване',umcho:'Осъждане',uma:'Обмисляне',stanka:'Оценяване',baron:'Прегаряне'};
const P3={bega:['стрес и яд','натрупване, крайни срокове','искам ли въобще да го правя'],
 baron:['умората, която приемате за усърдие','работата се трупа, разговорите стават дълги и скъпи','отричането, че сте едно с Цялото'],
 ego:['какво ще кажат за мен','всички искат нещо от мен едновременно','кой съм, ако не съм това, което другите виждат'],
 emo:['умора и обида, че все на мен се пада','едни и същи жалби пред едни и същи хора','защо точно аз'],
 nema:['страх, че няма да ме разберат','дълги обяснения вместо действие','трябва ли да се оправдавам, за да съм прав'],
 umcho:['аз не мога да пиша','белият лист','достоен ли съм изобщо да започна'],
 uma:['мисли, които се въртят в кръг','решения, които чакат седмици','ами ако сбъркам'],
 stanka:['страх от оценката','изпити, бележки, сравнения','струвам ли толкова, колкото оценката ми']};
const WORDS='шапка жезъл кристал врата таралеж балон ключ луна кон ябълка книга мост китара сняг часовник лодка перо фенер корона звезда'.split(' ');
window.__parts.objects(new Proxy({},{get:(_,k)=>PIC['o-'+k]})); window.__objects={};
let A={}; try{A=JSON.parse(localStorage.getItem('gw5b')||'{}')}catch(e){}
const put=(k,v)=>{if(v===''||v==null)delete A[k];else A[k]=v;try{localStorage.setItem('gw5b',JSON.stringify(A))}catch(e){}draw()};
const q=(i,body)=>`<div class="q" id="q${i+1}" data-q="${[0,1,3,4].includes(i)?'his':'draft'}"><p class="qn">Въпрос ${i+1}</p><h3 class="do">${nw(SC[i][5])}</h3>${body}<p class="seal" id="a${i}" aria-live="polite"></p></div>`;
const btns=i=>`<div class="games" data-games="${i}" style="--n:${SC[i][6].length}"></div><div class="panel" id="p${i}" aria-live="polite"></div>`;
const STEPS4=['Първата стъпка е да поемете дълбоко въздух, да изправите вълшебната пръчица … и тя е гръбначният стълб.','След това се усмихвате.','След това поставяте островърхата шапка отзад и над главата на около 10-15 см.','Последната стъпка е да действате по-бързо, отколкото може да мислите. Например да пишете.'];
const FEEL=[['-2','Побърква ме'],['-1','Дразни ме'],['0','Приемам'],['+1','Радва ме'],['+2','Вдъхновява ме']];
const PLAY=[
`<p class="hint">Старата година изтича. Докоснете часовника.</p>
 <iframe loading="lazy" class="figbox" id="fig1" title="Пясъчен часовник, който става крилата жена"></iframe>
 <div class="pills" id="era"><button class="pill" type="button" data-v="0">Старата година</button><button class="pill" type="button" data-v="1">Новата година</button></div>
 <svg class="pulse" id="pulse" viewBox="0 0 520 70" aria-hidden="true"><path/></svg>
 <p class="lead" id="pulset" aria-live="polite"></p>`+q(0,`<div class="mmbox" id="mm"></div>`),
q(1,`<p class="hall">Назовете сянката и тя започва да намалява.</p><div class="wheelbox" id="wheel"></div>`)+`<div class="ctl"><div class="m5"><div class="m5-stage three"><div class="mfig" id="fig-monster" aria-hidden="true"></div></div><div class="m5-row">${['Отвътре','Отвън','Защо изобщо'].map((n,i)=>`<button type="button" class="m5-c" data-face="${i}" aria-pressed="false"><b>${n}</b><q></q></button>`).join('')}</div></div></div>`,
`<button class="reveal" id="reveal" type="button" aria-expanded="false"><img data-pic="photo" alt="" loading="lazy" decoding="async"><span>Докоснете</span></button>
 <div class="who" id="who"><b>Димитър Караманчев</b><span>Предприемач, сугестопедагог и автор на MetaReading</span>
 <div class="pills" id="facts">${FACTS.map((f,i)=>`<button class="pill" type="button" data-f="${i}" aria-pressed="false">${f[0]}</button>`).join('')}</div><p class="lead fact" id="fact" aria-live="polite"></p>
 <a class="pill solid ted" href="https://www.youtube.com/watch?v=nEx9G_6_YKs" target="_blank" rel="noopener">▶ TEDxSofia „Мета: Ускеф“</a><p class="hint">Ускеф = успех с кеф</p></div>`
 +q(2,`<div class="games" data-pick="skill" style="--n:3"></div><div style="height:12px"></div><div class="games" data-pick="art" style="--n:3"></div>`),
`<div class="pills steps" id="steps">${STEPS4.map((x,i)=>`<button class="pill" type="button" data-s="${i}" aria-pressed="false" aria-label="Стъпка ${i+1}">${i+1}</button>`).join('')}</div><p class="lead fact" id="step" aria-live="polite"></p>
 <p class="hint">Докоснете шапката 5 пъти.</p><button class="hat" id="hat" type="button" aria-label="Островърхата шапка"><img src="${PIC.hat}" alt="" loading="lazy" decoding="async"></button>
 <div class="words" id="words" aria-live="polite"></div><p class="lead" id="hatsay"></p>`+q(3,`<div class="pack heartbox" id="heart"></div>`),
`<p class="hint">Колко неща можете да направите от „Старо“?</p><iframe loading="lazy" class="figbox" id="fig5" title="Пясъчен часовник за една минута"></iframe>
 <p class="lead" id="min" aria-live="polite">Всяка идея е едно докосване.</p><div class="pills"><button class="pill solid" id="idea" type="button">Започнете</button></div>`+q(4,`<div class="pills" id="feel5">${FEEL.map(f=>`<button class="pill" type="button" data-x="act" data-v="${f[1]} (${f[0]})">${f[0]} · ${f[1]}</button>`).join('')}</div>`),
`<p class="hint">Чуйте приказката. Колко думи ще върнете?</p><div class="tale" id="tale" aria-live="polite"></div><div class="pills" id="chips"></div><div class="pills"><button class="pill solid" id="taleb" type="button">Започнете приказката</button></div>`
 +q(5,`<div class="pack attbox" id="att"></div>`)+`<div class="q loto" data-q="draft"><h3 class="do">Да играем ли Лото на паметта, с малки награди?</h3><p class="hall">Всяка маса има карта с думи. Първата пълна карта взима награда.</p><div class="games" id="loto" style="--n:2"></div><p class="seal" id="aloto" aria-live="polite"></p></div>`,
q(6,`<textarea class="slip" id="slip" maxlength="140" placeholder="През новата година…" aria-label="Вашето листче"></textarea>`),
`<p class="hint">Това беше Вашият път тази нощ. Докоснете звезда.</p><iframe loading="lazy" class="pathbox" id="path" title="Пътят през нощта"></iframe>
 <p class="lead">Концентрация без напрежение, с вдъхновение.</p><p class="hint">Начинът, по който правим едно нещо, е начинът, по който правим всичко.</p>`+q(7,btns(7))];
const DIM=[[1000,1281],[960,509],[1200,1364],[1200,1257],[960,684],[1200,948],[1178,1400],[720,1107]];
$('#main').innerHTML=
`<section class="scr" id="top"><div class="film"><img src="${PIC.poster}" alt="Галерия с класически картини"><video id="film" muted playsinline autoplay preload="metadata" poster="${PIC.poster}"></video></div>
 <p class="kick">Greenwood · 31 декември · 23:00</p><h1>Новогодишният Герой</h1>
 <p class="lead">Един час игри за паметта, въображението и смеха. За големи и деца.</p>
 <h3 class="do">8 сцени. 8 въпроса. Влезте в първата.</h3>
 <iframe loading="lazy" class="reel" id="reel" title="Осемте сцени на нощта"></iframe></section>`
+SC.map((s,i)=>`<section class="scr step scene" id="s${i+1}" data-i="${i}"><figure class="paint"><img data-pic="s${i+1}" alt="${s[4]}" loading="lazy" decoding="async" width="${DIM[i][0]}" height="${DIM[i][1]}"></figure>
 <p class="credit">${s[4]}</p><p class="no">Сцена ${i+1}</p><h2 class="kicker">${s[1]}</h2><p class="ttl">${s[2]}</p>${prog(i)}${PLAY[i]}</section>`).join('')
+`<section class="scr" id="night"><button class="ten" id="ten" type="button" aria-label="Пуснете обратното броене">23:58</button>
 <p class="lead">Играта свършва в 23:48. Има време за чаши, якета и фойерверки.</p></section>
<section class="scr" id="end"><div class="wrap"><div class="seals" id="list"></div><p class="kicker" id="sum" role="status"></p>
 <input class="mail" id="mail" type="email" inputmode="email" autocomplete="email" placeholder="Вашият имейл" aria-label="Вашият имейл">
 <button class="cta" id="ok" type="button">Потвърди</button><button class="cta ghost" id="copy" type="button">Копирайте за WhatsApp</button>
 <p class="said" id="said" role="status"></p><button class="see" id="see" type="button" aria-expanded="false">Вижте текста</button><textarea id="ta" hidden readonly spellcheck="false" aria-label="Вашите отговори като текст"></textarea></div></section>`;
$$('[data-pic]').forEach(i=>i.src=PIC[i.dataset.pic]);
/* the film: the first five seconds, from memory, so it plays from one file on a phone */
{const v=$('#film');v.muted=true;
 const load=()=>{if(v.src)return;v.src=PIC.film;if(!CALM)v.play().catch(()=>{})};if(document.readyState==='complete')load();else addEventListener('load',load,{once:true});$('.film').addEventListener('click',()=>{v.currentTime=0;v.play().catch(()=>{})})}
/* answers: one per scene */
const LOTO={'Да':'с Лото на паметта','Не':'без Лото'};
const gname=i=>{const g=SC[i][6].find(g=>g[0]===A['g'+i]);return g?g[1]:''};
const ans=i=>[A.sphere,A.trap,[A.skill,A.art].filter(Boolean).join(' и '),A.plan,A.act,A.rate,A.slip,gname(7)][i]||'';
const message=()=>'Здравейте! Отговорите ни за Новогодишния час в Greenwood:\n\n'+SC.map((s,i)=>`${i+1}. ${s[1]}: ${ans(i)||FREE}`).join('\n')+'\n\nЛото на паметта: '+(A.loto?A.loto.toLowerCase():FREE)+(A.mail?'\n\nИмейл: '+A.mail:'');
function draw(){
 $$('[data-g]').forEach(b=>b.setAttribute('aria-pressed',A['g'+b.dataset.step]===b.dataset.g));
 $$('[data-x]').forEach(b=>b.setAttribute('aria-pressed',A[b.dataset.x]===b.dataset.v));
 let n=0;SC.forEach((s,i)=>{const a=ans(i);if(a)n++;const e=$('#a'+i);e.textContent=a?'✓ избрано: '+a:'';e.classList.toggle('on',!!a);
  if(s[6]){const g=s[6].find(g=>g[0]===A['g'+i]);$('#p'+i).innerHTML=g?`<span>${nw(g[2])}</span>`:''}});
 $('#list').innerHTML=SC.map((s,i)=>`<a href="#q${i+1}" class="${ans(i)?'on':''}" aria-label="Въпрос ${i+1}: ${s[1]}">${i+1}</a>`).join('');
 {const e=$('#aloto');e.textContent=A.loto?'✓ избрано: '+LOTO[A.loto]:'';e.classList.toggle('on',!!A.loto)}
 $('#sum').textContent=n+' от 8 отговора';$('#ta').value=message();fit();$('#count').textContent=n+' от 8';
 $$('#trail i').forEach((d,i)=>d.classList.toggle('done',!!ans(i)));
}
const fit=()=>{const t=$('#ta');if(t.hidden)return;t.style.height='auto';t.style.height=t.scrollHeight+4+'px'};
$('#see').addEventListener('click',()=>{const t=$('#ta');t.hidden=!t.hidden;$('#see').textContent=t.hidden?'Вижте текста':'Скрийте текста';$('#see').setAttribute('aria-expanded',!t.hidden);fit()});
function burst(x,y){if(CALM)return;for(let i=0;i<18;i++){const s=document.createElement('i'),a=Math.random()*6.28,d=30+Math.random()*80;s.className='hit';s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--x',Math.cos(a)*d+'px');s.style.setProperty('--y',Math.sin(a)*d+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),950)}}
const pop=el=>{const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2)};
$('#trail').innerHTML=SC.map(()=>'<i></i>').join('');
$$('[data-games]').forEach(box=>{const i=+box.dataset.games;SC[i][6].forEach(g=>{const b=window.__parts.button({obj:g[3],label:g[1]});b.dataset.step=i;b.dataset.g=g[0];box.appendChild(b);b.addEventListener('click',()=>{const on=A['g'+i]===g[0];put('g'+i,on?'':g[0]);if(!on)pop(b)})})});
const EXTRA={skill:[['памет','c3'],['концентрация','goal'],['въображение','c9']],art:[['островърхата шапка','hat'],['жезълът','staff'],['кристалът','crystal']]};
[['Да','c8'],['Не','frame']].forEach(([v,o])=>{const b=window.__parts.button({obj:o,label:v});b.dataset.x='loto';b.dataset.v=v;$('#loto').appendChild(b);b.addEventListener('click',()=>{put('loto',A.loto===v?'':v);pop(b)})});
$$('[data-pick]').forEach(box=>{const k=box.dataset.pick;EXTRA[k].forEach(([l,o])=>{const b=window.__parts.button({obj:o,label:l});b.dataset.x=k;b.dataset.v=l;box.appendChild(b);b.addEventListener('click',()=>{put(k,A[k]===l?'':l);pop(b)})})});
/* controls mount near their screen; frames sleep off the screen */
const near=(el,f,m)=>{const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();try{f()}catch(e){console.warn(el.id+': '+e.message)}}},{rootMargin:m||'90% 0px'});io.observe(el)};
function frame(el,name,ready,m){near(el,()=>{let vis=false;const tell=()=>el.contentWindow.postMessage({type:'sleep',on:!vis},'*');
 el.addEventListener('load',()=>{tell();if(ready)ready(el.contentWindow)});
 el.src='assets/'+name+'.html';
 new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;tell()}).observe(el)},m)}
frame($('#reel'),'reel',null,'10% 0px');
addEventListener('message',e=>{if(e.source===$('#reel').contentWindow&&e.data&&e.data.type==='ep5-role'){const s=document.getElementById(e.data.hero);if(s)setTimeout(()=>s.scrollIntoView({behavior:CALM?'auto':'smooth'}),CALM?0:700)}});
const figs={}, F='hero';
const setFig=(id,v)=>{const m=figs[id]&&figs[id].__мфиг;if(m&&m.задай)m.задай(F,v,true)};
let era=0;
function setEra(v){era=v;setFig('fig1',v);$$('#era button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));
 $('#pulse').classList.toggle('calm',!!v);const w=v?130:52,h=v?14:30;let d='M-140 35';for(let x=-140;x<660;x+=w)d+=v?` q${w/4} -${h} ${w/2} 0 t${w/2} 0`:` l${w*.4} 0 l${w*.1} -${h} l${w*.15} ${h*1.8} l${w*.1} -${h*.8} l${w*.25} 0`;$('#pulse path').setAttribute('d',d);
 $('#pulset').textContent=v?'В нас живеят много личности и това е нормално. С друг герой се променят и дишането, и пулсът.':'Не Ви е кеф от нещо? Пробвайте да го правите като друг герой.'}
$$('#era button').forEach(b=>b.addEventListener('click',()=>setEra(+b.dataset.v)));
frame($('#fig1'),'fig',w=>{figs.fig1=w;setEra(era);w.document.addEventListener('click',()=>setEra(era?0:1))});
frame($('#fig5'),'fig',w=>{figs.fig5=w;setFig('fig5',0)});
setEra(0);
const place=(id,label,relief)=>({id,label,relief});
near($('#mm'),()=>window.mountMettamer($('#mm'),{lang:'bg',title:'',say:{back:'Обратно',choose:'Навътре или навън',won:'Вашите области'},won:[],level:'rest',spheres:[
 {id:'metta',name:'Навътре',line:'4 области',places:[place('12','ВИЗИЯ','eye'),place('1','ЗДРАВЕ','staff'),place('9','ПРИЗВАНИЕ','mountain'),place('4','ХАРАКТЕР','sword')]},
 {id:'meta',name:'Навън',line:'8 области',places:[place('3','УМ','labyrinth'),place('8','ФИНАНСИ','lily'),place('6','РОД','wheat'),place('11','МЪДРОСТ','nautilus'),place('2','ЕМОЦИИ','wave'),place('10','ТВОРЧЕСТВО','feather'),place('7','СРЕДА','people'),place('5','ЛЮБОВ','lyre')]}]},{}));
$('#mm').addEventListener('control:pick',e=>{const l=e.detail.label;if(l)put('sphere',l[0]+l.slice(1).toLowerCase())});
let people=null;
const face=i=>{$$('.m5-c').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});if(people)people.light(i)};
function mask(k,save){$$('.m5-c q').forEach((q,i)=>q.textContent=P3[k][i]);if(people)people.mask(KEYS.indexOf(k));if(save)put('trap',TRAP[k])}
near($('#fig-monster'),()=>{people=window.__people($('#fig-monster'));if(people){people.mask(KEYS.indexOf(KEYS.find(k=>TRAP[k]===A.trap)||'bega'));people.start()}});
$$('.m5-c').forEach((b,i)=>b.addEventListener('click',()=>face(i)));
near($('#wheel'),()=>window.mountWheel($('#wheel'),{lang:'bg',title:'',hint:'',note:'',say:{wheel:'Осемте маски',rows:'Осемте по ред'},top:'',items:KEYS.map(k=>({id:k,label:TRAP[k],name:TRAP[k],mask:MASK[k]}))},{}));
$('#wheel').addEventListener('control:pick',e=>{if(TRAP[e.detail.id])mask(e.detail.id,true)});
mask(KEYS.find(k=>TRAP[k]===A.trap)||'bega');
function fact(i){$$('#facts .pill').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('#fact').innerHTML=FACTS[i][1]}
$$('#facts .pill').forEach((b,i)=>b.addEventListener('click',()=>fact(i)));
$('#reveal').addEventListener('click',()=>{$('#reveal').setAttribute('aria-expanded','true');$('#who').classList.add('on');if(!$('#fact').innerHTML)fact(0);pop($('#reveal'))});
let bag=[];
$('#hat').addEventListener('click',()=>{if(bag.length>=5)bag=[];const left=WORDS.filter(w=>w!=='шапка'&&!bag.includes(w));bag.push(left[Math.floor(Math.random()*left.length)]);pop($('#hat'));
 $('#words').innerHTML=bag.map((w,i)=>`<b${i<bag.length-1?' style="animation:none"':''}>${w}</b>`).join('');
 const done=bag.length===5;$('#hatsay').textContent=done?'Вържете ги в най-смешната история. Колкото по-луда, толкова по-добре се помни.':'';if(done)put('words',bag.join(', '))});
const WANT=FEEL.map((f,i)=>[['goal','monster','guide','plan','act'][i],f[0],f[1],['goal','monster','guide','plan','act'][i]]);
near($('#heart'),()=>window.mountHeart($('#heart'),{lang:'bg',say:{control:'Как се чувствате, когато правите план?',steps:'Пет избора'},steps:WANT.map(([id,mark,label,sign],i)=>({id,mark,label,line:'',value:i+1,sign}))},{auto:false}));
$('#heart').addEventListener('control:pick',e=>{const w=WANT.find(x=>x[0]===e.detail.id);if(w)put('plan',`${w[2]} (${w[1]})`)});
function step(i){$$('#steps .pill').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('#step').textContent=STEPS4[i]}
$$('#steps .pill').forEach((b,i)=>b.addEventListener('click',()=>step(i)));step(0);
$$('#feel5 .pill').forEach(b=>b.addEventListener('click',()=>{put('act',A.act===b.dataset.v?'':b.dataset.v);pop(b)}));
let t5=0,n5=0,left5=0;
$('#idea').addEventListener('click',()=>{const b=$('#idea');if(!t5){n5=0;left5=60;setFig('fig5',0);b.textContent='Още една идея';const say=()=>$('#min').textContent=`${left5} сек · ${n5} ${n5===1?"идея":"идеи"}`;say();
  t5=setInterval(()=>{left5--;if(left5>0)return say();clearInterval(t5);t5=0;b.textContent='Още веднъж';$('#min').textContent=`${n5} ${n5===1?"идея":"идеи"} от нещо старо.`;setFig('fig5',1);put('ideas',n5)},1000)}
 else{n5++;$('#min').textContent=`${left5} сек · ${n5} ${n5===1?"идея":"идеи"}`;pop(b)}});
const TALE=['Героят сложи <b>шапка</b> и взе <b>жезъл</b>, а на върха му светеше <b>кристал</b>.','Пред него имаше <b>врата</b>. На прага спеше <b>таралеж</b> с червен <b>балон</b>','и пазеше <b>ключ</b>, голям колкото <b>луната</b>.'];
const IN=WORDS.slice(0,8), OUT_=['китара','мост','лодка','звезда'];let k6=-1,got=[];
$('#taleb').addEventListener('click',()=>{const b=$('#taleb');k6++;if(k6<TALE.length){$('#chips').innerHTML='';$('#tale').innerHTML=`<p>${TALE[k6]}</p>`;b.textContent=k6<TALE.length-1?'И после?':'Помня';b.hidden=false;return}
 k6=-1;got=[];b.hidden=true;b.textContent='Още веднъж';$('#tale').innerHTML='<p>Кои думи бяха в приказката?</p>';
 $('#chips').innerHTML=[...IN,...OUT_].sort((a,c)=>a.localeCompare(c,'bg')).map(w=>`<button class="pill" type="button" data-w="${w}">${w}</button>`).join('')});
$('#chips').addEventListener('click',e=>{const c=e.target.closest('[data-w]');if(!c||c.disabled)return;const w=c.dataset.w;c.disabled=true;if(!IN.includes(w)){c.style.opacity=.3;return}
 got.push(w);c.setAttribute('aria-pressed','true');pop(c);$('#tale').innerHTML=`<p style="animation:none"><b>${got.length} от 8</b></p>`;
 if(got.length===8){$('#tale').innerHTML='<p><b>8 от 8.</b> През нощта думите са 20.</p>';$('#taleb').hidden=false;put('recall','8 от 8')}});
const L5=['Побърква ме да ','Дразни ме да ','Приемам да ','Радва ме да ','Вдъхновява ме да '];
const ACT=[['nam','Имена','goal','помня имена'],['fac','Лица','monster','помня лица'],['dat','Дати','guide','помня дати'],['wor','Думи','path','помня думи'],['sto','Истории','climb','помня истории']];
near($('#att'),()=>window.mountAttentiometer($('#att'),{lang:'bg',kicker:'',ask:'Сега оценявате: {name}',say:{stop:'Докоснете: спира',next:'Следващо',how:'Докоснете число от −2 до +2.',save:'Запазете оценката',change:'Променете оценката',count:'{n} от {total}'},
 levels:[-2,-1,0,1,2].map((value,i)=>({value,long:['Тежко ми е.','Уморява ме.','Спокойно ми е.','Радва ме.','Вдъхновява ме.'][i]})),
 actions:ACT.map(([id,name,scene,verb],i)=>({id,n:['I','II','III','IV','V'][i],name,scene:scene||'act',say:L5.map(l=>l+verb)}))},{}));
const RT=JSON.parse(A._r||'{}');
$('#att').addEventListener('control:pick',e=>{const a=ACT.find(x=>x[0]===e.detail.id);if(!a)return;RT[a[1]]=(e.detail.value>0?'+':'')+e.detail.value;A._r=JSON.stringify(RT);put('rate',Object.entries(RT).map(x=>x.join(' ')).join(', '))});
$('#slip').value=A.slip||'';$('#slip').addEventListener('input',e=>{put('slip',e.target.value.trim());});
const STARS=[['Различност','ражда се Вашият герой'],['ЧудоВище','осем маски, осем капана'],['Изпитание','20 думи с приказна история'],['Съкровище','най-доброто от всяка маса'],['Еликсир','разкажете историята си']];
frame($('#path'),'path',w=>{if(w.__pathStops)w.__pathStops(STARS);
 let k=0,mine=false,stop=false;w.document.addEventListener('click',()=>{if(!mine)stop=true},true);
 near($('#path'),()=>{const step=()=>{const l=w.document.querySelectorAll('.st-lab');if(stop||k>=l.length)return;mine=true;l[k++].click();mine=false;setTimeout(step,2400)};setTimeout(step,900)},'-30% 0px')});
let run=0;$('#ten').addEventListener('click',()=>{clearInterval(run);let n=10;const b=$('#ten');b.className='ten';b.textContent=n;run=setInterval(()=>{if(--n>0){b.textContent=n;return}clearInterval(run);b.className='ten word';b.textContent='Честита Нова година!';pop(b)},CALM?1000:600)});
$('#mail').value=A.mail||'';$('#mail').addEventListener('input',e=>put('mail',e.target.value.trim()));
window.mailLink=()=>'mailto:start@metareading.com?subject='+encodeURIComponent('Greenwood · Новогодишният Герой · нашият избор')+'&body='+encodeURIComponent(message().replace(/\n/g,'\r\n'));
$('#ok').addEventListener('click',()=>{const m=$('#mail');if(!m.value.trim()||!m.checkValidity()){$('#said').textContent='Напишете имейла си, за да потвърдите.';m.focus();return}
 draw();$('#said').textContent='Отваря се готово писмо. Остава да го изпратите.';const a=document.createElement('a');a.href=window.mailLink();a.click()});
$('#copy').addEventListener('click',async()=>{const t=$('#ta');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){if(t.hidden)$('#see').click();try{t.focus();t.setSelectionRange(0,t.value.length);ok=document.execCommand('copy')}catch(x){}}
 $('#said').textContent=ok?'Копирано. Поставете го в WhatsApp.':'Маркирайте текста долу и го копирайте.'});
let cur=-1,tick=0;
function where(){const mid=innerHeight*.55;let k=-1;$$('.step').forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<mid&&r.bottom>mid)k=i;if(r.top<innerHeight*.8)s.classList.add('in')});
 $('#clock').textContent=k>=0?SC[k][0]:($('#night').getBoundingClientRect().top<mid?'23:48':'23:00');$$('#trail i').forEach((d,i)=>d.classList.toggle('now',i===k));
 if(k!==cur){cur=k;if(k>=0){const a=$('#act');a.innerHTML=`<small>Сцена ${k+1}</small><b>${SC[k][1]}</b><i></i><em>${SC[k][2]}</em>`;a.classList.remove('go');void a.offsetWidth;a.classList.add('go')}}}
addEventListener('scroll',()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;where()})}},{passive:true});
$('#credits').innerHTML=SC.map(s=>s[4]).join('<br>');
draw();where();

