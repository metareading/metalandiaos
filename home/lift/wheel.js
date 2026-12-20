(() => {
  'use strict';
  const section = document.querySelector('#o8sec');
  if (!section) return;
  const ctl = section.querySelector('#o8ctl');
  const wheel = ctl?.querySelector('#o8wheel');
  const svg = wheel?.querySelector('#o8svg');
  const disc = svg?.querySelector('.o8disc');
  const inside = ctl?.querySelector('#o8panel .o8in');
  if (!svg || !disc || !inside || svg.querySelector('.lift-dial')) return;

  // Match the donor's 420-unit viewBox. Keep the centre disc above the rays.
  const tau = Math.PI * 2;
  const step = tau / 8;
  function add(parent, name, attrs) {
    const node = document.createElementNS(svg.namespaceURI, name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if (parent) parent.appendChild(node);
    return node;
  }
  const dial = add(null,'g', {
    class:'lift-dial', 'aria-hidden':'true', 'pointer-events':'none', fill:'none'
  });
  const defs = add(dial,'defs',{});
  function metal(id, attrs, colors) {
    const grad = add(defs,'linearGradient',{id,...attrs});
    colors.forEach(([offset,color]) => add(grad,'stop',{offset,'stop-color':color}));
    return 'url(#' + id + ')';
  }
  metal('lift-brass',{gradientUnits:'userSpaceOnUse',x1:8,x2:13,y1:1,y2:23},
    [[0,'#cc9848'],[.32,'#ffd98a'],[.57,'#ba8439'],[.79,'#ffd98a'],[1,'#a9722c']]);
  const rim = metal('lift-rim',{x2:'85%',y2:'100%'},
    [[0,'#7a5b2b'],[.21,'#ffd98a'],[.46,'#946332'],[.76,'#ffd98a'],[1,'#7a5b2b']]);
  const ring = (r,width,opacity) =>
    add(dial,'circle',{cx:210,cy:210,r,stroke:rim,'stroke-width':width,opacity});
  ring(163,1.3,1);
  ring(156,.9,.95);
  ring(84,.8,.82);
  ring(79,1.1,.85);
  ring(42,1,.95);

  function point(angle,r) {
    return (210+Math.sin(angle)*r).toFixed(2)+','+(210-Math.cos(angle)*r).toFixed(2);
  }
  let ticks = '', facets = '', gems = '';
  for (let i=0; i<160; i++) {
    const a = i*tau/160;
    if (i%20) {
      ticks += 'M'+point(a,162)+'L'+point(a,i%5 ? 159.7 : 157);
      if (!(i%2)) ticks += 'M'+point(a,80)+'L'+point(a,82.5);
    } else {
      gems += 'M'+[point(a,165),point(a+.023,159),point(a,153),point(a-.023,159)].join('L')+'Z';
      facets += 'M'+[point(a,42),point(a+step/2,77),point(a+step,42)].join('L');
    }
  }
  add(dial,'path',{d:ticks,stroke:rim,'stroke-width':.85,opacity:.85});
  add(dial,'path',{d:facets,stroke:'#cc9848','stroke-width':.7,opacity:.42});
  add(dial,'path',{d:gems,fill:rim,stroke:'#150f06','stroke-width':1});
  const star = add(dial,'g',{class:'lift-star'});
  for (let i=0; i<8; i++) {
    const ray = add(star,'g',{transform:'rotate('+i*45+' 210 210)'});
    add(ray,'path',{d:'M201 169L210 137L219 169Z',fill:'#7a5b2b',stroke:'#ffbe5a'});
    add(ray,'path',{d:'M201 169L210 137V165Z',fill:'#ffd98a'});
    add(ray,'path',{d:'M208 156L210 141L212 156L210 163Z',fill:'#392509'});
  }
  disc.parentNode.insertBefore(dial,disc);

  const canvas = document.createElement('canvas');
  canvas.className = 'lift-dust';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  wheel.appendChild(canvas);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduce.matches || ctl.classList.contains('still');
  let visible = false, frame = 0, last = 0, time = 0, selected = -1, changed = 0;
  let flash;
  const colors = ['#7a5b2b','#cc9848','#ffbe5a','#ffd98a'];
  const random = Math.random;
  // The tighter band traces the rim. A few brighter grains travel farther out.
  const grains = Array.from({length:740}, (_,i) => ({
    a:random()*tau, band:random(), phase:random(), speed:.3+random()*.7,
    size:.65+random()**3*1.35, tint:i%4
  }));
  function speck(a,r,p,opacity) {
    const x = 210+Math.sin(a)*r, y = 210-Math.cos(a)*r;
    const s = p.size;
    ctx.fillStyle = colors[p.tint];
    if (s>1.55 && p.tint>1) {
      ctx.globalAlpha = opacity*.12;
      ctx.fillRect(x-s*1.5,y-s*1.5,s*3,s*3);
    }
    ctx.globalAlpha = opacity;
    ctx.fillRect(x-s/2,y-s/2,s,s);
  }
  function draw() {
    ctx.clearRect(0,0,420,420);
    const age = still() ? 3 : time-changed;
    for (let i=0; i<grains.length; i++) {
      const p = grains[i];
      const wave = Math.sin(time*(1+p.speed)+p.a*5);
      if (i<520) {
        const a = p.a+time*(p.speed-.54)*.13;
        const r = 165+p.band*p.band*47+wave*(2+5*p.band);
        speck(a,r,p,(.64+.31*wave)*(1-.55*p.band));
      } else if (selected>=0) {
        // Form a broken arc inside the selected sector and two streams along its edges.
        const t = (time*.36*p.speed+p.phase)%1;
        const progress = Math.min(1,t*2.6,Math.max(0,age*1.6-p.phase*.38));
        const spread = (1-progress)**2;
        const side = i%3;
        const target = side ? (side===1 ? 1 : -1)*.34 : (p.band-.5)*.67;
        const a = (selected+.5)*step+target+(p.speed-.65)*spread*2+.018*wave;
        const r = (side ? 85+p.band*45 : 86)+spread*99+wave*2.4;
        const fade = Math.min(1,t*8,(1-t)*5,age*4);
        speck(a,r,p,fade*(.68+.26*wave)*(1-.8*spread));
      }
    }
  }
  function tick(now) {
    if (now-last>=32) {
      time += Math.min(.06,(now-last)/1000);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const paused = !visible || document.hidden;
    ctl.toggleAttribute('data-lift-paused',paused);
    cancelAnimationFrame(frame);
    if (paused || still()) flash?.cancel();
    if (paused) return;
    const size = Math.round(wheel.clientWidth*Math.min(2,window.devicePixelRatio || 1));
    if (!size) return;
    if (canvas.width!==size || canvas.height!==size) {
      canvas.width = canvas.height = size;
      ctx.setTransform(size/420,0,0,size/420,0,0);
    }
    draw();
    last = performance.now();
    if (!still()) frame = requestAnimationFrame(tick);
  }
  function follow() {
    const current = svg.querySelector('.o8s.cur');
    const k = current ? Number(current.dataset.k) : -1;
    if (k===selected || !Number.isInteger(k)) return;
    selected = k;
    changed = time;
    if (!visible || document.hidden) return;
    if (still()) { draw(); return; }
    // The donor already raises the card on select. Light only its inner frame.
    if (inside.animate && k>=0) {
      flash?.cancel();
      flash = inside.animate([
        {boxShadow:'inset 0 0 26px #ffbe5a66'},
        {boxShadow:'inset 0 0 0 #ffbe5a00'}
      ],{duration:420,easing:'ease-out'});
    }
  }
  follow();
  new MutationObserver(follow).observe(svg,{attributes:true,attributeFilter:['class'],subtree:true});
  new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    sync();
  }).observe(wheel);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  if (window.ResizeObserver) new ResizeObserver(sync).observe(wheel);
  else window.addEventListener('resize',sync);
})();
