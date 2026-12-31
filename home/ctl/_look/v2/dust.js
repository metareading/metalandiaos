/* controls/_look/v2/dust.js · one small engine for form made of light grains · WebGL2, no library · MET-2667, 26.12.2026
   One file for wheel, heart and attentiometer: the engine, the letter, the reader of points. A plain script: window.DustV2 (and window.Dust, when that name is free).
   The API is in README.md. The ground is transparent: the host gives the black, or a film. The colours are data: four tones from ember to white. */
(function () {
  'use strict';
  if (window.DustV2) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), TONES = [[.62, .33, .13], [.91, .74, .45], [1, .90, .70], [1, .985, .95]];
  var I = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);

  // ── the grains
  var HEAD = '#version 300 es\nprecision highp float;\n', VS = HEAD + `
  layout(location=0) in vec3 A; layout(location=1) in vec3 B; layout(location=2) in vec4 P; layout(location=3) in vec4 Q; layout(location=4) in float S; layout(location=5) in float E;
  uniform mat4 V, M; uniform float t, k, gather, gain, live, spread, px, nearZ, wide, tint, fall, grow, turn, flow, wave, waveGain, front, lap, gone, hide, upto, nz, veilBy;
  uniform vec2 wrap, css, air; uniform vec3 port, T[4]; uniform vec4 walk, hot, veil, Z[16]; uniform int clip, hand; out vec4 c; out float loose;
  float arch(vec2 q){ q/=port.z; float d=q.y, w=121.-19.*smoothstep(20.,120.,d)+16.*smoothstep(130.,170.,d)+50.*smoothstep(165.,215.,d);
    return d<0. ? 1.-smoothstep(106.,121.,length(q)) : 1.-smoothstep(w-15.,w,abs(q.x)); }
  float room(vec2 s){ vec2 q=s-port.xy; float a=smoothstep(air.x,air.x+26.,s.y)*(1.-smoothstep(air.y-26.,air.y,s.y));
    if(clip==1) a*=arch(q); if(clip==2) a*=max(arch(q)*step(q.y,150.*port.z),smoothstep(150.,172.,q.y/port.z)*(1.-smoothstep(110.,196.,abs(q.x)/port.z)))*(1.-smoothstep(208.,229.,q.y/port.z)); return a; }
  vec3 paint(float x){ return x<1. ? mix(T[0],T[1],x) : x<2. ? mix(T[1],T[2],x-1.) : mix(T[2],T[3],min(x-2.,1.)); }
  vec3 wind(float s, float a){ return vec3(sin(a*.9+s*61.), cos(a*.7+s*97.), sin(a*.8+s*43.)); }
  void main(){
    float s=S, u=hand==1 ? k : smoothstep(0.,1.,clamp((k*1.6-s*.6),0.,1.)), arc=hand==1 ? 0. : sin(u*3.14159), lit=0., sway=live, more=1.;
    if(flow>-50.){ float x=flow-E+(s-.5)*.16; u=smoothstep(0.,.62,x); arc=sin(u*3.14159)*.10; lit=front*exp(-pow((x-.30)/.20,2.)); float d=mod(wave-E,lap); lit+=waveGain*u*(d<lap*.5?exp(-d/.42):exp(-(lap-d)/.07)); sway=live*(1.+9.*(1.-u)); }
    float g=smoothstep(0.,1.,clamp(gather*1.5-fract(s*7.31)*.5,0.,1.)), off=max(arc,1.-g);
    vec3 r=vec3(fract(s*91.7)-.5, fract(s*57.3)-.5, fract(s*23.9)-.5), p=mix(A,B,mix(u,u*u,fall));
    if(turn!=0.){ float w0=turn*arc*(.4+s); p.xz=mat2(cos(w0),sin(w0),-sin(w0),cos(w0))*p.xz; }
    p+=(r*1.6+wind(s,t*.6+u*3.)*.35)*spread*off + wind(s,t)*sway;
    if(wrap.y>0.){ float z=mod(p.z-wrap.x+gone,wrap.y); p.z=wrap.x+z; more*=smoothstep(0.,wrap.y*.25,z)*(1.-smoothstep(wrap.y*.93,wrap.y,z)); }
    if(walk.y>0.){ float y=p.y, hem=1.-smoothstep(0.,.60,y), st=sin(walk.x), side=clamp(p.x*9.,-1.,1.), ax=abs(p.x), arm=smoothstep(.125,.155,ax)*smoothstep(.36,.44,y)*(1.-smoothstep(.72,.80,y));
      p.z+=walk.y*hem*st*side*.13; p.y+=walk.y*hem*max(0.,side*cos(walk.x))*.030;
      p.x+=walk.y*(hem*.034*sin(walk.x-y*5.)+.011*sin(walk.x)*smoothstep(.3,.6,y)*(1.-arm)+hem*.010*sin(p.x*38.+walk.x*2.));
      p.z-=walk.y*arm*side*st*.20*(.80-y)/.4; p.x-=walk.y*arm*side*.02*st*side;
      float blow=hem*hem*(1.+.45*sin(t*3.1+y*9.+p.x*7.)); p.x+=walk.z*blow*.16; p.z+=walk.w*blow*.14;
      if(fract(s*13.7)<.13 && y<.62){ float q=fract(t*(.30+.25*abs(walk.z))+s*9.); p.x+=(walk.z+.10)*q*.75; p.z+=walk.w*q*.7; p.y+=q*(.05+.10*sin(s*70.)); more*=1.-q; } }
    vec4 e=V*M*vec4(p,1.); gl_Position=e; float w=max(e.w,.001); loose=off;
    if(hide>0.){ float b=w+hide*3.2; gl_Position.z=(((200.05)*b-20.)/199.95)/b*w; gl_PointSize=min(hide*px*2./w,40.); c=vec4(0.,0.,0.,more*(1.-off)>.96 && P.w>-.5 ? 1. : 0.); if(c.a<.5) gl_Position=vec4(9.,9.,9.,1.); return; }
    float d=mix(P.x,Q.x,u)*grow*px/w; gl_PointSize=clamp(d,1.1,64.);
    vec2 at=(e.xy/w*vec2(.5,-.5)+.5)*css; more*=room(at); if(hot.y>0.) more*=hot.w+hot.z*exp(-(P.w-hot.x)*(P.w-hot.x)/(hot.y*hot.y)); if(P.w>upto) more*=.16;
    float a=mix(P.z,Q.z,u)*more*gain*(1.-.55*off)*(.82+.18*sin(t*1.7+s*80.))*(1.+lit);
    for(int i=0;i<16;i++){ if(float(i)>=nz) break; a*=smoothstep(.70,1.08,length((at-Z[i].xy)/Z[i].zw)); }
    if(veilBy>0.) a*=1.-veilBy*(1.-smoothstep(.55,1.15,length((at-veil.xy)/veil.zw)));
    a*=min(1.,(d*d)/1.21)*smoothstep(nearZ*.4,nearZ,w); if(d>14. && d<wide) a*=14./d;
    c=vec4(paint(clamp(mix(P.y,Q.y,u)+tint+lit*.8,0.,3.)),a);
  }`, FS = HEAD + `in vec4 c; in float loose; uniform float hide, cover, dense; out vec4 o;
  void main(){ float r=length(gl_PointCoord-.5)*2.; if(hide>0.){ if(r>1.) discard; o=vec4(0.); return; }
    if(cover>0.){ o=vec4(0.,0.,0.,cover*pow(1.-min(loose,1.),3.)*(1.-smoothstep(.55,1.,r))); return; }
    float a=c.a*(1.-smoothstep(.25,1.,r)); if(a<.003) discard; o=vec4(c.rgb*a,a*dense); }`,
  // ── the unseen surface, the soft light
  SV = HEAD + 'layout(location=0) in vec3 A; uniform mat4 V, M; void main(){ gl_Position=V*M*vec4(A,1.); }', SF = HEAD + 'out vec4 o; void main(){ o=vec4(0.); }',
  GV = HEAD + 'uniform mat4 V; uniform vec3 at; uniform vec2 r, css; out vec2 q, s; void main(){ q=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vec4 e=V*vec4(at,1.); e.xy+=q*r*e.w/css*2.; gl_Position=e; s=(e.xy/e.w*vec2(.5,-.5)+.5)*css; }',
  GF = HEAD + `in vec2 q, s; out vec4 o; uniform vec3 port, col; uniform vec2 air; uniform float gain; uniform int clip;
  float arch(vec2 q){ q/=port.z; float d=q.y, w=121.-19.*smoothstep(20.,120.,d)+16.*smoothstep(130.,170.,d)+50.*smoothstep(165.,215.,d); return d<0. ? 1.-smoothstep(100.,121.,length(q)) : 1.-smoothstep(w-22.,w,abs(q.x)); }
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ float d=dot(q,q); if(d>1.) discard; float a=gain*(exp(-d*4.2)-.015)*smoothstep(air.x,air.x+40.,s.y)*(1.-smoothstep(air.y-40.,air.y,s.y)); if(clip==1) a*=arch(s-port.xy); a=max(0.,a+(h(gl_FragCoord.xy)-.5)*.012*step(.001,a)); o=vec4(col*a,a*.35); }`;

  // ── small sums
  function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
  function dot(a, b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
  function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function mul(a, b) { var r = new Float32Array(16); for (var c = 0; c < 4; c++) for (var i = 0; i < 4; i++) r[c*4+i] = a[i]*b[c*4]+a[4+i]*b[c*4+1]+a[8+i]*b[c*4+2]+a[12+i]*b[c*4+3]; return r; }
  function model(q) { q = q || {}; var x = q.rx || 0, y = q.ry || 0, z = q.rz || 0, s = q.scale || 1, p = q.at || [0,0,0], X = Math.cos(x), x1 = Math.sin(x), Y = Math.cos(y), y1 = Math.sin(y), Z = Math.cos(z), z1 = Math.sin(z);   // turn z, then x, then y, then move
    return mul(new Float32Array([Y*s,0,-y1*s,0, 0,s,0,0, y1*s,0,Y*s,0, p[0],p[1],p[2],1]), mul(new Float32Array([1,0,0,0, 0,X,x1,0, 0,-x1,X,0, 0,0,0,1]), new Float32Array([Z,z1,0,0, -z1,Z,0,0, 0,0,1,0, 0,0,0,1]))); }
  function rgb(x) { if (typeof x !== 'string') return x; var h = x.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); if (!/^[0-9a-f]{6}$/i.test(h)) throw Error('a colour is #rrggbb or [r,g,b] from 0 to 1, not ' + x); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16)/255; }); }
  function four(list) { if (!list) return TONES; if (list.length !== 4) throw Error('tones: four colours, from ember to white'); return Array.prototype.map.call(list, rgb); }
  function tint(x, tones) { var T = four(tones), i = Math.min(2, Math.max(0, Math.floor(x))), u = Math.min(1, Math.max(0, x-i)); return [0, 1, 2].map(function (j) { return T[i][j]+(T[i+1][j]-T[i][j])*u; }); }
  function val(x, i, d) { return x == null ? d : x.length ? x[i] : x; }

  function Dust(canvas, o) {
    o = o || {};
    var gl = canvas.getContext('webgl2', { alpha: true, depth: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl || gl.isContextLost()) return null;
    var list = [], shells = [], glows = [], progs = [], VP = I.slice(), W = 1, H = 1, fy = 1, dead = false, tones = four(o.tones), own = !!o.tones, TT = new Float32Array(12), ZZ = new Float32Array(64);
    var D = { gl: gl, lost: false, quiet: [], port: [0, 0, 1], air: [-1e5, 1e5], mul: mul, model: model };
    function program(v, f) {
      var p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(function (x) { var q = gl.createShader(x[0]); gl.shaderSource(q, x[1]); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); return q; });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
      s.forEach(function (q) { gl.deleteShader(q); }); progs.push(p);
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p: p, u: u };
    }
    var G = program(VS, FS), SH = program(SV, SF), GL = program(GV, GF), U = G.u, none = gl.createVertexArray();
    function gone(e) { e.preventDefault(); D.lost = true; } canvas.addEventListener('webglcontextlost', gone);
    function drop(from, x) { var i = from.indexOf(x); if (i < 0) return false; from.splice(i, 1); return true; }

    D.tones = function (x) { tones = four(x); own = !!x; };
    D.resize = function () { var dpr = Math.min(o.maxDpr || 2, window.devicePixelRatio || 1); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; var a = Math.round(W*dpr), b = Math.round(H*dpr); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } };
    D.camera = function (q) { var f = unit(sub(q.at, q.eye)), up = [Math.sin(q.roll || 0), Math.cos(q.roll || 0), 0], r = unit(cross(f, up)), u = cross(r, f), e = q.eye, h = q.shift || [0, 0], n = .05, z = 200; fy = 1/Math.tan((q.fov || 40)*Math.PI/360);
      VP = mul(new Float32Array([fy*H/W,0,0,0, 0,fy,0,0, -h[0],-h[1],-(z+n)/(z-n),-1, 0,0,-2*z*n/(z-n),0]), new Float32Array([r[0],u[0],-f[0],0, r[1],u[1],-f[1],0, r[2],u[2],-f[2],0, -dot(r,e),-dot(u,e),dot(f,e),1])); };
    D.project = function (p, m) { m = m ? mul(VP, m) : VP; var c = [0,1,2,3].map(function (i) { return m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]; }), w = c[3]; return { x: (c[0]/w*.5+.5)*W, y: (.5-c[1]/w*.5)*H, scale: fy*H/2/w, behind: w <= 0 }; };

    D.cloud = function (q) {
      var n = q.n, i, sd = new Float32Array(n), vao = null, bufs = [], t0 = -1, dur = 0, last = 0; for (i = 0; i < n; i++) sd[i] = Math.random();
      function pack(x) { var r = new Float32Array(n*4); for (var i = 0; i < n; i++) { r[i*4] = val(x.size, i); r[i*4+1] = val(x.tone, i, 1); r[i*4+2] = val(x.light, i, 1); r[i*4+3] = q.w ? q.w[i] : 0; } return r; }
      function put(b, data) { if (D.lost || !vao) return; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[b]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); }
      function settle() { put(0, now.pos); put(2, pack(now)); }
      var now = { pos: q.pos, tone: q.tone == null ? 1 : q.tone, light: q.light, size: q.size }, two = q.day || { tone: q.tone2, light: q.light2 },
          next = q.pos2 || q.day ? { pos: q.pos2 || q.pos, tone: two.tone == null ? now.tone : two.tone, light: two.light == null ? q.light : two.light, size: q.size2 || q.size } : now;
      if (!D.lost) { vao = gl.createVertexArray(); bufs = [0,1,2,3,4,5].map(function () { return gl.createBuffer(); }); gl.bindVertexArray(vao);
        [3,3,4,4,1,1].forEach(function (k, b) { put(b, b === 0 ? now.pos : b === 1 ? next.pos : b === 2 ? pack(now) : b === 3 ? pack(next) : b === 4 ? sd : q.order || new Float32Array(n)); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, k, gl.FLOAT, false, 0, 0); }); gl.bindVertexArray(null); }
      function here(k) {   // where every grain is now: the shader's own sum, once, for a move that is broken off
        var P = new Float32Array(n*3), T = new Float32Array(n), L = new Float32Array(n), Y = new Float32Array(n), fr = function (x) { return x-Math.floor(x); }, a0 = now.pos, b0 = next.pos;
        for (var i = 0; i < n; i++) { var s = sd[i], u = Math.min(1, Math.max(0, k*1.6-s*.6)); u = u*u*(3-2*u); var arc = Math.sin(u*3.14159), f = arc*c.spread, a = last*.6+u*3, w = c.turn*arc*(.4+s), j = i*3, v = u+(u*u-u)*c.fall,
            x = a0[j]+(b0[j]-a0[j])*v, y = a0[j+1]+(b0[j+1]-a0[j+1])*v, z = a0[j+2]+(b0[j+2]-a0[j+2])*v, C = Math.cos(w), S = Math.sin(w);
          P[j] = C*x-S*z+((fr(s*91.7)-.5)*1.6+Math.sin(a*.9+s*61)*.35)*f; P[j+1] = y+((fr(s*57.3)-.5)*1.6+Math.cos(a*.7+s*97)*.35)*f; P[j+2] = S*x+C*z+((fr(s*23.9)-.5)*1.6+Math.sin(a*.8+s*43)*.35)*f;
          T[i] = val(now.tone,i,1)*(1-u)+val(next.tone,i,1)*u; L[i] = (val(now.light,i,1)*(1-u)+val(next.light,i,1)*u)*(1-.55*arc); Y[i] = val(now.size,i)*(1-u)+val(next.size,i)*u; }
        return { pos: P, tone: T, light: L, size: Y }; }
      var c = { n: n, count: n, show: true, model: null, gain: 1, gather: q.loose ? 0 : 1, live: .004, spread: .6, tint: 0, grow: 1, fall: 0, turn: 0, dense: .35, hide: 0, cover: 0, mix: q.day ? 0 : null,
        flow: q.order ? -99 : 0, wave: 0, waveGain: 0, front: 1.5, lap: 1, wrap: null, walk: null, hot: null, upto: 9, clip: 0, veil: null, loud: false,
        to: function (x, sec, how) {
          var goal = next; if (dur) { now = t0 < 0 ? now : here((last-t0)/dur); if (t0 >= 0) settle(); }
          next = { pos: x.pos || goal.pos, tone: x.tone == null ? goal.tone : x.tone, light: x.light == null ? goal.light : x.light, size: x.size || goal.size };
          if (how && how.spread != null) c.spread = how.spread; c.turn = how && how.turn || 0; t0 = -1; put(1, next.pos); put(3, pack(next));
          if (sec != null && sec <= .02) { now = next; dur = 0; settle(); } else dur = sec || 1.4; },
        free: function () { if (!drop(list, c)) return; bufs.forEach(function (b) { gl.deleteBuffer(b); }); gl.deleteVertexArray(vao); vao = null; },
        _: function (t, pass) {
          var k = 0; last = t; if (c.mix != null) k = c.mix; else if (dur) { if (t0 < 0) t0 = t; k = (t-t0)/dur; if (k >= 1) { now = next; dur = 0; k = 0; settle(); } }
          gl.uniformMatrix4fv(U.M, false, c.model || I); gl.uniform1i(U.hand, c.mix != null ? 1 : 0); gl.uniform1i(U.clip, c.clip); gl.uniform1f(U.k, k); gl.uniform1f(U.hide, pass ? c.hide : 0);
          gl.uniform1f(U.flow, q.order ? c.flow : -99); gl.uniform1f(U.gone, q.order ? 0 : c.flow);
          ['gather', 'gain', 'live', 'spread', 'tint', 'grow', 'fall', 'turn', 'dense', 'cover', 'wave', 'waveGain', 'front', 'lap', 'upto'].forEach(function (n) { gl.uniform1f(U[n], c[n]); });
          gl.uniform2fv(U.wrap, c.wrap || [0, 0]); gl.uniform4fv(U.walk, c.walk || [0, 0, 0, 0]); gl.uniform4fv(U.hot, c.hot || [0, 0, 0, 0]);
          gl.uniform1f(U.nz, c.loud ? 0 : Math.min(16, D.quiet.length)); gl.uniform1f(U.veilBy, c.veil ? c.veil[4] : 0); if (c.veil) gl.uniform4f(U.veil, c.veil[0], c.veil[1], c.veil[2], c.veil[3]);
          if (c.cover > 0) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, Math.min(n, c.count | 0)); if (c.cover > 0) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } };
      Object.defineProperty(c, 'solid', { set: function () { throw Error('dust v2: c.solid had two meanings. Heart: c.dense (0..1, grains keep their colour). Attentiometer: c.hide (world units, the form hides what is behind it).'); } });
      list.push(c); return c; };

    D.shell = function (q) {   // Float32Array of corners, three for each triangle, or a grid {pos, nx, nz}
      var grid = !q.length, v = null, bufs = [], ix = null, x, z, a; if (grid) { ix = []; for (z = 0; z < q.nz-1; z++) for (x = 0; x < q.nx-1; x++) { a = z*q.nx+x; ix.push(a, a+1, a+q.nx, a+1, a+q.nx+1, a+q.nx); } }
      var m = { n: grid ? ix.length : q.length/3, show: true, model: null, bias: grid ? q.bias || [1, 2] : null, free: function () { if (!drop(shells, m)) return; bufs.forEach(function (b) { gl.deleteBuffer(b); }); gl.deleteVertexArray(v); },
        _: function () { if (m.bias) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(m.bias[0], m.bias[1]); } gl.uniformMatrix4fv(SH.u.M, false, m.model || I); gl.bindVertexArray(v); if (grid) gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.n); if (m.bias) gl.disable(gl.POLYGON_OFFSET_FILL); } };
      if (!D.lost) { v = gl.createVertexArray(); gl.bindVertexArray(v); bufs.push(gl.createBuffer()); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, grid ? q.pos : q, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        if (grid) { bufs.push(gl.createBuffer()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); } gl.bindVertexArray(null); }
      shells.push(m); return m; };
    D.mesh = D.shell;
    D.glow = function (g) { glows.push(g); g.free = function () { drop(glows, g); }; return g; };

    D.draw = function (t) {
      if (D.lost) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      tones.forEach(function (x, i) { TT.set(x, i*3); }); D.quiet.forEach(function (z, i) { if (i < 16) ZZ.set(z, i*4); });
      gl.colorMask(false, false, false, false); gl.disable(gl.BLEND);
      if (shells.length) { gl.useProgram(SH.p); gl.uniformMatrix4fv(SH.u.V, false, VP); shells.forEach(function (m) { if (m.show) m._(); }); }
      gl.useProgram(G.p); gl.uniformMatrix4fv(U.V, false, VP); gl.uniform1f(U.t, t); gl.uniform1f(U.px, fy*canvas.height/2); gl.uniform1f(U.nearZ, o.nearZ || .3); gl.uniform1f(U.wide, o.wide || 1e9); gl.uniform2f(U.css, W, H); gl.uniform3fv(U.port, D.port); gl.uniform2fv(U.air, D.air); gl.uniform3fv(U.T, TT); gl.uniform4fv(U.Z, ZZ);
      list.forEach(function (c) { if (c.show && c.hide > 0 && c.gain > .25) c._(t, 1); });
      gl.colorMask(true, true, true, true); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (glows.length) { var u = GL.u; gl.useProgram(GL.p); gl.bindVertexArray(none); gl.uniformMatrix4fv(u.V, false, VP); gl.uniform2f(u.css, W, H); gl.uniform3fv(u.port, D.port); gl.uniform2fv(u.air, D.air);
        glows.forEach(function (g) { if (g.gain > .003) { gl.uniform3fv(u.at, g.at); gl.uniform2f(u.r, g.rx, g.ry); gl.uniform3fv(u.col, g.col ? rgb(g.col) : own || g.tone != null ? tint(g.tone == null ? 1.6 : g.tone, tones) : [1, .80, .52]); gl.uniform1f(u.gain, g.gain); gl.uniform1i(u.clip, g.clip || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } });
        gl.useProgram(G.p); }
      list.forEach(function (c) { if (c.show && c.gain > .002) c._(t); }); gl.bindVertexArray(null); };

    D.free = function () {
      if (dead) return; dead = true; canvas.removeEventListener('webglcontextlost', gone); [list, shells, glows].forEach(function (l) { l.slice().forEach(function (x) { x.free(); }); });
      gl.deleteVertexArray(none); progs.forEach(function (p) { gl.deleteProgram(p); }); D.lost = true; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    D.resize(); D.camera({ eye: [0, 0, 6], at: [0, 0, 0] }); return D;
  }

  // ── files, points, signs, the letter. Dust.files['_look/signs/goal.i16'] = 'data:…;base64,…' or an ArrayBuffer takes the place of any file
  var signs = {}, font = null;
  Dust.version = 'v2'; Dust.TONES = TONES; Dust.tint = tint; Dust.model = model; Dust.mul = mul; Dust.files = {}; Dust.motion = matchMedia('(prefers-reduced-motion: reduce)');
  Dust.bytes = function (url, key) {
    var u = key && Dust.files[key] || url; if (typeof u !== 'string') return Promise.resolve(u);
    if (/^data:[^,]*;base64,/.test(u)) return Promise.resolve().then(function () { return Uint8Array.from(atob(u.slice(u.indexOf(',')+1)), function (c) { return c.charCodeAt(0); }).buffer; });
    return fetch(u).then(function (r) { if (!r.ok) throw Error(r.status + ' ' + u); return r.arrayBuffer(); }); };
  Dust.points = function (buffer, columns, scale) {   // int16 rows: x y z tone light, then what the control wants; raw = all as numbers
    var a = new Int16Array(buffer), k = columns || 5, s = 1/(scale || 8192), n = Math.floor(a.length/k), raw = new Float32Array(n*k), P = new Float32Array(n*3), T = new Float32Array(n), L = new Float32Array(n), i, j;
    for (i = 0; i < n*k; i++) raw[i] = a[i]*s; for (i = 0; i < n; i++) { for (j = 0; j < 3; j++) P[i*3+j] = raw[i*k+j]; T[i] = k > 3 ? raw[i*k+3] : 1; L[i] = k > 4 ? raw[i*k+4] : 1; }
    return { n: n, pos: P, tone: T, light: L, raw: raw }; };
  Dust.sign = function (name) { return signs[name] || (signs[name] = Dust.bytes(HERE + 'signs/' + name + '.i16', '_look/signs/' + name + '.i16').then(function (b) { return Dust.points(b, 5); }).catch(function (e) { delete signs[name]; throw e; })); };
  Dust.letter = 'Control Cormorant 2';
  Dust.font = function () {   // Cormorant Garamond (OFL), 300 to 700, upright and italic, with even numerals; without it the page's serif stands
    return font || (font = Promise.all([['cormorant.woff', {}], ['cormorant-italic.woff', { style: 'italic' }], ['numerals.ttf', { unicodeRange: 'U+30-39,U+2B,U+2D' }]].map(function (x) {
      return Dust.bytes(HERE + x[0], '_look/' + x[0]).then(function (b) { x[1].weight = '300 700'; return new FontFace(Dust.letter, b, x[1]).load(); }).catch(function () { return null; }); })).then(function (all) { all.forEach(function (f) { if (f) document.fonts.add(f); }); })); };
  window.DustV2 = Dust; if (!window.Dust) window.Dust = Dust;
})();
