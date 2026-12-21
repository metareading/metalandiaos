(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const stage = byId('mm-stage');
  if (!stage || stage.querySelector('.lift-grains')) return;
  const dial = stage.querySelector('.mm-skel');
  const hit = stage.querySelector('.mm-hit');
  const face = dial?.querySelector('.mm-mandala .face');
  const mid = dial?.querySelector('.gut');
  const heart = dial?.querySelector('.yy[data-сърце="цяло"]');
  const defs = dial?.querySelector('defs');
  if (!face || !mid || !heart || !defs || !hit) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = Math.PI * 2;
  const random = Math.random;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const card = byId('mmcard');
  const panel = card?.querySelector('.mmc');
  const go = byId('mmc-go');
  const reduced = () => motion.matches || /[?&]reduced=1/.test(location.search);
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(hi,x));
  const areas = [];
  const nodes = [...dial.querySelectorAll('.mm-n')];
  for (const button of hit.querySelectorAll('.mm-a')) {
    const node = nodes.find(g => g.dataset.n === button.dataset.n);
    const name = node?.querySelector('.nm')?.textContent;
    const path = button.querySelector('path')?.getAttribute('d');
    if (!name || !path) continue;
    const {cx, cy, a, da, r0, r1} = node.dataset;
    if (![cx, cy, a, da, r0, r1].every(v => Number.isFinite(+v))) continue;
    const n = node.dataset.n;
    areas.push({node, button, name, n, path, cx, cy, angle: a*tau/360 - tau/4,
      spread: da*tau/360, near: +r0, far: +r1});
  }
  if (!areas.length) return;
  const caption = el(stage,'div','lift-name');
  canvas.className = 'lift-grains';
  canvas.setAttribute('aria-hidden','true');
  stage.append(canvas);

  function svg(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    return el;
  }
  function gradient(type,id,attrs,stops) {
    const g = svg(type+'Gradient',{id,...attrs});
    for (const [offset,color] of stops) g.append(svg('stop',{offset,'stop-color':color}));
    defs.append(g);
    return g;
  }
  const light = gradient('radial','mm-lift-light',{gradientUnits:'userSpaceOnUse',r:83},
    [[0,'#f9f2c9'],[.48,'#b9a875'],[1,'#524c39']]);
  const sector = svg('path',{class:'lift-sector',fill:'url(#mm-lift-light)'});

  // Each edge meets the next plane. Keep the donor's engraving above it.
  gradient('linear','mm-lift-rim',{},[[0,'#342b1e'],[.13,'#c7b486'],[.22,'#544936'],
    [.47,'#181512'],[.74,'#837355'],[.84,'#e1d2ab'],[1,'#32291d']]);
  const plate = (r,cls,fill) => svg('circle',{cx:200,cy:200,r,class:cls,fill});
  const edge = (r,cls='') => plate(r,'lift-edge '+cls,'url(#mm-lift-rim)');
  face.before(edge(196,'base'),plate(197,'','#1d1b14'));
  const inside = plate(112,'','url(#mm-face)');
  mid.before(edge(112,'step'),inside);
  heart.before(edge(41,'middle'));
  let current;
  const hint = stage.querySelector('.mm-tap') && el(stage,'button','lift-hint');
  hint?.addEventListener('click',()=>current?.button.dispatchEvent(new Event('click')));
  function reflect() {
    const find = state => areas.find(v => v.node.classList.contains(state));
    const active = find('lit'), visit = find('visit');
    const area = active || visit || find('home');
    current = area;
    if (hint) {
      hint.disabled = !area;
      hint.setAttribute('aria-label',area?.button.getAttribute('aria-label') || '');
    }
    caption.textContent = area?.name || '';
    sector.setAttribute('opacity', !area ? 0 : active ? 1 : visit ? .75 : .54);
    if (!area) return;
    (area.far>118 ? face : inside).after(sector);
    sector.setAttribute('d', area.path);
    sector.setAttribute('fill-opacity', active ? .46 : .34);
    light.setAttribute('cx', area.cx);
    light.setAttribute('cy', area.cy);
  }
  const states = new MutationObserver(reflect);
  for (const {node} of areas) states.observe(node, {attributeFilter:['class']});
  reflect();

  function el(parent, tag, cls, text='') {
    const item = document.createElement(tag);
    item.className = cls;
    item.textContent = text;
    parent.append(item);
    return item;
  }
  const tray = el(stage,'div','lift-tray');
  tray.setAttribute('role','group');
  tray.setAttribute('aria-label','Вашите карти');
  const won = new Set();
  let bonus = 0;
  function score() {
    const game = window.__игра?.състояние?.();
    for (const [id, value] of [['hud-l',won.size+(+game?.светлина||0)],['hud-g',bonus+(+game?.злато||0)]]) {
      const b = byId(id);
      if (b && b.textContent!==String(value)) b.textContent = value;
    }
  }
  score();
  // Restore session points after the donor rolls its counters.
  document.addEventListener('нж:точки',()=>setTimeout(score,660));
  function point(id) {
    const chip = byId(id);
    if (!chip) return;
    const one = el(chip,'i','lift-plus','+1');
    if (reduced()) one.style.animation = 'none';
    setTimeout(()=>one.remove(),1150);
  }
  const summary = panel && el(panel,'button','lift-summary');
  summary?.addEventListener('click',()=>{
    card.classList.remove('lift-peek');
    panel.querySelector('.mmc-x')?.focus({preventScroll:true});
  });
  const ordered = [...areas].sort((a,b)=>a.far-b.far);
  let fromTray = false;
  for (const area of ordered) {
    const tg = area.node.querySelector('.tg');
    const start = tg?.querySelector('rect');
    const slot = area.slot = el(tray,'button','lift-slot');
    slot.disabled = true;
    slot.title = area.name;
    slot.setAttribute('aria-label',area.name);
    if (start) {
      const icon = svg('svg',{viewBox:[start.getAttribute('x'),start.getAttribute('y'),20,13.6].join(' ')});
      for (const bar of tg.children) icon.append(bar.cloneNode());
      slot.append(icon);
    } else el(slot,'i','','✧');
    el(slot,'b','',area.n);
    slot.addEventListener('click',()=>{
      fromTray = true;
      area.button.dispatchEvent(new Event('click'));
      fromTray = false;
    });
  }

  // Animate the actual dialog from the projected medallion to its coin.
  const duration = 3200, departure = .84;
  let flight;
  function rise(area,fresh) {
    if (reduced() || !panel?.animate || !visible || document.hidden) return;
    const rect = panel.getBoundingClientRect();
    function offset(target) {
      const r = target.getBoundingClientRect();
      return 'translate('+(r.left-rect.left+(r.width-rect.width)/2)+'px,'+
        (r.top-rect.top+(r.height-rect.height)/2)+'px)';
    }
    const start = offset(area.node.querySelector('.rbg') || area.button);
    const pose = 'perspective(650px) ';
    const frames = [
      {transform:pose+start+' rotateX(68deg) rotateY(-36deg) scale(.15)',opacity:.2,pointerEvents:'none'},
      {transform:pose+'rotateX(-9deg) scale(1.03)',offset:fresh ? .12 : .78,opacity:1,pointerEvents:'auto'},
      {transform:'none',offset:fresh ? .16 : 1}
    ];
    if (fresh) frames.push(
      {transform:'none',offset:departure,opacity:1,pointerEvents:'auto',easing:'ease-in-out'},
      {pointerEvents:'none',offset:.85},
      {transform:pose+offset(area.slot)+' rotateX(-34deg) scale(.085,.29)',opacity:0,pointerEvents:'none'});
    flight = panel.animate(frames,{duration:fresh ? duration : 510,fill:'forwards'});
    if (fresh) flight.onfinish = ()=>{
      if (!pending.length && card.classList.contains('lift-peek')) window.__метабук?.затвори?.();
    };
  }
  function collect(area) {
    const fresh = !won.has(area);
    rise(area,fresh);
    if (!fresh) return;
    won.add(area);
    area.slot.disabled = false;
    tray.setAttribute('aria-label','Вашите карти '+won.size+'/'+areas.length);
    point('hud-light');
    if (areas.every(a=>a.far!==area.far || won.has(a))) {
      bonus++;
      point('hud-gold');
    }
    score();
  }

  const pending = [];
  function reveal(records) {
    const open = card && !card.hidden && card.classList.contains('show');
    const index = records && !records.some(m=>m.target===go) ? -1 :
      pending.findIndex(p=>p.area.n===go?.dataset.n);
    if (!open || index!==-1 || !card.classList.contains('lift-peek')) {
      flight?.cancel();
      flight = null;
    }
    if (!open) {
      stage.classList.remove('lift-reading');
      if (card?.hidden && card.classList.contains('lift-peek')) card.classList.remove('lift-peek');
    } else if (index!==-1 && summary) {
      const {area,full} = pending.splice(index,1)[0];
      card.classList.toggle('lift-peek',!full);
      stage.classList.toggle('lift-reading',!full);
      refresh();
      if (full) return;
      const level = byId('mmc-lvl')?.textContent?.split(' · ')[0];
      const mentor = byId('mmc-nm')?.textContent || '';
      const seal = area.slot.cloneNode(true);
      const mark = document.createElement('span');
      mark.append(...seal.childNodes);
      summary.replaceChildren(mark);
      el(summary,'strong','',area.name);
      el(summary,'small','',[mentor,level].filter(Boolean).join(' · '));
      summary.setAttribute('aria-label',area.button.getAttribute('aria-label') || area.name);
      collect(area);
      return;
    }
    refresh();
  }

  const cream = '#f9f2c9';
  const sprites = [0,.16,.03].map(core=>{
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const brush = c.getContext('2d');
    if (!brush) return c;
    const g = brush.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,cream);
    if (core) g.addColorStop(core,cream);
    g.addColorStop(.31,core ? '#f9f2c94d' : '#f9f2c99e');
    g.addColorStop(1,'#f9f2c900');
    brush.fillStyle = g;
    brush.fillRect(0,0,48,48);
    return c;
  });
  function shine(x,y,r,alpha,kind=0) {
    ctx.globalAlpha = clamp(alpha);
    ctx.drawImage(sprites[kind],x-r,y-r,2*r,2*r);
  }
  const sin = Math.sin, cos = Math.cos;
  function orbit(n,radius,speed,knots,z) {
    const grains = [];
    for (let i=0; i<n; i++) {
      const a = i*tau/n, spread = random()**3;
      const loose = radius>180 && i%5===0;
      grains.push({
        a:a+.83*sin(knots*a)/knots,
        r:radius+(random()-.5)*(2+13*spread)+(loose ? 74*random() : 0),
        z:z+(random()-.5)*(loose ? 230 : 6+spread*36),
        size:1.55+random()**2*3.35, phase:random()*tau,
        delay:random()*.38+radius*.001
      });
    }
    return {grains,speed,radius,knots,z};
  }
  const rings = [orbit(336,193,.064,7,0),orbit(192,115,-.102,5,16),orbit(96,46,.144,8,32)];
  const tilt=.49, lens=960;
  let pitch=tilt, yaw=0, aimX=0, aimY=0;
  let px=0, py=0, zoom=1;
  function project(x,y,z) {
    const d = z*cos(yaw)-x*sin(yaw);
    zoom = lens/(lens-d*cos(pitch)-y*sin(pitch));
    px = (x*cos(yaw)+z*sin(yaw))*zoom;
    py = (y*cos(pitch)-d*sin(pitch))*zoom;
  }
  function dust(t) {
    for (const {grains,speed,radius,knots,z} of rings) {
      const spin = t*speed;
      for (let k=0;k<knots;k++) {
        const a = (k+.5)*tau/knots+spin;
        project(radius*cos(a),radius*sin(a),z);
        ctx.save();
        ctx.translate(px,py);
        ctx.rotate(a);
        ctx.scale(.34,1);
        shine(0,0,27,clamp(t-.35)*(.29+.09*sin(t+3*k)));
        shine(0,0,11,clamp(t-.35)*.52);
        ctx.restore();
      }
      for (const p of grains) {
        const u = clamp(1-(t-p.delay)/1.04)**3;
        const a = p.a+spin+u*(speed>0 ? -.8 : .9);
        const pulse = .5+.5*sin(1.7*t+p.phase);
        const r = p.r+sin(3*a+t+p.phase)+u*(95+130*cos(p.phase));
        const depth = p.z+2*sin(p.phase+t)+u*175*sin(p.phase);
        project(r*cos(a),r*sin(a),depth);
        const blur = Math.min(1,Math.abs(depth-z)/58);
        const near = clamp(.48+4*(zoom-1));
        const alpha = (.38+.62*pulse)*(.5+.75*near)*(1-.52*blur);
        shine(px,py,zoom*p.size*(.6+.94*near+1.25*blur),alpha,blur>.5 ? 2 : 1);
        if (p.size>4.7 && pulse>.74 && blur<.35) {
          shine(px,py,9,(pulse-.74)*1.6);
          ctx.globalAlpha = (pulse-.74)*2.8;
          ctx.fillStyle = cream;
          ctx.fillRect(px-.4,py-4,.8,8);
          ctx.fillRect(px-3,py-.4,6,.8);
        }
      }
    }
    if (current) {
      const outer = current.far>118;
      if (!won.size && !pending.length) {
        project(current.cx-200,current.cy-200,outer ? 0 : 16);
        const pulse = .5+.5*sin(3.5*t);
        shine(px,py,33+12*pulse,.55+.35*pulse);
        ctx.strokeStyle = cream;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px,py,(15+6*pulse)*zoom,0,tau);
        ctx.stroke();
        shine(px,py,11,.95,1);
      }
      const a = current.angle+.05*sin(t*1.6);
      const light = clamp(t-.4)*(.82+.18*sin(3*t));
      for (let i=0;i<26;i++) {
        const q = a+(i-13)*.006+.012*sin(t*2+i);
        const r = (outer ? 193 : 115)+sin(3*t+i*8)*2;
        project(r*cos(q),r*sin(q),outer ? 0 : 16);
        shine(px,py,i===13 ? 15 : 3.8,light,i===13 ? 0 : 1);
      }
    }
  }

  function star(t) {
    const breath = .5+.5*sin(t*1.5);
    shine(0,0,65,.1+.1*breath);
    ctx.save();
    ctx.rotate(.144*t);
    const ray = ctx.createLinearGradient(0,-8,0,-51);
    ray.addColorStop(0,'#f9f2c900');
    ray.addColorStop(.72,'#f9f2c97f');
    ray.addColorStop(1,cream);
    for (let j=0;j<8;j++) {
      const tip = 46+breath*5;
      shine(0,-tip+3,10,.4+.4*breath);
      ctx.globalAlpha = .67+.32*breath;
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(-5,-9);
      ctx.lineTo(0,-tip);
      ctx.lineTo(5,-9);
      ctx.fill();
      ctx.fillStyle = cream;
      ctx.beginPath();
      ctx.moveTo(0,-tip-1);
      ctx.lineTo(2,-tip+5);
      ctx.lineTo(0,-tip+15);
      ctx.lineTo(-2,-tip+5);
      ctx.fill();
      ctx.rotate(tau/8);
    }
    ctx.restore();
  }

  let burst;
  const sparks = Array.from({length:72},()=>({
    side:random()*2-1, depth:random(), wait:random()*.075,
    size:2+random()*4, bend:random()-.5
  }));
  function flash(area) {
    if (!reduced()) burst = {area,start:performance.now()};
  }
  for (const a of areas) {
    a.button.addEventListener('pointerdown',()=>flash(a),{passive:true});
    a.button.addEventListener('click',()=>{
      if (burst?.area!==a || performance.now()-burst.start>180) flash(a);
      if (summary && go) pending.push({area:a,full:fromTray});
      if (flight?.onfinish && flight.playState==='running') {
        flight.currentTime = Math.max(flight.currentTime,duration*departure);
        flight.playbackRate = 1.6;
      }
    },{passive:true});
  }
  function scatter(now) {
    const {area,start} = burst;
    const age = Math.max(0,now-start)/1000;
    if (age>.7) { burst=null; return; }
    project(area.cx-200,area.cy-200,area.far>118?0:16);
    shine(px,py,30,.6-age);
    for (const p of sparks) {
      const u = (age-p.wait)/.36;
      if (u<=0) continue;
      const fly = 1-Math.max(0,1-u)**2;
      const arch = sin(fly*Math.PI);
      const a = area.angle+area.spread*p.side*fly*.93+p.bend*arch;
      const r = 6+(area.near-6+(area.far-area.near)*p.depth)*fly;
      project(r*cos(a),r*sin(a),95*arch+12);
      const alpha = Math.min(1,u*7,(.7-age)*3.6);
      if (p.size>5) shine(px,py,9,alpha*.5);
      shine(px,py,p.size*zoom,alpha,1);
    }
  }

  let visible = !window.IntersectionObserver, frame = 0, last = 0, time = 0;
  let w=0, h=0, scale=1, cy=0;
  function aim(e) {
    if (!frame || !w) return;
    const r = stage.getBoundingClientRect();
    aimX = clamp((e.clientX-r.left-w/2)/(190*scale),-1,1);
    aimY = clamp((e.clientY-r.top-cy)/(190*scale),-1,1);
  }
  stage.addEventListener('pointermove',aim,{passive:true});
  stage.addEventListener('pointerdown',aim,{passive:true});
  stage.addEventListener('pointerleave',()=>{aimX=aimY=0});
  let base;
  window.addEventListener('deviceorientation',e=>{
    if (!frame || e.beta==null || e.gamma==null) return;
    if (!base) base = e;
    aimX = clamp((e.gamma-base.gamma)/26,-1,1);
    aimY = clamp((e.beta-base.beta)/26,-1,1);
  },{passive:true});

  function paint(now) {
    frame = 0;
    const still = reduced();
    const dt = last ? Math.min(.06,(now-last)/1000) : 0;
    last = now;
    time = still ? 2 : time+dt;
    const ease = 1-Math.exp(-dt*5);
    pitch = still ? tilt : pitch+(tilt-aimY*.087+.036*cos(time*.78)-pitch)*ease;
    yaw = still ? 0 : yaw+(aimX*.112+.065*sin(time*.61)-yaw)*ease;
    const style = stage.style;
    style.setProperty('--tilt','perspective('+lens*scale+'px) rotateX('+pitch+'rad) rotateY('+yaw+'rad)');
    style.setProperty('--x',16*Math.tan(yaw)+'px');
    style.setProperty('--y',-16*Math.tan(pitch)/cos(yaw)+'px');
    if (time<1.1 || !dt) style.setProperty('--build',clamp(time*1.25,.12));
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2,cy);
    ctx.scale(scale,scale);
    dust(time);
    if (burst) scatter(now);
    project(0,0,32);
    ctx.translate(px,py);
    ctx.scale(zoom,zoom*cos(pitch));
    star(time);
    ctx.restore();
    if (!still) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    const modal = card?.classList.contains('show') && !card.classList.contains('lift-peek');
    const pause = !visible || document.hidden || modal;
    stage.classList.toggle('lift-stop',pause || reduced());
    stage.classList.toggle('lift-still',reduced());
    if (pause || reduced()) burst = null;
    if (reduced()) flight?.cancel();
    else if (pause) flight?.pause();
    else if (flight?.playState==='paused') flight.play();
    if (pause) return;
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    const cw = Math.round(w*dpr), ch = Math.round(h*dpr);
    if (cw!==canvas.width || ch!==canvas.height) {
      canvas.width = cw;
      canvas.height = ch;
      ctx.setTransform(cw/w,0,0,ch/h,0,0);
    }
    const top = stage.getBoundingClientRect().top;
    const shelf = tray.getBoundingClientRect().bottom-top;
    // Reserve room for the open card and the near edge at maximum tilt.
    scale = Math.min(w/422,Math.max(h*.50,h-shelf-202)/390);
    cy = (h+shelf)/2+22-26*scale;
    const bottom = cy+214*scale;
    stage.style.setProperty('--top',cy-200*scale+'px');
    stage.style.setProperty('--size',446*scale+'px');
    stage.style.setProperty('--floor',bottom+'px');
    caption.style.top = (bottom+h-40)/2+'px';
    card?.style.setProperty('--peek',top+Math.max(shelf+6,(shelf+cy-178*scale-106)/2)+'px');
    if (reduced()) paint(performance.now());
    else frame = requestAnimationFrame(paint);
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries=>{
      const next = entries[entries.length-1]?.isIntersecting;
      if (next && !visible) time = 0;
      visible = next;
      refresh();
    }).observe(stage);
  }
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(stage);
  if (card && go && summary) {
    const dialog = new MutationObserver(reveal);
    dialog.observe(card,{attributeFilter:['class','hidden']});
    dialog.observe(go,{attributeFilter:['data-n']});
  }
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener?.('change',refresh);
  refresh();
})();
