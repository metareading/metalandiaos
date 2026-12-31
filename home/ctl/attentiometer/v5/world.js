/* Attentiometer · v5 · world.js · the walk to the mountain inside the arch of light · MET-2667
   Two numbers run the whole world: val 0..4 (the value, eased) and act[0..4] (how much each scene is there, eased). Drawn by _look/v2/dust.js; the mountain, the dawn and the storm are fine dust
   laid on real forms (Layers), so they keep the richness of the still picture and still move with the view. Points: points.bin, made by make/bake.py. */
(function () {
  'use strict';
  if (mountAttentiometer.world) return;
  var F = 810, EY = 1.06, HZ = 362, AD = 6.8, CX = 195, CY = 270, R0 = 121, R1 = 152, RN = 137, u = AD / F, TAU = Math.PI * 2, H = 724;
  var SCENES = ['goal', 'monster', 'guide', 'path', 'climb'], PIX = ['mountain-0', 'mountain-1', 'mountain-2', 'dawn', 'storm'];
  var NODE = [0, 1, 2, 3, 4].map(function (i) { var k = i - 2; return [CX + 74 * k, 510 - 5 * k * k]; });
  function un(x, y, d) { return [(x - CX) * d / F, EY - (y - HZ) * d / F, -d]; }          // a place of the 390-wide drawing at depth d
  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function px(k) { return k * u; }                                                          // css px at the arch → world
  var numAt = [0, 1, 2, 3, 4].map(function (i) { var a = Math.PI * (1 - (i + .5) / 5); return un(CX + RN * Math.cos(a), CY - RN * Math.sin(a), AD); }), sealAt = NODE.map(function (q) { return un(q[0], q[1], AD - .74); });
  function flat(q) { return { x: F * q[0] / -q[2], y: HZ - (q[1] - EY) * F / -q[2] }; }      // the same places without 3D; x from the middle

  function beast(m, n) {   // the antlered head of the shared signs: its brightest grains first in the draw, the rest by chance
    var sd = 5, ix = [], i, j, k, q = { n: n, pos: new Float32Array(n * 3), tone: new Float32Array(n), light: new Float32Array(n) }; for (i = 0; i < m.n; i++) { sd = sd * 16807 % 2147483647; ix.push([Math.pow(sd / 2147483647, 1 / (.08 + m.light[i])), i]); } ix.sort(function (a, b) { return b[0] - a[0]; });
    for (j = 0; j < n; j++) { i = ix[j][1]; for (k = 0; k < 3; k++) q.pos[j * 3 + k] = m.pos[i * 3 + k]; q.tone[j] = m.tone[i]; q.light[j] = m.light[i]; } return q;
  }
  /* ── the points, once for a page ── */
  var parts = null;
  function load(Dust, here) {
    if (parts) return parts;
    var pic = function (n) { return Dust.bytes(here + n + '.webp', 'attentiometer/' + n + '.webp').then(function (b) { return createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }); };
    parts = Promise.all([Dust.bytes(here + 'points.bin', 'attentiometer/points.bin'), Dust.sign('monster')].concat(PIX.map(pic))).then(function (all) {
      var buf = all[0], n = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, S = { pix: all.slice(2), top: head.top, monster: beast(all[1], 9400) };
      head.clouds.forEach(function (c) {
        if (c.name === 'mesh') { var h = new Int16Array(buf, o, c.nx * c.nz), P = new Float32Array(c.nx * c.nz * 3); for (var z = 0, i = 0; z < c.nz; z++) for (var x = 0; x < c.nx; x++, i++) { P[i * 3] = c.x[0] + (c.x[1] - c.x[0]) * x / (c.nx - 1); P[i * 3 + 1] = h[i] * c.s; P[i * 3 + 2] = -(c.z[0] + (c.z[1] - c.z[0]) * z / (c.nz - 1)); } S.mesh = { pos: P, nx: c.nx, nz: c.nz }; o += c.nx * c.nz * 2; return; }
        var a = new Int16Array(buf, o, c.n * 3), q = { n: c.n, pos: new Float32Array(c.n * 3) }, at = o + c.n * 6; for (i = 0; i < a.length; i++) q.pos[i] = a[i] * c.s;
        function col(k) { var b = new Uint8Array(buf, at, c.n), f = new Float32Array(c.n); for (var i = 0; i < c.n; i++) f[i] = b[i] / k; at += c.n; return f; }
        q.tone = col(85); q.light = col(100); if (c.c > 2) q.day = { tone: col(85), light: col(100) }; if (c.w) q.w = col(200); if (c.name === 'guide') q.w = q.w.map(function (x) { return x - 1; }); o = at + (4 - at % 4) % 4; S[c.name] = q;
      });
      return S;
    }).catch(function (e) { parts = null; throw e; });
    return parts;
  }

  /* ── fine dust on real forms: the mountain with three lights, the dawn round the sun, the storm that turns ── */
  var ARCH = 'uniform vec3 port; uniform vec2 air; float room(vec2 s){ vec2 q=(s-port.xy)/port.z; float d=q.y, w=121.-19.*smoothstep(20.,120.,d)+16.*smoothstep(130.,170.,d)+50.*smoothstep(165.,215.,d); return smoothstep(air.x,air.x+26.,s.y)*(1.-smoothstep(air.y-40.,air.y-6.,s.y))*(d<0. ? 1.-smoothstep(106.,121.,length(q)) : 1.-smoothstep(w-15.,w,abs(q.x))); }',
    PAINT = 'uniform vec3 T[4]; vec3 paint(float x){ x=clamp(x,0.,3.); return x<1. ? mix(T[0],T[1],x) : x<2. ? mix(T[1],T[2],x-1.) : mix(T[2],T[3],x-2.); } float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
    TOP = '#version 300 es\nprecision highp float;\n', OUT = 'uniform float t, gain, open, dpr, hh, dimBy; uniform vec4 dim; out vec4 o; vec2 css(){ return vec2(gl_FragCoord.x/dpr, hh-gl_FragCoord.y/dpr); } float calm(){ vec2 e=(css()-dim.xy)/dim.zw; return 1.-dimBy*exp(-dot(e,e)*dot(e,e)); }';
  function Layers(D, S, tones) {
    var gl = D.gl, progs = [], tex = [], bufs = [], none = gl.createVertexArray(), vao = gl.createVertexArray(), TT = new Float32Array(12), n;
    function program(v, f) { var p = gl.createProgram(), U = {}; [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, TOP + x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); gl.deleteShader(s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); for (var i = 0, m = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < m; i++) { var a = gl.getActiveUniform(p, i).name; U[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } progs.push(p); return { p: p, u: U }; }
    var land = program('layout(location=0) in vec3 A; uniform mat4 V; out vec3 w; void main(){ w=A+vec3(0.,.22,0.); gl_Position=V*vec4(w,1.); }',
      ARCH + PAINT + OUT + `in vec3 w; uniform sampler2D L0, L1, L2; uniform vec3 mixed; uniform float bias;
      void main(){ vec2 s=vec2(195.+810.*w.x/-w.z, 362.-810.*(w.y-1.06)/-w.z), c=floor(s*1.5); float g=smoothstep(0.,1.,clamp(open*1.6-h1(c)*.6,0.,1.)); s+=(vec2(h1(c+3.),h1(c+7.))-.5)*90.*(1.-g);
        vec2 q=(s-vec2(58.,118.))/vec2(274.,306.); if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) discard;
        float l=texture(L0,q,bias).r*mixed.x+texture(L1,q,bias).r*mixed.y+texture(L2,q,bias).r*mixed.z, k=h1(floor(s*1.1));
        l*=(.84+.30*sin(t*(1.1+k)+k*50.))*(1.+.55*exp(-pow((s.x+s.y*.6-mod(t*46.,1100.)+60.)/34.,2.)))*smoothstep(0.,.05,q.x)*(1.-smoothstep(.95,1.,q.x))*(1.-smoothstep(.86,1.,q.y));
        float a=l*gain*g*room(css())*calm(); if(a<.004) discard; a=min(a,1.); o=vec4(paint(.80+1.75*l)*a,a*.5); }`),
    sky = program('uniform mat4 V; uniform vec3 at; uniform vec2 r, size; out vec2 q; void main(){ q=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vec4 e=V*vec4(at,1.); e.xy+=q*r*e.w/size*2.; gl_Position=e; }',
      ARCH + PAINT + OUT + `in vec2 q; uniform sampler2D L0; uniform float turn, deep; void main(){ float c=cos(turn), s=sin(turn), R=length(q); if(R>1.) discard; vec2 p=mat2(c,s,-s,c)*q; float l=texture(L0,vec2(p.x,-p.y)*.5+.5,-.4).r, k=h1(floor(p*150.));
        l=pow(l,1.35)*1.25*(.82+.32*sin(t*(.9+k)+k*50.)); float a=min(1.,l*gain*open*room(css())*calm()); if(a<.004) discard; o=vec4(paint(.85+1.1*l+deep*exp(-R*4.))*a,a*.35); }`);
    S.pix.forEach(function (b) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex.push(x); });
    (function () { var g = S.mesh, ix = [], x, z, a; for (z = 0; z < g.nz - 1; z++) for (x = 0; x < g.nx - 1; x++) { a = z * g.nx + x; ix.push(a, a + 1, a + g.nx, a + 1, a + g.nx + 1, a + g.nx); } n = ix.length; gl.bindVertexArray(vao); [[gl.ARRAY_BUFFER, g.pos], [gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix)]].forEach(function (y) { var b = gl.createBuffer(); bufs.push(b); gl.bindBuffer(y[0], b); gl.bufferData(y[0], y[1], gl.STATIC_DRAW); }); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); })();
    function common(P, q) { var U = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(U.V, false, q.view); gl.uniform1f(U.t, q.t); gl.uniform1f(U.dpr, q.dpr); gl.uniform1f(U.hh, H); gl.uniform3fv(U.port, D.port); gl.uniform2fv(U.air, D.air); gl.uniform3fv(U.T, TT); gl.uniform4fv(U.dim, q.dim); gl.uniform1f(U.dimBy, q.dimBy); return U; }
    function hang(U, name, unit, x) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(U[name], unit); }
    return {
      tones: function (T) { T.forEach(function (x, i) { TT.set(x, i * 3); }); },
      draw: function (q) {   // inside D.draw, after the soft lights and before the grains: the depth of her, the monster and the guide already stands, so they cover what is behind them
        if (D.lost) return; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var U = common(sky, q); gl.bindVertexArray(none); gl.uniform2f(U.size, q.w, H);
        q.sky.forEach(function (s) { if (s.gain < .01) return; hang(U, 'L0', 0, tex[s.tex]); gl.uniform3fv(U.at, s.at); gl.uniform2f(U.r, s.rx, s.ry); gl.uniform1f(U.gain, s.gain); gl.uniform1f(U.open, q.open); gl.uniform1f(U.turn, s.turn); gl.uniform1f(U.deep, s.deep || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
        U = common(land, q); hang(U, 'L0', 0, tex[0]); hang(U, 'L1', 1, tex[1]); hang(U, 'L2', 2, tex[2]); gl.uniform3fv(U.mixed, q.light); gl.uniform1f(U.gain, q.gain); gl.uniform1f(U.open, q.gather); gl.uniform1f(U.bias, q.dpr > 1.5 ? -.7 : -.9);
        gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
      },
      free: function () { progs.forEach(function (p) { gl.deleteProgram(p); }); tex.forEach(function (x) { gl.deleteTexture(x); }); bufs.forEach(function (b) { gl.deleteBuffer(b); }); gl.deleteVertexArray(vao); gl.deleteVertexArray(none); }
    };
  }

  /* ── one world for one control ── */
  function World(Dust, cv, bloom, S, tones) {
    var under = null, phase = 1.1, D = Dust(cv, { maxDpr: 2, tones: tones || undefined }); if (!D) return null;
    var sd = 77, C = {}, G = {}, all = [], bx = bloom.getContext('2d'), W = 390, rich = 1, L = Layers(D, S);
    function r() { sd = sd * 16807 % 2147483647; return sd / 2147483647; } function g() { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r()); }
    function paint(t) { var T = t ? t.map(function (x, i) { return Dust.tint(i, t); }) : Dust.TONES; if (t) D.tones(t); L.tones(T); } paint(tones);
    function bag() { return { p: [], t: [], l: [], s: [], w: [] }; }
    function put(b, q, tone, light, size, w) { b.p.push(q[0], q[1], q[2]); b.t.push(tone); b.l.push(light); b.s.push(size); b.w.push(w || 0); }
    function made(name, b, o) {   // shuffled: a small screen draws the first part of every form
      var n = b.t.length, x = { n: n, pos: new Float32Array(n * 3), tone: new Float32Array(n), light: new Float32Array(n), size: new Float32Array(n), w: new Float32Array(n) }, ix = [], i, j, k; for (i = 0; i < n; i++) ix.push(i); for (i = n - 1; i > 0; i--) { j = r() * (i + 1) | 0; k = ix[i]; ix[i] = ix[j]; ix[j] = k; }
      for (i = 0; i < n; i++) { j = ix[i]; x.pos[i * 3] = b.p[j * 3]; x.pos[i * 3 + 1] = b.p[j * 3 + 1]; x.pos[i * 3 + 2] = b.p[j * 3 + 2]; x.tone[i] = b.t[j]; x.light[i] = b.l[j]; x.size[i] = b.s[j]; x.w[i] = b.w[j]; }
      return keep(name, x, o);
    }
    function keep(name, x, o) { o = o || {}; var c = D.cloud(Object.assign(x, { loose: o.loose })); ['clip', 'live', 'spread', 'wrap', 'hide'].forEach(function (k) { if (o[k] != null) c[k] = o[k]; }); c.loud = !/^(wind|wave|near|ground)$/.test(name); c.few = o.few || .68; all.push(c); if (name) C[name] = c; return c; }
    function baked(name, size, o) { var q = S[name], s = new Float32Array(q.n); for (var i = 0; i < q.n; i++) s[i] = size(); return keep(name, { n: q.n, pos: q.pos, tone: q.tone, light: q.light, day: q.day, w: q.w, size: s }, o); }
    (function build() {
      var b, i, j, k, a, q, x, y, R, t, o;
      /* sky first */
      b = bag(); for (i = 0; i < 700; i++) { k = Math.pow(r(), 5); put(b, un(60 + 270 * r(), 125 + 270 * r(), 160), 1.2 + 1.8 * r(), .16 + k, .19 * (1 + 1.1 * k)); } made('stars', b, { clip: 1 });
      b = bag(); while (b.t.length < 1500) { a = r() * TAU; R = 170 * Math.pow(r(), .8); k = Math.exp(-R / 80); if (r() < k * 1.2) put(b, [R * Math.cos(a) * 150 / F, R * Math.sin(a) * 118 / F, 0], 1. + 1.8 * Math.exp(-R / 40) + .6 * r(), (.25 + .8 * k) * r(), .15 + .17 * r()); } made('rays', b, { clip: 1 });
      b = bag(); for (i = 0; i < 900; i++) { a = r() * TAU; R = i % 3 ? 11 * Math.sqrt(r()) : 11 + 9 * r() * r(); put(b, [R * Math.cos(a) * 149 / F, R * Math.sin(a) * 149 / F, 0], 2.1 + .9 * r(), (i % 3 ? .55 : .4) * (.4 + r()), .20 + .12 * r()); } made('sun', b, { clip: 1 });
      b = bag(); for (i = 0; i < 1500; i++) { R = 150 * Math.pow(r(), .62); a = (r() * 3 | 0) * 2.094 + R * .047 + g() * .30; k = Math.exp(-Math.pow(R / 118, 2)); put(b, [R * Math.cos(a) * 140 / F, R * Math.sin(a) * 140 / F, g() * 3], 1.2 + 1.7 * r() * r() + .6 * k, (.2 + .8 * k) * (.25 + .75 * r()), .17 + .26 * Math.pow(r(), 4)); } made('storm', b, { clip: 1, few: .4 });
      /* the arch: the clear scale of picture 1 on the two arms of picture 2 */
      b = bag(); [[R1, 1, .42], [R0, .9, .38]].forEach(function (z) { for (i = 0; i < 4100; i++) { k = r(); a = Math.PI * (1 - k); o = i % 6 ? g() * z[2] : g() * 2.6; q = un(CX + (z[0] + o) * Math.cos(a), CY - (z[0] + o) * Math.sin(a), AD + g() * .012); put(b, q, 1.25 + 1.1 * r(), (i % 6 ? .95 : .34) * z[1] * (.35 + .9 * r() * r()), px(.80 + .62 * r() * r()), k); } });
      for (j = 1; j < 5; j++) for (i = 0; i < 230; i++) { a = Math.PI * (1 - j / 5); R = R0 + (R1 - R0) * r(); put(b, un(CX + R * Math.cos(a) + g() * .25, CY - R * Math.sin(a) + g() * .25, AD), 1.5 + r(), .75 * (.4 + .8 * r()), px(.85 + .3 * r()), j / 5); }
      for (i = 0; i < 1800; i++) { k = r(); a = Math.PI * (1 - k); R = R0 + 2 + (R1 - R0 - 4) * r(); j = Math.min(4, k * 5 | 0); t = Math.PI * (1 - (j + .5) / 5); if (Math.hypot(R * Math.cos(a) - RN * Math.cos(t), R * Math.sin(a) - RN * Math.sin(t)) < 13) continue; put(b, un(CX + R * Math.cos(a), CY - R * Math.sin(a), AD), 1 + 1.4 * r(), .13 * r(), px(.8 + .5 * r()), k); }
      made('arch', b, { few: .74 });
      var K = [[0, 136, 14], [22, 135, 13.2], [48, 131, 11], [82, 123, 8.5], [116, 117, 7], [150, 119, 8.5], [182, 132, 14], [206, 148, 21], [224, 162, 29]];
      function arm(y, c) { for (var i = 0; i < K.length - 2 && y > K[i + 1][0]; i++); var k = (y - K[i][0]) / (K[i + 1][0] - K[i][0]), a = K[Math.max(0, i - 1)][c], p = K[i][c], q = K[i + 1][c], z = K[Math.min(K.length - 1, i + 2)][c]; return .5 * (2 * p + (q - a) * k + (2 * a - 5 * p + 4 * q - z) * k * k + (3 * p - a - 3 * q + z) * k * k * k); }
      b = bag(); [-1, 1].forEach(function (s) { for (j = 0; j < 26; j++) { var ph0 = j / 26 * TAU, f = j % 5 === 0, of = .6 + .4 * r(), rim = j % 2 ? 1 : -1; for (i = 0; i < 228; i++) {
        k = Math.pow(r(), .92); y = k * 224; var ph = ph0 + k * 4.4, hw = arm(y, 2), n = ss(-.02, .17, k); o = hw * mix(rim, Math.cos(ph) * of, n) + g() * (f ? .42 : .26) * (1 + k); var dz = hw * Math.sin(ph) * n * u * 1.3; if (k > .93 && r() < (k - .93) * 12) continue;
        put(b, un(CX + s * (arm(y, 1) + o), CY + y + g() * .4, AD - dz), 1.05 + (f ? .9 : 0) + 1.2 * r(), (.30 + .62 * ss(-1, 1, Math.sin(ph))) * (f ? 1.6 : 1) * (.35 + .9 * r() * r()), px(.80 + .58 * r() * r() + (f ? .2 : 0)), s < 0 ? -.02 - k * .5 : 1.02 + k * .5); } } });
      made('arms', b, { few: .60 });
      /* the line of light in the ground: from foot to foot, through the five lights */
      b = bag(); function yN(x) { return 510 - 20 * x * x / 148 / 148; }
      for (i = 0; i < 4600; i++) { x = (r() * 2 - 1) * 172; k = Math.pow(r(), 2); y = yN(x) + g() * (i % 3 ? 1.0 : 4.2); if (NODE.some(function (q) { var a = (CX + x - q[0]) / 25, c = (y - q[1]) / 14; return a * a + c * c < 1; })) continue; put(b, un(CX + x, y, AD - .75 * (1 - x * x / 30000)), 1.1 + 1.5 * r(), (i % 3 ? .95 : .4) * (.3 + .9 * r() * r()), px(.75 + .7 * r() * r()), x / 344 + .5); } made('line', b, { few: .62 });
      C.node = NODE.map(function (q) { var b = bag(); for (i = 0; i < 420; i++) { a = r() * TAU; R = i % 4 ? 1 + g() * .022 : 1 + Math.abs(g()) * .16; put(b, [px(23.5 * R * Math.cos(a)), px(13.2 * R * Math.sin(a)), 0], 1.3 + 1.5 * r(), (i % 4 ? 1.1 : .5) * (.4 + .8 * r()), px(.9 + .6 * r() * r())); } var c = made('', b, { few: .8 }); c.model = D.model({ at: un(q[0], q[1], AD - .74) }); return c; });
      b = bag(); for (i = 0; i < 1100; i++) { a = Math.PI * r(); k = Math.pow(r(), 2.2); R = 1 + g() * .05; put(b, [px(23.5 * R * Math.cos(a) * (1 - .35 * k)), px(13.2 * Math.sin(a) + 34 * k), 0], 1.8 + 1.2 * r(), .75 * (1 - k) * r(), px(.8 + .8 * r() * r())); } made('lit', b, { live: .012 });
      /* the star and the light of its field */
      b = bag(); for (i = 0; i < 900; i++) { if (i < 420) { j = i % 8; a = j * Math.PI / 4; R = -Math.log(1 - r() * .97) * (j % 2 ? 3 : 7.6); o = g() * .5 * Math.exp(-R / 12); q = [R * Math.cos(a) - o * Math.sin(a), R * Math.sin(a) + o * Math.cos(a), .02]; put(b, q.map(px), 2.6 + .4 * r(), .95, px(1.2 + 1.0 * r())); } else { a = r() * TAU; R = Math.abs(g()) * 15 + 2; put(b, [px(R * Math.cos(a)), px(R * Math.sin(a)), 0], 1.5 + 1.5 * r(), .8 * Math.exp(-R / 22) * r(), px(.8 + .8 * r())); } } made('star', b, { live: .006, few: .9 });
      b = bag(); while (b.t.length < 1700) { a = g() * .15; R = R0 + 3 + (R1 - R0 - 6) * r() + (r() < .25 ? Math.abs(g()) * 9 : 0); x = R * Math.cos(a); y = R * Math.sin(a); if (Math.hypot(x - RN, y) < 14.5) continue; put(b, [px(x), px(y), 0], 1.4 + 1.6 * r(), .8 * r(), px(.75 + .9 * r() * r())); } made('field', b, { live: .01 });
      /* the storm: streaks of wind, and waves of dust with a white crest that roll towards her */
      b = bag(); for (i = 0; i < 130; i++) { x = (r() * 2 - 1) * 3.2; y = .1 + 2.4 * Math.pow(r(), 1.3); k = -1 - 15 * r(); q = .35 + .65 * r(); for (j = 0; j < 16; j++) put(b, [x + j * .012 + g() * .002, y + j * .005 + g() * .002, k - j * .030], 1.3 + 1.2 * q, .55 * q * (1 - j / 16), .007 + .006 * q); }
      made('wind', b, { wrap: [-16.5, 16], clip: 3, live: .003, few: .8 });
      b = bag(); for (i = 0; i < 9400; i++) { j = i % 4; x = (r() * 2 - 1) * 3.5; var h = .30 + .17 * Math.sin(x * 1.5 + j * 2.1) + .09 * Math.sin(x * 3.7 + j * 5), foam = r() < .34; k = foam ? Math.abs(g()) * .035 : (Math.floor(r() * 7) + .5) / 7 + g() * .012; h = Math.max(.08, h);
        put(b, [x + .30 * k + g() * .004, .02 + h * Math.pow(Math.max(0, 1 - k), 1.5) + (foam ? Math.abs(g()) * .022 : 0), -17.4 + j * 3.4 + .5 * Math.sin(x * 1.1 + j) + .34 * (foam ? 1 : Math.pow(Math.max(0, 1 - k), 3)) - .75 * k], foam ? 2.2 + .8 * r() : 1. + 1.1 * r(), (1 - ss(.5, 1, Math.abs(x) / 3.5)) * (foam ? 1.3 : 1.05 * (1 - .6 * k)) * (.35 + .8 * r()), (foam ? .013 : .011) + .010 * r() * r()); }
      made('wave', b, { wrap: [-18, 13.6], clip: 3, live: .012, few: .54 });
      b = bag(); for (i = 0; i < 90; i++) put(b, [(r() * 2 - 1) * 1.6, .1 + 1.5 * r(), -1.4 - 5 * r()], 1 + 1.6 * r(), .20 * r() + .05, .018 + .03 * r() * r()); made('near', b, { wrap: [-6.6, 5.6], live: .03, few: 1 });
      /* goal: the star over the peak */
      b = bag(); for (i = 0; i < 1700; i++) { if (i < 800) { j = i % 8; a = j * Math.PI / 4; R = -Math.log(1 - r() * .98) * (j % 2 ? 4 : j === 6 ? 15 : 9); o = g() * .8 * Math.exp(-R / 18); q = [R * Math.cos(a) - o * Math.sin(a), R * Math.sin(a) + o * Math.cos(a), .3]; put(b, q.map(function (z) { return z * 74 / F; }), 2.5 + .5 * r(), .9 * (.4 + .6 * r()), .13 + .10 * r()); } else { a = r() * TAU; R = Math.abs(g()) * 30 + 3; put(b, [R * Math.cos(a) * 74 / F, R * Math.sin(a) * 74 / F, 0], 1.3 + 1.6 * r(), .8 * Math.exp(-R / 34) * r(), .10 + .12 * r()); } } made('goal', b, { loose: 1, clip: 1, live: .05, spread: 9, few: .9 });
      /* climb: steps of light that pass under her feet */
      b = bag(); for (j = 0; j < 32; j++) for (i = 0; i < 290; i++) { x = (r() * 2 - 1) * .74; k = i < 170 ? 0 : r(); o = i > 235 ? 1 : 0; if (o) x = (x > 0 ? 1 : -1) * (.74 + g() * .006); put(b, [x + g() * .003, .008 - (o ? 0 : k * .17) + g() * .004, -20 + j * .5 + (o ? k * .5 : g() * .006)], 1.3 + (k ? .2 : 1) + .6 * r(), (o ? .8 : k ? .5 * (1 - k) : 1.3) * (.4 + .8 * r()), .012 + .014 * r()); } made('stair', b, { loose: 1, wrap: [-20, 16], clip: 1, spread: 1.2 });
      /* the baked forms */
      D.shell(S.mesh); var fine = function () { return px(.76 + .42 * r() * r()); };
      baked('mount', function () { return .070 + .085 * r() * r() * r(); }, { clip: 1, live: .01, few: .5 });
      baked('ground', function () { return .0075 + .012 * r() * r(); }, { clip: 1, wrap: [-18.6, 16], live: .002, few: .60 });
      ['she', 'hair', 'upL', 'upR', 'foL', 'foR'].forEach(function (n) { baked(n, fine, { hide: n === 'she' ? .017 : .013, live: .0014, few: n === 'she' ? .86 : .9 }); });
      baked('monster', function () { return .015 + .011 * r() * r(); }, { loose: 1, clip: 1, live: .004, spread: .8, few: .68 });
      baked('guide', function () { return .016 + .010 * r() * r(); }, { loose: 1, hide: .030, clip: 1, live: .003, spread: .5, few: .78 });
      baked('path', function () { return .13 + .11 * r() * r(); }, { loose: 1, clip: 1, live: .03, spread: 6, few: .9 });
      function glow(n, o) { G[n] = D.glow(Object.assign({ at: [0, 0, 0], gain: 0 }, o)); }
      glow('sky', { at: [0, 0, -155], rx: 210, ry: 150, clip: 1, tone: 1.15 }); glow('sun', { at: [0, 0, -152], rx: 40, ry: 40, clip: 1, tone: 2.1 }); glow('storm', { at: un(180, 235, 145), rx: 170, ry: 110, clip: 1, tone: 1.9 });
      glow('haze', { at: un(255, 392, 40), rx: 170, ry: 60, clip: 1, tone: 1.2 }); glow('star', { rx: 46, ry: 46, tone: 1.7 }); glow('lit', { rx: 54, ry: 30, tone: 1.6 }); glow('lamp', { rx: 44, ry: 44, clip: 1, tone: 1.8 }); glow('goal', { rx: 62, ry: 62, clip: 1, tone: 1.8 });
      Object.defineProperty(D.glow({ at: [0, 0, 0], rx: 0, ry: 0 }), 'gain', { get: function () { if (under) L.draw(under); return 0; } });   // the last light in the list gives the fine dust its turn: v2 of the engine has no other place between the lights and the grains
    })();

    var gone = 0, gale = 0, climb = 0, facts = {};
    function part(c, k) { c.count = Math.round((rich ? c.n : c.n * c.few) * Math.max(0, Math.min(1, k))); }   // what comes and what goes share the grains between them
    function set(c, gain, m) { c.gain = gain * c.boost; if (m != null && c.mix != null) c.mix = m; }
    function size() {
      W = cv.clientWidth || 390; D.resize(); var full = W >= 600; if (rich === full) return; rich = full;
      all.forEach(function (c) { c.count = full ? c.n : Math.round(c.n * c.few); c.boost = full ? 1 : 1 / Math.sqrt(c.few); }); bloom.width = Math.round(W / 4); bloom.height = H / 4;
    }
    function draw(s) {   // s: t, dt, born (seconds since the start), val, act[5], mark, flash, had[5], still
      if (D.lost) return null; if (cv.clientWidth !== W) size(); if (bloom.width !== Math.round(W / 4)) bloom.width = Math.round(W / 4);
      var i, q, t = s.t, dt = s.dt, act = s.act, v = s.val / 4, day = ss(0, 1, v), night = 1 - ss(.02, .52, v), sun = ss(.30, 1, v), up = act[4], open = ss(0, 1.1, s.born), pace = mix(.62, 1.05, v) * (1 + .15 * up);
      if (!s.still) { phase += dt * pace * 4.6; gone += dt * pace * .78; gale += dt * (1 + 3.0 * night); climb += dt * pace * .62; }
      /* the view: it swings round her, so the mountain moves behind the arch */
      var ex = .30 * Math.sin(t * .27) + [0, .10, .08, .06, -.10].reduce(function (s, o, i) { return s + o * act[i]; }, 0), ey = .05 * Math.sin(t * .19 + 1) - .05 * act[1] + .07 * act[3] + night * .012 * Math.sin(t * 7.3), ez = .16 * Math.sin(t * .15) + .10 * up, roll = night * .006 * Math.sin(t * 1.3), fov = 2 * Math.atan(HZ / F) * 180 / Math.PI;
      D.camera({ eye: [ex, EY + ey, -ez], at: [0, EY, -AD], fov: fov, roll: roll });
      q = D.project(un(CX, CY, AD)); D.port = [q.x, q.y, AD / (AD - ez)]; D.air = [103, 530];
      /* the value changes the world. The sun keeps its place in the arch while the view swings: it never touches the ring */
      var sx = mix(252, 232, sun), sy = v < .5 ? mix(405, 345, ss(0, .5, v)) : mix(345, 262, ss(.5, 1, v)), Q = un(sx, sy, 150); q = D.project(Q); var free = q.x - D.port[0] + CX, want = sx + Math.max(-11, Math.min(11, (free - sx) * .32)); Q[0] += (want - free) * 150 / F; facts.sun = [want, D.project(Q).y - D.port[1] + CY];
      var br = 1 + .05 * Math.sin(t * 1.1); G.sky.at = Q; G.sun.at = [Q[0], Q[1], -149]; G.sky.gain = (.07 * ss(.15, .5, v) + .25 * sun) * open * br; G.sky.rx = 150 + 70 * sun; G.sky.ry = 90 + 70 * sun; G.sun.gain = (.30 * ss(.2, .5, v) + .42 * sun) * open; G.sun.rx = G.sun.ry = 30 + 8 * sun; G.haze.gain = (.04 + .13 * sun) * open * ss(.1, .5, v); G.storm.gain = .26 * night * open * (1 + .5 * Math.sin(t * 2.3) * Math.sin(t * .9));
      set(C.sun, ss(.18, .55, v) * open * .9); C.sun.model = D.model({ at: G.sun.at }); set(C.rays, (.35 * ss(.2, .5, v) + 1.3 * sun) * open); C.rays.model = D.model({ at: Q, rz: .05 * Math.sin(t * .13), scale: .8 + .35 * sun });
      set(C.stars, (.95 - .6 * sun) * open * (1 - .4 * night)); set(C.storm, 2.2 * night * open); var eye = un(182, 226, 140); C.storm.model = D.mul(new Float32Array([1, 0, 0, 0, 0, .74, 0, 0, 0, 0, 1, 0].concat(eye, 1)), D.model({ rz: -t * .16 }));
      set(C.wind, 1.9 * night * open); C.wind.flow = gale; set(C.wave, 2.0 * night * open); C.wave.flow = gale * .62; C.near.flow = t * (.25 + 1.6 * night); set(C.near, open);
      var gather = ss(0, 1.6, s.born); set(C.mount, mix(1.0, 1.25, day) * open, day); C.mount.gather = gather;
      set(C.ground, mix(1.35, 1.5, day) * open * (1 - .45 * up), day); var slope = .40 * up; C.ground.flow = gone; C.ground.model = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, -slope, 1, 0, 0, -slope * AD, 0, 1]);
      /* she walks: the dress and the back in the engine, the arms from shoulder and elbow */
      var sn = Math.sin(phase), body = D.model({ at: [.020 * sn, .010 + .024 * Math.abs(Math.cos(phase)) * (1 + up), -AD], scale: 1.62, rx: -.03 - .10 * night - .06 * up, ry: .05 * sn + .06, rz: .012 * sn + .02 * night * Math.sin(t * 2.2) }), lit = mix(2.3, 2.5, day) * open, stride = 1.6 + .5 * up, ga = ss(0, 1.15, s.born);
      ['she', 'hair', 'upL', 'upR', 'foL', 'foR'].forEach(function (n) { set(C[n], lit * (n === 'hair' ? .95 : 1), day); C[n].gather = ga; }); C.she.walk = [phase, stride, -.55 * night - .05, 1.0 * night + .10]; C.she.model = body;
      var lean = stride * .011 * sn; C.hair.model = D.mul(body, D.model({ at: [lean * .9, 0, 0], rz: .02 * sn }));
      [['L', -1, -.078, .82, -.0019, -.0985, -.0096], ['R', 1, .078, .82, -.0037, .0976, -.0148]].forEach(function (a) {
        var f = sn * a[1], ahead = Math.max(0, f), m = D.mul(body, D.model({ at: [a[2] + lean, a[3], a[4]], rx: .02 + .40 * f * (1 + .2 * up) + .10 * night, rz: -a[1] * (.055 + .05 * ahead - .03 * Math.max(0, -f)) + .02 * Math.sin(t * .9 + a[1]) }));
        C['up' + a[0]].model = m; C['fo' + a[0]].model = D.mul(m, D.model({ at: [a[5] - a[2], -.16, a[6] - a[4]], rx: .02 + .55 * ahead + .25 * night, rz: -a[1] * (.10 + .16 * ahead) }));
      });
      /* the arch */
      var p = (s.val + .5) / 5, a = Math.PI * (1 - p), A = un(CX, CY, AD), z = [A[0] + px((R0 - 14) * Math.cos(a)), A[1] + px((R0 - 14) * Math.sin(a)), -AD + .06], wake = .25 + .75 * ss(0, 1.5, s.born), flash = s.flash;
      [C.arch, C.arms, C.line].forEach(function (c) { c.gather = wake; set(c, mix(1.35, 1.6, day) + .5 * flash); }); C.arch.hot = [p, .085, 1.9, .82]; C.arms.hot = [mix(-.6, 1.6, .5 + .5 * Math.sin(t * .5)), .16, .7, .92]; C.line.hot = [.5 + (s.mark - 2) * 74 / 344, .10, 1.4, .8];
      set(C.star, 1); C.star.model = D.model({ at: z, scale: 1 + .10 * Math.sin(t * 2.4) + .5 * flash }); G.star.at = z; G.star.gain = .46 + .3 * flash; C.field.model = D.model({ at: A, rz: a }); set(C.field, .95 + .5 * v);
      /* the five lights */
      for (i = 0; i < 5; i++) set(C.node[i], (1 + .7 * Math.max(0, 1 - Math.abs(s.mark - i)) + .5 * (s.had[i] ? 1 : 0)) * open);
      var m0 = Math.max(0, Math.min(3, Math.floor(s.mark))), fr = s.mark - m0, P = [0, 1, 2].map(function (n) { return mix(sealAt[m0][n], sealAt[m0 + 1][n], fr); }); P[1] += Math.sin(Math.PI * fr) * px(4); C.lit.model = D.model({ at: P }); set(C.lit, 1.2 + .8 * flash); G.lit.at = P; G.lit.gain = .42 + .5 * flash;
      /* what stands on her way */
      var T = S.top, top = [T[0], T[1] + 1.9, T[2] + 6]; C.goal.gather = ss(.15, .9, act[0]); set(C.goal, act[0] * mix(.6, 1.2, day) * open); C.goal.model = D.model({ at: top, scale: mix(.72, 1.15, day) * (1 + .06 * Math.sin(t * 1.9)) }); G.goal.at = top; G.goal.gain = act[0] * mix(.16, .42, day) * open;
      var far = ss(.05, 1, v), mx = mix(226, 262, far), my = mix(236, 334, far), md = 12, ms = mix(1.27, .66, far) * (1 + .02 * Math.sin(t * 1.3)), Mc = un(mx, my, md);   // at -2 it stands over her, at +2 it is small and far below the light
      C.monster.gather = ss(.12, .85, act[1]); set(C.monster, act[1] * mix(2.5, 2.3, day) * open); C.monster.model = D.model({ at: [Mc[0], Mc[1] + .05 * Math.sin(t * .9), Mc[2]], scale: ms, rz: .03 * Math.sin(t * .8), ry: -.10 + .20 * Math.sin(t * .5), rx: .06 * Math.sin(t * .37) + .05 * night });
      var mq = D.project([C.monster.model[12], C.monster.model[13], C.monster.model[14]]), dim = [mq.x, mq.y + 4, 98 * ms / 1.27 * 1.02, 100 * ms / 1.27 * 1.02];
      var gd = mix(13.2, 12.2, v), gm = D.model({ at: [mix(.70, .78, v), .42 + .03 * Math.abs(Math.sin(phase * .5)), -gd], scale: mix(2.25, 2.15, v), ry: -.25 + .10 * Math.sin(t * .6), rz: .02 * Math.sin(t * 1.1) }), l = [.335, .735, .19]; C.guide.gather = ss(.15, .85, act[2]); set(C.guide, act[2] * mix(1.8, 2.1, day)); C.guide.model = gm; G.lamp.at = [0, 1, 2].map(function (n) { return gm[n] * l[0] + gm[4 + n] * l[1] + gm[8 + n] * l[2] + gm[12 + n]; }); G.lamp.gain = act[2] * (.75 + .1 * Math.sin(t * 5) * Math.sin(t * 3.1));
      C.path.gather = ss(.1, .85, act[3]); set(C.path, act[3] * mix(1.5, 1.8, day)); C.path.upto = [0, .286, .571, .857, 1].reduce(function (o, x, i) { return s.val > i - .5 ? x + .005 : o; }, .005); C.path.hot = [t * .22 % 1.2, .07, 1.3, .9];
      C.stair.gather = ss(.15, .85, up); set(C.stair, up * mix(1.1, 1.6, day)); C.stair.flow = climb; C.stair.model = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, .15 * up, -.34 * up, 1, 0, .15 * AD * up, -.34 * AD * up, 0, 1]);
      part(C.wave, night); part(C.wind, night); part(C.storm, night); part(C.sun, v * 2.2); part(C.rays, v * 2.2); part(C.goal, act[0]); part(C.monster, act[1]); part(C.guide, act[2]); part(C.path, act[3]); part(C.stair, act[4]);
      D.quiet = sealAt.map(function (p) { var q = D.project(p); return [q.x, q.y + 9, 44, 34]; });   // no wave and no dust of the ground over a word
      /* the same view for the fine dust */
      var f = [-ex, -ey, ez - AD], fl = Math.hypot(f[0], f[1], f[2]); f = f.map(function (x) { return x / fl; }); var U0 = [Math.sin(roll), Math.cos(roll), 0], R = [f[1] * U0[2] - f[2] * U0[1], f[2] * U0[0] - f[0] * U0[2], f[0] * U0[1] - f[1] * U0[0]], rl = Math.hypot(R[0], R[1], R[2]); R = R.map(function (x) { return x / rl; });
      var Up = [R[1] * f[2] - R[2] * f[1], R[2] * f[0] - R[0] * f[2], R[0] * f[1] - R[1] * f[0]], E = [ex, EY + ey, -ez], fy = 1 / Math.tan(fov * Math.PI / 360), n0 = .05, z0 = 200, dt3 = function (a) { return -(a[0] * E[0] + a[1] * E[1] + a[2] * E[2]); };
      var view = D.mul(new Float32Array([fy * H / W, 0, 0, 0, 0, fy, 0, 0, 0, 0, -(z0 + n0) / (z0 - n0), -1, 0, 0, -2 * z0 * n0 / (z0 - n0), 0]), new Float32Array([R[0], Up[0], -f[0], 0, R[1], Up[1], -f[1], 0, R[2], Up[2], -f[2], 0, dt3(R), dt3(Up), -dt3(f), 1]));
      var lk = [Math.max(0, 1 - v * 2), 1 - Math.abs(v * 2 - 1), Math.max(0, v * 2 - 1)];
      under = { view: view, dim: dim, dimBy: .88 * act[1] * C.monster.gather, t: t, dpr: cv.width / W, w: W, open: open, gather: s.still ? 1 : ss(0, 1.5, s.born), light: lk, gain: mix(.68, .82, day) + .06 * lk[1], sky: [
        { tex: 3, at: Q, rx: 235 * (.8 + .25 * sun), ry: 176 * (.8 + .25 * sun), gain: .50 * ss(.12, .5, v) + .72 * sun, turn: .05 * Math.sin(t * .13), deep: 1.2 },
        { tex: 4, at: eye, rx: 152, ry: 112, gain: 1.25 * night, turn: t * .13, deep: .8 }, { tex: 4, at: un(196, 214, 150), rx: 250, ry: 170, gain: .55 * night, turn: 2 + t * .07 }] };
      D.draw(t);
      bx.globalCompositeOperation = 'copy'; bx.drawImage(cv, 0, 0, bloom.width, bloom.height);
      facts.grains = all.reduce(function (n, c) { return n + (c.gain > .002 ? c.count : 0); }, 0); return D;
    }
    size();
    return { draw: draw, size: size, tones: paint, facts: facts, gl: D.gl, lost: function () { return D.lost; }, num: function (i) { return D.project(numAt[i]); }, seal: function (i) { return D.project(sealAt[i]); }, free: function () { if (!D.lost) L.free(); D.free(); } };
  }
  mountAttentiometer.world = { load: load, make: World, scenes: SCENES, num: function (i) { return flat(numAt[i]); }, seal: function (i) { return flat(sealAt[i]); } };
})();
