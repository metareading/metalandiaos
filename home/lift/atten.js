(() => {
  'use strict';
  const stage = document.querySelector('#fig-scale');
  const dial = stage?.querySelector('#dial');
  const ladder = document.querySelector('#ladder');
  const step = document.querySelector('#sc-step');
  if (!dial || !ladder || !step || !stage.querySelector('#secs')) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'att-dust';
  canvas.setAttribute('aria-hidden', 'true');
  dial.append(canvas);

  const box = document.createElement('div');
  const count = document.createElement('span');
  const name = document.createElement('strong');
  const detail = document.createElement('p');
  box.className = 'att-reading';
  box.setAttribute('role', 'status');
  box.append(count, name, detail);

  const { PI, sin, cos, random } = Math;
  const gold = '#ffd98a', brass = '#cc9848', dark = '#7a5b2b';
  const arc = PI / 5;
  let level = -1, light = 0, time = 0, pulse = 0;
  let visible = false, frame = 0, last = 0, slide;

  // Keep the grains on their facets as the rose turns. The two sides
  // of each point have different densities, like chased metal.
  const rose = [];
  function ray(i) { return i % 2 ? 61 : 82 }
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4;
    for (let j = 0; j < 130; j++) {
      const u = random(), side = random() < .61 ? 1 : -1;
      const edge = j < 48;
      const x = (edge ? 26 : 12) * (1-u) + ray(i)*u;
      const w = Math.min((x-11)*.74, (ray(i)-x)*11/(ray(i)-26));
      const y = side * w * (edge ? 1 : j < 75 ? 0 : random());
      const scatter = j < 115 ? 1.65 : 9;
      rose.push({
        x: x*cos(a)-y*sin(a) + scatter*(random()-.5),
        y: x*sin(a)+y*cos(a) + scatter*(random()-.5),
        color: side > 0 || j < 75 ? gold : random() < .7 ? brass : dark,
        size: .51 + random()**3 * 1.35,
        phase: random()*PI*2
      });
    }
  }
  const orbit = Array.from({length: 218}, () => ({
    a: random()*PI*2, r: 30+random()*68, v: random(), s: .4+random()**3*1.1
  }));
  const stream = Array.from({length: 196}, (_, i) => ({
    r: (i%2 ? 125 : 152) + (random()-.5)*(i%4 < 2 ? 9 : 3),
    u: random(), v: .22+random()*.23, s: .55+random()**2*1.25
  }));

  function line(r, color, width, from = 0, to = 2*PI) {
    ctx.beginPath();
    ctx.arc(0, 0, r, from, to);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function glow(x,y,r,alpha) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, 'rgba(255,190,90,'+alpha+')');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function speck(x,y,s,color,alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x-s/2,y-s/2,s,s);
  }

  function ring() {
    line(158, '#cc98489c', .55);
    line(121, '#cc984899', .65);
    line(151, dark, .55, 0, PI);
    line(137, '#7a5b2b80', .55, 0, PI);
    ctx.save();
    for (let i = 0; i < 120; i++) {
      const major = i%5 === 0;
      ctx.fillStyle = major ? brass : dark;
      ctx.fillRect(144, -.38, major ? 6 : 2.5, .76);
      if (major) ctx.fillRect(134, -.7, 6, 1.4);
      ctx.rotate(PI/120);
    }
    ctx.restore();

    const start = PI + level*arc;
    line(139, '#cc98484a', 32, start, start+arc);
    line(125, '#ffbe5a88', 1, start, start+arc);
    for (const p of stream) {
      const u = (p.u+time*p.v)%1, a = start+u*arc;
      speck(p.r*cos(a), p.r*sin(a), p.s, gold, .92*sin(PI*u));
    }
    ctx.globalAlpha = 1;
    const a = start + arc*(.5+.44*sin(2*time));
    glow(125*cos(a),125*sin(a),13,.72);
    glow(151*cos(a),151*sin(a),10,.5);
  }

  function star() {
    const intensity = .7 + .25*light + .05*sin(2*time);
    glow(0,0,85+light*15,.12+light*.23);
    line(89, '#cc984866', .65);
    line(86, '#7a5b2b77', .5);
    for (const p of orbit) {
      const a = p.a + time*(p.v-.55)*.32;
      const r = p.r + 4*sin(a*5+time);
      speck(r*cos(a),r*sin(a),p.s,p.v < .6 ? brass : gold,.55+.4*sin(a*9+time));
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.rotate(.045+time*.093);
    const scale = 1+.038*pulse;
    ctx.scale(scale,scale);
    for (let i = 0; i < 8; i++) {
      const tip = ray(i);
      // Fine bevel beneath the individual grains.
      ctx.beginPath();
      ctx.moveTo(12,0);
      ctx.lineTo(26,11);
      ctx.lineTo(tip,0);
      ctx.closePath();
      ctx.fillStyle = '#ffbe5a42';
      ctx.fill();
      ctx.strokeStyle = '#ffd98a99';
      ctx.lineWidth = .55;
      ctx.stroke();
      glow(tip,0,10,.26+light*.34);
      ctx.fillStyle = gold;
      ctx.fillRect(tip-3,-.48,6,.96);
      ctx.fillRect(tip-.48,-3,.96,6);
      ctx.rotate(PI/4);
    }
    for (const p of rose) {
      const flicker = sin(p.phase+time*2.7);
      const drift = (.32+4*pulse)*flicker;
      speck(p.x+drift,p.y+drift*cos(p.phase),p.size,p.color,intensity*(.77+.23*flicker));
    }
    ctx.restore();
    line(13,gold,.75);
    line(10,brass,.55);
    glow(0,0,22,.55+light*.3);
    line(3.2,gold,6);
  }

  // Draw in the same 320-unit coordinate system as #dialsvg.
  function paint() {
    const k = canvas.width/320;
    ctx.setTransform(k,0,0,k,k*160,k*160);
    ctx.clearRect(-160,-160,320,320);
    ring();
    star();
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || motion.matches || level < 0) return;
    if (!last || now-last >= 30) {
      const dt = last ? Math.min(.08,(now-last)/1000) : 0;
      last = now;
      time += dt;
      pulse *= Math.exp(-5*dt);
      light += (level/4-light)*(1-Math.exp(-5*dt));
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    if (motion.matches || document.hidden || !visible) slide?.cancel();
    if (!visible || document.hidden || level < 0) return;
    const size = Math.round(dial.getBoundingClientRect().width*Math.min(devicePixelRatio || 1,2));
    if (!size) return;
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    if (motion.matches) {
      light = level/4;
      pulse = 0;
      paint();
    } else frame = requestAnimationFrame(tick);
  }
  function read() {
    const row = ladder.querySelector('li.on');
    const title = row?.querySelector('.w');
    const text = row?.querySelector('.lt');
    if (!title || !text) return;
    const next = Number(row.dataset.i);
    if (!Number.isInteger(next) || next < 0 || next > 4 || next === level) return;
    const first = level < 0;
    level = next;
    count.textContent = step.textContent;
    name.textContent = title.textContent;
    detail.textContent = text.textContent;
    if (first) {
      light = level/4;
      ladder.before(box);
      ladder.parentElement?.classList.add('att-ready');
    } else if (visible && !document.hidden && !motion.matches) {
      pulse = 1;
      slide?.cancel();
      slide = box.animate?.([
        {transform:'translateY(12px)', opacity:.35},
        {transform:'translateY(0)', opacity:1}
      ], {duration:520, easing:'cubic-bezier(.16,.76,.26,1)'});
    }
    refresh();
  }
  read();
  new MutationObserver(read).observe(ladder,{subtree:true,attributes:true,attributeFilter:['class']});
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(dial);
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener?.('change',refresh);
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting;
      refresh();
    }).observe(stage);
  } else {
    visible = true;
    refresh();
  }
})();
