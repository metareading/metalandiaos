(() => {
  'use strict';
  const stage = document.getElementById('mm-stage');
  if (!stage || stage.querySelector('.lift-grains')) return;
  const dial = stage.querySelector('.mm-skel');
  const hit = stage.querySelector('.mm-hit');
  const face = dial?.querySelector('.mm-mandala .face');
  const defs = dial?.querySelector('defs');
  if (!face || !defs || !hit) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = Math.PI * 2;
  const random = Math.random;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const card = document.getElementById('mmcard');
  const areas = [];
  const nodes = Array.from(dial.querySelectorAll('.mm-n'));
  for (const button of hit.querySelectorAll('.mm-a')) {
    const node = nodes.find(g => g.dataset.n === button.dataset.n);
    const name = node?.querySelector('.nm')?.textContent;
    const path = button.querySelector('path')?.getAttribute('d');
    if (!name || !path) continue;
    const {cx, cy, a, da, r0, r1} = node.dataset;
    if (![cx, cy, a, da, r0, r1].every(v => Number.isFinite(+v))) continue;
    areas.push({node, button, name, path, cx, cy, angle: a*tau/360 - tau/4,
      spread: da*tau/360, near: +r0, far: +r1});
  }
  if (!areas.length) return;
  const caption = document.createElement('div');
  caption.className = 'lift-name';
  caption.hidden = true;
  canvas.className = 'lift-grains';
  for (const layer of [canvas, caption]) {
    layer.setAttribute('aria-hidden', 'true');
    stage.appendChild(layer);
  }

  // Use the donor's exact boundaries, with the light underneath the engraving.
  function svg(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    return el;
  }
  const light = svg('radialGradient', {id:'mm-lift-light', gradientUnits:'userSpaceOnUse', r:83});
  for (const [offset,color] of [[0,'#ffbe5a'],[.46,'#995918'],[1,'#482509']]) {
    light.appendChild(svg('stop', {offset, 'stop-color':color}));
  }
  defs.appendChild(light);
  const sector = svg('path', {class:'lift-sector', fill:'url(#mm-lift-light)', 'aria-hidden':'true'});
  face.after(sector);
  function reflect() {
    const find = state => areas.find(v => v.node.classList.contains(state));
    const active = find('lit'), visit = find('visit');
    const area = active || visit || find('home');
    caption.textContent = area?.name || '';
    sector.setAttribute('opacity', !area ? 0 : active ? 1 : visit ? .75 : .54);
    if (!area) return;
    sector.setAttribute('d', area.path);
    sector.setAttribute('fill-opacity', active ? .55 : .4);
    light.setAttribute('cx', area.cx);
    light.setAttribute('cy', area.cy);
  }
  const states = new MutationObserver(reflect);
  for (const {node} of areas) states.observe(node, {attributeFilter:['class']});
  reflect();

  const gold = '#ffd98a';
  const palette = ['#7a5b2b','#cc9848','#eca94a',gold];
  // Strands of bright knots interspersed with loose, darker grains.
  function orbit(n, radius, speed, knots) {
    const grains = [];
    for (let i=0; i<n; i++) {
      const tone = Math.floor(random()*4);
      const phase = random()*tau;
      const a = i*tau/n;
      const scatter = random()**3;
      grains.push({
        a: a + .74*Math.sin(knots*a)/knots,
        r: radius + (random()-.5)*(3 + 12*scatter),
        drift: radius > 180 && i%5 === 0 ? 70*scatter : 0,
        size: .7 + random()**2*1.35, phase, tone
      });
    }
    return {grains, speed, radius, knots};
  }
  const rings = [orbit(268,193,.066,7), orbit(182,116,-.102,5), orbit(78,48,.144,8)];
  function glow(x,y,r,alpha) {
    const paint = ctx.createRadialGradient(x,y,0,x,y,r);
    paint.addColorStop(0,'#ffbe5a');
    paint.addColorStop(1,'rgba(255,190,90,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = paint;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function grain(x,y,s,tone,alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = palette[tone];
    ctx.beginPath();
    ctx.arc(x,y,s/2,0,tau);
    ctx.fill();
  }
  function dust(t) {
    for (const {grains,speed,radius,knots} of rings) {
      // Grazing light travels with the densest part of each strand.
      if (radius > 50) {
        for (let k=0; k<knots; k++) {
          const a = (k+.5)*tau/knots + t*speed;
          ctx.save();
          ctx.rotate(a);
          ctx.translate(radius,0);
          ctx.scale(.38,1);
          glow(0,0,31,.18+.08*Math.sin(t+3*k));
          glow(0,0,13,.44);
          ctx.restore();
        }
      }
      for (const p of grains) {
        const a = p.a + t*speed;
        const pulse = .5 + .5*Math.sin(1.7*t+p.phase);
        const r = p.r + Math.sin(3*a + t + p.phase);
        const x = r*Math.cos(a), y = (r+p.drift)*Math.sin(a);
        const alpha = (.44 + .55*pulse)*(1-p.drift/95);
        if (p.tone === 3 && p.size > 1.53) {
          glow(x,y,7,alpha*.52);
          if (pulse > .7) {
            ctx.globalAlpha = (pulse-.7)*2.5;
            ctx.fillStyle = gold;
            ctx.fillRect(x-.45,y-4,.9,8);
            ctx.fillRect(x-3,y-.45,6,.9);
          }
        }
        grain(x,y,p.size,p.tone,alpha);
      }
    }
  }

  // Eight tapered rays leave the pivot and both halves of the heart visible.
  function star(t) {
    const breath = .5 + .5*Math.sin(t*1.5);
    glow(0,0,66,.11+.09*breath);
    ctx.save();
    ctx.rotate(.144*t);
    const ray = ctx.createLinearGradient(0,-8,0,-51);
    ray.addColorStop(0,'rgba(255,190,90,0)');
    ray.addColorStop(.72,'rgba(255,190,90,.5)');
    ray.addColorStop(1,gold);
    for (let j=0; j<8; j++) {
      const tip = 46 + breath*5;
      glow(0,-tip+3,10,.45+.35*breath);
      ctx.globalAlpha = .67+.32*breath;
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(-5,-9);
      ctx.lineTo(0,-tip);
      ctx.lineTo(5,-9);
      ctx.fill();
      ctx.fillStyle = gold;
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

  // Direct listeners also see the non-bubbling keyboard click. Reach the
  // sector before the donor opens its card at 460 ms.
  let burst = null;
  const sparks = Array.from({length:104}, () => ({
    side: random()*2-1, depth: random(), wait: random()*.105,
    size: 1+random()*1.9, bend: random()-.5
  }));
  for (const area of areas) {
    area.button.addEventListener('click', () => {
      if (!motion.matches) burst = {area, start:performance.now()};
    }, {passive:true});
  }
  function scatter(now) {
    const {area,start} = burst;
    const age = (now-start)/1000;
    if (age > .66) { burst = null; return; }
    for (const p of sparks) {
      const u = (age-p.wait)/.34;
      if (u<=0) continue;
      const fly = 1-Math.max(0,1-u)**2;
      const a = area.angle + area.spread*p.side*fly*.93 + p.bend*Math.sin(fly*Math.PI);
      const r = 6 + (area.near-6+(area.far-area.near)*p.depth)*fly;
      const x = r*Math.cos(a), y = r*Math.sin(a);
      const alpha = Math.min(1,u*7, (.66-age)*3.6);
      if (p.size>2.4) glow(x,y,7,alpha*.55);
      grain(x,y,p.size, p.side>0 ? 3 : 2, alpha);
    }
  }

  let visible = !window.IntersectionObserver, frame = 0, last = 0, time = 0;
  let w = 0, h = 0, scale = 0;
  function paint(now) {
    frame = 0;
    if (last) time += Math.min(60,now-last)/1000;
    last = now;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2,h/2-23*scale);
    ctx.scale(scale,scale);
    dust(time);
    star(time);
    if (burst) scatter(now);
    ctx.restore();
    if (!motion.matches) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (motion.matches) burst = null;
    if (!visible || document.hidden || card?.classList.contains('show')) return;
    w = stage.clientWidth;
    h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    scale = Math.min(w/400,h/446);
    const bottom = h/2+177*scale;
    caption.hidden = h-bottom < 99;
    caption.style.top = (bottom+h-40)/2+'px';
    if (motion.matches) paint(performance.now());
    else frame = requestAnimationFrame(paint);
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting;
      refresh();
    }).observe(stage);
  }
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(stage);
  if (card) new MutationObserver(refresh).observe(card, {attributeFilter:['class']});
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener?.('change',refresh);
  refresh();
})();
