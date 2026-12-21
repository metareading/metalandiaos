(() => {
  'use strict';
  const stage = document.getElementById('fig-hero');
  if (!stage || stage.querySelector('.cup-light')) return;
  const original = stage.querySelector('canvas[data-фигура="hero"]');
  const controls = [0, 1].map(i => stage.querySelector('#hero-toggle [data-s="' + i + '"]'));
  if (!original || !controls.every(Boolean)) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = window.__мфиг?.намери?.('hero');
  const rand = Math.random, sin = Math.sin, cos = Math.cos, tau = 2 * Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  function add(tag, name, parent) {
    const node = document.createElement(tag);
    node.className = name;
    if (tag === 'button') node.type = 'button';
    parent.append(node);
    return node;
  }

  // Read the same model coordinates as Eidolon, without driving its timeline.
  const layer = add('canvas', 'cup-light', stage);
  layer.setAttribute('aria-hidden', 'true');
  const ctx = layer.getContext('2d');
  let w, h, unit, camera, cy, sy, played = false, dock = 0;
  let reading, requested, timer, extra = 0, space = 0;
  const progress = () => figure?.ръст ?? Number(controls[1].classList.contains('on'));
  function fitText() {
    // An expanded caption needs more space below the disc in portrait.
    const height = reading?.button.offsetHeight || 0;
    extra = Math.max(0,height-(h<461 ? 54 : 74));
    if (!frame) space = extra;
    measure(progress());
  }
  function resize() {
    w = stage.clientWidth || 1;
    h = stage.clientHeight || 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    layer.width = Math.round(w * dpr);
    layer.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    fitText();
  }
  // Fit the near lip of the hourglass as well as the head. In the wide
  // embed the host navigation covers 53px and the tray fits on one row.
  function measure(p) {
    const oldCamera = camera;
    camera = figure?.камZ || Math.max(3.2, 3 * h / w);
    const wide = w>=720, short = h<461;
    const top = short ? 52 : wide ? 118 : 74;
    const bottom = wide ? 110 : mix(86,short ? 152 : 188,dock)+space;
    const room = Math.max(64,h-top-bottom);
    const crown = mix(1.06*camera/(camera-.76),1.08,clamp((p-.45)*2));
    const size = Math.min(.41*w,room/(crown+1.52));
    const center = top+(room+(crown-1.52)*size)/2;
    if (original.hidden) {
      stage.style.setProperty('--cup-top',top+'px');
      stage.style.setProperty('--cup-room',room+'px');
    }
    if (size!==unit || center!==cy || oldCamera!==camera) {
      unit = size;
      cy = center;
      const scale = unit*.932615*camera/h;
      stage.style.setProperty('--cup-fit','translateY('+(cy-h/2)+'px) scale('+scale+')');
      stage.style.setProperty('--cup-foot',cy+unit*1.12+'px');
      stage.style.setProperty('--cup-unit',unit+'px');
    }
    sy = cy-unit*.30*camera/(camera-.30);
  }

  // Soft circles of confusion with a tiny, sharply focused core.
  function sprite(soft) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const brush = c.getContext('2d');
    if (!brush) return c;
    const g = brush.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0, soft ? '#f9f2c9b0' : '#fffef3');
    g.addColorStop(.17, soft ? '#f9f2c975' : '#f9f2c9');
    g.addColorStop(.33, soft ? '#f9f2c94a' : '#f9f2c949');
    g.addColorStop(.6, '#f9f2c915');
    g.addColorStop(1, '#f9f2c900');
    brush.fillStyle = g;
    brush.fillRect(0, 0, 64, 64);
    return c;
  }
  const sharp = sprite(false), mist = sprite(true);
  function light(x, y, radius, alpha, blur = false, ry = radius) {
    ctx.globalAlpha = clamp(alpha);
    ctx.drawImage(blur ? mist : sharp, x-radius, y-ry, radius*2, ry*2);
  }

  // Field, rims/wings, stream/spark, moving strand and ground disc.
  const rims = 240, stream = 740, strand = 930, floor = 1110;
  const grains = Array.from({length: 1520}, (_, i) => {
    const u = rand(), v = rand(), phase = rand()*tau;
    const side = i % 2 ? 1 : -1;
    const p = {u, v, phase, size: 2 + 3.5 * rand()**3, z: rand()*2-1};
    if (i < rims) {
      p.x = (rand()-.5)*4.6;
      p.y = (rand()-.5)*4.6;
    } else if (i < stream) {
      // The glass rims unfold into the six lobes of each wing.
      const k = v*v, edge = .86 + .14*sin(6*Math.PI*u + k*1.4);
      p.x = .69*cos(phase);
      p.y = (i%4 < 2 ? 1 : -1) * (1.03 + (v-.5)*.05);
      p.z = .69*sin(phase);
      p.wx = side*(.08+1.05*u)*.88;
      p.wy = .492-.1936*u-.6864*k*sin(u*2.89)*edge;
      p.wz = -.14 + (k-.42)*.1*(1-.6*u);
    } else if (i < strand) {
      // Sand rises towards the spark.
      p.x = .034*cos(phase)*v;
      p.z = .034*sin(phase);
      p.wx = cos(phase)*u*u*.29;
      p.wy = .30+sin(phase)*u*u*.29;
      p.wz = .30+(v-.5)*.31;
    }
    return p;
  });
  const sparks = [];
  let visible = false, frame = 0, last = 0, time = 0;
  let aimX = 0, aimY = 0, yaw = 0, pitch = 0;
  let wasNow = figure?.цел > .5;
  function burst(x, y, power = 1) {
    if (!frame || motion.matches) return;
    for (let i=0; i<Math.round(46*power*power); i++) {
      const angle = rand()*tau, speed = power*(.12+rand()*.65)*unit;
      sparks.push({x,y, vx:cos(angle)*speed, vy:sin(angle)*speed,
        born:time, life:.45+rand()*.52, size:3+rand()*5*power});
    }
    if (sparks.length > 260) sparks.splice(0, sparks.length-260);
  }
  // The light disc and its loose grains share one pinhole projection.
  // Positive z faces the viewer. Leave the far arc behind the silhouette.
  function disc(cx, fade, mask, slope, tilt) {
    const fog = unit*1.24;
    light(cx,cy+unit*1.16,fog,.32*fade,true,unit*.39);
    ctx.strokeStyle = '#f9f2c9';
    for (const radius of [1,.93]) {
      for (const side of [-1,1]) {
        ctx.beginPath();
        let move = true;
        for (let j=0;j<=96;j++) {
          const a = Math.PI*j/96;
          const z = side*.8*radius*sin(a), k = camera/(camera-z);
          const x = radius*cos(a)*k;
          if (side<0 && Math.abs(x)<mask) {move=true; continue}
          const px = cx+x*unit, py = cy+unit*(1.09+z*k*slope-x*tilt);
          if (move) ctx.moveTo(px,py);
          else ctx.lineTo(px,py);
          move = false;
        }
        ctx.lineWidth = side<0 ? .8 : 1.15;
        ctx.globalAlpha = fade*(side<0 ? .20 : .59)*(radius===1 ? 1 : .46);
        ctx.stroke();
      }
    }
  }
  function hint(x,y,t,alpha) {
    const pulse = (t/1.85)%1, r = Math.max(17,unit*.105);
    const ring = r*(1+1.36*pulse);
    light(x,y,ring*2.15,alpha*(.54+.32*cos(pulse*tau)),true);
    ctx.beginPath();
    ctx.arc(x,y,ring,0,tau);
    ctx.lineWidth = 2-pulse;
    ctx.globalAlpha = alpha*(1-pulse**3);
    ctx.stroke();
  }
  function paint(now) {
    frame = requestAnimationFrame(paint);
    const dt = last ? Math.min((now-last)/1000, .065) : 0;
    last = now;
    time += dt;
    const pNow = progress();
    if (played) dock = clamp(dock+dt*2.8);
    space = Math.abs(extra-space)<.5 ? extra : mix(space,extra,1-Math.exp(-dt*15));
    measure(pNow);
    const cx = w*.5;
    const t = time, breathe = sin(t*1.56);
    const target = figure ? figure.цел > .5 : !!pNow;
    if (target && !wasNow) burst(cx, sy, 1.22);
    wasNow = target;
    yaw = mix(yaw, aimX*.17 + .045*sin(t*.55), 1-Math.exp(-dt*4));
    pitch = mix(pitch, aimY*.13 + .025*cos(t*.62), 1-Math.exp(-dt*4));
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    const assembly = clamp(t*1.1);
    const shine = assembly*pNow**2;
    const slope = .31+pitch*.35, tilt = .065+yaw*.29;
    const mask = mix(.72,.49,pNow);
    disc(cx,assembly**3,mask,slope,tilt);
    if (!played) {
      const focus = clamp((Math.abs(pNow-.5)-.16)*4);
      hint(cx,pNow>.5 ? sy : cy,t,focus*assembly**3);
    }
    light(cx,sy,unit*(.9+.08*breathe),.32*shine,true);
    light(cx,sy,unit*.31,.58*shine,false,1.8);
    light(cx,sy,1.3,.52*shine,false,unit*.25);
    light(cx,cy+unit*1.09,unit*.94,.3*assembly,true,unit*.085);

    for (let i=0; i<grains.length; i++) {
      const p = grains[i], {u,v,phase} = p;
      let {x,y,z} = p;
      const wind = t*(.43+.28*u)+phase;
      let opacity = .68;
      if (i<rims) {
        x += .11*sin(wind);
        y += .19*cos(wind);
        opacity = .22+.28*v;
      } else if (i<strand) {
        const f = clamp((pNow-u*.3)/.7);
        const m = f*f*(3-2*f), swirl = 2*m*(1-m);
        if (i<stream) {
          const wing = sin(t*1.15+u*2.4)*.07*u;
          y = mix(y,p.wy+wing*.5,m);
          z = mix(z,p.wz+wing*1.6,m);
        } else {
          y = mix(.06-((u+t*.22)%1)*.92,p.wy,m);
          z = mix(z,p.wz,m);
          opacity = .43;
        }
        x = mix(x,p.wx,m)+cos(wind)*swirl;
        y += sin(wind)*swirl + .012*cos(phase+t);
      } else if (i<floor) {
        const arc = phase+t*.34;
        const radius = .88+.14*v+.028*breathe;
        x = radius*cos(arc);
        z = radius*.62*sin(arc);
        y = -.51+.27*x-.21*z+.038*sin(arc*2+t)+.052*(u-.5);
        opacity = z<0 && Math.abs(x)<.51 ? .04 : .47;
      } else {
        const arc = phase+t*(.16+.04*u);
        const radius = 1-.07*(i%2)+(v-.5)*u*u*.24;
        x = radius*cos(arc);
        z = radius*.8*sin(arc);
        y = -1.09*(1-z/camera)-slope*z+tilt*x;
        if (z<0 && Math.abs(x)*camera/(camera-z)<mask) continue;
        opacity = .68+.32*z;
      }
      const dust = (1-clamp((t-.36*v)*1.12))**2;
      x += dust*1.5*cos(phase+t*2);
      y += dust*1.65*sin(phase+t*2);
      const onDisc = i>=floor;
      const rx = onDisc ? x : x*a+z*b, rz = z*a-x*b;
      const ry = onDisc ? y : y*c-rz*d, depth = onDisc ? z : y*d+rz*c;
      const zoom = camera/(camera-depth);
      const px = cx+rx*unit*zoom, py = cy-ry*unit*zoom;
      if (px<-14 || px>w+14 || py<-14 || py>h+14) continue;
      const blur = i<rims && depth>.72;
      const pulse = .76+.24*sin(t*(1.3+v)+phase*4);
      const alpha = opacity*pulse*(.95+.54*depth)*(1-.68*dust);
      const r = p.size*zoom*Math.max(.45,1+.63*depth)*(blur ? 2.2 : 1);
      light(px,py,r,alpha,blur);
      if (i%83===0 && pulse>.91) {
        light(px,py,2.4*r,alpha*.8,false,.84);
        light(px,py,.84,alpha*.8,false,2.4*r);
      }
    }
    for (let i=sparks.length-1;i>=0;i--) {
      const p = sparks[i], u = (t-p.born)/p.life;
      if (u>=1) {sparks.splice(i,1); continue}
      const travel = 1-(1-u)**3;
      light(p.x+p.vx*travel,p.y+p.vy*travel+u*u*unit*.18,p.size,1-u*u);
    }
  }

  function run() {
    const on = visible && !document.hidden && !motion.matches && !original.hidden && !!ctx;
    stage.classList.toggle('cup-awake', on);
    if (on && !frame) frame = requestAnimationFrame(paint);
    if (!on && frame) {
      cancelAnimationFrame(frame);
      frame = last = time = 0;
      sparks.length = 0;
    }
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',run);
  motion.addEventListener?.('change',run);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      run();
    }).observe(stage);
  } else {visible = true; run()}
  function point(e) {
    const rect = stage.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  const atSpark = (x,y) => progress()>.5 && Math.hypot(x-w/2,y-sy)<Math.max(32,unit*.24);
  let lit = false;
  function aim(e) {
    if (!frame) return;
    const [x,y] = point(e);
    aimX = x/w*2-1;
    aimY = y/h*2-1;
    if (e.type==='pointerdown') {
      lit = atSpark(x,y) && !tray.contains(e.target);
      burst(x,y,lit ? 2 : 1);
    }
  }
  stage.addEventListener('pointermove', aim, {passive:true});
  stage.addEventListener('pointerdown', aim, {passive:true});
  stage.addEventListener('pointerleave', e => {
    if (e.pointerType!=='touch') aimX = aimY = 0;
  }, {passive:true});

  // Donor captions and excerpts from the hero, pain, marks and path sections.
  const cards = [
    {
      title:'Преди', line:'Тя не е спала. Пак.',
      more:'Дразни се от дребните неща. Побърква се от големите. Говори с всички — освен със себе си. Отлага себе си „за по-късно“, а по-късно е студено и на телефон.',
      path:'M7 4h18M7 28h18M9 4c0 8 6 9 6 12s-6 4-6 12M23 4c0 8-6 9-6 12s6 4 6 12M12 10h8M12 26l4-4 4 4M16 19v.5'
    },
    {
      title:'Сега', line:'Искате ли да се събудите?',
      more:'Как ще разберете? Тиха радост през повечето време. Спокойствие — през цялото.',
      path:'M16 2Q17 15 29 16Q17 17 16 30Q15 17 3 16Q15 15 16 2ZM7 7l3 3m12 12 3 3M7 25l3-3M22 10l3-3'
    },
    {
      title:'Криле', line:'„Хоризонтът се разширява.“',
      more:'Виждате повече за същото време — без умора. Планът се пише сам.',
      path:'M15 23C6 23 3 16 2 7Q15 9 15 23ZM17 23C26 23 29 16 30 7Q17 9 17 23ZM4 14q6 1 11 9M28 14q-6 1-11 9M16 7v5'
    }
  ];
  const tray = add('div','cup-tray',stage);
  tray.hidden = true;
  const strip = add('div','cup-strip',tray);
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Карти');
  // Reserve a card when found; score it once, on landing, even on rapid taps.
  const found = new Set(), earned = new Set();
  const slots = cards.map(({title,path},i) => {
    const slot = add('button','cup-slot',strip);
    slot.setAttribute('aria-label',title);
    slot.setAttribute('aria-expanded','false');
    const sky = ['#302741','#253e5a','#194744'][i];
    cards[i].icon = '<svg aria-hidden="true" style="--sky:'+sky+'" viewBox="0 0 32 32"><path d="'+path+'"/></svg>';
    slot.innerHTML = cards[i].icon+title;
    slot.onclick = () => {
      if (reading?.id===i) {
        reading.button.click();
      } else if (found.has(i)) {
        reveal(i,true);
      } else {
        // The engraved silhouettes are shortcuts to the original buttons.
        requested = i;
        controls[i ? 1 : 0].click();
        requested = null;
      }
    };
    return slot;
  });
  const points = add('div','cup-points',strip);
  points.setAttribute('role','status');
  function score() {
    const n = earned.size;
    points.innerHTML = '<span>✧ <b>'+n+'</b> Светлина</span><span>◆ <b>'+n+'</b> Злато</span>';
  }
  score();
  function collect(id) {
    if (earned.has(id)) return;
    earned.add(id);
    slots[id].classList.add('cup-earned');
    score();
    const bonus = add('i','',points);
    bonus.textContent = '+1 Светлина\n+1 Злато';
    setTimeout(() => bonus.remove(),1100);
  }
  function fly(id, x, y) {
    if (found.has(id)) return;
    found.add(id);
    const slot = slots[id];
    if (!frame || motion.matches || !slot.animate) {collect(id); return}
    const coin = add('div','cup-slot cup-earned cup-fly',tray);
    coin.setAttribute('aria-hidden','true');
    coin.innerHTML = slot.innerHTML;
    coin.style.left = slot.offsetLeft+'px';
    coin.style.top = slot.offsetTop+'px';
    const box = stage.getBoundingClientRect(), to = slot.getBoundingClientRect();
    const endX = to.left-box.left+to.width/2, endY = to.top-box.top+to.height/2;
    const dx = x-endX, dy = y-endY;
    const pose = (u,lift,spin,size) => ({
      transform:'perspective(460px) translate('+dx*u+'px,'+(dy*u-lift)+'px) rotateY('+spin+'deg) scale('+size+')'
    });
    const flight = coin.animate([
      {...pose(1,0,66,.28),opacity:0},
      {...pose(.88,35,-14,1.34),offset:.26,opacity:1},
      {...pose(.62,42,6,1.32),offset:.56},
      pose(0,0,0,1)
    ],{duration:860,easing:'cubic-bezier(.27,.58,.45,1)'});
    function land() {
      coin.remove();
      collect(id);
      burst(endX,endY,.65);
    }
    flight.onfinish = flight.oncancel = land;
  }
  function dismiss() {
    clearTimeout(timer);
    if (!reading) return;
    const {button, id} = reading, slot = slots[id];
    reading = null;
    slot.setAttribute('aria-expanded','false');
    if (button === document.activeElement) slot.focus({preventScroll:true});
    button.remove();
    fitText();
  }
  function reveal(id, full = false) {
    dismiss();
    played = true;
    if (!frame) dock=1;
    stage.classList.add('cup-played');
    tray.hidden = false;
    const card = cards[id], slot = slots[id];
    const button = add('button','cup-card',tray);
    button.innerHTML = card.icon;
    const text = add('span','',button);
    add('strong','',text).textContent = card.title;
    text.append(card.line);
    reading = {button, id, full:false};
    slot.setAttribute('aria-expanded','true');
    button.setAttribute('aria-expanded','false');
    function expand() {
      clearTimeout(timer);
      reading.full = true;
      button.setAttribute('aria-expanded','true');
      add('small','',text).textContent = card.more;
      fitText();
    }
    button.onclick = () => reading?.full ? dismiss() : expand();
    button.onfocus = () => clearTimeout(timer);
    if (full) expand();
    else {
      fitText();
      timer = setTimeout(dismiss,3400);
    }
  }
  // Capture before the donor's toggle buttons stop bubbling. A part wins
  // over the destination when it was tapped on the still visible model.
  stage.addEventListener('click', e => {
    if (tray.contains(e.target)) return;
    const toggle = controls.findIndex(b => b.contains(e.target));
    const now = figure ? figure.цел > .5 : controls[1].classList.contains('on');
    let [x,y] = e.detail || e.clientX || e.clientY ? point(e) : [w/2,cy];
    const dx = Math.abs(x-w/2)/unit, dy = (cy-y)/unit;
    let id = now ? 0 : 1;
    if (toggle<0) {
      if (atSpark(x,y)) {
        id = 1;
        if (!lit) burst(x,y,2);
      } else if (progress()>.5 && dx>=.24 && dx<1.12 && dy>-.29 && dy<.59) id = 2;
      else {
        if (progress()<=.5 && dx<.8 && Math.abs(dy)<1.4) id = 0;
        if (dx<.24 && dy>-.32 && dy<.1 && found.has(id)) {
          const missing = cards.findIndex((_,i) => !found.has(i));
          if (missing>=0) id = missing;
        }
      }
    } else {
      id = requested ?? toggle;
      x = w/2+(id===2 ? .72*unit : 0);
      y = id===1 ? sy : cy;
      if (!e.detail) burst(x,y);
    }
    lit = false;
    reveal(id);
    fly(id,x,y);
  }, true);
  tray.addEventListener('click',e => e.stopPropagation());
  document.addEventListener('keydown',e => {
    if (e.key==='Escape') dismiss();
  });
})();
