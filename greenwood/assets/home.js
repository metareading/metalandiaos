
 
(function () {
  'use strict';
  if (window.__parts) return;
  var map = null, wait = [];
  function fill(p) { var u = map && map[p.dataset.obj]; if (u) { p.style.backgroundImage = 'url(' + u + ')'; p.removeAttribute('data-wait'); } }
  var near = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { near.unobserve(e.target); fill(e.target); } }); }, { rootMargin: '150% 0px' }) : null;
  function ask(p) { if (near && p.ownerDocument === document) near.observe(p); else fill(p); }
  if (window.__objects) map = window.__objects;   
  window.__parts = {
    button: function (o, doc) {
      doc = doc || document; var b = doc.createElement('button'), p = doc.createElement('span'), t = doc.createElement('span');
      b.type = 'button'; b.className = 'pbtn'; p.className = 'pb-pic'; p.dataset.obj = o.obj; p.dataset.wait = 'objects'; p.setAttribute('aria-hidden', 'true');
      t.className = 'pb-t'; t.textContent = o.label; b.appendChild(p); b.appendChild(t); wait.push(p); ask(p); return b;
    },
    objects: function (m) { map = m; wait.forEach(ask); }
  };
})();
;
 
(function () {
  'use strict';
  if (window.DustV2) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), TONES = [[.62, .33, .13], [.91, .74, .45], [1, .90, .70], [1, .985, .95]];
  var I = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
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
  SV = HEAD + 'layout(location=0) in vec3 A; uniform mat4 V, M; void main(){ gl_Position=V*M*vec4(A,1.); }', SF = HEAD + 'out vec4 o; void main(){ o=vec4(0.); }',
  GV = HEAD + 'uniform mat4 V; uniform vec3 at; uniform vec2 r, css; out vec2 q, s; void main(){ q=vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vec4 e=V*vec4(at,1.); e.xy+=q*r*e.w/css*2.; gl_Position=e; s=(e.xy/e.w*vec2(.5,-.5)+.5)*css; }',
  GF = HEAD + `in vec2 q, s; out vec4 o; uniform vec3 port, col; uniform vec2 air; uniform float gain; uniform int clip;
  float arch(vec2 q){ q/=port.z; float d=q.y, w=121.-19.*smoothstep(20.,120.,d)+16.*smoothstep(130.,170.,d)+50.*smoothstep(165.,215.,d); return d<0. ? 1.-smoothstep(100.,121.,length(q)) : 1.-smoothstep(w-22.,w,abs(q.x)); }
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ float d=dot(q,q); if(d>1.) discard; float a=gain*(exp(-d*4.2)-.015)*smoothstep(air.x,air.x+40.,s.y)*(1.-smoothstep(air.y-40.,air.y,s.y)); if(clip==1) a*=arch(s-port.xy); a=max(0.,a+(h(gl_FragCoord.xy)-.5)*.012*step(.001,a)); o=vec4(col*a,a*.35); }`;
  function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
  function dot(a, b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
  function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function mul(a, b) { var r = new Float32Array(16); for (var c = 0; c < 4; c++) for (var i = 0; i < 4; i++) r[c*4+i] = a[i]*b[c*4]+a[4+i]*b[c*4+1]+a[8+i]*b[c*4+2]+a[12+i]*b[c*4+3]; return r; }
  function model(q) { q = q || {}; var x = q.rx || 0, y = q.ry || 0, z = q.rz || 0, s = q.scale || 1, p = q.at || [0,0,0], X = Math.cos(x), x1 = Math.sin(x), Y = Math.cos(y), y1 = Math.sin(y), Z = Math.cos(z), z1 = Math.sin(z);   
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
      function here(k) {   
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
    D.shell = function (q) {   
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
  var signs = {}, font = null;
  Dust.version = 'v2'; Dust.TONES = TONES; Dust.tint = tint; Dust.model = model; Dust.mul = mul; Dust.files = {}; Dust.motion = matchMedia('(prefers-reduced-motion: reduce)');
  Dust.bytes = function (url, key) {
    var u = key && Dust.files[key] || url; if (typeof u !== 'string') return Promise.resolve(u);
    if (/^data:[^,]*;base64,/.test(u)) return Promise.resolve().then(function () { return Uint8Array.from(atob(u.slice(u.indexOf(',')+1)), function (c) { return c.charCodeAt(0); }).buffer; });
    return fetch(u).then(function (r) { if (!r.ok) throw Error(r.status + ' ' + u); return r.arrayBuffer(); }); };
  Dust.points = function (buffer, columns, scale) {   
    var a = new Int16Array(buffer), k = columns || 5, s = 1/(scale || 8192), n = Math.floor(a.length/k), raw = new Float32Array(n*k), P = new Float32Array(n*3), T = new Float32Array(n), L = new Float32Array(n), i, j;
    for (i = 0; i < n*k; i++) raw[i] = a[i]*s; for (i = 0; i < n; i++) { for (j = 0; j < 3; j++) P[i*3+j] = raw[i*k+j]; T[i] = k > 3 ? raw[i*k+3] : 1; L[i] = k > 4 ? raw[i*k+4] : 1; }
    return { n: n, pos: P, tone: T, light: L, raw: raw }; };
  Dust.sign = function (name) { return signs[name] || (signs[name] = Dust.bytes(HERE + 'signs/' + name + '.i16', '_look/signs/' + name + '.i16').then(function (b) { return Dust.points(b, 5); }).catch(function (e) { delete signs[name]; throw e; })); };
  Dust.letter = 'Control Cormorant 2';
  Dust.font = function () {   
    return font || (font = Promise.all([['cormorant.woff', {}], ['cormorant-italic.woff', { style: 'italic' }], ['numerals.ttf', { unicodeRange: 'U+30-39,U+2B,U+2D' }]].map(function (x) {
      return Dust.bytes(HERE + x[0], '_look/' + x[0]).then(function (b) { x[1].weight = '300 700'; return new FontFace(Dust.letter, b, x[1]).load(); }).catch(function () { return null; }); })).then(function (all) { all.forEach(function (f) { if (f) document.fonts.add(f); }); })); };
  window.DustV2 = Dust; if (!window.Dust) window.Dust = Dust;
})();
;
Object.assign(DustV2.files,{"_look/cormorant.woff": "assets/cormorant.woff", "_look/cormorant-italic.woff": "assets/cormorant-italic.woff", "_look/numerals.ttf": "assets/look-numerals.ttf", "_look/signs/goal.i16": "assets/look-signs-goal.bin", "_look/signs/monster.i16": "assets/look-signs-monster.bin", "_look/signs/guide.i16": "assets/look-signs-guide.bin", "_look/signs/plan.i16": "assets/look-signs-plan.bin", "_look/signs/act.i16": "assets/look-signs-act.bin", "wheel/masks.bin": "assets/wheel-masks.bin", "people.bin": "assets/people.bin", "attentiometer/points.bin": "assets/attentiometer-points.bin", "attentiometer/dawn.webp": "assets/attentiometer-dawn.webp", "attentiometer/mountain-0.webp": "assets/attentiometer-mountain-0.webp", "attentiometer/mountain-1.webp": "assets/attentiometer-mountain-1.webp", "attentiometer/mountain-2.webp": "assets/attentiometer-mountain-2.webp", "attentiometer/storm.webp": "assets/attentiometer-storm.webp", "attentiometer/still/climb-0.webp": "assets/attentiometer-still-climb-0.webp", "attentiometer/still/climb-1.webp": "assets/attentiometer-still-climb-1.webp", "attentiometer/still/climb-2.webp": "assets/attentiometer-still-climb-2.webp", "attentiometer/still/climb-3.webp": "assets/attentiometer-still-climb-3.webp", "attentiometer/still/climb-4.webp": "assets/attentiometer-still-climb-4.webp", "attentiometer/still/goal-0.webp": "assets/attentiometer-still-goal-0.webp", "attentiometer/still/goal-1.webp": "assets/attentiometer-still-goal-1.webp", "attentiometer/still/goal-2.webp": "assets/attentiometer-still-goal-2.webp", "attentiometer/still/goal-3.webp": "assets/attentiometer-still-goal-3.webp", "attentiometer/still/goal-4.webp": "assets/attentiometer-still-goal-4.webp", "attentiometer/still/guide-0.webp": "assets/attentiometer-still-guide-0.webp", "attentiometer/still/guide-1.webp": "assets/attentiometer-still-guide-1.webp", "attentiometer/still/guide-2.webp": "assets/attentiometer-still-guide-2.webp", "attentiometer/still/guide-3.webp": "assets/attentiometer-still-guide-3.webp", "attentiometer/still/guide-4.webp": "assets/attentiometer-still-guide-4.webp", "attentiometer/still/monster-0.webp": "assets/attentiometer-still-monster-0.webp", "attentiometer/still/monster-1.webp": "assets/attentiometer-still-monster-1.webp", "attentiometer/still/monster-2.webp": "assets/attentiometer-still-monster-2.webp", "attentiometer/still/monster-3.webp": "assets/attentiometer-still-monster-3.webp", "attentiometer/still/monster-4.webp": "assets/attentiometer-still-monster-4.webp", "attentiometer/still/path-0.webp": "assets/attentiometer-still-path-0.webp", "attentiometer/still/path-1.webp": "assets/attentiometer-still-path-1.webp", "attentiometer/still/path-2.webp": "assets/attentiometer-still-path-2.webp", "attentiometer/still/path-3.webp": "assets/attentiometer-still-path-3.webp", "attentiometer/still/path-4.webp": "assets/attentiometer-still-path-4.webp"});;
 
(function () {
  'use strict';
  if (window.ControlLook) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), motion = matchMedia('(prefers-reduced-motion: reduce)'), font = null;
  var L = window.ControlLook = {
    version: 'v1', gold: '#E8C77E', ground: '#0D0A08', cream: '#fff5d6', letter: 'Control Cormorant', files: {}, motion: motion,
    url: function (base, key) { return L.files[key] || base + key.replace(/^.*\//, ''); },
    bitmap: function (url) {
      function img(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
      if (/^data:/.test(url)) return img(url);
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + url); return r.blob(); }).then(function (b) {
        return Promise.resolve().then(function () { return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }).catch(function () { return img(URL.createObjectURL(b)); });
      });
    },
    font: function () {
      return font || (font = Promise.resolve().then(function () {
        var u = L.url(HERE, '_look/cormorant.woff'); if (/^data:/.test(u)) return 'url(' + u + ')';
        return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + u); return r.arrayBuffer(); });
      }).then(function (d) { var f = new FontFace(L.letter, d, { weight: '300 700' }); return f.load().then(function () { document.fonts.add(f); }); }).catch(function () {}));
    },
    gl: function (cv) { return cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false }); },
    program: function (gl, name, v, f) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(name + ' ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ' ' + gl.getProgramInfoLog(p)); var u = {}, i, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), a; for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u };
    },
    texture: function (gl, src, o) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return L.filters(gl, t, o); },
    filters: function (gl, t, o) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); var x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; },
    room: function (gl) { return Promise.all([L.bitmap(L.url(HERE, '_look/tile.webp')), L.bitmap(L.url(HERE, '_look/env.png'))]).then(function (i) { return { tile: L.texture(gl, i[0], { mip: 1, rep: 2 }), env: L.texture(gl, i[1], { rep: 1 }) }; }); },
    glsl: {
      head: '#version 300 es\nprecision highp float;\n',
      gold: 'vec3 ramp(float t){vec3 c=mix(vec3(0.0510,0.0392,0.0314),vec3(0.1882,0.1255,0.0588),clamp(t/.14,0.,1.));c=mix(c,vec3(0.4275,0.3216,0.1686),clamp((t-.14)/.20,0.,1.));c=mix(c,vec3(0.4589,0.3913,0.2512),clamp((t-.34)/.02,0.,1.));float q=clamp((t-.36)/.54,0.,1.);return mix(c,vec3(0.9098,0.7804,0.4941),q);}' +
        'float tone(float l){float t=1.-exp(-1.5*pow(max(l,0.)*1.22,.96));return clamp(t+1.35*t*(1.-t)*(t-.42),0.,1.);}',
      room: 'uniform sampler2D uW,uL;uniform vec3 uC;float env(vec3 d,float k){vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265);float s=texture(uL,vec2(u.x,(k*32.+clamp(u.y*32.,.5,31.5))/160.)).r;return s*s*24.;}' +
        'float metal(vec3 N,vec3 P,float A){vec3 V=normalize(uC-P);float nv=max(dot(N,V),.02);vec3 R=reflect(-V,N);float g=clamp((A-.14)/.65,0.,1.),q=mix(.42,.3,g);vec4 r=q*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 ab=vec2(-1.04,1.04)*a+r.zw;float F=mix(.04,A,.62);return .38*A*env(N,4.)+(F*ab.x+ab.y)*mix(env(R,2.),env(R,1.),g);}'
    }
  };
})();
;
Object.assign(ControlLook.files,{"_look/tile.webp": "assets/look-tile.webp", "_look/env.png": "assets/look-env.png", "_look/cormorant.woff": "assets/cormorant.woff", "mettamer/atlas.webp": "assets/mettamer-atlas.webp", "mettamer/still-rest.webp": "assets/mettamer-still-rest.webp", "mettamer/still-four.webp": "assets/mettamer-still-four.webp", "mettamer/still-eight.webp": "assets/mettamer-still-eight.webp"});;
 
(function () {
  'use strict';
  if (window.mountWheel) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null, MASKS = ['speaker', 'sleeper', 'weeper', 'calm', 'wolf', 'cat', 'glasses', 'crown'];
  var SHELLS = [[.772,.74,.72,.709,.705,.709,.721,.739,.764,.794,.827,.859,.886,.91,.946,.99,1.031,1.013,.91,.825,.762,.719,.69,.675,.673,.684,.698,.718,.743,.77,.795,.814,.822,.825,.83,.835,.842,.851,.862,.875,.889,.905,.921,.937,.949,.942,.87,.813],
    [.734,.706,.687,.675,.67,.672,.679,.691,.707,.725,.741,.754,.766,.791,.829,.88,.942,1.002,.929,.814,.717,.646,.612,.591,.58,.576,.581,.591,.608,.63,.658,.688,.719,.749,.779,.805,.828,.848,.868,.888,.908,.927,.944,.957,.944,.878,.82,.772],
    [.737,.755,.776,.803,.837,.881,.937,1.006,1.06,1.076,1.034,.991,.951,.912,.873,.833,.794,.753,.719,.694,.676,.666,.662,.666,.679,.699,.73,.772,.829,.899,.907,.914,.918,.919,.916,.911,.908,.907,.911,.913,.908,.89,.856,.814,.775,.745,.728,.725],
    [.704,.703,.724,.761,.812,.878,.963,1.072,1.086,1.036,.983,.946,.922,.906,.898,.892,.885,.867,.829,.794,.765,.744,.731,.726,.73,.744,.767,.804,.85,.885,.907,.92,.928,.933,.936,.935,.93,.919,.899,.869,.83,.786,.742,.709,.708,.707,.706,.705],
    [.597,.584,.577,.575,.58,.619,.785,.929,1.002,1.051,.987,.922,.843,.708,.582,.517,.482,.466,.467,.487,.539,.602,.653,.687,.708,.726,.753,.789,.833,.88,.924,.95,.946,.91,.854,.796,.744,.701,.669,.7,.783,.763,.735,.712,.689,.665,.637,.614],
    [.603,.601,.602,.606,.614,.625,.64,.659,.682,.709,.74,.775,.813,.854,.893,.929,.958,.964,.951,.911,.834,.734,.711,.697,.685,.674,.66,.64,.615,.635,.7,.773,.847,.902,.629,.56,.56,.562,.566,.575,.792,.996,.951,.866,.775,.692,.626,.609],
    [.624,.613,.643,.685,.741,.814,.902,.992,.994,.966,.937,.917,.903,.892,.878,.854,.814,.773,.742,.721,.707,.701,.703,.712,.728,.752,.786,.825,.857,.884,.904,.918,.928,.934,.937,.935,.928,.913,.89,.86,.822,.781,.741,.704,.674,.65,.631,.683],
    [.745,.789,.781,.778,.778,.781,.787,.797,.81,.827,.847,.87,.898,.928,.961,.995,1.028,.992,.904,.818,.742,.679,.631,.597,.593,.596,.608,.627,.654,.69,.733,.769,.733,.827,.792,.84,.704,.625,.641,.661,.682,.703,.726,.753,.785,.825,.819,.782]];
  var PI = Math.PI, TAU = PI * 2, STEP = TAU / 8, N = 14000, sin = Math.sin, cos = Math.cos, rnd = Math.random;
  var RM = .93, OFF = .27, LO = 1.10, HI = 1.33, ZR = .12, MR = .40, AHEAD = .23;
  var PLACE = [-0.035, 0.434, 0.315, -0.52, -0.063, 0.04, 0.124, 0.03, -0.032, 0.004, 0.015, 0.101, -0.017, 0.006, 0.038, 0.034],
      SIZE = [-0.334, 0.131, 0.06, 0.084, -0.322, 0.274, 0.208, -0.118, -0.033, 0.067, 0.099, -0.024, -0.061, 0.077, 0.016, 0.034, -0.026, 0.045];
  function unit(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function ease(t) { t = unit(t); return t * t * (3 - 2 * t); } function mix(a, b, u) { return a + (b - a) * u; } function gauss() { return rnd() + rnd() + rnd() - 1.5; }
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-wheel-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-wheel-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v2/dust.js', function () { return window.DustV2; }).then(function () { return Promise.all([window.DustV2.bytes(HERE + 'masks.bin', 'wheel/masks.bin'), window.DustV2.font()]); }).then(function (r) { return grains(r[0]); })
    ]).then(function (r) { return r[1]; }).catch(function (e) { parts = null; throw e; }));
  }
  function grains(buf) {   
    var q = new Uint32Array(buf), G = new Float32Array(q.length * 4), i, v;
    for (i = 0; i < q.length; i++) { v = q[i]; G[i * 4] = ((v & 1023) + rnd() - .5) / 1023 * 2.4 - 1.2; G[i * 4 + 1] = ((v >>> 10 & 2047) + rnd() - .5) / 2047 * 2.4 - 1.2; G[i * 4 + 2] = ((v >>> 21 & 63) + rnd() - .5) / 63 - .5; G[i * 4 + 3] = ((v >>> 27) + rnd() * .9 - .45) / 31; }
    return G;
  }
  window.mountWheel = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function (G) { if (over) return api; real = start(host, JSON.parse(JSON.stringify(data)), options || {}, G); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; return api; });
    return api;
  };
  function shape(o) {
    var W = o.W, H = o.H, m = 8, c = cos(o.turn), cc = c * c, az = 54 * c * PI / 180, el = -(4 + 36 * (1 - cc)) * PI / 180, dist = 2.42 - .16 * (o.close || 0), s = [];
    var e = [sin(az) * cos(el), sin(el), cos(az) * cos(el)], R = [cos(az), 0, -sin(az)], U = [e[1] * R[2], e[2] * R[0] - e[0] * R[2], -e[1] * R[0]], fa = Math.atan2(e[0], e[1]), foc = 200, tall = 1, x0, x1, y0, y1, i, j, z, a, q, r;
    function pr(p) { var w = dist - (p[0] * e[0] + p[1] * e[1] + p[2] * e[2]); return [(p[0] * R[0] + p[2] * R[2]) / w, (p[0] * U[0] + p[1] * U[1] + p[2] * U[2]) / w, 1 / w]; }
    function slide(f) { var v = f; for (var n = 1; n < 5; n++) v += (PLACE[n * 4 - 4] + PLACE[n * 4 - 3] * cc) * sin(n * f) + c * (PLACE[n * 4 - 2] + PLACE[n * 4 - 1] * cc) * cos(n * f); return v; }
    function big(f) { var v = SIZE[0] + SIZE[1] * cc; for (var n = 1; n < 5; n++) v += (SIZE[n * 4 - 2] + SIZE[n * 4 - 1] * cc) * cos(n * f) + c * (SIZE[n * 4] + SIZE[n * 4 + 1] * cc) * sin(n * f); return MR * Math.exp(v); }
    for (j = 0; j < 5; j++) {   
      x0 = y0 = 9; x1 = y1 = -9;
      for (i = 0; i < 48; i++) {
        z = i * TAU / 48; a = fa + slide(z); q = pr([sin(a) * RM, cos(a) * RM * tall, OFF]); r = big(z) * q[2]; x0 = Math.min(x0, q[0] - r * .8); x1 = Math.max(x1, q[0] + r * .8); y0 = Math.min(y0, q[1] - r - o.name / foc); y1 = Math.max(y1, q[1] + r); a = z;
        for (z = -1; z < 2; z += 2) { q = pr([sin(a) * HI, cos(a) * HI * tall, z * ZR]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      }
      var kx = (W - 2 * m) / (x1 - x0), ky = (H - 2 * m) / (y1 - y0); foc = Math.min(kx, ky); tall = Math.max(1, Math.min(1.1, tall * ky / kx));
    }
    var cx = W / 2 - (x0 + x1) / 2 * foc, cy = H / 2 + (y0 + y1) / 2 * foc, rot = fa - o.at * STEP;
    for (i = 0; i < 8; i++) {
      z = (i - o.at) * STEP; a = fa + slide(z); var p = [sin(a) * RM, cos(a) * RM * tall, OFF], t = { k: i, a: a, p: p, near: unit((cos(a - fa) + 1) / 2) }; q = pr(p); s.push(t);
      t.x = cx + q[0] * foc; t.y = cy - q[1] * foc; t.s = q[2] * foc; t.r = big(z) * t.s; t.fs = Math.min(1.08, Math.max(.77, .6 + .0042 * t.r * 20 / o.name * .8)); t.hw = o.wide[i] * t.fs / 2;
      t.ny = t.y + t.r * .84 + o.name / 2; t.nx = t.x;   
    }
    q = s.map(function (t) { return s.reduce(function (d, v) { var ox = t.hw + v.hw + 3 - Math.abs(t.x - v.x), oy = o.name * (t.fs + v.fs) / 2 + 1 - Math.abs(t.ny - v.ny); return v !== t && ox > 0 && oy > 0 ? d + Math.min(ox / 2, oy) * (t.x < v.x ? -1 : 1) : d; }, 0); });
    s.forEach(function (t, i) { t.nx = Math.max(t.hw + 3, Math.min(W - t.hw - 3, t.x + q[i])); });   
    q = pr([-sin(fa) * .1, -cos(fa) * .1 * tall, 0]); return {   
      seats: s, tall: tall, foc: foc, cx: cx, cy: cy, dist: dist, e: e, R: R, U: U, rot: rot, mid: [cx + q[0] * foc, cy - q[1] * foc] };
  }
  mountWheel.shape = shape;
  function Paper(canvas, o) {
    var x = canvas.getContext('2d'); if (!x) return null; var W = 1, H = 1, dpr = 1, cam = null, list = [], tones = o.tones, P = { paper: true, lost: false, quiet: [], list: list, mul: DustV2.mul, model: DustV2.model };
    P.tones = function (t) { tones = t; }; P.camera = function (q) { cam = q; };
    P.resize = function () { dpr = Math.min(2, window.devicePixelRatio || 1); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); };
    P.cloud = function (q) { var c = { n: q.n, count: q.n, q: q, show: true, model: null, gain: 1, tint: 0, grow: 1, to: function () {}, free: function () {} }; list.push(c); return c; };
    P.shell = function () { return { show: true, free: function () {} }; };
    P.draw = function () {
      var g = cam.shape, pal = []; for (var i = 0; i < 31; i++) pal.push('rgb(' + DustV2.tint(i / 10, tones).map(function (v) { return Math.round(v * 255); }) + ')');
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
      function at(M, a, b, c) { var X = M[0] * a + M[4] * b + M[8] * c + M[12], Y = M[1] * a + M[5] * b + M[9] * c + M[13], Z = M[2] * a + M[6] * b + M[10] * c + M[14], w = g.dist - (X * g.e[0] + Y * g.e[1] + Z * g.e[2]); return [g.cx + (X * g.R[0] + Z * g.R[2]) / w * g.foc, g.cy - (X * g.U[0] + Y * g.U[1] + Z * g.U[2]) / w * g.foc, g.foc / w, w]; }
      var one = DustV2.model(), all = list.filter(function (c) { return c.show && c.gain > .002; }), far = function (c) { return c.face ? at(c.model, 0, 0, 0)[3] : 1e3; };
      all.sort(function (a, b) { return far(b) - far(a); }).forEach(function (c) {
        var M = c.model || one, q = c.q, n = Math.min(c.n, c.count | 0), i, v, d, a, k;
        if (c.face) { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.beginPath(); c.face.forEach(function (r, i) { var t = -PI + i / 48 * TAU, p = at(M, cos(t) * r, sin(t) * r, -.1); x.lineTo(p[0], p[1]); }); x.fill(); }
        x.globalCompositeOperation = c.face ? 'lighter' : 'source-over';
        for (i = 0; i < n; i++) {
          if (q.size[i] > .04) continue; v = at(M, q.pos[i * 3], q.pos[i * 3 + 1], q.pos[i * 3 + 2]); if (v[3] < .3) continue; d = Math.max(1 / dpr, q.size[i] * c.grow * v[2] * .82); a = Math.min(1, q.light[i] * c.gain * .72);
          for (k = 0; k < P.quiet.length; k++) { var z = P.quiet[k]; a *= unit((Math.hypot((v[0] - z[0]) / z[2], (v[1] - z[1]) / z[3]) - .7) / .38); }
          if (a < .02) continue; x.globalAlpha = a; x.fillStyle = pal[Math.round(Math.min(3, Math.max(0, q.tone[i] + c.tint)) * 10)]; x.fillRect(v[0] - d / 2, v[1] - d / 2, d, d);
        }
      });
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    };
    P.free = function () { list.length = 0; canvas.width = canvas.height = 0; };
    P.resize(); return P;
  }
  function start(host, data, opt, G) {
    var motion = DustV2.motion, off = new AbortController(), bye = false, timers = [], E = null, W = 0, H = 0;
    function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
    function tell(kind, d) { d.control = 'wheel'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
    function el(tag, cls, into, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (into) into.appendChild(e); return e; }
    function still() { return opt.still === true || motion.matches || !!(E && E.paper); }
    var root = el('div', 'wheel'), head = el('div', 'whl-title', root), meter = el('div', 'whl-meter', root), mName = el('b', '', meter), mNum = el('span', 'whl-num', meter), mSay = el('span', 'whl-say', meter);
    var stage = el('div', 'whl-stage', root), cv = null, hint = el('p', 'whl-hint', root), rowsBox = el('div', 'whl-rows', root), note = el('p', 'whl-note', root);
    head.setAttribute('role', 'heading'); head.setAttribute('aria-level', '2'); stage.setAttribute('role', 'group'); rowsBox.setAttribute('aria-live', 'polite');
    if (opt.film) root.classList.add('film');
    var seats = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) {
      var b = el('button', 'whl-mask', stage), t = el('span', 'whl-name', stage); b.type = 'button'; t.setAttribute('aria-hidden', 'true'); hear(b, 'click', function () { tap(k); });
      var row = el('div', 'whl-row'); el('b', '', row); el('span', '', row); return { k: k, b: b, t: t, row: row, lit: 0, pulse: -9, w: 90, x: 0, y: 0, r: 40, near: 0 };
    });
    var fmt, minus, items;
    function read() {
      items = data.items; if (!items || items.length !== 8) throw new Error('wheel: eight items are fixed in v1');
      var P = data.power || {}, ink = data.ink || {}, say = data.say || {}; fmt = new Intl.NumberFormat(data.lang || document.documentElement.lang || 'en', { maximumFractionDigits: 1 }); minus = '−' + fmt.format(12.5) + ' %';
      if (data.lang) root.lang = data.lang; [['title', '--w-title'], ['word', '--w-word'], ['quiet', '--w-quiet'], ['line', '--w-line'], ['top', '--w-top']].forEach(function (x) { if (ink[x[0]]) root.style.setProperty(x[1], ink[x[0]]); else root.style.removeProperty(x[1]); }); if (data.ground) root.style.setProperty('--w-ground', data.ground);
      head.textContent = data.title || ''; mName.textContent = P.name || ''; hint.textContent = data.hint || ''; note.textContent = data.note || ''; [head, hint, note].forEach(function (e) { e.hidden = !e.textContent; }); meter.hidden = !data.power;
      stage.setAttribute('aria-label', say.wheel || data.title || ''); if (say.rows) rowsBox.setAttribute('aria-label', say.rows);
      seats.forEach(function (s, k) {
        var m = items[k], q = m.mask === undefined ? k : typeof m.mask === 'number' ? m.mask - 1 : MASKS.indexOf(m.mask); if (!(q >= 0 && q < 8)) throw new Error('wheel: no mask ' + m.mask);
        s.id = String(m.id); s.label = String(m.label); s.value = m.value === undefined ? null : m.value; if (s.mask !== q) { s.mask = q; s.fresh = true; } s.b.dataset.id = s.id; s.b.setAttribute('aria-label', s.label + (m.name ? ' · ' + m.name : '')); s.t.textContent = s.label; s.row.lastChild.textContent = m.name || '';
      });
    }
    var line = [], part = [], face = [], body = [], motes, sky, echo, phone = false, born = -1;
    function cloud(n, f, o) {
      var p = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), s = new Float32Array(n), k;
      for (var i = 0; i < n; i++) { var g = f(i); p[i * 3] = g[0]; p[i * 3 + 1] = g[1]; p[i * 3 + 2] = g[2]; t[i] = g[3]; l[i] = g[4]; s[i] = g[5]; }
      var c = E.cloud({ n: n, pos: p, tone: t, light: l, size: s }); c.pos = p; c.light = l; for (k in o) c[k] = o[k]; return c;
    }
    function rim(k, z) {
      var a = k * STEP + (rnd() - .5) * STEP + gauss() * .07, u = rnd(), v, r, d, t, l, s;   
      if (u < .60) {            
        v = rnd(); if (v < .36) { r = HI; d = ZR; } else if (v < .66) { r = LO; d = ZR; } else if (v < .84) { r = HI; d = -ZR; } else { r = LO; d = -ZR; }
        v = rnd(); v = v < .7 ? .0055 : .020; r += gauss() * v; d += gauss() * v; u = rnd(); t = 1.02 + 1.75 * u * u; l = (d > 0 ? 1 : .62) * (.55 + .45 * rnd()); s = .0050 + .0062 * u * u * u;
      } else if (u < .93) {    
        v = rnd(); v = v < .5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v); v = rnd() < .5 ? v * v * .5 : 1 - v * v * .5; if (rnd() < .66) { r = mix(LO, HI, v); d = ZR; } else { r = rnd() < .5 ? LO : HI; d = (v * 2 - 1) * ZR; }
        r += gauss() * .012; d += gauss() * .012; u = rnd(); t = .55 + 1.25 * u * u; l = .44 + .56 * u * u * u; s = .0050 + .0064 * u * u * u * u;
      } else { r = rnd() < .6 ? HI : LO; d = ZR; r += gauss() * .02; t = 1; l = .056; s = .078; }   
      return [sin(a) * r, cos(a) * r, d, t, l, s * z];
    }
    function build() {
      var Q = data.tones && data.tones.length === 4 ? data.tones : null, o = { maxDpr: 2, nearZ: .5, wide: 40 }, k, z; if (Q) o.tones = Q; if (cv) cv.remove(); cv = null; if (E) E.free(); E = null; cv = el('canvas', 'whl-cv'); cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, stage.firstChild);
      if (!build.flat) try { E = DustV2(cv, o); } catch (e) { console.warn(e); E = null; } else E = null;
      if (!E) { cv.remove(); cv = el('canvas', 'whl-cv'); cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, stage.firstChild); E = Paper(cv, o); }
      var mine = cv; if (!E.paper) hear(cv, 'webglcontextlost', function () { if (bye || cv !== mine || build.flat) return; build.flat = true; later(function () { build(); wake(); }, 0); });
      phone = stage.clientWidth < 600; z = phone ? 1.22 : 1; line = []; part = []; face = []; body = []; born = time;
      for (k = 0; k < 8; k++) (function (k) {
        part.push(cloud(phone ? 2900 : 4100, function () { return rim(k, z); }, { live: .003, spread: .5, gather: 0 }));
        line.push(cloud(phone ? 460 : 560, function () { var a = (k + rnd() - .5) * STEP, r = HI + gauss() * .0028, u = rnd(); return [sin(a) * r, cos(a) * r, ZR + gauss() * .0028, 2, .5 + .3 * u, (.0046 + .0022 * u) * z]; }, { live: .002, gather: 0 }));
        if (seats[k].taps && !part[k].fell) { part[k].fell = -9; part[k].show = false; }
      })(k);
      motes = cloud(phone ? 1000 : 1700, function () { var a = rnd() * TAU, u = rnd(), r = 1.22 + gauss() * .2 + u * u * .3; return [sin(a) * r, cos(a) * r, gauss() * .22, .6 + 1.2 * rnd(), .15 + .5 * u * u, (.0028 + .009 * Math.pow(rnd(), 6)) * z]; }, { live: .03, gather: 0 });
      sky = cloud(phone ? 700 : 1500, function () { var a = rnd() * TAU, b = Math.acos(2 * rnd() - 1), r = 1.9 + 9 * rnd(), u = rnd(); return [sin(b) * sin(a) * r, cos(b) * r, sin(b) * cos(a) * r, 1 + 2 * u, .12 + .6 * u * u * u, .003 * r + .004 * u]; }, { live: .01 });
      echo = cloud(600, function () { return [0, 0, 0, 2, 0, .006 * z]; }, { show: false, live: .01 }); seats.forEach(mask); E.resize();
    }
    function mask(s, k) {
      if (face[k]) { face[k].free(); body[k].free(); } s.fresh = false; var S = SHELLS[s.mask], z = phone ? 1.30 : 1;
      face[k] = cloud(N, function (i) { var j = (s.mask * N + i) * 4, l = G[j + 3], u = rnd(); if (i % 70 === 5 && l > .6) return [G[j], G[j + 1], G[j + 2] + .02, 1.1, .10, .080]; return [G[j], G[j + 1], G[j + 2], .52 + 1.46 * l + (l > .8 ? .6 * u : 0), .30 + .85 * l * l, (.0036 + .0024 * u + .0050 * Math.pow(u, 14)) * (.8 + .3 * l) * z]; }, { live: .0016, gather: 0, spread: 1.1, face: S });
      var tri = new Float32Array(48 * 27), o = 0; function pt(i, f, z) { var a = -PI + (i % 48) / 48 * TAU, r = S[i % 48] * f; tri[o++] = cos(a) * r; tri[o++] = sin(a) * r; tri[o++] = z; }
      for (var i = 0; i < 48; i++) { pt(i, .975, -.24); pt(i + 1, .975, -.24); pt(i, .6, 0); pt(i + 1, .975, -.24); pt(i + 1, .6, 0); pt(i, .6, 0); pt(i, .6, 0); pt(i + 1, .6, 0); pt(0, 0, .06); } body[k] = E.shell(tri); body[k].show = false;
    }
    var time = 0, last = 0, turn = 0, at = 1.55, pace = 1, aim = null, hold = -9, close = 0, drag = null, spin = 0, moved = false, cam = null, fixed = false, asleep = false, seen = true, raf = 0;
    function travel(dt) {
      if (fixed) return; var h = time < hold, f; pace += ((h || drag ? .16 : 1) - pace) * unit(dt * 2); turn += dt * pace * TAU / 36; close += ((h ? 1 : 0) - close) * unit(dt * 1.6);
      if (drag) aim = null; else if (aim != null) { at += (aim - at) * (1 - Math.exp(-dt * 3.4)); if (!h && Math.abs(aim - at) < .02) aim = null; }
      else if (Math.abs(spin) > .05) { at += spin * dt; spin *= Math.exp(-dt * 2.2); } else { f = at - Math.floor(at); at += dt / 3.7 * (.3 + 1.4 * Math.pow(sin(PI * f), 2)); }
    }
    function scene(dt) {
      cam = shape({ turn: turn, at: at, W: W, H: H, wide: seats.map(function (s) { return s.w; }), name: seats[0].h, close: close });
      var g = cam, wheel = E.mul(new Float32Array([1, 0, 0, 0, 0, g.tall, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), E.model({ rz: -g.rot })), up = ease(time / 1.5), rest = 0, i, r, calm = still(), all = phone ? 29000 : 47000;
      seats.forEach(function (s, k) { var t = g.seats[k], on = cur === k ? 1 : s.taps ? .55 : 0; s.x = t.x; s.y = t.y; s.r = t.r; s.p = t.p; s.near = t.near; s.nx = t.nx; s.ny = t.ny; s.fs = t.fs; s.hw = t.hw; s.unit = t.r / t.s; s.lit += (on - s.lit) * unit(dt * 5); rest += s.r * s.r; });
      E.camera({ shape: g, eye: [g.e[0] * g.dist, g.e[1] * g.dist, g.e[2] * g.dist], at: [0, 0, 0], fov: 2 * Math.atan(H / 2 / g.foc) * 180 / PI, shift: [g.cx / W * 2 - 1, 1 - g.cy / H * 2] });
      E.quiet = seats.map(function (s) { return [s.nx, s.ny + 1, s.hw * 1.12 + 3, s.h * s.fs * .72 + 1]; });
      for (i = 0; i < 8; i++) {
        var s = seats[i], c = part[i], front = Math.pow(s.near, 6), n = line[i], gone = c.fell != null, by = (1 + cos((i - at) * STEP)) / 2;   
        if (c.due != null && !gone && (time - c.due > 1.1 || (time - c.due > .25 && (aim == null || Math.abs(aim - at) < .3)))) { fall(i); gone = true; }   
        n.model = wheel; n.gather = c.gather = up; n.gain = .4 + .6 * by + (gone ? .6 : 0); n.grow = gone ? 1.3 - .2 * by : 1;
        if (!gone) { c.model = wheel; c.gain = .62 + .68 * by; c.grow = 1 + .35 * by; } else { c.gain = 1.5 * (1 - ease((time - c.fell - 1.5) / 1.3)); if (time - c.fell > 2.85) c.show = false; }
        var m = face[i], open = calm ? 1 : ease((time - born) / 1.5 - i * .04), beat = calm ? 0 : Math.max(0, 1 - (time - s.pulse) / .9), sway = calm ? 0 : 1, ahead = s.ahead = AHEAD / s.unit, S = s.unit * ahead * (1 + .05 * sin(beat * PI)), eye = s.p.map(function (v, j) { return mix(g.e[j] * g.dist, v, ahead); });   
        var yaw = sway * .22 * sin(time * .55 + i * 1.7) + .10 * (s.x - W / 2) / (W / 2), pit = sway * .07 * sin(time * .43 + i), rol = sway * .035 * sin(time * .7 + i * 2.3);
        m.model = E.mul(new Float32Array([g.R[0], g.R[1], g.R[2], 0, g.U[0], g.U[1], g.U[2], 0, g.e[0], g.e[1], g.e[2], 0, eye[0], eye[1], eye[2], 1]), E.model({ rx: pit, ry: yaw, rz: rol, scale: S }));
        m.gather = open; m.live = .0016 + .02 * beat; m.count = Math.round(Math.min(N, Math.max(phone ? 1900 : 3000, all * s.r * s.r / rest))); m.grow = (1.45 - .4 * s.near) * ahead; m.tint = .42 * front + .62 * s.lit; m.gain = (1 + .45 * front + (phone ? .4 : .5) * s.lit) * (.74 + .42 * s.near); body[i].model = m.model; body[i].show = open > .93;
      }
      if (calm) line.concat(part, motes).forEach(function (c) { c.gather = 1; });
      else motes.gather = up; motes.model = E.model({ rz: at * STEP * .4 - time * .05 }); if (echo.show && time - echo.t > 1.6) echo.show = false; if (echo.show) { r = seats[echo.k].ahead; echo.model = new Float32Array([r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, (1 - r) * g.e[0] * g.dist, (1 - r) * g.e[1] * g.dist, (1 - r) * g.e[2] * g.dist, 1]); echo.grow = r; }
    }
    function names(dt) {
      var q = ease(time / 1.2); seats.forEach(function (s) {
        s.t.style.opacity = still() ? 1 : q * (.84 + .16 * s.near); s.t.style.transform = 'translate(' + s.nx.toFixed(1) + 'px,' + s.ny.toFixed(1) + 'px) translate(-50%,-50%) scale(' + s.fs.toFixed(3) + ')';
        s.b.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) scale(' + (Math.max(23, s.r * .84) / 50).toFixed(3) + ')'; s.b.style.zIndex = Math.round(s.r);
      });
      flights = flights.filter(function (f, i) {   
        var u = (time - f.at) / 1.6, s = seats[f.k], q = .13 * (1 - u); if (still() || u >= 1 || i < flights.length - 1) { f.t.remove(); return false; }
        f.t.style.opacity = ease(u * 5) * ease((1 - u) * 3.2); f.t.style.transform = 'translate(' + mix(cam.mid[0], s.x, q).toFixed(1) + 'px,' + (mix(cam.mid[1], s.y, q) + 5 - 10 * u).toFixed(1) + 'px) translate(-50%,-50%)'; return true; });
    }
    var cur = -1, clock = 0, opened = 0, number = null, goal = 0, shown = 0, origin = 0, started = 0, flights = [];
    function paintNumber(p) { var n = Math.round(100 - p * 100), P = data.power || {}; if (p === goal) n = Math.round(100 - 12.5 * opened); if (n === number) return; number = n; mNum.textContent = fmt.format(n) + ' %'; mSay.textContent = (P.line || '') + (n < 100 ? ' · ' : ''); if (n < 100) el('i', '', mSay, fmt.format(100 - n) + ' %'); }
    function order() { return seats.filter(function (s) { return s.taps; }).sort(function (a, b) { return b.taps - a.taps || b.when - a.when; }); }
    function count(to, quiet) {   
      var grew = null, was = {}; seats.forEach(function (s) { var v = to[s.id]; was[s.k] = s.taps || 0; if (v === undefined) v = s.taps || 0; v = Math.max(0, Math.floor(+v || 0)); if (v > was[s.k]) { s.when = ++clock; grew = s; } s.taps = v; });
      opened = seats.filter(function (s) { return s.taps; }).length;
      seats.forEach(function (s) {
        var c = part[s.k]; if (!c) return;
        if (!s.taps && c.fell != null) { c.fell = null; c.show = true; c.fall = c.tint = 0; c.to({ pos: c.pos, light: c.light }, .01, { spread: .5 }); }
        if (s.taps && !was[s.k]) { if (quiet || s !== grew) { c.fell = -9; c.show = false; } else if (still()) { c.fell = -9; c.show = false; } else c.due = time; }
        if (!s.taps) c.due = null;
      });
      if (!quiet && grew) { cur = grew.k; bring(cur); grew.pulse = time; if (!was[cur]) { if (!still()) flights.push({ t: el('span', 'whl-take', stage, minus), k: cur, at: time }), flights[flights.length - 1].t.setAttribute('aria-hidden', 'true'); } else sparks(cur); }
      var next = opened / 8; if (quiet || next < goal || still()) { goal = shown = next; paintNumber(goal); } else if (next !== goal) { origin = shown; started = time; goal = next; }
      var list = order(), tie = list.length > 1 && list[0].taps === list[1].taps; rowsBox.hidden = !list.length;
      seats.forEach(function (s) { s.t.classList.toggle('met', s.taps > 0); if (!s.taps && s.row.parentNode) s.row.remove(); });
      list.forEach(function (s, i) { var top = !tie && i === 0; s.row.classList.toggle('top', top); s.row.style.setProperty('--t', s.taps); s.row.firstChild.textContent = (i + 1) + ' · ' + s.label + (top && data.top ? ' · ' + data.top : ''); if (rowsBox.children[i] !== s.row) rowsBox.insertBefore(s.row, rowsBox.children[i] || null); });
    }
    function tap(k) {
      var s = seats[k]; tell('pick', { id: s.id, label: s.label, value: s.value }); if (bye || opt.count === false) return;
      var to = {}; to[s.id] = (s.taps || 0) + 1; count(to); wake(); var taps = {}; seats.forEach(function (s) { taps[s.id] = s.taps; }); tell('change', { id: s.id, taps: taps, order: order().map(function (s) { return s.id; }), left: 100 - 12.5 * opened });
    }
    function bring(k) { aim = at + (((k - at) % 8) + 12) % 8 - 4; spin = 0; hold = time + 6.5; fixed = false; if (still()) { at = aim; aim = null; } }
    function fall(k) {        
      var c = part[k]; if (c.fell != null) return; c.fell = time; c.due = null; var n = c.n, to = new Float32Array(n * 3), g = cam, Z = cos(-g.rot), z = sin(-g.rot);
      for (var i = 0; i < n; i++) { var x = c.pos[i * 3], y = c.pos[i * 3 + 1], X = Z * x - z * y, Y = z * x + Z * y, v = rnd(), f = .15 + .75 * v * v; X += gauss() * .22 + g.e[0] * f; Y += (-.35 - 1.1 * rnd() * rnd() - .4 * rnd()) / Math.max(1, g.tall * g.tall) + g.e[1] * f * .3; to[i * 3] = Z * X + z * Y; to[i * 3 + 1] = -z * X + Z * Y; to[i * 3 + 2] = c.pos[i * 3 + 2] + gauss() * .14 + g.e[2] * f; }
      c.fall = 1; c.tint = .2; c.gain = 1.5; c.grow = 1.5; c.to({ pos: to, light: c.light.map(function (l) { return l < .1 ? 0 : .6; }) }, 2.9, { spread: .10 });
    }
    function later(f, ms) { var id = setTimeout(function () { timers.splice(timers.indexOf(id), 1); if (!bye) f(); }, ms); timers.push(id); }
    function sparks(k) {      
      if (still() || !cam) return; var s = seats[k], n = echo.n, A = new Float32Array(n * 3), l = new Float32Array(n), i, j;
      for (i = 0; i < n; i++) { var a = rnd() * TAU, r = s.unit * (.8 + .5 * rnd()); for (j = 0; j < 3; j++) A[i * 3 + j] = s.p[j] + (cam.R[j] * cos(a) + cam.U[j] * sin(a)) * r + cam.e[j] * .1; l[i] = .9 * rnd(); }
      echo.to({ pos: A, light: l }, .01, { spread: .02 }); echo.t = time; echo.k = k; echo.show = true; later(function () { var B = A.slice(); for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) B[i * 3 + j] = s.p[j] + (A[i * 3 + j] - s.p[j]) * .35; echo.to({ pos: B, light: new Float32Array(n) }, 1.3, { spread: .12 }); }, 60);
    }
    hear(stage, 'pointerdown', function (e) { if (e.isPrimary === false) return; drag = { x: e.clientX, x0: e.clientX, t: e.timeStamp, on: false }; moved = false; });
    hear(window, 'pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(e.clientX - drag.x0) < 8) return; drag.on = moved = true; hold = -9; aim = null; fixed = false; dx = 0; }
      var d = dx / (W * .36); at += d; spin = mix(spin, d / Math.max(.008, (e.timeStamp - drag.t) / 1000), .4); drag.x = e.clientX; drag.t = e.timeStamp; if (still()) wake();
    });
    function up() { if (!drag) return; if (!drag.on) spin = 0; spin = still() ? 0 : Math.max(-5, Math.min(5, spin)); drag = null; }
    hear(window, 'pointerup', up); hear(window, 'pointercancel', up);
    hear(stage, 'click', function (e) { if (moved && e.detail) { e.stopPropagation(); e.preventDefault(); } moved = false; }, { capture: true });
    function measure() { seats.forEach(function (s) { s.w = s.t.offsetWidth || 90; s.h = s.t.offsetHeight || 16; }); }
    function size() {
      var h = typeof opt.height === 'function' ? opt.height() : opt.height; stage.style.height = h > 0 ? h + 'px' : ''; W = stage.clientWidth || 1; H = stage.clientHeight || 1; root.classList.toggle('broad', W >= 600);
      if (E && phone !== W < 600) build(); else if (E) E.resize(); measure();
    }
    function frame(now) {
      raf = 0; if (bye) return; var dt = Math.min(.05, Math.max(0, (now - last) / 1000)), calm = still(); last = now;
      if (calm) { time = Math.max(time, 9); if (!fixed && turn === 0) turn = .95; if (aim != null) { at = aim; aim = null; } dt = 1; close = 0; } else { time += dt; travel(dt); }
      if (shown !== goal) { var t = calm ? 1 : unit((time - started) / 1.06); shown = t === 1 ? goal : origin + (goal - origin) * ease(t); } paintNumber(shown);
      scene(dt); names(dt); E.draw(time); if (!calm) go();
    }
    function go() { if (!raf && !bye && seen && !asleep && !document.hidden) raf = requestAnimationFrame(frame); }
    function wake() { if (raf && !still()) return; last = performance.now(); go(); }
    read(); host.appendChild(root); size(); build(); count(data.taps || {}, true); if (data.view) look(data.view); if (data.asleep) asleep = true; frame(performance.now());
    function look(v) { if (!v) { fixed = false; return; } if (v.turn != null) turn = +v.turn; if (v.at != null) { at = +v.at; aim = null; spin = 0; } fixed = v.hold !== false; }
    var ro = new ResizeObserver(function () { size(); wake(); }), io = new IntersectionObserver(function (x) { seen = x[x.length - 1].isIntersecting; if (seen) wake(); }); ro.observe(stage); io.observe(stage);
    hear(document, 'visibilitychange', wake); hear(motion, 'change', wake); hear(window, 'resize', function () { size(); wake(); });
    return {
      set: function (d) {
        d = d || {}; var words = false, k; for (k in d) if (k !== 'taps' && k !== 'asleep' && k !== 'view') { data[k] = JSON.parse(JSON.stringify(d[k])); words = true; }
        if (words) { read(); number = null; if (d.tones !== undefined) E.tones(data.tones || DustV2.TONES); measure(); if (d.items) seats.forEach(function (s, k) { if (s.fresh) mask(s, k); }); count({}, true); }
        if (d.taps) count(d.taps); if ('view' in d) look(d.view); if ('asleep' in d) { asleep = !!d.asleep; if (asleep && raf) { cancelAnimationFrame(raf); raf = 0; } } wake();
      },
      pick: function (id) { var s = seats.filter(function (q) { return q.id === String(id); })[0]; if (s) tap(s.k); },
      destroy: function () { bye = true; off.abort(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); ro.disconnect(); io.disconnect(); if (E) E.free(); root.remove(); }
    };
  }
})();
;
 
(function () {
  'use strict';
  if (window.mountMettamer) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null;
  var SLOTS = [[12, 1, 9, 4], [3, 8, 6, 11, 2, 10, 7, 5]], RELIEFS = ['staff', 'wave', 'labyrinth', 'sword', 'lyre', 'wheat', 'people', 'lily', 'mountain', 'feather', 'nautilus', 'eye'];
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   
    var M = mountMettamer; return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-mettamer-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-mettamer-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v1/look.js', function () { return window.ControlLook; }).then(function () { return Promise.all([script(HERE + 'play.js', function () { return M.play; }), window.ControlLook.font()]); }).then(function () { return script(HERE + 'holo.js', function () { return M.holo; }); })
    ]));
  }
  window.mountMettamer = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; }); });
    return api;
  };
  function start(host, data, opt, whenReady) {
  var LOOK = window.ControlLook, off = new AbortController(), motion = LOOK.motion, bye = false;
  function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
  function ask(v, other) { v = typeof v === 'function' ? v() : v; return v > 0 ? v : other; }
  function tell(kind, d) { d.control = 'mettamer'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
  var stage = document.createElement('div'); stage.className = 'mettamer'; host.appendChild(stage);
  var flat = false; function still() { return flat || opt.still === true || motion.matches; }   
  var marks = []; SLOTS.forEach(function (list, s) { list.forEach(function (n, i) { marks.push({ n: n, s: s, i: i, ring: s ? 'outer' : 'inner' }); }); });
  function sphere(k) { return data.spheres[k === 'outer' ? 1 : 0]; }
  function ringOf(id) { return !id ? '' : id === sphere('outer').id ? 'outer' : id === sphere('inner').id ? 'inner' : null; }
  function read() {   
    marks.forEach(function (m) { var p = data.spheres[m.s].places[m.i]; if (!p) throw new Error('mettamer: 4 and 8 places are fixed in v1'); m.id = String(p.id); m.name = String(p.label); m.value = p.value === undefined ? null : p.value; m.relief = p.relief === undefined ? m.n : typeof p.relief === 'number' ? p.relief : RELIEFS.indexOf(p.relief) + 1; if (!(m.relief >= 1 && m.relief <= 12)) throw new Error('mettamer: no relief ' + p.relief); });
  }
  function line(k) { var q = sphere(k); return q.name + (q.line ? ' · ' + q.line : ''); }
  read();
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; if (into) into.appendChild(e); return e; }
  function rad(a) { return a * Math.PI / 180; }
  function put(e, x, y, r) { var q = e.style, d = (2 * r).toFixed(1); if (e.m3d !== d) { e.m3d = d; q.width = q.height = d + 'px'; } q.transform = 'translate(' + (x - r).toFixed(1) + 'px,' + (y - r).toFixed(1) + 'px)'; }
  var box = el('div', 'mtm'); box.dataset.ring = ''; var STILL = { '': 'rest', inner: 'four', outer: 'eight' }, stills = {}, view = el('div', 'mtm-view', box); view.setAttribute('aria-hidden', 'true');
  function poster(k) { var i = stills[k]; if (!i) { i = stills[k] = el('img', 'mtm-poster'); i.alt = ''; i.decoding = 'async'; i.onload = words; i.src = LOOK.url(HERE, 'mettamer/still-' + STILL[k] + '.webp'); view.insertBefore(i, view.firstChild); } return i; }
  var cv = el('canvas', 'mtm-cv', view), live = false, seen3d = false, H = mountMettamer.holo(cv, HERE, ready), paper = null;
  var rings = {}, HALF = { inner: 'M0 -50A50 50 0 0 0 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0 -50Z', outer: 'M0 -50A50 50 0 0 1 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0 -50Z' };
  ['outer', 'inner'].forEach(function (k) {
    var g = el('div', 'mtm-ring ' + k, box), f = el('div', 'mtm-face', g); rings[k] = { g: g, f: f };
    hear(f, 'click', function (e) { if (ring !== k) return choose(k); var m = nearest(e); if (m) goTo(m); });
  });
  marks.forEach(function (m) {
    var b = m.el = el('button', 'mtm-coin', rings[m.ring].g); b.type = 'button'; b.dataset.n = m.n;
    hear(b, 'click', function (e) { e.stopPropagation(); goTo(m); });
    hear(b, 'pointerenter', function (e) { if (e.pointerType === 'mouse') shine(m, .45); }); hear(b, 'pointerleave', function () { shine(m, 0); });
    hear(b, 'focus', function () { if (b.matches(':focus-visible')) shine(m, .45); }); hear(b, 'blur', function () { shine(m, 0); });
  });
  function shine(m, v) { m.warm = v; light(); if (flat) words(); }
  function light() { marks.forEach(function (m) { H.glim(m.n, Math.max(m.warm || 0, m === seen ? .4 : 0, box.dataset.next === 'outer' && m.ring === 'outer' && ring !== 'outer' ? .42 : 0)); }); if (still()) paint(); }
  var core = el('div', 'mtm-ring mtm-core', box), yy = el('div', 'mtm-yy', core);
  yy.innerHTML = '<svg viewBox="-53 -53 106 106"><g class="mtm-half" data-k="inner" role="button" tabindex="0"><path d="' + HALF.inner + '"/></g><g class="mtm-half" data-k="outer" role="button" tabindex="0"><path d="' + HALF.outer + '"/></g></svg>';
  [].forEach.call(yy.querySelectorAll('.mtm-half'), function (h) { function go() { choose(h.dataset.k); } hear(h, 'click', go); hear(h, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  var heart = el('button', 'mtm-heart', core); heart.type = 'button'; hear(heart, 'click', zero);
  stage.appendChild(box);
  var two = el('div', 'mtm-two', stage); two.setAttribute('role', 'group');
  var btn = {}; ['inner', 'outer'].forEach(function (k) { var b = btn[k] = el('button', '', two); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); hear(b, 'click', function () { choose(k); }); });
  var tray = el('div', 'mtm-tray', stage); tray.setAttribute('role', 'group');
  marks.slice(4).concat(marks.slice(0, 4)).forEach(function (m) { var s = m.slot = el('button', 'mtm-slot', tray); s.type = 'button'; s.disabled = true; hear(s, 'click', function () { pick(m); }); });
  function pick(m) { tell('pick', { id: m.id, label: m.name, value: m.value }); }
  hear(tray, 'click', function (e) {   
    if (!e.isTrusted || !e.detail) return; var best = null, d0 = 1e9; marks.forEach(function (m) { if (!m.slot || m.slot.disabled) return; var r = m.slot.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < d0) { d0 = d; best = m.slot; } });
    if (best && !best.contains(e.target)) { e.stopPropagation(); e.preventDefault(); best.click(); }
  }, { capture: true });
  var ring = '', at = null, S = 1, HS = 390, W = 390, DPR = 2, timer = 0, open = { inner: false, outer: false }, wins = { inner: 0, outer: 0 };
  function lay() {   
    var d = H.disc(), u = H.unit(); put(rings.outer.f, d.x, d.y, d.r); put(rings.inner.f, d.x, d.y, u * (ring === 'inner' ? .82 : ring ? .405 : .665));
    marks.forEach(function (m) { var c = H.coin(m.n); put(m.el, c.x, c.y, c.r); m.el.style.setProperty('--pad', Math.max(3, 24 - c.r).toFixed(1) + 'px'); m.el.style.pointerEvents = c.r < 1.5 ? 'none' : ''; });
    put(yy, d.hx, d.hy, d.hr * 1.06); put(heart, d.hx, d.hy, ring ? d.hr : d.hr * .19); heart.style.setProperty('--grow', ring ? Math.max(0, 26 - d.hr).toFixed(1) + 'px' : '0px');
    ['inner', 'outer'].forEach(function (k, i) { var t = H.tablet(i), e = btn[k].style; e.width = t.w + 'px'; e.height = t.h + 'px'; e.left = x0 + t.x + 'px'; e.top = t.y + 'px'; });
    H.wells().forEach(function (w) { var m = byN(+w.n); if (m) { put(m.slot, x0 + w.x, w.y, Math.max(14, w.r)); } });
  }
  function pose() {
    marks.forEach(function (m) { m.el.classList.toggle('at', m === at); m.el.tabIndex = ring && m.ring !== ring ? -1 : 0; });
    ['outer', 'inner'].forEach(function (k) { rings[k].g.classList.toggle('open', open[k]); });
    box.dataset.ring = ring; box.dataset.next = wins.inner && !open.outer ? 'outer' : ''; box.classList.toggle('level', !!ring);
    btn.inner.setAttribute('aria-pressed', String(ring === 'inner')); btn.outer.setAttribute('aria-pressed', String(ring === 'outer'));
    [].forEach.call(yy.querySelectorAll('.mtm-half'), function (h) { h.setAttribute('tabindex', ring ? -1 : 0); });
    if (flat) { poster(ring); Object.keys(stills).forEach(function (k) { stills[k].classList.toggle('on', k === ring); }); words(); }
    light(); lay();
  }
  var th = 8, v = 0, goal = 0, k = 7, c = 1.5, shiver = .4, hold = 0, frame = 0, last = 0, now = 0, seen = null, lit = 0, reach = .2, rv = 0, aimed = null, beat = 0, slow = 0, count = 0;
  function near(a, from) { var d = (a - from) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return from + d; }
  function glimpse(m) { if (seen === m) return; seen = m; light(); }
  function far(a) {   
    var q = H.home[ring], up = H.lift(), R = ring === 'inner' ? q.r4 : q.r8 - up, r = ring === 'inner' ? q.c4 : q.c8, best = (ring ? R + r * .4 : .665) - q.h; marks.forEach(function (m) {
      if (ring && m.ring !== ring) return; var i = m.ring === 'inner', R_ = i ? q.r4 : q.r8 - up, r_ = i ? q.c4 : q.c8, d = Math.abs(near(H.angle(m.n), a) - a); if (d < 90 && Math.sin(rad(d)) * R_ < r_ + .035) best = Math.min(best, R_ - r_ - q.h - .012); }); return Math.max(.012, best);
  }
  function warm_() { return ring && !at && !held ? marks.filter(function (m) { return m.warm && m.ring === ring; })[0] : null; }   
  function still_() { return marks.filter(function (m) { return m.warm && m.ring === ring; })[0] || at; }   
  function time(m) { return Math.min(2.2, Math.max(1.6, 1.25 + .1 * m.name.length)); }   
  function seek() {   
    var list = marks.filter(function (m) { return m.ring === (ring || 'outer'); }), i = list.indexOf(aimed), m = list[(i + 1) % list.length];
    if (i < 0) m = ahead(list, th + 8); aimed = m; goal = near(H.angle(m.n), th); k = 7; c = 2; shiver = .42; hold = now + time(m); if (!ring) { glimpse(null); hold += 1.6; lit = now + 1.05; seek.m = m; }
  }
  function ahead(list, a) { return list.slice().sort(function (p, q) { return ((H.angle(p.n) - a) % 360 + 360) % 360 - ((H.angle(q.n) - a) % 360 + 360) % 360; })[0]; }   
  var over = null, stay = 0, told = null;
  function passing(dt) {   
    if (!ring || !at && (auto || held)) { over = null; return say(null); } if (at) return say(at);   
    var w = warm_(), best = null, b = 1e9, mine = 1e9; if (w) { over = w; stay = 1; return say(w); }
    marks.forEach(function (m) { if (m.ring !== ring) return; var d = Math.abs(near(H.angle(m.n), th) - th); if (d < b) { b = d; best = m; } if (m === over) mine = d; });
    if (best !== over && !(over && over.ring === ring && mine - b < 4)) { over = best; stay = 0; } else stay += dt;
    if (over && (over === aimed && Math.abs(v) < 150 || stay > .34)) say(over);
  }
  function say(m) { if (told === m) return; told = m; if (ring && !at) glimpse(m); H.say(m ? m.n : null); }
  function written() { var q = H.word(), t = q[1] && q[0] > .5 ? byN(+q[1]).name : ''; if (box.dataset.word !== t) box.dataset.word = t; }
  var spin = 0, spinV = 0, drag = null, dragged = -1e9, lean = [0, 0], leanTo = [0, 0], calm = 1;
  function tick(t) {
    frame = 0; if (bye) return; if (asleep()) { last = 0; return; }
    var raw = last ? (t - last) / 1000 : .016, dt = Math.min(.1, raw), n = Math.max(1, Math.ceil(dt / .006)), h = dt / n, i, w_; last = t; now += dt;
    drive();
    if (held) { goal = near(H.angle(held.n), th); k = 60; c = 11; shiver = .25; } else if (!at) { if ((w_ = warm_())) { aimed = w_; k = 20; c = 4.2; hold = now + 1; } else if (now > hold) seek(); if (aimed) goal = near(H.angle(aimed.n), goal); }
    if (!held && !at && seek.m && now > lit) { glimpse(seek.m); seek.m = null; }
    for (i = 0; i < n; i++) { v += (-k * (th - goal) - c * v) * h; th += v * h; if (!drag || !drag.on) { spinV += (-11 * spin - 4.6 * spinV) * h; spin += spinV * h; } }
    passing(dt); var want = far(th); for (i = 0; i < n; i++) { rv += ((want < reach ? -900 : -110) * (reach - want) - (want < reach ? 58 : 19) * rv) * h; reach += rv * h; }
    for (i = 0; i < 2; i++) lean[i] += (leanTo[i] - lean[i]) * Math.min(1, dt * 5);
    var busy = drag && drag.on ? 0 : 1; calm += (busy - calm) * Math.min(1, dt * 3);
    H.needle(th + shiver * Math.sin(now * 37) * (.55 + .45 * Math.sin(now * 2.3)) * Math.max(.25, 1 - Math.abs(th - goal) / 30), Math.max(.012, reach));
    look(dt); H.turn(rad(spin + lean[0] + view_[0] * far_ + calm * (1 - .8 * far_) * (ring ? 6 : 10) * Math.sin(now * .62)), rad(lean[1] + view_[1] * far_ + calm * 1.8 * Math.sin(now * .47 + 1)), 1 + .0052 * view_[1] * far_);
    H.step(dt); written(); if (live) { H.draw(); pace(raw); }
    if (++beat % 6 === 0) lay();
    frame = requestAnimationFrame(tick);
  }
  var auto = !still() && opt.auto !== false, held = null, stage_ = 0, turnNo = 0, idx = 0, wait = 1.6, idle = 0, pend = null, rest_ = 0, SHOW = { inner: [[1, 12], [4, 9]], outer: [[2, 10], [7, 5], [3, 8], [6, 11]] };
  function lightOn(m) { held = m; glimpse(null); H.light(m ? m.n : null); }
  function byN(n) { return marks.filter(function (m) { return m.n === n; })[0]; }
  var tour = -1, toured = false, far_ = 0, WAY = [[0, 0, 0], [.22, 0, 24], [.34, 0, 24], [.54, -36, 13], [.78, 36, 13], [1, 0, 0]], view_ = [0, 0];
  function look(dt) { if (tour >= 0) { tour += dt / 10; if (tour >= 1 || !auto) { tour = -1; } } far_ += ((tour >= 0 ? 1 : 0) - far_) * Math.min(1, dt * 3); if (tour < 0) return; for (var i = 1; i < WAY.length; i++) if (tour <= WAY[i][0]) { var a = WAY[i - 1], b = WAY[i], q = (tour - a[0]) / (b[0] - a[0]); q = q * q * (3 - 2 * q); view_ = [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; return; } }
  function drive() {   
    var d = now - (drive.t || now); drive.t = now; if (pend) { if (!H.riding()) { rest_ += d; if (rest_ > (quick ? .3 : 1.25)) { var p = pend; pend = null; pick(p); } } else rest_ = 0; return; }
    if (!auto) { idle += d; if (opt.auto !== false && idle > 25 && !(drag && drag.on)) { auto = true; idle = 0; wait = 0; idx = 9; } return; }
    if (H.riding()) return; wait -= d; if (wait > 0) return;
    var list = ring ? SHOW[ring][turnNo % SHOW[ring].length] : [];
    if (ring && idx < list.length) { lightOn(byN(list[idx])); idx++; wait = H.play() * .97; return; }
    if (!ring && turnNo && !toured) { toured = true; if (DPR > 1.3 || DPR >= Math.min(2, window.devicePixelRatio || 1)) { tour = 0; wait = 10.2; return; } }
    haste(false); idx = 0; wait = ring === 'outer' ? 1.6 : .12; if (ring === 'outer') turnNo++; at = aimed = null; lightOn(null); level(ring === '' ? 'inner' : ring === 'inner' ? 'outer' : ''); if (!ring) wait = 1.6; change();
  }
  var quick = false; function touched() { auto = false; idle = 0; haste(false); }
  function haste(v) { quick = v; H.hurry(v ? 1.9 : 1); }   
  hear(stage, 'pointerdown', touched, { passive: true, capture: true }); hear(stage, 'keydown', touched, { capture: true });
  function pace(dt) {   
    if (dt > .25) return; slow += dt; if (++count < 50) return; var m = slow / count; slow = count = 0; if (m > .027 && DPR > 1.25) { DPR = Math.max(1.25, DPR * .8); fitView(); }
  }
  function paint() { if (!live) return; var m = still_(); H.whole(); H.say(m && m.ring === ring ? m.n : null, true); written(); H.needle(goal, far(goal)); H.turn(0, 0); H.draw(); }
  function wake() { if (still()) { th = goal; v = 0; H.go(ring, true); H.turn(0, 0); if (at) H.pick(at.n); paint(); lay(); return; } if (!frame && !asleep()) { last = 0; frame = requestAnimationFrame(tick); } }
  function name_() {   
    stage.setAttribute('lang', data.lang || ''); var q = data.say || {};
    marks.forEach(function (m) { var t = m.name + (m.value === null || m.value === '' ? '' : ' · ' + m.value); m.el.setAttribute('aria-label', t); m.slot.setAttribute('aria-label', t); m.slot.title = m.name; m.el.dataset.id = m.slot.dataset.id = m.id; });
    ['inner', 'outer'].forEach(function (k) { btn[k].setAttribute('aria-label', line(k)); yy.querySelector('[data-k="' + k + '"]').setAttribute('aria-label', line(k)); });
    heart.setAttribute('aria-label', q.back || data.title || ''); two.setAttribute('aria-label', q.choose || ''); count_();
    var map = {}; marks.forEach(function (m) { map[m.n] = m.relief; }); H.reliefs(map);
    H.words({ title: data.title || '', top: [sphere('inner').name, sphere('inner').line || ''], low: [sphere('outer').name, sphere('outer').line || ''] }, data.lang || '');
    if (H.ready && !H.lost) H.names(marks.map(function (m) { return [m.n, m.name, m.ring]; }));
  }
  function count_() { tray.setAttribute('aria-label', ((data.say || {}).won || '') + ' ' + marks.filter(function (m) { return m.won; }).length + '/' + marks.length); }
  function ready(ok) {   
    if (bye) return; if (!ok) { flat = true; box.classList.add('flat'); H.go(ring, true); name_(); pose(); whenReady(); return; }
    name_(); live = true; if (still()) H.whole(); else if (!asleep()) H.lit(); H.draw(); box.classList.add('live'); wake(); whenReady();
    H.onland = function (n) { tell('change', { landed: byN(+n).id }); };   
    H.onlost = function () { live = false; flat = true; clearTimeout(timer); var p = pend; pend = held = null; box.classList.remove('live'); box.classList.add('flat'); H.go(ring, true); H.turn(0, 0); pose(); if (p) pick(p); };
  }
  var from_ = null; function words() {
    if (!flat || !size.on) return; if (!paper) { paper = el('canvas', 'mtm-cv mtm-paper', view); paper.lang = ''; }
    var b = HS + 132, w = parseFloat(view.style.width), k = Math.min(2, window.devicePixelRatio || 1), x, moved = marks.filter(function (m) { return m.relief !== m.n; }); paper.width = Math.round(w * k); paper.height = Math.round(b * k); x = paper.getContext('2d'); H.turn(0, 0);
    if (moved.length) {
      from_ = {}; ['inner', 'outer'].forEach(function (r) { H.go(r, true); marks.forEach(function (m) { if (m.ring === r) from_[m.n] = [r, H.coin(m.n)]; }); }); H.go(ring, true); var wells = H.wells();
      moved.forEach(function (m) {
        var f = from_[m.relief], i = poster(f[0]), q = 1044 / b, c = f[1], to = H.coin(m.n), well = wells.filter(function (o) { return +o.n === m.n; })[0]; if (!i.complete || !i.naturalWidth) return;
        [[to, 1, 0], [well, .93, m.won ? 0 : .74]].forEach(function (t) { var o = t[0]; if (o.r < 1.5) return; x.save(); x.setTransform(k, 0, 0, k * t[1], o.x * k, o.y * k); x.beginPath(); x.arc(0, 0, o.r, 0, 7); x.clip(); x.drawImage(i, (c.x - w / 2) * q + 390 - c.r * q, (c.y - c.r) * q, 2 * c.r * q, 2 * c.r * q, -o.r, -o.r, 2 * o.r, 2 * o.r); if (t[2]) { x.fillStyle = LOOK.ground; x.globalAlpha = t[2]; x.fillRect(-o.r, -o.r, 2 * o.r, 2 * o.r); } x.restore(); });
      });
    }
    var said = still_(); H.flat(x, k, said && said.ring === ring ? said.name : ''); box.dataset.word = said && said.ring === ring ? said.name : '';
  }
  function change() { pose(); wake(); tell('change', { level: ring ? sphere(ring).id : '' }); }
    function level(k0) { pend = null; held = null; if (ring === k0) return; ring = k0; if (k0) open[k0] = true; H.light(null); H.go(k0, still()); }
  function choose(k0) { touched();   
    if (ring === k0) return; clearTimeout(timer); at = aimed = null; seek.m = null; glimpse(null); level(k0);
    aimed = ahead(marks.filter(function (m) { return m.ring === k0; }), th + 90); goal = near(H.angle(aimed.n), th + 135); if (still()) th = goal; k = 16; c = 2.6; v += 420; shiver = .5; hold = now + 1.8 + time(aimed); change();
  }
  function zero() { touched();
    clearTimeout(timer); heart.classList.remove('beat'); void heart.offsetWidth; heart.classList.add('beat'); seek.m = null; at = aimed = null; glimpse(null); level('');
    goal = near(0, th - 60); k = 14; c = 2.6; v -= 300; shiver = .4; hold = now + 1.8; change();
  }
  function goTo(m) { touched(); if (pend === m) { if (!H.riding()) rest_ = 9; return; }   
    clearTimeout(timer); var late = ring === m.ring ? 0 : 520; seek.m = null; at = aimed = m; glimpse(null); haste(ring !== m.ring); level(m.ring);
    goal = near(H.angle(m.n), th); var way = goal === th ? 1 : Math.sign(goal - th); k = 64; c = 5.4; v = way * Math.max(420, 860 - 3.4 * Math.abs(goal - th)); shiver = .55; change();
    lightOn(m); if (still()) { paint(); timer = setTimeout(function () { pick(m); }, 0); } else { pend = m; rest_ = 0; }
  }
  function nearest(e) {   
    var best = null, d0 = 1e9; marks.forEach(function (m) { if (m.ring !== ring) return; var r = m.el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < d0) { d0 = d; best = m; } });
    return d0 < (ring === 'inner' ? .78 : .46) * H.unit() ? best : null;
  }
  var x0 = 0; function fitView() { var b = HS + 132, w = Math.min(W, Math.max(390, b * 1.5)); view.style.width = w + 'px'; view.style.height = b + 'px'; box.style.width = w + 'px'; box.style.height = stage.style.height = b + 'px'; H.size(w, b, b / 522, DPR); x0 = box.offsetLeft; }
  function size() {
    var w = stage.clientWidth, tall = ask(opt.height, window.innerHeight); if (!w) return; S = Math.min(w / 390, Math.max(1.36, (.93 * tall - 212) / 360)) * ask(opt.scale, 1); W = w;
    HS = Math.round((360 + (w < 450 ? Math.min(30, Math.max(0, (tall - 700) * .45 / S)) : 0)) * S); DPR = Math.min(DPR, Math.min(2, window.devicePixelRatio || 1)); if (!size.on) { size.on = 1; DPR = Math.min(2, window.devicePixelRatio || 1); }
    fitView(); pose(); if (still()) wake(); else if (live && asleep()) H.draw();
  }
  var seen_ = !window.IntersectionObserver, eye = null, ro = null;
  function asleep() { return bye || document.hidden || !seen_ || !!data.asleep || still(); }
  function drop() { if (drag && drag.on) { dragged = performance.now(); box.classList.remove('turning'); } drag = null; }
  hear(box, 'pointerdown', function (e) { if (!e.isPrimary || e.button || asleep()) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: spin, on: false, t: e.timeStamp, px: e.clientX }; }, { passive: true });
  hear(box, 'pointermove', function (e) {
    if (!e.isPrimary || asleep()) return;
    if (drag && drag.id === e.pointerId) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dx) < Math.abs(dy) * 1.2) { drag = null; return; } drag.on = true; drag.x = e.clientX; dx = 0; leanTo = [0, 0]; box.classList.add('turning'); try { box.setPointerCapture(e.pointerId); } catch (x) {} }
      var to = 62 * Math.tanh((drag.from + dx * .34 / S) / 62), ms = Math.max(4, e.timeStamp - drag.t); spinV = spinV * .6 + .4 * (to - spin) / ms * 1000; spinV = Math.max(-260, Math.min(260, spinV)); spin = to; drag.t = e.timeStamp;
    } else if (e.pointerType === 'mouse') { var r = box.getBoundingClientRect(), f = function (q) { return Math.min(1, Math.max(-1, q)); }; leanTo = [f((e.clientX - r.left - r.width / 2) / (175 * S)) * 7, f((e.clientY - r.top - r.height / 2) / (175 * S)) * 3]; }
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { hear(box, n, drop, { passive: true }); });
  hear(box, 'pointerleave', function () { leanTo = [0, 0]; }, { passive: true });
  hear(box, 'click', function (e) { if (performance.now() - dragged < 350) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
  function pause() {
    stage.classList.toggle('stop', asleep()); if (asleep()) { drop(); leanTo = [0, 0]; if (still()) wake(); } else wake();
    if (document.hidden || ((!seen_ || data.asleep) && !still())) clearTimeout(timer);   
  }
  hear(document, 'visibilitychange', pause); hear(motion, 'change', function () { auto = auto && !still(); pause(); }); hear(window, 'resize', size);
  if (window.IntersectionObserver) { eye = new IntersectionObserver(function (e) { seen_ = e[e.length - 1].isIntersecting; pause(); }); eye.observe(stage); }
  if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (stage.clientWidth !== W || !size.on) size(); }); ro.observe(stage); }
  function win(list, quiet) {   
    list = (list || []).map(String); marks.forEach(function (m) {
      var on = list.indexOf(m.id) >= 0; if (on === !!m.won) return; m.won = on; m.slot.disabled = !on; m.el.classList.toggle('won', on); wins[m.ring] += on ? 1 : -1;
      if (!on) H.won(m.n, true); else if (quiet || still()) H.won(m.n); else H.fly(m.n);
    }); data.won = list; box.dataset.next = wins.inner && !open.outer ? 'outer' : ''; count_(); light(); if (flat) words();
  }
  function set(d) {
    if (bye || !d) return; d = JSON.parse(JSON.stringify(d)); var was = data; data = Object.assign({}, data, d); delete data.level;
    if (d.spheres || d.title !== undefined || d.lang !== undefined || d.say) { try { read(); } catch (e) { data = was; read(); throw e; } name_(); if (d.spheres && !d.won) win(data.won, true); pose(); if (still()) paint(); }
    if (d.won) win(d.won); if (d.level !== undefined) { var k = ringOf(d.level); if (k === '') { if (ring) zero(); } else if (k) choose(k); }
    if (d.asleep !== undefined) pause();
  }
  win(data.won, true); if (data.level) { ring = ringOf(data.level) || ''; if (ring) { open[ring] = true; H.go(ring, true); } } size(); pause();
  return {
    set: set, pick: function (id) { var m = marks.filter(function (q) { return q.id === String(id); })[0]; if (m) goTo(m); },
    destroy: function () { bye = true; off.abort(); clearTimeout(timer); cancelAnimationFrame(frame); if (eye) eye.disconnect(); if (ro) ro.disconnect(); H.end(); stage.remove(); }
  };
  }
})();
;
 
(function () {
  'use strict';
  var PI = Math.PI, N = 7000;
  function maker(seed) {
    var q = seed, out = []; function R() { q = (q * 16807) % 2147483647; return q / 2147483647; }
    var m = { out: out, R: R, add: function (x, y, z, g, k, a, b, c) { if (out.length < N) out.push([x, y, z, g, k || 0, a || 0, b || 0, c || 0]); },
      line: function (P, n, w, g0, g1, k, a, b, c) { var L = [0], i, s = 0; for (i = 1; i < P.length; i++) L.push(s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], (P[i][2] || 0) - (P[i - 1][2] || 0))); for (i = 0; i < n; i++) { var u = (i + R()) / n, d = u * s, j = 1; while (j < P.length - 1 && L[j] < d) j++; var t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1), p = P[j - 1], o = P[j], e = (R() + R() + R() - 1.5) * w, e2 = (R() + R() + R() - 1.5) * w; m.add(p[0] + (o[0] - p[0]) * t + e, p[1] + (o[1] - p[1]) * t + e2, (p[2] || 0) + ((o[2] || 0) - (p[2] || 0)) * t + (R() - .5) * w, g0 + (g1 - g0) * u, k, a, b, c); } },
      curve: function (f, n, w, g0, g1, k, a, b, c) { var P = []; for (var i = 0; i <= 60; i++) P.push(f(i / 60)); m.line(P, n, w, g0, g1, k, a, b, c); } };
    return m;
  }
  function rad(a) { return a * PI / 180; }
  var FIG = {
    1: function (m) { for (var i = 0; i < N; i++) m.add(0, 0, 0, 0, i < 700 ? 1 : 0); },   
    2: function (m) { for (var i = 0; i < N; i++) m.add(0, 0, 0, 0, i < 4300 ? 0 : i < 5500 ? 1 : 2); },   
    3: function (m) {   
      var W = [[.94, 180, 13], [.75, 28, 15], [.56, 205, 20], [.37, 330, 30]], S = .52, i, h; function arc(r, a0, a1, n) { m.curve(function (u) { var a = rad(a0 + (a1 - a0) * u); return [Math.sin(a) * r * S, Math.cos(a) * r * S, 0]; }, n, .007, r * .8, r * .8 + .1, 0, 0); }
      W.forEach(function (w) { for (h = 0; h < 2; h++) { var n0 = m.out.length, n = Math.round(620 * w[0]); arc(w[0], w[1] + w[2], w[1] + 360 - w[2], n); for (i = n0; i < m.out.length; i++) m.out[i][2] = h ? .085 : m.R() * .085; } });
      [[162, .75, .94], [8, .56, .75], [228, .37, .56]].forEach(function (w) { var a = rad(w[0]), n0 = m.out.length; m.line([[Math.sin(a) * w[1] * S, Math.cos(a) * w[1] * S], [Math.sin(a) * w[2] * S, Math.cos(a) * w[2] * S]], 130, .007, .5, .6); for (i = n0; i < m.out.length; i++) m.out[i][2] = m.R() * .085; });
      var P = []; function to(a0, a1, r0, r1) { for (var i = 0; i <= 40; i++) { var a = rad(a0 + (a1 - a0) * i / 40), r = r0 + (r1 - r0) * i / 40; P.push([Math.sin(a) * r * S, Math.cos(a) * r * S, .02]); } } to(180, 180, 1.10, .845); to(180, 388, .845, .845); to(388, 388, .845, .655); to(388, 565, .655, .655); to(565, 565, .655, .465); to(565, 330, .465, .465); to(330, 330, .465, 0);
      m.line(P, 1500, .010, 0, 1, 1); for (i = 0; i < 400; i++) { var a = m.R() * 2 * PI, r = Math.sqrt(m.R()) * .10; m.add(Math.sin(a) * r, Math.cos(a) * r, .03 + m.R() * .12, 1, 2); }
    },
    4: function (m) {   
      var i, u, b; function half(u) { return .062 * Math.min(1, (1 - u) * 3.2 + .04) * (1 - .22 * Math.exp(-Math.pow((u - .30) / .18, 2))); }
      for (i = 0; i < 2100; i++) { u = m.R(); b = m.R() * 2 - 1; m.add(b * half(u), .22 + u * .74, 0, .15 + u * .7, 0, Math.abs(b)); }
      [-1, 1].forEach(function (s) { m.curve(function (u) { return [s * half(u), .22 + u * .74]; }, 420, .005, .15, .85, 0, 1.6); }); m.curve(function (u) { return [0, .24 + u * .66]; }, 300, .004, .15, .85, 0, 1.6);
      m.curve(function (u) { u = u * 2 - 1; return [u * .105, .205 + .03 * u * u]; }, 330, .014, .1, .2, 0, 1.3); m.line([[0, .06], [0, .19]], 380, .022, 0, .12, 0, 1); for (i = 0; i < 160; i++) { var a = m.R() * 2 * PI, r = Math.sqrt(m.R()) * .034; m.add(Math.sin(a) * r, .035 + Math.cos(a) * r, 0, 0, 0, 1.3); }
      while (m.out.length < N) { u = Math.pow(m.R(), .7); m.add(0, .30 + u * .66, 0, 0, 1, m.R(), u); }
    },
    5: function (m) {   
      [-1, 1].forEach(function (s) { m.curve(function (u) { var y = .06 + u * .82; return [s * (.13 + .24 * Math.sin(PI * Math.pow(u, .75) * .98) - .05 * u + .10 * Math.pow(u, 6)), y]; }, 850, .017, 0, .5, 0, 1); m.curve(function (u) { var a = -u * 4.6, r = .055 * (1 - u * .72); return [s * (.245 + Math.cos(a) * r), .90 - Math.sin(a) * r]; }, 190, .008, .5, .6, 0, 1.3); });
      m.curve(function (u) { var a = PI * (u - .5); return [.16 * Math.sin(a), .10 - .07 * Math.cos(a)]; }, 500, .020, 0, .2, 0, 1); m.line([[-.235, .76], [.235, .76]], 420, .013, .5, .6, 0, 1.2); m.line([[-.10, .155], [.10, .155]], 160, .009, .1, .2, 0, 1.2);
      for (var i = 0; i < 6; i++) { var x0 = (i - 2.5) * .036, x1 = (i - 2.5) * .062; for (var j = 0; j < 430; j++) { var v = m.R(); m.add(x0 + (x1 - x0) * v, .16 + .60 * v, 0, .5 + .06 * i, 1, i, v, m.R()); } }
    },
    6: function (m) {   
      for (var i = 0; i < 11; i++) (function (i) { var s = (i - 5) / 5, lean = s * .47, top = .86 - .20 * s * s + .05 * (i % 2), ph = m.R(), f = function (u) { return [lean * Math.pow(u, 1.7) + s * .02, u * top - .16 * Math.abs(s) * Math.pow(u, 4), (i % 3 - 1) * .08]; };
        m.curve(function (u) { return f(u * .74); }, 150, .005, 0, .55, 0, ph, .8); for (var j = 0; j < 9; j++) { var u = .70 + .30 * j / 9, p = f(u), o = f(u + .02), an = Math.atan2(o[0] - p[0], o[1] - p[1]); [-1, 1].forEach(function (d) { var a = an + d * .50, c, v, w, q; for (c = 0; c < 21; c++) { v = m.R(); w = (m.R() - .5) * .024 * Math.sin(PI * Math.min(1, v + .1)); m.add(p[0] + Math.sin(a) * v * .062 + Math.cos(a) * w, p[1] + Math.cos(a) * v * .062 - Math.sin(a) * w, p[2], .5 + .4 * u, 0, ph, 1.15); } q = an + d * .22; if (j > 2) for (c = 0; c < 3; c++) { v = .06 + m.R() * .10; m.add(p[0] + Math.sin(q) * v, p[1] + Math.cos(q) * v, p[2], 1, 0, ph, .55); } }); } })(i);
      for (var y = 0; y < 260; y++) m.add((m.R() - .5) * .10, .20 + (m.R() - .5) * .035, 0, .3, 0, .5, 1.3); for (y = 0; y < 440; y++) { var k = Math.floor(m.R() * 11), z = (k - 5) / 5; m.add(z * .40, .80 - .22 * z * z, 0, 1, 1, m.R(), m.R(), m.R()); }
    },
    7: function (m) {   
      for (var i = 0; i < 8; i++) (function (f) { function P(n, k, F) { for (var j = 0; j < n; j++) { var q = F(m.R(), m.R()); m.add(q[0], q[1], 0, .15 + .6 * f, 0, f, q[2] || 1, k); } }
        P(95, 0, function (u, v) { var a = u * 2 * PI, r = Math.sqrt(v) * .036; return [Math.sin(a) * r, .335 + Math.cos(a) * r * 1.15, 1.2]; }); P(170, 0, function (u, v) { var w = .030 + .016 * u; return [(v - .5) * 2 * w, .165 + u * .125]; });
        [-1, 1].forEach(function (s) { P(75, s, function (u, v) { return [s * (.022 + .018 * (1 - u)) + (v - .5) * .020, u * .17]; }); P(80, 0, function (u, v) { return [s * (.04 + u * .150), .275 - .055 * Math.sin(PI * u * .5) + .03 * u * u + (v - .5) * .014]; }); }); })(i / 8);
      for (i = 0; i < 1500; i++) m.add(0, 0, 0, .1 + .3 * m.R(), 2, m.R(), m.R(), m.R());
    },
    8: function (m) {   
      var H = .098; [[-.40, 3, .06], [0, 8, -.03], [.39, 5, .05]].forEach(function (t) { for (var i = 0; i < t[1]; i++) { var g = (i + .5 * m.R()) / 8, cx = t[0] + (m.R() - .5) * .018, cy = .055 + i * H, last = i === t[1] - 1, n = last ? 560 : 330; for (var j = 0; j < n; j++) { var a = m.R() * 2 * PI, k = m.R(), r = .165, x, y, b, q;
        if (k < .34) { x = Math.sin(a) * r; y = Math.cos(a) * r * .30 + H * .78; b = 1.4; } else if (k < .62) { a = PI / 2 + m.R() * PI; x = Math.sin(a) * r; y = Math.cos(a) * r * .30; b = 1.1; } else if (k < .85) { a = Math.round((PI / 2 + m.R() * PI) * 9) / 9; x = Math.sin(a) * r; y = Math.cos(a) * r * .30 + m.R() * H * .78; b = .7; } else { q = last ? (m.R() < .5 ? .72 : Math.sqrt(m.R()) * .3) : 1; x = Math.sin(a) * r * q; y = Math.cos(a) * r * .30 * q + H * .78; b = 1.1; } m.add(cx + x, cy + y, t[2] - Math.cos(a) * .1, g, 0, b, i, m.R()); } } });
    },
    9: function (m) {   
      var A = [[-.66, .03], [-.50, .20], [-.42, .15], [-.27, .38], [-.20, .33], [0, .60], [.09, .47], [.15, .50], [.30, .27], [.38, .32], [.53, .13], [.66, .03]], B = [[-.60, .02], [-.44, .10], [-.30, .19], [-.18, .11], [.05, .24], [.20, .13], [.36, .19], [.58, .02]], i, x, y;
      function top(P, x) { for (var i = 1; i < P.length; i++) if (x < P[i][0]) { var t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 0; }
      m.line(A, 1100, .008, .1, .5, 0, 1.5); m.line(B, 500, .007, .0, .4, 0, 1.2, 1); var pk = [-.50, -.27, 0, .15, .38], vl = [-.66, -.42, -.20, .09, .30, .66];
      for (i = 0; i < 3500; i++) { x = -.64 + 1.28 * m.R(); var h = top(A, x), v0 = Math.pow(m.R(), .8), j = 0; while (j < 4 && x > vl[j + 1]) j++; y = h * v0; var fall = top(A, pk[j]) - y, edge = pk[j] + .035 * Math.sin(fall * 38 + j * 2) * Math.min(1, fall * 9) + fall * .16, lit = x < edge, rib = Math.sin((x - pk[j]) * 46 + fall * 30 + j); m.add(x, y, -.05, .3, 0, (lit ? .62 + .40 * (rib > 0) : .10 + .14 * (rib > .5)) * (.55 + .45 * y / h)); }
      for (i = 0; i < 1500; i++) { var k = Math.floor(m.R() * 8), v = Math.pow(m.R(), 1.6); m.add(0, .82, 0, .6, 1, rad(k * 45), v, k % 2 ? .10 : k % 4 ? .22 : .30); }
    },
    10: function (m) {   
      for (var i = 0; i < 4300; i++) m.add(0, 0, 0, 0, 0); while (m.out.length < N) m.add(0, 0, 0, m.R(), 1);
    },
    11: function (m) {   
      var TT = 5.4 * PI, i, t, a, c; for (i = 0; i < 1700; i++) { t = TT * Math.pow(m.R(), .55); m.add(0, 0, 0, .05 + .7 * t / TT, 0, t, 0, 1.5); }
      for (i = 0; i < 26; i++) { t = TT - i * .43; if (t < 6.4) break; for (c = 0; c < 105; c++) { a = m.R(); m.add(0, 0, 0, .05 + .7 * t / TT, 1, t - .34 * Math.sin(PI * a) + (m.R() - .5) * .03, a, 1.05); } }
      while (m.out.length < N) { t = m.R() < .4 ? TT * (.35 + .65 * m.R()) : TT - Math.floor(m.R() * 42) * .13; m.add(0, 0, 0, .05 + .7 * t / TT, 2, t, m.R(), .50); }
    },
    12: function (m) {   
      var i, u, a; [1, -1].forEach(function (s) { for (i = 0; i < 950; i++) { u = m.R() * 2 - 1; m.add(u, 0, 0, .1 + .2 * Math.abs(u), 0, s, (m.R() + m.R() - 1) * .012, 1.5); } }); for (i = 0; i < 520; i++) { u = m.R() * 1.8 - .9; m.add(u, 0, 0, .3, 0, 1.35, (m.R() - .5) * .012, .8); }
      for (i = 0; i < 1000; i++) { a = m.R() * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .3 + .2 * m.R(), 1, .172 + (m.R() - .5) * .016, 0, 1.5); } for (i = 0; i < 1500; i++) { a = Math.round(m.R() * 46) / 46 * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .3 + .2 * m.R(), 1, .078 + m.R() * .086, 0, .75); } for (i = 0; i < 260; i++) { a = m.R() * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .5, 1, .068 + m.R() * .008, 0, 1.4); }
      while (m.out.length < N) { i = Math.floor(m.R() * 13); m.add((i - 6) / 6, 0, 0, .6, 2, m.R(), 0, 1); }
    }
  };
  function figure(n) { var m = maker(n * 131 + 7); FIG[n](m); while (m.out.length < N) m.add(0, .28, 0, 2, 9); var q = maker(5), V = new Float32Array(N * 12); m.out.forEach(function (p, i) { V.set(p, i * 12); for (var j = 8; j < 12; j++) V[i * 12 + j] = q.R(); }); return V; }
  var VS = 'layout(location=0) in vec4 A;layout(location=1) in vec4 E;layout(location=2) in vec4 R;uniform int uX;uniform vec4 uD[14];uniform vec4 uJ;uniform mat3 uM;uniform vec3 uO;uniform float uQ,uT,uZ,uN,uF,uG;out float vA;const float PI=3.14159265;' +
    'float s(float a,float b,float x){return smoothstep(a,b,x);}mat2 rot(float a){float c=cos(a),d=sin(a);return mat2(c,-d,d,c);}' +
    'vec2 wave(float q,float up,float cu){float H=.70*up;if(q<.62){float x=q/.62;return vec2(-.80+.80*x,H*pow(x,2.6-.6*cu)*(1.-.03*x)+.03);}float a=(q-.62)/.38*(1.2+3.0*cu),k=exp(-.20*a);vec2 c=vec2(.0,H*(.965-.30)+.03);return c+vec2(sin(a),cos(a))*H*.30*k*vec2(1.18,1.)+vec2(.10*a*H*(.35+.2*cu),-.03*a*a*H*.35);}' +
    'void main(){float q=uQ,t=uT,a=1.,z=1.,b=s(A.w*.26,A.w*.26+.13+.05*R.x,q),d=max(s(.84+.08*R.y,.92+.08*R.y,q),s(.45*R.y,.45*R.y+.55,uG)),i0=s(0.,.08,q);vec3 w=A.xyz;int k=int(E.x+.5);' +
    'if(uX==1){if(k==1){float y=R.x;w=vec3((R.y-.5)*.034,.02+.98*y,(R.z-.5)*.03);b=s(y*.14,.06+y*.14,q);a=.34+.5*step(R.y,.45);if(y>.965){float f=R.z*6.2832;w=vec3(sin(f)*.036*sqrt(R.w),1.005+cos(f)*.036*sqrt(R.w),0.);a=.95;}}else{float L=mix(-.1,1.,s(.02,.58,q)),B=R.x,S=L-(1.-B)*.90,h=S*13.6+t*.30,th=.056*s(0.,.42,B)*(1.+.62*exp(-pow((B-.962)/.024,2.)));if(B>.987)th*=.5;float r=mix(.17,.115,s(.1,.9,S))+.10*s(.93,1.,S)*s(.5,.7,q),y=.05+.80*S+.05*s(.9,1.,S);vec3 c=vec3(sin(h)*r,y,cos(h)*r),T=normalize(vec3(cos(h)*r*13.6,.80,-sin(h)*r*13.6)),U=normalize(cross(T,vec3(sin(h),0.,cos(h)))),V=cross(T,U);float f=R.y*2.*PI;vec3 n=U*cos(f)+V*sin(f);w=c+n*th;float sc=.62+.38*step(.4,fract(B*46.+floor(R.y*10.)*.5));a=(.42+.85*max(dot(n,normalize(vec3(-.5,.6,.62))),0.))*sc*s(-.02,.03,S);if(n.z<-.1)w=c-n*th*vec3(1.,1.,1.);if(c.z<-.02&&abs(w.x)<.024)a=0.;a*=mix(1.,.50,s(.03,-.12,c.z));b=i0;z=1.22;if(S<0.)a=0.;}}' +
    'else if(uX==2){float up=s(.04,.40,q)*(1.-.92*s(.66,.86,q)),cu=s(.22,.52,q),X=mix(-.42,.16,s(.0,.75,q)),e=s(.60,.74,q);b=s(R.x*.10,.12+R.x*.10,q);' +
      'if(k==0){float l=floor(R.z*15.)/14.,v=fract(R.x+t*(.20+.10*l)),Q=pow(v,.75),sl=l-.5;vec2 p=wave(Q,up*(1.-.30*abs(sl)),cu*(1.-.25*l));w=vec3(p.x+X+sl*.26,p.y+sl*.10*(1.-up*.6),sl*.55)+.006*(R.yzw-.5);w.xy+=e*vec2(.25*R.y*s(.6,1.,Q),-.35*p.y*R.w);a=(.62+.75*s(.45,.75,Q)*(1.-.5*s(.9,1.,Q)))*s(0.,.10,v)*mix(1.,.55,step(.5,fract(l*7.01)));z=.95;}' +
      'else if(k==1){float h=fract(R.x+t*.75),l=R.z-.5;vec2 p=wave(1.-.16*R.y,up*(1.-.3*abs(l)),cu),v0=vec2(.34+.30*R.w,.16*R.y);w=vec3(p.x+X+l*.26+v0.x*h,p.y+l*.08+v0.y*h-.85*h*h,l*.55);a=.95*(1.-h)*s(.35,.5,q)*step(.0,w.y);z=1.15;}' +
      'else{float x=(R.x*2.-1.)*.78,l=R.z,y=.022*sin(x*13.-t*4.+l*9.)+.014*sin(x*23.+t*3.)+.10*e*exp(-pow((abs(x-.25)-(q-.60)*2.2)/.10,2.));w=vec3(x,y+.03+(l-.5)*-.13,(l-.5)*.6);a=(.30+.70*s(.4,1.,sin(x*13.-t*4.+l*9.)))*.85;}}' +
    'else if(uX==3){vec3 p=A.xyz;float T=-.30+.42*s(0.,1.,q),ti=.55,G=s(.20,.74,q)*1.04;p.xy=rot(T)*p.xy;w=vec3(p.x,.46+p.y*cos(ti)+p.z*sin(ti),-p.y*sin(ti)+p.z*cos(ti));if(k==1){float h=G-A.w;a=h<0.?0.:.62+1.2*exp(-h*22.);b=i0;z=1.15+1.1*exp(-max(h,0.)*30.);}else if(k==2){a=s(.72,.78,q)*1.2;b=i0;w.y+=.10*R.x*s(.72,.9,q);z=1.3;}else a=.26+.62*s(.06,.085,A.z);}' +
    'else if(uX==4){float up=s(.02,.30,q),sw=s(.36,.50,q),th=mix(-.15,-.98,up);th=mix(th,1.02,sw);th=mix(th,.66,s(.62,.80,q));if(k==0){vec2 p=rot(th)*(A.xy*vec2(1.,.98));w=vec3(p+vec2(0.,.06),.06*sin(sw*PI));float gl=exp(-pow((A.y-.2-(q-.55)*3.4)/.09,2.));a=.42+.45*E.y+.8*gl;b=s(A.w*.22,.10+A.w*.22,q);}else{float la=E.y,sp=s(.34,.50,q),fa=1.-s(.50,.80,q),t2=mix(-.98,1.02,s(.36,.50,q)*(1.-la));vec2 p=rot(t2)*vec2(0.,A.y);w=vec3(p+vec2(0.,.06)+.012*(R.xy-.5)+vec2(0.,-.05*R.z*s(.5,.8,q)),.0);a=sp*fa*(.75-.55*la)*(.35+.65*step(.45,fract(A.y*15.)));b=i0;z=.95;}}' +
    'else if(uX==5){a=.55*E.y;if(k==1){float i=E.y,t0=.70+i*.16,u=max(0.,t-t0),en=exp(-u*1.5)*step(0.,t-t0),v=E.z;w.x+=.030*en*sin(PI*v)*sin(u*(34.+i*3.))+(R.x-.5)*.004;w.z=.02;a=.55+1.0*en;z=1.+.4*en;if(E.w>.80){float h=fract(R.y+t*.45);w=vec3(A.x*(1.+1.6*h)+.05*sin(h*9.+R.z*6.),.55+h*.75,.05);a=(1.-h)*.9*s(.7,1.1,t)*s(0.,.12,h);b=i0;}}}' +
    'else if(uX==6){float wi=s(.35,.70,q);if(k==0){float y=A.y;w.x+=y*y*(.035*sin(t*2.1+E.y*5.+y*2.)+.10*wi);w.y-=y*y*.05*wi;b=s(A.w*.42,A.w*.42+.06,q);w.y=mix(max(0.,y-.14),w.y,b);a=.75*E.z;}else{float h=max(0.,(q-.46-.22*E.w)*2.4);w=vec3(A.x+.09+h*(.55+.3*E.y),A.y+h*(.30+.35*E.z)+.05*sin(h*8.+E.y*9.),.1+.3*h*E.z);a=step(.001,h)*(1.-s(.6,1.,h));b=i0;z=1.35;}}' +
    'else if(uX==7){if(k==0){float f=E.y*2.*PI+t*.42+.5,ra=.50,st=t*5.2+E.y*PI*8.;vec2 p=A.xy;p.y+=.018*abs(sin(st));if(abs(E.w)>.5)p.x+=(.17-p.y)*.22*sin(st)*E.w;float an=f+p.x/ra;vec3 c=vec3(sin(an)*ra,0.,cos(an)*ra);w=vec3(c.x,p.y*(1.+.16*c.z)+.24-c.z*.46,c.z);a=(.55+.45*E.z)*mix(.48,1.,s(-.45,.35,c.z));}else{float h=fract(E.y+t*(.55+.35*E.z)),r=.105*pow(max(0.,sin(PI*pow(h*.92+.06,.62))),1.2);w=vec3((E.z*2.-1.)*r+.030*sin(h*7.-t*5.)*h,.20+h*.52,(E.w-.5)*.12);a=1.15*(1.-h)*(.55+.45*abs(E.z*2.-1.));z=1.05;}}' +
    'else if(uX==8){float g=A.w*.46,h=clamp((q-g)/.13,0.,1.),bo=.05*abs(sin(clamp((q-g-.13)/.10,0.,1.)*PI))*(1.-s(g+.13,g+.23,q));w.y+=1.15*(1.-h*h)+bo;w.x+=(1.-h)*.05*sin(E.z*4.);a=.62*E.y*s(g,g+.02,q)+.8*exp(-pow((A.y+A.x*.4-(q-.66)*6.)/.10,2.));b=i0;if(q<g)a=0.;}' +
    'else if(uX==9){if(k==0){float g=s(.02+.10*E.z,.34+.10*E.z,q);w.y*=g*(1.+.06*sin(PI*g));w.z=.12*E.z;a=.70*E.y;b=s(R.x*.10,.12+R.x*.10,q);}else{float g=s(.40,.52,q),l=E.w*(1.+1.0*s(.52,.72,q)*step(.25,E.w))*(.9+.1*sin(t*7.)),v=E.z;vec2 di=vec2(sin(E.y),cos(E.y)),n=vec2(di.y,-di.x);w.xy=vec2(0.,.80)+di*v*l+n*(R.x-.5)*.030*(1.-v)*(1.-v);a=g*(1.25-.9*v);b=i0;z=1.1+.5*(1.-v);}}' +
    'else if(uX==10){float S=s(.24,.80,q),u=k==1?A.w:S;vec2 W=vec2(-.50+.98*u+.075*sin(u*25.),.17+.115*cos(u*25.)*(1.-.45*u)+.04*sin(u*6.));if(k==1){float h=S-u;w=vec3(W+.008*(R.xy-.5),.02);a=h<0.?0.:.62+.8*exp(-h*16.);b=i0;z=1.05+.5*exp(-max(h,0.)*22.);}else{float in_=s(0.,.24,q),ro=mix(-1.2+.5*sin(q*22.),-.62+.10*sin(S*25.),in_),x,y;vec2 tip=mix(vec2(-.10+.20*sin(q*26.),.62),W,in_);if(R.y<.13){x=.02*sin(R.x*3.)+.004*(R.z-.5);y=R.x*.66;a=1.2;}else{float T=R.x,sd=R.y<.56?-1.:1.,WW=.078*pow(max(0.,sin(PI*pow(T*.95+.03,.60))),.75),v=pow(R.z,.75);if(fract(T*4.3+sd*.21)<.075)v*=.35;float tt=floor(T*54.)/54.+(R.w-.5)*.006;y=.13+tt*.46+v*WW*1.9;x=.02*sin(y*4.)+sd*v*WW;a=.24+.52*step(.35,fract(R.z*6.));}w=vec3(tip+rot(-ro)*vec2(x,y)*.98,.10);b=s(R.x*.08,.10+R.x*.08,q);}}' +
    'else if(uX==11){float T=E.y,TT=16.9646,r=.56*exp(.182*(T-TT)),i_=exp(-.182*6.2831853),f=k==0?1.:mix(i_,1.,E.z),an=T+2.2;vec3 p=vec3(sin(an)*r*f,cos(an)*r*f,0.);float be=k==0?0.:sin(PI*clamp((f-i_)/(1.-i_),0.,1.));p.z=be*r*.34;p.xy=rot(-.9*(1.-s(0.,.8,q)))*p.xy;float ya=.55*sin((q-.1)*5.);w=vec3(p.x*cos(ya)+p.z*sin(ya),.47+p.y,p.z*cos(ya)-p.x*sin(ya));a=(k==2?.42*(.35+.65*be):.62)*E.w*1.05;b=s(A.w*.70,A.w*.70+.05,q);}' +
    'else if(uX==12){float op=s(.10,.34,q)*(1.-.94*exp(-pow((q-.60)/.022,2.))),lk=.10*sin(s(.36,.56,q)*PI*2.),H=.265*op+.006;if(k==0){float y=pow(max(0.,1.-A.x*A.x),.80)*(1.-.12*A.x*E.y);w=vec3(A.x*.60,.40+y*H*E.y+E.z,.06*y);a=.80*E.w;}else if(k==1){vec2 p=A.xy*E.y+vec2(lk,.012);float y=pow(max(0.,1.-pow(p.x/.60,2.)),.80)*H;a=.78*E.w*s(y+.004,y-.012,abs(p.y));w=vec3(p.x,.40+p.y,.05);}else{float g=s(.62,.80,q),x=A.x*.86,y=pow(max(0.,1.-x*x),.80)*.265,l=mix(.10,.62-.18*abs(x),g)*op;vec2 o=vec2(x*.60,.40+y+.035),di=normalize(vec2(x*.95,.62+.35*(1.-abs(x))));w=vec3(o+di*E.y*l+(R.xy-.5)*.007,.04);a=(1.15-.9*E.y)*s(.24,.34,q);b=i0;z=1.05;}}' +
    'if(E.x>8.5){a=0.;}' +
    'float sa=R.z*2.*PI+uN*(.5+.5*R.w)*(1.-.5*R.y),sr=.05+.33*sqrt(R.y);vec3 cl=vec3(sin(sa)*sr,.262+.20*(R.x-.5)*(1.1-sr*2.)+.02*sin(uN*1.3+R.w*9.)+cos(sa)*sr*.30,cos(sa)*sr*.8);float m=b*(1.-d);w=mix(cl,w,m);w.xy+=.05*sin(PI*m)*vec2(sin(uN*2.+R.x*30.),cos(uN*2.3+R.y*30.));a=mix(step(R.x,.55)*(.16+.34*R.w*R.w),a*uJ.w,m);' +
    'vec3 p=vec3(w.x*.90,-.235+w.y*.90,.10+w.z*.55);for(int i=0;i<14;i++){vec4 c=uD[i];float D=length(p.xy-c.xy);a*=smoothstep(c.z*1.02+.004,c.z*1.12+.014,D);}' +
    'float r=length(p.xy),an=abs(atan(p.x,-p.y));a*=1.-smoothstep(uJ.z+.05,uJ.z+.02,abs(r-uJ.y))*smoothstep(uJ.x+.10,uJ.x+.03,an);' +
    'vA=clamp(a*uF,0.,1.);gl_Position=eye(uM*p+uO);gl_PointSize=uZ*z*(1.05+.75*R.w*R.w)*(5.5/gl_Position.w);if(vA<.012)gl_Position=vec4(9.,9.,9.,1.);}';
  mountMettamer.play = { N: N, VS: VS, figure: figure, T: { 1: 3.4, 2: 3.4, 3: 3.4, 4: 2.9, 5: 3.2, 6: 3.4, 7: 3.4, 8: 3.0, 9: 3.1, 10: 3.6, 11: 3.2, 12: 3.4 } };
})();
;
 
(function () {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, DS = 5.5, TILT = 10 * PI / 180, IN4 = { 12: -45, 1: 45, 9: 135, 4: 225 }, OUT8 = { 3: 0, 8: 45, 6: 90, 11: 135, 2: 180, 10: 225, 7: 270, 5: 315 };
  var L = {
    '': { h: .43, zh: .20, r4: .535, c4: .078, z4: .12, r8: .77, c8: .104, z8: .06, turn: 0, g0: 9, g1: 9.1, words: 1 },
    inner: { h: .165, zh: .10, r4: .50, c4: .165, z4: .14, r8: .885, c8: .038, z8: .03, turn: 90, g0: .60, g1: .90, words: 0 },
    outer: { h: .165, zh: .10, r4: .262, c4: .046, z4: .05, r8: .615, c8: .132, z8: .12, turn: 90, g0: .60, g1: .93, words: 0 }
  };
  var RN = { inner: .738, outer: .838 }, FS = { inner: .127, outer: .098 }, GAP = { inner: 1.05, outer: 1.02 }, ZN = { inner: .15, outer: .12 }, UP = .16;   
  var CAM = { half: 1.165, cy: -.30, by: -.765, bs: .545, k: 1 }; Object.keys(L).forEach(function (q) { for (var c in CAM) L[q][c] = CAM[c]; });
  var COIN = [[0, .0176], [.4, .0203], [.7, .0209], [.82, .0205], [.845, .0243], [.885, .0272], [.92, .0253], [.94, .032], [.962, .033], [.98, .0319], [.998, .0129]];
  var HEART = [[0, .1128], [.05, .1019], [.1, .0818], [.13, .0653], [.2, .0651], [.3, .0638], [.4, .0621], [.5, .0593], [.6, .0556], [.7, .0501], [.8, .0427], [.86, .0356], [.89, .0454], [.905, .049], [.922, .0343], [.94, .0313], [.96, .0361], [.977, .0494], [.99, .0458], [.998, .0181]];
  var BOWL = [[0, -.219], [.1, -.215], [.2, -.209], [.3, -.207], [.4, -.192], [.5, -.153], [.6, -.106], [.7, -.067], [.76, -.053], [.8, -.028], [.83, -.011], [.86, -.051], [.885, -.037], [.905, -.007], [.93, .041], [.95, .05], [.97, -.01], [.985, -.115], [.998, -.23]];
  var TURNED = [[.972, -.02], [.992, -.05], [.998, -.09], [.985, -.115], [.968, -.14], [.985, -.16], [.985, -.18], [.966, -.20], [.965, -.25], [.985, -.275], [1.03, -.27], [1.06, -.285], [1.06, -.31], [1.075, -.325], [1.385, -.635], [1.40, -.64], [1.43, -.628], [1.475, -.632], [1.50, -.655], [1.49, -.685], [1.465, -.70], [1.462, -1.23], [1.48, -1.245], [1.53, -1.25], [1.56, -1.275], [1.555, -1.32], [1.52, -1.345], [.6, -1.35]];
  var UPW = [0, .559, .829], PAGE = { top: .60, w: 2.8, h: 1.14 };   
  var PLACES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var c = Math.cos(PI / 4), f = (i - 5.5) * 13.2 * PI / 180, sf = Math.sin(f), cf = Math.cos(f), u = [-c * sf, c * cf, c], n = [c * sf, -c * cf, c]; return [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]].concat(u, n, [1.295 * sf, -1.295 * cf, -.545]); });
  function ease(x) { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); }
  function ss(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, u) { return a + (b - a) * u; }
  var LIFT = .058, TURN = .36, NM = 2200;
  function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; }
  function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
  function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; }
  function mul(a, b) { var o = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) o[i * 3 + j] = a[j] * b[i * 3] + a[3 + j] * b[i * 3 + 1] + a[6 + j] * b[i * 3 + 2]; return o; }
  function on(m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; }
  function plus(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function quat(m) { var t = m[0] + m[4] + m[8], w = Math.sqrt(Math.max(1e-6, 1 + t)) / 2; return [(m[5] - m[7]) / (4 * w), (m[6] - m[2]) / (4 * w), (m[1] - m[3]) / (4 * w), w]; }
  function turned(q, v) { var x = q[0], y = q[1], z = q[2], w = q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; }
  function between(a, b, u) { var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, o = [0, 1, 2, 3].map(function (i) { return a[i] * (1 - u) + b[i] * u * s; }), l = Math.hypot.apply(Math, o); return o.map(function (v) { return v / l; }); }
  var LOOK = window.ControlLook, HEAD = LOOK.glsl.head, GOLD = LOOK.glsl.gold, LETTER = '"' + LOOK.letter + '", "Cormorant Garamond", Georgia, serif';
  var SHADE = 'uniform vec4 uD[14];float shade(vec2 q,float z){float s=1.;for(int i=0;i<14;i++){vec4 c=uD[i];float h=max(c.w-z,0.);vec2 d=q-c.xy-vec2(.34,-.42)*h;float g=c.z*1.04;s*=1.-.86*(1.-smoothstep(g*.72,g*1.0+.10+h*.35,length(d)));}return s;}';   
  var EYE = 'uniform vec4 uE;uniform vec4 uV;const float cT=' + Math.cos(TILT).toFixed(6) + ',sT=' + Math.sin(TILT).toFixed(6) + ';' +   
    'vec4 eye(vec3 p){float y=p.y-uE.w,d=' + DS.toFixed(1) + '+y*sT-p.z*cT;return vec4(p.x*uE.x,(y*cT+p.z*sT)*uE.y+uE.z*d,(d-4.)/4.*d*1.-.0,d);}';
  var VS = HEAD + EYE + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;layout(location=3) in float f;uniform mat3 uM;uniform vec3 uO;uniform float uS;out vec3 vN,vP,vT;out vec2 vU,vQ;out float vF,vY;' +
    'void main(){vec3 w=uM*(p*uS)+uO;vP=w;vN=uM*n;vT=uM*normalize(vec3(p.y,-p.x,1e-4));vU=t;vQ=p.xy;vF=f;vY=1.;gl_Position=eye(w);}';
  var SPIRAL = HEAD + EYE + SHADE + 'layout(location=0) in vec2 q;uniform mat3 uM;uniform vec3 uO;uniform vec4 uR;uniform float uG;out vec3 vN,vP,vT;out vec2 vU,vQ;out float vF,vY;' +   
    'void main(){float D=.95,r=uR.x*pow(D/uR.x,q.x),a=q.x*2.*6.2831853,w=(.0095+.0125*smoothstep(uR.x,D,r))*(1.-smoothstep(uR.y-.1,uR.y,r)*(1.-smoothstep(uR.z,uR.z+.05,r)))*smoothstep(0.,.02,q.x)*sqrt(smoothstep(1.,.93,q.x));w=max(w*smoothstep(uV.z*.92-.12,uV.z*.92,q.x+.001),1e-5);' +
    'vec3 o=vec3(sin(a),cos(a),0.),v=o*(r+w*cos(q.y))+vec3(0.,0.,uR.w*(1.-smoothstep(0.,.35,q.x))+.95*w*sin(q.y));vec3 P=uM*v+uO;vP=P;vN=uM*(o*cos(q.y)+vec3(0.,0.,sin(q.y)));vT=uM*vec3(o.y,-o.x,0.);vU=vec2(a*r*2.,q.y*.1);vQ=vec2(q.x,w);vF=0.;vY=shade(v.xy,v.z);gl_Position=eye(P);}';
  var ROOM = LOOK.glsl.room + 'uniform vec4 uP;' +
    'float bowl(vec3 N,vec3 P,float A){vec3 d=uP.xyz-P;float q=dot(d,d);d/=sqrt(q);return uP.w*(.25+A)*pow(max(dot(N,d)*.8+.2,0.),1.5)/(1.+q*14.);}';   
  var VS_SKIN = HEAD + EYE + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform mat3 uM;uniform vec3 uO;uniform float uS;out vec3 vN,vP,vO,vT;out vec2 vU;void main(){vec3 w=uM*(p*uS)+uO;vO=p;vP=w;vN=uM*n;vT=uM*normalize(vec3(p.y,-p.x,1e-4));vU=a.xy;gl_Position=eye(w);}';
  var FS_SKIN = HEAD + GOLD + ROOM + 'in vec3 vN,vP,vO,vT;in vec2 vU;uniform sampler2D uA;uniform vec4 uB,uK,uD;out vec4 o;' +   
    'void main(){if(vP.y>uB.w)discard;float v=dot(vO-vec3(0.,-1.40,-.72),vec3(0.,.559,.829));vec3 y=texture(uW,vU).xyz,N=normalize(vN);N=normalize(N+(y.x*2.-1.)*.55*normalize(vT)+(y.y*2.-1.)*.55*cross(N,normalize(vT)));' +
    'vec2 u=vec2(vO.x/uD.y+.5,(uD.x-v)/uD.z);vec3 s=texture(uA,u,-.7).xyz*step(abs(u.x-.5),.499)*step(abs(u.y-.5),.499)*step(vO.y,0.);' +
    'float A=.34*y.z/.62,l=metal(N,vP,A)*.86+bowl(N,vP,A);l=mix(l,.012,s.y*(1.-s.z));' +
    'float wp=clamp((abs(vO.x)-.05)/1.35,0.,1.)*.84,on=smoothstep(wp,wp+.16,vO.x<0.?uK.x:uK.y),ink=smoothstep(.10,.55,s.x),g=y.z/.62,d=length(vec2(abs(vO.x)-.58,(v-uD.w)*1.6)),off=mix(.045*g+.10*l,.86,ink),lit=mix((.46+.44*exp(-d*d*2.6))*mix(1.,g,.9),.014,ink);l=mix(l,mix(off,lit,on),s.z);' +
    'float b=(vP.y-uB.x)/uB.y;l+=uB.z*exp(-b*b)*(.10+A);if(uB.w<5.)l+=1.1*exp(-(uB.w-vP.y)/.025);o=vec4(ramp(tone(l)),1.);}';
  var FS_METAL = HEAD + GOLD + 'in vec3 vN,vP,vT;in vec2 vU,vQ;in float vF,vY;' + ROOM + 'uniform sampler2D uA;uniform mat3 uM;uniform vec4 uT,uT2;uniform vec4 uK;uniform vec4 uB;uniform int uX;uniform vec4 uV;uniform highp float uS;out vec4 o;' +   
    'void main(){if(vP.y>uB.w)discard;float fall=9.;if(uV.x>.001){vec2 g=floor(vQ*uS*105.);float h=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453);if(h<uV.x)discard;fall=h-uV.x;}vec3 N;float A,e=uK.y;if(vF>.5){vec2 u=vec2(vQ.x,-vQ.y);vec3 s=texture(uA,uT.xy+u*uT.zw).xyz;if(uK.z>0.)s=mix(s,texture(uA,uT2.xy+u*uT2.zw).xyz,uK.z);vec2 x=s.xy*2.-1.;N=normalize(uM*vec3(x,sqrt(max(.02,1.-dot(x,x)))));A=s.z*s.z*1.2;e*=clamp(A*1.6-.2,0.,1.);}' +
    'else{vec3 s=texture(uW,vU).xyz;float ro=.55;N=normalize(normalize(vN)+(s.x*2.-1.)*ro*normalize(vT)+(s.y*2.-1.)*ro*cross(normalize(vN),normalize(vT)));A=uK.x*s.z/.62;}' +
    'float l=metal(N,vP,A)+bowl(N,vP,A)*(uX==1?.10:uX==2?.6:1.);if(uX==2&&uK.z<.5)l+=mix(1.5,.9,smoothstep(.30,.35,vQ.y))*smoothstep(mix(.30,.62,smoothstep(.30,.35,vQ.y)),mix(.72,.95,smoothstep(.30,.35,vQ.y)),A)*smoothstep(.06,.10,vQ.y)*smoothstep(.62,.58,vQ.y)*smoothstep(.32,.26,vQ.x);if(uX==3){float p=(vQ.x-uK.w)/.1;l+=.46*(.45+.55*exp(-vQ.x*1.2))+1.4*exp(-p*p);}' +
    'l*=mix(.10,1.,vY);if(uX==2){l*=mix(.42,1.,smoothstep(.22,.55,A));float w=smoothstep(.45,.75,A),m=l*.60;m=m<.62?m:.62+.24*(1.-exp(-(m-.62)/.24));l=mix(l,m+.5*smoothstep(2.2,4.2,l),w);}if(uX==1){float d=length(vQ);l+=(smoothstep(.45,.75,A)*1.5*smoothstep(.82,.05,d)+.16*smoothstep(1.,.1,d)+3.2*exp(-d*d*46.))*uK.w;}if(uX==2)l+=.75*smoothstep(.90,1.04,A)*(1.-uK.z);float b=(vP.y-uB.x)/uB.y;l+=e+uB.z*exp(-b*b)*(.25+A);if(uB.w<5.)l+=1.1*exp(-(uB.w-vP.y)/.025);l*=1.-uV.y;l+=.7*exp(-fall*14.);o=vec4(ramp(tone(l)),1.);}';
  var VS_LINE = HEAD + EYE + SHADE + 'layout(location=0) in vec2 q;layout(location=1) in vec3 c;layout(location=2) in vec3 u;layout(location=3) in vec3 v;layout(location=4) in vec3 k;uniform vec2 uP;uniform float uZ;out float vD,vA,vS;' +   
    'vec3 at(float a){return k.y>.5&&k.y<1.5?c+u*a:c+u*sin(a*6.2831853)+v*cos(a*6.2831853);}' +
    'void main(){vec4 a=eye(at(q.x)),b=eye(at(q.x+.004));vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uP+1e-6);float w=k.y>1.5?1.-1.1*(k.y-2.):1.;a.xy+=vec2(-d.y,d.x)*q.y*uZ*w/uP*a.w*2.;gl_Position=a;vD=q.y;vS=q.x;vA=k.x*(k.y>.5&&k.y<1.5?mix(1.1,.25,q.x):.72+.28*sin(q.x*6.2831853+k.z));if(k.y>1.5)vA*=shade(length(u)*vec2(sin(q.x*6.2831853),cos(q.x*6.2831853)),2.-k.y);}';
  var FS_LINE = HEAD + 'in float vD,vA,vS;uniform float uH;out vec4 o;void main(){float d=abs(vD)*uH,i=exp(-d*d*1.6)+.09*exp(-d*.9);i=min(i*vA*1.7,1.);o=vec4(vec3(.9098,.7804,.4941)*i,i);}';
  var VS_NAME = HEAD + EYE + 'layout(location=0) in vec2 q;uniform mat3 uM;uniform vec3 uO;uniform float uS;out vec2 vU;void main(){vU=q;gl_Position=eye(uM*vec3(q*uS,0.)+uO);}';
  var FS_NAME = HEAD + GOLD + 'in vec2 vU;uniform sampler2D uA;uniform vec4 uK;uniform vec2 uD;out vec4 o;void main(){if(vU.y>0.)discard;float a=texture(uA,vec2(vU.x*.5+.5,-vU.y),-.8).a;float h=fract(sin(dot(floor(vU*115.),vec2(12.9898,78.233)))*43758.5453),q=.35*abs(vU.x)+.65*h;a*=smoothstep(q-.02,q+.04,uK.x*1.08-.04);float l=uK.y+.25*(1.-uK.x);o=vec4(ramp(l)*a,a);}';
  var VS_DUST = HEAD + EYE + 'layout(location=0) in vec4 p;layout(location=1) in vec2 k;uniform mat3 uM;uniform float uN,uZ;uniform float uF;out float vA,vB;void main(){float a=uN*(.05+.05*k.y)*(p.w>.5?1.:-1.);vec3 w=uM*vec3(p.x*cos(a)+p.z*sin(a),p.y+.03*sin(uN*.7+k.y*40.),p.z*cos(a)-p.x*sin(a));gl_Position=eye(w);float s=.5+.5*sin(uN*1.7+k.y*90.);vB=step(.9,k.x);vA=(.25+.75*s)*(.35+.65*k.x)*uF;gl_PointSize=uZ*(vB>.5?13.+8.*s:2.2+2.6*k.x*k.x)*(5.5/gl_Position.w);}';
  var FS_DUST = HEAD + 'in float vA,vB;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=length(d),i=vB>.5?exp(-r*r*60.)+.8*exp(-abs(d.x)*7.-d.y*d.y*900.)+.8*exp(-abs(d.y)*7.-d.x*d.x*900.)+.10*exp(-r*r*7.):exp(-r*r*3.5);i*=vA*smoothstep(1.,.8,r);i=min(i*1.15,1.);o=vec4(vec3(.9098,.7804,.4941)*i,i);}';
  var VS_SHEET = HEAD + EYE + 'layout(location=0) in vec2 q;uniform mat3 uM;uniform vec3 uO;out vec2 vU;void main(){vU=q*.95;gl_Position=eye(uM*vec3(vU,0.)+uO);}';
  var FS_SHEET = HEAD + SHADE + 'in vec2 vU;uniform vec4 uK;out vec4 o;void main(){float r=length(vU);if(r>.946)discard;if(uK.z>0.){float v=uK.z*(1.-smoothstep(.80,.946,r));o=vec4(vec3(.0510,.0392,.0314)*v,v);return;}float i=uK.x*(.55+.9*smoothstep(.45,.95,r)+.35*dot(vU,vec2(-.55,.6)));i=clamp(i*shade(vU,uK.y),0.,1.);o=vec4(vec3(.9098,.7804,.4941)*i,i);}';   
  var VS_GLOW = HEAD + EYE + 'layout(location=0) in vec2 q;uniform vec3 uO;uniform vec2 uS;out vec2 vU;void main(){vU=q;vec4 a=eye(uO);a.xy+=q*uS*uE.xy;gl_Position=a;}';
  var FS_GLOW = HEAD + 'in vec2 vU;uniform vec2 uK;out vec4 o;void main(){float r=length(vU),i=uK.y>3.5?uK.x*(.10+.62*pow(min(r,1.),7.)+.30*exp(-dot(vU-vec2(-.38,.46),vU-vec2(-.38,.46))*26.)+.20*exp(-r*r*5.))*smoothstep(1.,.965,r):uK.y>1.5?uK.x*(1.-pow(min(1.,abs(vU.x)/mix(uK.y-2.,1.,vU.y*.5+.5)),3.))*pow(clamp(.5-.5*vU.y,0.,1.),1.4)*smoothstep(-1.,-.8,vU.y):uK.y>.5?smoothstep(1.,.58,r)*uK.x:exp(-r*r*3.2)*smoothstep(1.,.6,r)*uK.x;i=clamp(i,0.,1.);o=vec4(vec3(.9098,.7804,.4941)*i,i);}';
  var N0 = 7000, SEAT = 'uniform vec4 uW[2],uV2;uniform vec4 uJ;vec3 seat(vec3 p,float t,out float lit){int b=p.z<0.?1:0;float j=abs(p.z)-1.,n=' + (N0 / 2).toFixed(1) + ',q=clamp((j+.5)/n,0.,1.),s=b==0?1.:-1.,a=j*2.39996323,z=1.-2.*q,r=sqrt(max(0.,1.-z*z)),an=a+t*.32*s,F=uJ.x;vec3 B=vec3(r*sin(an),z,r*cos(an))*(1.+.035*sin(t*1.1+z*5.+a));lit=mix(.30+.70*smoothstep(-.7,.9,B.z),1.,F);float ro=(1.-F)*2.4,c=cos(ro),d=sin(ro);vec3 D=vec3(p.x*c+p.y*d,p.y*c-p.x*d,.09);vec4 W=uW[b];return mix(W.xyz+B*W.w,uV2.xyz+D*uV2.w,F);}';
  var VS_GRAIN = HEAD + EYE + SEAT + 'layout(location=0) in vec4 p;layout(location=1) in vec4 k;uniform vec4 uF[13],uG[13],uT[13];uniform sampler2D uA;uniform mat3 uM;uniform vec3 uO;uniform float uQ,uZ,uN;out float vA;' +
    'void main(){int b=int(p.w+.5);vec4 F=uF[b],G=uG[b];float al=textureLod(uA,uT[b].xy+vec2(p.x,-p.y)*uT[b].zw,1.).z;al*=al*1.2;float e1=k.x*.30,e2=.68+.30*k.y;' +
    'float a=smoothstep(e1,.46+.10*k.z,uQ),c=smoothstep(.44+.12*k.w,e2,uQ);vec3 A=vec3(F.xy+p.xy*F.w,F.z+.05*F.w),B=vec3(G.xy+p.xy*G.w,G.z+.05*G.w);if(F.w<.012){A=vec3((k.wz-.5)*vec2(.72,.5),.10+.2*(k.y-.5));al=.2;}if(b==0&&uJ.y>.0){float li;vec3 s0=seat(p.xyz,uN,li);al=.62*li;if(uJ.y<1.5)A=s0;else B=s0;}' +
    'vec4 T=b==0?uG[1+int(k.z*11.99)]:G;float ta=atan(T.x,T.y),tr=max(length(T.xy),.2),s=b==0?k.w*.8:.25+.75*k.w;float r=mix(.10,tr*1.04,s)+(.5-k.y)*.10*(.3+s),an=ta-2.9*(1.-s)+(.62-uQ)*5.2*(1.2-.5*s);' +
    'vec3 C=vec3(sin(an)*r,cos(an)*r,(k.x-.5)*.34*(1.1-s)+.10+.10*sin(an*2.+uN));vec3 w=mix(mix(A,C,a),B,c);w.y-=.05*sin(3.14159*a)*(1.-c);w.xy+=.02*vec2(sin(uN*3.+k.x*40.),cos(uN*2.6+k.y*40.))*a*(1.-c);' +
    'float on=smoothstep(e1-.01,e1+.02,uQ)*(1.-smoothstep(e2,e2+.03,uQ));vA=on*mix(.24+.80*al,.24+.50*k.z*k.z,a*(1.-c));gl_Position=eye(uM*w+uO);gl_PointSize=uZ*(1.15+1.0*k.w*k.w)*(5.5/gl_Position.w);if(on<.01)gl_Position=vec4(9.,9.,9.,1.);}';
  var FS_GRAIN = HEAD + 'in float vA;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float i=min(min(vA,1.)*(1.-r)*(1.+.35*(1.-r)),1.);o=vec4(vec3(.9098,.7804,.4941)*i,i);}';
  var VS_MOTE = HEAD + EYE + 'layout(location=0) in vec2 A;layout(location=1) in vec2 B;uniform mat3 uM;uniform vec3 uO;uniform float uQ,uZ;uniform vec2 uF;out float vA;float h(float s){return fract(sin(float(gl_VertexID)*s)*43758.5453);}' +
    'void main(){float a=h(12.9898),b=h(78.233),c=h(39.425),d=h(93.989),e=smoothstep(.32*a,.68+.32*a,uQ),m=sin(3.14159265*e),t=mix(A.x,B.x,e)+m*(.16*(b-.5)+.05*sin(a*40.)),r=mix(A.y,B.y,e)+m*(.10*(c-.5)-.022);' +
    'vec3 w=vec3(sin(t)*r,-cos(t)*r,m*.10*(d-.3));vA=smoothstep(0.,.10,uQ)*(1.-smoothstep(.86,1.,uQ))*mix(1.,.30+.70*d*d,m)*mix(uF.x,uF.y,e);gl_Position=eye(uM*w+uO);gl_PointSize=uZ*(1.05+.95*c*c)*(5.5/gl_Position.w);if(vA<.012)gl_Position=vec4(9.,9.,9.,1.);}';
  var VS_SEED = HEAD + EYE + SEAT + 'layout(location=0) in vec4 p;uniform mat3 uM;uniform vec3 uO;uniform float uN,uZ,uG,uF;out float vA;void main(){float li;vec3 P=seat(p.xyz,uN,li);float f=float(gl_VertexID),h=fract(sin(f*12.9898)*43758.5453),h2=fract(sin(f*78.233)*24634.6345);' +
    'float g=smoothstep(h*.45,.55+h*.45,uG),a=h2*6.2831853+(1.-g)*4.;vec3 S=vec3(sin(a)*(.10+.34*g),-1.02+.5*g,.32+cos(a)*(.10+.34*g));vec3 w=mix(S,P,g*g);vA=uF*li*(.34+.66*h2*h2)*smoothstep(0.,.25,uG-h*.4);gl_Position=eye(uM*w+uO);gl_PointSize=uZ*(1.25+1.0*h*h)*(5.5/gl_Position.w);if(vA<.01)gl_Position=vec4(9.,9.,9.,1.);}';
  mountMettamer.holo = function (cv, base, done) {
    var gl = LOOK.gl(cv); var none = !gl; if (none) gl = new Proxy({}, { get: function () { return function () { return 1; }; } });   
    var P = {}, lost = false;   
    function prog(name, v, f) {
      P[name] = none ? { p: 1, u: {} } : LOOK.program(gl, name, v, f);
    }
    prog('metal', VS, FS_METAL); prog('spiral', SPIRAL, FS_METAL); prog('line', VS_LINE, FS_LINE); prog('name', VS_NAME, FS_NAME); prog('dust', VS_DUST, FS_DUST); prog('glow', VS_GLOW, FS_GLOW); prog('sheet', VS_SHEET, FS_SHEET); prog('grain', VS_GRAIN, FS_GRAIN); prog('skin', VS_SKIN, FS_SKIN); prog('seed', VS_SEED, FS_GRAIN); prog('mote', VS_MOTE, FS_GRAIN);
    function buffer(data, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind || gl.ARRAY_BUFFER, b); gl.bufferData(kind || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
    function strip(nr, na, wrapA) { var I = [], i, j, k; for (i = 0; i < nr - 1; i++) for (j = 0; j < na; j++) { k = wrapA ? (j + 1) % na : j + 1; I.push(i * na + j, (i + 1) * na + j, (i + 1) * na + k, i * na + j, (i + 1) * na + k, i * na + k); } return new Uint16Array(I); }
    function lathe(prof, na, o) {   
      na++; var V = [], nr = prof.length, i, j, len = 0; for (i = 0; i < nr; i++) {
        var a = prof[Math.max(0, i - 1)], b = prof[Math.min(nr - 1, i + 1)], dr = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dr, dz) || 1, nR = -dz / l, nZ = dr / l; if (i) len += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]);
        if (prof[i][2]) { nR = prof[i][2]; nZ = prof[i][3]; }
        for (j = 0; j < na; j++) { var t = j / (na - 1) * TAU, s = Math.sin(t), c = Math.cos(t); V.push(prof[i][0] * s, prof[i][0] * c, prof[i][1], nR * s, nR * c, nZ, j / (na - 1) * (o.rep || 4), len * (o.den || 2), i < (o.flat || 0) ? 1 : 0); }
      }
      var va = gl.createVertexArray(), I = strip(nr, na - 1); I = []; for (i = 0; i < nr - 1; i++) for (j = 0; j < na - 1; j++) I.push(i * na + j, (i + 1) * na + j, (i + 1) * na + j + 1, i * na + j, (i + 1) * na + j + 1, i * na + j + 1);
      gl.bindVertexArray(va); buffer(new Float32Array(V)); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 36, q[2]); }); buffer(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { va: va, n: I.length };
    }
    function body(p, R, thick) { var q = p.map(function (v) { return [v[0], v[1]]; }), z = q[q.length - 1][1]; return q.concat([[1.0, z, .7, .7], [1.004, z * .5, 1, 0.001], [1.004, -thick * .8, 1, 0.001], [.985, -thick, .7, -.7], [.5, -thick, 0.001, -1]]); }
    var coin = lathe(body(COIN.map(function (v) { return [v[0], v[1] / .15]; }), 1, .28), 56, { flat: COIN.length, rep: 3, den: 1.2 }), heart = lathe(body(HEART.map(function (v) { return [v[0], v[1] / .452]; }), 1, .19), 110, { flat: HEART.length, rep: 9, den: 1.6 });
    var bowl = lathe(BOWL, 110, { flat: BOWL.length });
    function skin(p, n, a, I, k) { var va = gl.createVertexArray(); gl.bindVertexArray(va); [p, n, a].forEach(function (q, i) { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, q.t, q.t !== gl.FLOAT, q.s, q.o); }); buffer(I, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { va: va, n: I.length, t: I.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, k: k }; }
    function shell(P, sub, na) {   
      var V = [], I = [], L_ = [], i, j, k; P.forEach(function (q, i) { if (i) for (k = 1; k < sub; k++) L_.push([0, 1].map(function (c) { return mix(P[i - 1][c], q[c], k / sub); })); L_.push(q); }); var nr = L_.length, len = [0]; for (i = 1; i < nr; i++) len.push(len[i - 1] + Math.hypot(L_[i][0] - L_[i - 1][0], L_[i][1] - L_[i - 1][1]));
      for (j = 0; j <= na; j++) for (i = 0; i < nr; i++) { var f = j / na * TAU, q = L_[i], a = L_[Math.max(0, i - 1)], b = L_[Math.min(nr - 1, i + 1)], dr = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dr, dz) || 1; V.push(q[0] * Math.sin(f), -q[0] * Math.cos(f), q[1], -dz / l * Math.sin(f), dz / l * Math.cos(f), dr / l, j / na * 10, len[i] * 1.7, 0); if (i && j) { k = j * nr + i; I.push(k - nr - 1, k - 1, k, k - nr - 1, k, k - nr); } }
      var B = buffer(new Float32Array(V)); return skin({ b: B, t: gl.FLOAT, s: 36, o: 0 }, { b: B, t: gl.FLOAT, s: 36, o: 12 }, { b: B, t: gl.FLOAT, s: 36, o: 24 }, new Uint16Array(I), 1);
    }
    var hull = shell(TURNED, 3, 160), cup = lathe([[.80, .004], [.99, .006], [1.04, .05], [1.08, .075], [1.13, .080], [1.18, .05], [1.21, -.04]], 40, { rep: 3, den: 1 });
    var RIM = []; for (var i = 0; i < 14; i++) { var a0 = PI * (i / 13); RIM.push([.962 - .019 * Math.cos(a0), .034 * Math.sin(a0)]); } RIM.push([.982, -.045], [.962, -.052], [.942, -.045], [.943, 0]); RIM = [[.922, -.05], [.921, -.004], [.924, .005], [.929, .008], [.934, .005], [.937, -.008], [.943, -.008]].concat(RIM);
    var rim = lathe(RIM, 150, { rep: 14, den: 2.4 });
    var needle = (function () { var V = [], n = 14, i, u, w; function row(a, b, c, d) { V.push(a, b, c, d); } for (i = 0; i < n; i++) { u = i / (n - 1); w = .016 * (u < .3 ? .45 + .55 * u / .3 : Math.pow(Math.max(0, (1.02 - u) / .72), .8)); row([w, u, 0], [0, u, w], [-w, u, 0], [0, u, -w * .6]); }
      var F = [], f = function (a, b, c, nx, nz) { [a, b, c].forEach(function (p) { F.push(p[0], p[1], p[2], nx, 0, nz, p[1] * 2, p[0] * 9, 0); }); }, q = .7071; for (i = 0; i < n - 1; i++) [[0, 1, q, q], [1, 2, -q, q]].forEach(function (s) { var A = V[i * 4 + s[0]], B = V[i * 4 + s[1]], C = V[i * 4 + 4 + s[0]], D = V[i * 4 + 4 + s[1]]; f(A, B, D, s[2], s[3]); f(A, D, C, s[2], s[3]); });
      var va = gl.createVertexArray(); gl.bindVertexArray(va); buffer(new Float32Array(F)); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(function (q) { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 36, q[2]); }); gl.bindVertexArray(null); return { va: va, n: F.length / 9, plain: true }; })();
    var spiral = (function () { var NT = 420, NV = 9, V = [], i, j; for (i = 0; i < NT; i++) for (j = 0; j < NV; j++) V.push(i / (NT - 1), j / (NV - 1) * PI * 1.4 - PI * .2); var I = []; for (i = 0; i < NT - 1; i++) for (j = 0; j < NV - 1; j++) I.push(i * NV + j, (i + 1) * NV + j, (i + 1) * NV + j + 1, i * NV + j, (i + 1) * NV + j + 1, i * NV + j + 1); var va = gl.createVertexArray(); gl.bindVertexArray(va); buffer(new Float32Array(V)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); buffer(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { va: va, n: I.length }; })();
    var NL = 120, SEG = 128, inst = new Float32Array(NL * 12), ib, lines = gl.createVertexArray(); (function () { var V = [], i; for (i = 0; i <= SEG; i++) V.push(i / SEG, -1, i / SEG, 1); gl.bindVertexArray(lines); buffer(new Float32Array(V)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); for (i = 0; i < 4; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 3, gl.FLOAT, false, 48, i * 12); gl.vertexAttribDivisor(1 + i, 1); } gl.bindVertexArray(null); })();
    var quad = gl.createVertexArray(); gl.bindVertexArray(quad); buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.bindVertexArray(null);
    var ND = 240, dust = gl.createVertexArray(); (function () { var V = [], s = 7, i; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (i = 0; i < ND; i++) { var a = r() * TAU, q = r() < .7 ? 1.0 + Math.pow(r(), 2) * .75 : .25 + r() * .8, y = q * Math.cos(a); V.push(q * Math.sin(a), y * (y < 0 ? 1.05 : .9) + .05, (r() - .5) * 1.3, r(), r(), r()); } gl.bindVertexArray(dust); buffer(new Float32Array(V)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.bindVertexArray(null); })();
    function points(V, n) { var va = gl.createVertexArray(); gl.bindVertexArray(va); buffer(new Float32Array(V)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindVertexArray(null); return { va: va, n: n }; }
    var rnd = (function () { var q = 11; return function () { q = (q * 16807) % 2147483647; return q / 2147483647; }; })();
    function light_(x, y) { var q = Math.hypot(x, y - .5), w = Math.hypot(x, y + .5); return q < .5 ? false : w < .5 ? true : x > 0; }   
    var grain = (function () { var V = [], b, i, n = 0, k = [0, 0]; for (b = 0; b < 13; b++) for (i = 0; i < (b ? 1500 : N0); i++) { var a = b ? rnd() * TAU : i * 2.39996323, r = Math.sqrt(b ? rnd() : (i + .5) / N0), x = r * Math.sin(a), y = r * Math.cos(a), h = b ? 0 : light_(x / .89, y / .89) ? 1 : 0; V.push(x, y, b ? 0 : h ? -(++k[1]) : ++k[0], b, rnd(), rnd(), rnd(), rnd()); n++; } return points(V, n); })();
    var PL = mountMettamer.play, plays = {}, RELIEF = {}; function figure(n) {   
      if (!P.play) prog('play', HEAD + EYE + PL.VS, FS_GRAIN); if (plays[n]) return plays[n]; var va = gl.createVertexArray(); gl.bindVertexArray(va); buffer(PL.figure(+n)); [0, 1, 2].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); }); gl.bindVertexArray(null); return plays[n] = va;
    }
    function tex(src, o) { return LOOK.texture(gl, src, o); }
    function filters(t, o) { return LOOK.filters(gl, t, o); }
    var WORDS = { title: '', top: ['', ''], low: ['', ''] }, LANG = '', BLANK = new Uint8Array(1638400), gone_ = false, T = {}, NAMES = {}, WIDE = {}, ready = false;
    function pack(img) {   
      var raw = gl.createTexture(), t = gl.createTexture(), W_ = img.width / 3, H_ = img.height, F = gl.createFramebuffer(), p; gl.bindTexture(gl.TEXTURE_2D, raw); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W_, H_, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      prog('pack', HEAD + 'layout(location=0) in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}', HEAD + 'uniform sampler2D uA;uniform int uW;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(texelFetch(uA,p,0).r,texelFetch(uA,p+ivec2(uW,0),0).r,texelFetch(uA,p+ivec2(2*uW,0),0).r,1.);}'); p = P.pack;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, raw); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, W_, H_); gl.useProgram(p.p); gl.uniform1i(p.u.uA, 0); gl.uniform1i(p.u.uW, W_); gl.bindVertexArray(quad); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); gl.bindVertexArray(null);
      gl.readPixels(0, 768, 640, 640, gl.RGBA, gl.UNSIGNED_BYTE, BLANK); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(F); gl.deleteTexture(raw); gl.bindTexture(gl.TEXTURE_2D, t); return filters(t, { mip: 1 });
    }
    function names(list) {   
      list.forEach(function (m) {
        var c = paper(1280, 640), wide = letters(c.getContext('2d'), 640, m[1]); if (NAMES[m[0]]) gl.deleteTexture(NAMES[m[0]]); NAMES[m[0]] = tex(c, { mip: 1, pre: 1 }); WIDE[m[0]] = wide; TEXT[m[0]] = m[1]; if (MOTES[m[0]]) gl.deleteBuffer(MOTES[m[0]]); delete MOTES[m[0]];
        if (m[2] === 'inner') free = Math.max(free, wide * 180 / PI + 6);
      });
    }
    var TEXT = {}, MOTES = {}, free = 40;   
    function letters(x, u, word) {   
      var R = .775, fs = .165; x.translate(u, 0); x.font = '700 ' + fs * u + 'px ' + LETTER; x.textAlign = 'center'; x.fillStyle = '#fff';
      var g = word.split(''), w = g.map(function (q) { return x.measureText(q).width / u * 1.07; }), p = -w.reduce(function (a, b) { return a + b; }, 0) / 2, cap = fs * .32, k = Math.min(1, 1.08 * R / -p); if (k < 1) { fs *= k; cap *= k; p *= k; w = w.map(function (q) { return q * k; }); x.font = '700 ' + fs * u + 'px ' + LETTER; }
      g.forEach(function (q, i) { var th = (p + w[i] / 2) / R; p += w[i]; x.save(); x.rotate(-th); x.fillText(q, 0, (R + cap) * u); x.restore(); }); return p / R;
    }
    function motes(n) {   
      if (MOTES[n]) return MOTES[n]; var U_ = 256, c = document.createElement('canvas'), x, a, P_ = [], Q_ = [], i, j; c.width = U_ * 2; c.height = U_; x = c.getContext('2d', { willReadFrequently: true }); speak(x, ''); letters(x, U_, TEXT[n]); a = x.getImageData(0, 0, U_ * 2, U_).data;
      for (i = 0; i < U_ * U_ * 2; i++) if (a[i * 4 + 3] > 110) P_.push(i); for (j = 0; j < NM; j++) { i = P_[Math.floor(rnd() * P_.length)] || 0; var X = (i % (U_ * 2) + rnd()) / U_ - 1, Y = (Math.floor(i / (U_ * 2)) + rnd()) / U_; Q_.push([Math.atan2(X, Y), Math.hypot(X, Y)]); }
      Q_.sort(function (l, r) { return l[0] - r[0]; }); a = new Float32Array(NM * 2); Q_.forEach(function (q, i) { a.set(q, i * 2); }); gl.bindVertexArray(null); return MOTES[n] = buffer(a);
    }
    var pair = gl.createVertexArray(); function between_(a, b) { a = motes(a); b = motes(b); gl.bindVertexArray(pair); [a, b].forEach(function (q, i) { gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 8, 0); }); gl.bindVertexArray(null); }
    function paper(w_, h_, l_) { var c = document.createElement('canvas'); c.width = w_; c.height = h_; c.lang = l_ || ''; speak(c.getContext('2d'), l_); return c; }
    function speak(x, l_) { try { x.lang = l_ || ''; } catch (e) {} }   
    function lines_() { return [[WORDS.top[0], -.195, .425, .350, 1.08], [WORDS.top[1], -.265, .205, .208, 1.2], [WORDS.low[0], .215, -.43, .385, 1.1], [WORDS.low[1], .19, -.655, .222, .98]]; }
    function setLine(x, l, f) { x.font = '700 ' + l[3] * f + 'px ' + LETTER; var w_ = x.measureText(l[0]).width; if (w_ > l[4] * f) x.font = '700 ' + l[3] * f * l[4] * f / w_ + 'px ' + LETTER; }
    function soft(a, W_, H_, s) {   
      var r = Math.max(1, Math.round(Math.sqrt(s * s * 4 + 1) / 2 - .5)), n = 2 * r + 1, b = new Float32Array(a), c = new Float32Array(a.length), t, i, j, q, p;
      for (p = 0; p < 6; p++) { var along = p % 2, M_ = along ? H_ : W_, O_ = along ? W_ : H_, d = along ? W_ : 1, e = along ? 1 : W_; for (j = 0; j < O_; j++) { q = 0; var o = j * e; for (i = -r; i <= r; i++) q += b[o + Math.min(M_ - 1, Math.max(0, i)) * d]; for (i = 0; i < M_; i++) { c[o + i * d] = q / n; q += b[o + Math.min(M_ - 1, i + r + 1) * d] - b[o + Math.max(0, i - r) * d]; } } t = b; b = c; c = t; }
      return b;
    }
    function mint() {   
      var U_ = 640, PX = .0014520, f = .40228 / PX, out = new Uint8Array(BLANK), L4 = lines_();
      [[L4.slice(0, 2), 40, 330, 1], [L4.slice(2), 320, 580, 0]].forEach(function (g) {
        var y0 = g[1], H_ = g[2] - y0, gold = g[3], N = U_ * H_, c = paper(U_ * 2, H_ * 2, LANG), x = c.getContext('2d', { willReadFrequently: true }), i, j; x.textAlign = 'center'; x.fillStyle = '#fff';
        g[0].forEach(function (l) { setLine(x, l, f * 2); x.fillText(l[0], (320 + l[1] * f) * 2, (320 - l[2] * f - y0) * 2); });
        var a = x.getImageData(0, 0, U_ * 2, H_ * 2).data, W2 = U_ * 2, D = new Float32Array(W2 * H_ * 2), m = new Float32Array(N), K = new Float32Array(N), Z = new Float32Array(N), bev = (gold ? .007 : .005) / PX * 2;
        for (i = 0; i < D.length; i++) D[i] = a[i * 4 + 3] > 127 ? 99 : 0;
        for (i = W2 + 1; i < D.length; i++) if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W2] + 1, D[i - W2 - 1] + 1.414, D[i - W2 + 1] + 1.414); for (i = D.length - W2 - 2; i > 0; i--) if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W2] + 1, D[i + W2 + 1] + 1.414, D[i + W2 - 1] + 1.414);
        for (j = 0; j < H_ * 2; j++) for (i = 0; i < W2; i++) { var k = Math.min(1, D[j * W2 + i] / bev), o = (j >> 1) * U_ + (i >> 1); K[o] += k * (2 - k) / 4; m[o] += a[(j * W2 + i) * 4 + 3] / 1020; }
        var h = gold ? .0201 : -.01205; for (i = 0; i < N; i++) Z[i] = K[i] * h;
        var nx = new Float32Array(N), ny = new Float32Array(N); for (i = 0; i < N; i++) { var p = (y0 * U_ + i) * 4, sx = BLANK[p] / 127.5 - 1, sy = BLANK[p + 1] / 127.5 - 1, sz = Math.sqrt(Math.max(.02, 1 - sx * sx - sy * sy)); nx[i] = sx / sz; ny[i] = sy / sz; }
        var bx = soft(nx, U_, H_, 20.7), by = soft(ny, U_, H_, 20.7), halo = soft(m, U_, H_, 6.9), flat = soft(m, U_, H_, 15.2), calm = soft(m, U_, H_, 1.3), Q = [.004, .012, .035].map(function (q) { return [soft(Z, U_, H_, q / PX), q * .55]; });
        for (j = 1; j < H_ - 1; j++) for (i = 1; i < U_ - 1; i++) {
          o = j * U_ + i; var fl = Math.min(1, flat[o] * 3); if (fl < .004) continue; p = (y0 * U_ + o) * 4; var ha = Math.min(1, halo[o] * 2.2), M = m[o], A0 = BLANK[p + 2] / 255; A0 *= A0 * 1.2;
          var X = nx[o] * (1 - fl) + bx[o] * fl - (Z[o + 1] - Z[o - 1]) / 2 / PX, Y = ny[o] * (1 - fl) + by[o] * fl + (Z[o + U_] - Z[o - U_]) / 2 / PX, l = Math.sqrt(X * X + Y * Y + 1), g_, c_;
          var cl = 1 - .75 * Math.min(1, calm[o]), lo = Q.map(function (q) { return Math.max(-1, Math.min(1, (q[0][o] - Z[o]) / q[1])) * cl; }), hol = 1 - .85 * Math.min(1, Math.max(lo[0], 0) * .8 + Math.max(lo[1], 0) + Math.max(lo[2], 0) * .8), up = .646 * .55 * (Math.max(-lo[0], 0) * .6 + Math.max(-lo[1], 0) * .6 + Math.max(-lo[2], 0) * .3) * (1 - .6 * calm[o]);
          if (gold) { c_ = Math.min(1.35, 1.4 * hol); g_ = A0 * (1 - .55 * ha) * hol * (1 - M) + c_ * .788 * M + up * M; } else { c_ = Math.max(.03, .16 * hol); g_ = A0 * hol * (1 - M) + c_ * (.142 + up) * M; }
          out[p] = (X / l * .5 + .5) * 255 + .5; out[p + 1] = (Y / l * .5 + .5) * 255 + .5; out[p + 2] = Math.sqrt(Math.min(1.2, g_) / 1.2) * 255 + .5;
        }
      });
      gl.bindTexture(gl.TEXTURE_2D, T.atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 768, U_, U_, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D);
    }
    function flatWords(x, k, one_) {   
      build(); x.textAlign = 'center';
      function write(t, size, at) {   
        var fs = 50, w_ = t.split('').map(function (q) { x.font = '700 ' + fs + 'px ' + LETTER; return x.measureText(q).width; }), all = w_.reduce(function (a, b) { return a + b; }, 0) + (size[2] || 0) * fs * (t.length - 1), s = Math.min(size[0] / fs, size[1] / (all || 1)), p = -all / 2;
        t.split('').forEach(function (q, i) { var d = (p + w_[i] / 2) * s; p += w_[i] + (size[2] || 0) * fs; var o = project(at(d, 0)), a = project(at(d + .01, 0)), b = project(at(d, .01)), e = s * 100 * k; x.setTransform((a[0] - o[0]) * e, (a[1] - o[1]) * e, (o[0] - b[0]) * e, (o[1] - b[1]) * e, o[0] * k, o[1] * k); x.fillText(q, 0, 0); });
      }
      speak(x, LANG); if (cur.words) lines_().forEach(function (l, i) { var f = cur.h * .89, m = middle(); x.fillStyle = i < 2 ? '#DFBF79' : '#1a130c'; write(l[0], [l[3] * f, l[4] * f], function (d, e) { return inDisc([m[0] + l[1] * f + d, m[1] + l[2] * f + e, m[2] + .05]); }); });
      speak(x, ''); if (one_ && st) { x.fillStyle = '#E8C77E'; var R_ = st === 'inner' ? .785 : .852; write(one_, [.165, 2.16 * .775, .045], function (d, e) { var a = d / R_, r = R_ - e; return inDisc([Math.sin(a) * r, -.02 - UP * .225 - Math.cos(a) * r, .225]); }); }   
      function skinAt(a, v, r) {   
        var y, z, lo = -1.39, hi = -.3, i; if (r) y = -Math.sqrt(r * r - a * a); else for (i = 0; i < 24; i++) { y = (lo + hi) / 2; z = .75 - Math.hypot(a, y); if ((y + 1.4) * .559 + (z + .72) * .829 > v) hi = y; else lo = y; } if (r) z = (v - (y + 1.4) * .559) / .829 - .72; return plus(on(M.base, [a * cur.bs, y * cur.bs, z * cur.bs]), M.bo); }
      [[WORDS.top, -1], [WORDS.low, 1]].forEach(function (q) {
        var m = q[1]; x.fillStyle = (m < 0 ? st === 'inner' : st === 'outer') ? '#120e0a' : '#DFBF79';
        [[q[0][0], .232, m < 0 ? .560 : .590, m < 0 ? -.164 : -.172], [q[0][1], .162, m < 0 ? .565 : .590, m < 0 ? -.280 : -.290]].forEach(function (l) { var c = Math.cos(m * .165), s = Math.sin(m * .165); write(l[0], [l[1], .98], function (d, e) { return skinAt(l[2] * m + d * c - e * s, l[3] + d * s + e * c, 1.462); }); });
      });
      x.fillStyle = '#120d0a'; write(WORDS.title, [.184, 1.5, .16], function (d, e) { var f = d / 1.185, t = -f * .55; return skinAt(1.185 * Math.sin(f) - e * Math.sin(t) * 1, .372 + .559 * 1.185 * (1 - Math.cos(f)) + e, 0); });
      x.setTransform(1, 0, 0, 1, 0, 0);
    }
    var onF = [0, 0], chosen = '', BAND = null, sel = [0, 0], alive = 0;
    function band() {   
      var k = 1792, K = k / PAGE.w, c = paper(k, Math.round(PAGE.h * K)), x = c.getContext('2d'), r = 1.462, R_ = .559 * r; x.fillStyle = '#000'; x.fillRect(0, 0, k, c.height); x.setTransform(K, 0, 0, -K, k / 2, PAGE.top * K); x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
      [WORDS.top.concat(-1), WORDS.low.concat(1)].forEach(function (q) {
        var m = q[2]; function field(d) { var i, a0 = (.030 + d) / r, a1 = 1.14 - d, h0 = -.440 + d, h1 = -.050 - d, c = .052, P = [], z = function (f, h) { return [m * r * Math.sin(f), h + R_ * (1 - Math.cos(f))]; }; x.beginPath();   
          [[a1, h0, PI, PI / 2], [a1, h1, -PI / 2, -PI], [a0, h1, 0, -PI / 2], [a0, h0, PI / 2, 0]].forEach(function (k) { var j, l = P[P.length - 1]; for (j = 0; j <= 6; j++) { var t = k[2] + (k[3] - k[2]) * j / 6, p = [k[0] + Math.cos(t) * c / r, k[1] + Math.sin(t) * c]; if (!j && l) for (i = 1; i < 12; i++) P.push([mix(l[0], p[0], i / 12), mix(l[1], p[1], i / 12)]); P.push(p); } }); var l = P[P.length - 1], p0 = P[0]; for (i = 1; i < 12; i++) P.push([mix(l[0], p0[0], i / 12), mix(l[1], p0[1], i / 12)]); P.forEach(function (p) { x.lineTo.apply(x, z(p[0], p[1])); }); x.closePath(); }
        field(0); x.fillStyle = '#0000ff'; x.fill(); field(.012); x.lineWidth = .010; x.strokeStyle = '#b00000'; x.stroke();
        function say(t, size, a, b) { x.save(); x.translate(a * m, b); x.scale(1, -1); x.rotate(-m * .165); x.font = '700 ' + size * 100 + 'px ' + LETTER; x.font = '700 ' + size * 100 * Math.min(1, 98 / (x.measureText(t).width || 1)) + 'px ' + LETTER; x.scale(.01, .01); x.textAlign = 'center'; x.fillStyle = '#ff0000'; x.fillText(t, 0, 0); x.restore(); }
        say(q[0], .232, m < 0 ? .560 : .590, m < 0 ? -.164 : -.172); say(q[1], .162, m < 0 ? .565 : .590, m < 0 ? -.280 : -.290);   
      });
      var t = WORDS.title.split(''), fs = 18.4, w, p; x.font = '700 ' + fs + 'px ' + LETTER; fs *= Math.min(1, 150 / (x.measureText(WORDS.title).width + t.length * fs * .16 || 1)); x.font = '700 ' + fs + 'px ' + LETTER; w = t.map(function (q) { return x.measureText(q).width + fs * .16; }); p = -(w.reduce(function (a, b) { return a + b; }, 0) - fs * .16) / 2;
      t.forEach(function (q, i) { var f = (p + w[i] / 2) * .01 / 1.185, a = 1.185 * Math.sin(f), y = .372 + .559 * 1.185 * (1 - Math.cos(f)); x.save(); x.translate(a, y); x.rotate(f * .55); x.scale(.01, -.01); x.textAlign = 'center'; x.fillStyle = '#00ff00'; x.fillText(q, -fs * .08, 0); x.restore(); p += w[i]; }); if (BAND) gl.deleteTexture(BAND); BAND = tex(c, { mip: 1 });
    }
    var st = '', cur = {}, from = {}, to = {}, u = 1, DUR = 1.45, clock = 0, form = 0, surge = -1, awake = {}, pick = null, glow = {}, wonSet = {};
    function target(s) { var q = L[s], o = {}; ['h', 'zh', 'g0', 'g1', 'half', 'cy', 'by', 'bs', 'words', 'k'].forEach(function (k) { o[k] = q[k]; }); if (s === '') { o.g0 = from.g0 && from.g0 < 2 ? from.g0 : .75; o.g1 = o.g0 + .001; } [[IN4, 'r4', 'c4', 'z4'], [OUT8, 'r8', 'c8', 'z8']].forEach(function (k) { Object.keys(k[0]).forEach(function (n) { o['a' + n] = k[0][n] + q.turn + (k[0] === IN4 && q.t4 || 0); o['r' + n] = q[k[1]]; o['c' + n] = q[k[2]]; o['z' + n] = q[k[3]]; }); }); o.n4 = s === 'inner' ? 1 : 0; o.n8 = s === 'outer' ? 1 : 0; return o; }
    cur = target(''); cur.g0 = 9; var BORN = 5.2, bt = 0, seat = [0, 0, .20, .40], twins = [0, 0, 0, 0, 0, 0, 0, 0], mode0 = 0, flat0 = 0, W0 = new Float32Array(8);
    function born() { var D = ease((bt - 1.9) / 1.3), R = mix(.40, .30, D), dx = .325 * D; W0.set([-dx, 0, .20 + .05 * D, R, dx, 0, .20 + .05 * D, R]); return W0; }
    function laid() { return ease((bt - 3.25) / 1.25); }
    var DUST = 2.0, FROM = new Float32Array(52), TO = new Float32Array(52), next = null, orb = { inner: 0, outer: 0 }, turnOf = { inner: 0, outer: 0 }, ride = null, lit = {}, one = null, ev = 9, wordN = null, fire = {}, sg = 0, hg = 0, pq = 1, loose = 1, show = null, air = [], flash = {};
    var tale = { n: null, v: 0, ask: null, old: null, q: 1, f: 1 };
    function say(n, now) { tale.ask = n = n ? String(n) : null; if (now) { tale.n = n; tale.v = n ? 1 : 0; tale.old = null; tale.q = 1; } }
    function telling(dt, there) {
      var asked = tale.ask && !shown && u > .9 && ringOf(tale.ask) === st ? tale.ask : null, want = there ? one : asked;
      if (tale.q < 1) { tale.q = Math.min(1, tale.q + dt / TURN); if (!want) tale.f = Math.max(0, tale.f - dt * 7); if (tale.q === 1) { tale.old = null; tale.v = tale.f; } return; }   
      if (want && want !== tale.n && want === asked && NAMES[want]) { tale.old = tale.v > .3 ? tale.n : null; tale.n = want; tale.v = tale.f = 1; tale.q = 0; between_(tale.old || want, want); return; }
      if (want && tale.v < .02) tale.n = want; var up = want && want === tale.n; tale.v += ((up ? 1 : 0) - tale.v) * Math.min(1, dt * (up ? 3.4 : 15)); if (!up && tale.v < .01) { tale.n = null; tale.v = 0; }
    }
    function ringOf(n) { return IN4[n] !== undefined ? 'inner' : 'outer'; }
    function level_(s) { cur = target(s); if (s === '') cur.g0 = 9; }
    function set(A) { var i = 0, m = middle(); A.set([m[0], m[1], m[2], cur.h], 0); ORDER.forEach(function (n) { var q = spot(n); i += 4; A.set([q[0], q[1], q[2], big(n)], i); }); }
    function lv() { return cur.n4 ? 'inner' : cur.n8 ? 'outer' : ''; }
    function big(n) { var l = lit[n] || 0, k = ringOf(n), v = lv(), c = cur['c' + n]; return v === k ? c * mix(1, .58, sg * (1 - l)) * (1 + .32 * l) : v ? c * (1 - Math.max(sg, hg)) * (v === 'inner' && real3d() ? ss(1.5, 9, Math.abs(foot(n))) : 1) : c; }   
    var ORDER = Object.keys(IN4).concat(Object.keys(OUT8));
    function go(s, now) {
      if (s === st && !now) return; if (now) { say(null, true); st = s; level_(s); u = 1; next = null; one = ride = shown = null; lit = {}; orb.inner = orb.outer = turnOf.inner = turnOf.outer = 0; sg = hg = 0; pq = loose = 1; chosen = s; onF[0] = s === 'inner' ? 1 : 0; onF[1] = s === 'outer' ? 1 : 0; return; }
      if (next === null || u > .5) { set(FROM); mode0 = st === '' ? 1 : s === '' ? 2 : 0; flat0 = st === '' ? laid() : 0; if (st === '') born(); else W0.set([0, 0, .20, .40, 0, 0, .20, .40]); u = 0; surge = 0; } st = s; next = s; one = null; ride = null; chosen = s;
      var keep = cur, l_ = lit; if (u < .5 && !shown) { keep.orb = { inner: orb.inner, outer: orb.outer }; keep.roll = { inner: turnOf.inner, outer: turnOf.outer }; } else if (shown) keep = shown; lit = {}; level_(s); orb.inner = orb.outer = 0; turnOf.inner = turnOf.outer = 0; var s0 = sg, h0 = hg; sg = hg = 0; set(TO); sg = s0; hg = h0; if (u < .5) { shown = keep; lit = l_; }
    }
    var turnNo = 0, haste = 1, shown = null;   
    function light(n, quick) {   
      n = n ? String(n) : null; if (n === one) return; one = n; ev = 9; if (!n) return; var k = ringOf(n), a = cur['a' + n] + orb[k], d = ((180 - a) % 360 + 540) % 360 - 180; turnNo++; ride = { k: k, a: orb[k], d: d, t: 0, T: quick ? .01 : (.75 + Math.abs(d) / 150) / haste, r: turnOf[k] };
    }
    function step(dt) {
      clock += dt; [st === 'inner', st === 'outer'].forEach(function (q, i) { onF[i] += Math.max(-dt * 1.9, Math.min(dt * 1.9, (q ? 1 : 0) - onF[i])); }); if (st === '' && u === 1 && form > .35 && bt < BORN) bt = Math.min(BORN, bt + dt); if (form < 1) form = Math.min(1, form + dt / 1.7); if (surge >= 0) { surge += dt / DUST; if (surge > 1.25) surge = -1; }
      if (u < 1) { u = Math.min(1, u + dt / DUST * haste); if (u >= .5 && shown) { if (st === '') bt = 1.35; shown = null; lit = {}; sg = hg = 0; pq = loose = 1; } if (u === 1) next = null; }
      if (ride && u > .80) { ride.t = Math.min(1, ride.t + dt / ride.T); var w = ease(ride.t); orb[ride.k] = ride.a + ride.d * w; turnOf[ride.k] = ride.r + Math.sign(ride.d || 1) * 360 * w; if (ride.t === 1) { ride = null; ev = 0; } }
      else if (u === 1 && !one) { orb.inner += dt * 3.2; orb.outer -= dt * 2.2; }
      var there = one && !ride && u === 1; if (ev < 9) ev += dt;
      if (!shown) { if (there && show !== one + '/' + turnNo) { show = one + '/' + turnNo; wordN = one; pq = 0; loose = 0; } if (!there) loose = Math.min(1, loose + dt / .55); else pq = Math.min(1, pq + dt / PL.T[RELIEF[one]]); sg += ((there ? 1 : 0) - sg) * Math.min(1, dt * (there ? 4.2 : 6)); hg += ((one && u === 1 && !(there && pq === 1) ? 1 : 0) - hg) * Math.min(1, dt * 4); if (sg < .002) sg = 0; if (hg < .002) hg = 0; }
      for (var f_ = air.length - 1; f_ >= 0; f_--) { var A_ = air[f_]; if (u < 1 || ride) { if (A_.t <= 0) continue; } A_.t += dt / 1.55; if (A_.t >= 1) { wonSet[A_.n] = 1; fire[A_.n] = 1; flash[A_.n] = 1; air.splice(f_, 1); if (api.onland) api.onland(A_.n); } } for (f_ in flash) flash[f_] = Math.max(0, flash[f_] - dt / (flash[f_] > 1 ? 1 : 1.5)); ORDER.forEach(function (n) { if (!shown) lit[n] = (lit[n] || 0) + ((there && one === n ? 1 : 0) - (lit[n] || 0)) * Math.min(1, dt * 6.5); glow[n] += (Math.max(there && one === n ? 1 : 0, awake[n] || 0) - glow[n]) * Math.min(1, dt * 6); fire[n] = (fire[n] || 0) + ((wonSet[n] ? 1 : 0) - (fire[n] || 0)) * Math.min(1, dt * 2.2); });
      if (there) wordN = one; telling(dt, there); alive += ((there ? 1 : 0) - alive) * Math.min(1, dt * 5);
    }
    Object.keys(IN4).concat(Object.keys(OUT8)).forEach(function (n) { glow[n] = 0; });
    var w = 390, h = 464, S = 1, dpr = 2, TOP = 254, M = {}, yaw = 0, pitch = 0, back = 1, TH = 24, RE = .2;
    function project(p) { var y = p[1] - cur.cy, d = DS + y * Math.sin(TILT) - p[2] * Math.cos(TILT), f = 195 / cur.half / back * S * cur.k * DS / d; return [w / 2 + p[0] * f, TOP * S * cur.k - (y * Math.cos(TILT) + p[2] * Math.sin(TILT)) * f, f]; }
    function build() { M.root = mul(ry(yaw), rx(pitch)); M.disc = mul(M.root, rx(-4 * PI / 180)); M.o = on(M.root, [0, .27, .012 * Math.sin(clock * 1.1)]); M.base = mul(rx(-66 * PI / 180 + pitch), rz(yaw * .45)); M.bo = [0, cur.by, 0]; }
    function twin(i) { born(); return [W0[i * 4], -UP * W0[i * 4 + 2] + W0[i * 4 + 1], W0[i * 4 + 2]]; }
    function onSkin(u, v) { return plus(on(M.base, [u * cur.bs, (-1.40 + v * .559) * cur.bs, (-.72 + v * .829) * cur.bs]), M.bo); }
    function real3d() { return !none && !lost; }   
    function foot(n) { return ((cur['a' + n] + 22.5 + (cur.orb || orb)[ringOf(n)] - 180) % 360 + 540) % 360 - 180; }   
    function spot(n) {   
      var l = lit[n] || 0, k = ringOf(n), v = lv(), g = v === k ? sg * (1 - l) : 0, a = cur['a' + n] + (cur.orb || orb)[k], r = mix(mix(cur['r' + n] - (v === 'outer' && k === v && real3d() ? LIFT + (ride ? .045 * Math.sin(PI * ease(ride.t)) : 0) : 0), k === 'inner' ? .80 : .845, g), .478, v ? l : 0), z = cur['z' + n] + .12 * l;
      if (v === 'inner' && k === 'outer' && real3d()) { var f_ = foot(n); a = 180 + (f_ < 0 ? -1 : 1) * (free + Math.abs(f_) * (180 - free) / 180); }   
      if (g && k === 'outer') { var d = ((a - 180) % 360 + 540) % 360 - 180, e = (Math.abs(d) - 45) / 18; a += (d < 0 ? -14 : 14) * g * Math.exp(-e * e); } a *= PI / 180; return [r * Math.sin(a), r * Math.cos(a) - UP * z, z];
    }
    function middle() { return [0, -UP * cur.zh, cur.zh]; }
    var SHD = new Float32Array(56); function cast() { var i = 0, m = middle(), k = cur.words && u === 1 ? ss(3.6, 4.8, bt) : 1; SHD.set([m[0], m[1], cur.h * k * (1 - hg) + .001, m[2]], 0); for (var n in glow) { var q = spot(n); i += 4; SHD.set([q[0], q[1], big(n) + .001, q[2]], i); } SHD.set([9, 9, .01, 0], 52); }
    function inDisc(p) { return plus(on(M.disc, p), M.o); }
    var TILE = function (x, y, s) { return [(x + s / 2) / 1024, (y + s / 2) / 1408, s / 2 / 1.03 / 1024, s / 2 / 1.03 / 1408]; };
    var ATLAS = { heart: TILE(0, 768, 640), plain: TILE(640, 1152, 256), bowl: TILE(640, 768, 384) }; for (i = 1; i < 13; i++) ATLAS[i] = TILE((i - 1) % 4 * 256, Math.floor((i - 1) / 4) * 256, 256);
    var TILES = new Float32Array(52); function reliefs(map) { ORDER.forEach(function (n) { RELIEF[n] = map && map[n] || +n; }); [ATLAS.heart].concat(ORDER.map(function (n) { return ATLAS[RELIEF[n]]; })).forEach(function (t, i) { TILES.set(t, i * 4); }); } reliefs();
    var SHELF = ['3', '8', '6', '11', '12', '1', '9', '4', '2', '10', '7', '5'];
    function wells() { return SHELF.map(function (n, i) { var w = PLACES[i], N = w.slice(6, 9); return { n: n, m: mul(M.base, w.slice(0, 9)), o: plus(on(M.base, [0, 1, 2].map(function (c) { return (w[9 + c] + N[c] * .012) * cur.bs; })), M.bo), r: .112 * cur.bs }; }); }
    var LINES = 0; function line(c, a, b, al, kind, beat) { if (al < .01 || LINES >= NL) return; inst.set([c[0], c[1], c[2], a[0], a[1], a[2], b[0], b[1], b[2], al, kind, beat], LINES++ * 12); }
    function draw() {
      if (!ready || lost || none) return; build(); cast(); var f = 195 / cur.half / back * S * cur.k * DS, up = ease(form), cut = form < 1 ? mix(-1.35, 1.35, ease((form - .18) / .82)) : 9, U, k = form < 1 ? [cut - .02, .06, .12] : surge >= 0 ? [mix(-1.3, 1.7, surge), .16, .42 * Math.sin(PI * Math.min(1, surge / 1.25))] : [-1.25 + ((clock * .11) % 1) * 2.9, .16, .14];
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      var lampP = 4.6 * ease(form * 1.6 - .3) * (1 + .10 * Math.sin(clock * 1.3)) * (1 + (surge >= 0 ? .5 * Math.exp(-Math.pow((surge - .1) / .2, 2)) : 0)), eyeAt = [0, -.11 - Math.sin(TILT) * DS, Math.cos(TILT) * DS];
      function use(n) { var p = P[n]; gl.useProgram(p.p); U = p.u; gl.uniform4f(U.uE, f / (w / 2), f / (h / 2), 1 - 2 * TOP * S * cur.k / h, cur.cy); if (U.uC) { gl.uniform3fv(U.uC, eyeAt); gl.uniform1i(U.uA, 0); gl.uniform1i(U.uW, 1); gl.uniform1i(U.uL, 2); gl.uniform4f(U.uB, k[0], k[1], k[2], cut); gl.uniform4f(U.uP, 0, cur.by + .12, .10, lampP); } }
      function put(g, m, o, s, t, metal, light, t2, mx, fire) { gl.uniformMatrix3fv(U.uM, false, m); gl.uniform3fv(U.uO, o); if (U.uS) gl.uniform1f(U.uS, s); gl.uniform4fv(U.uT, t || ATLAS.plain); gl.uniform4fv(U.uT2, t2 || ATLAS.plain); gl.uniform4f(U.uK, metal, light || 0, mx || 0, fire || 0); gl.bindVertexArray(g.va); if (g.plain) gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, 1); else gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.tile); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.env); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.atlas);
      var real = cur; if (shown) cur = shown; var gone = u < 1 ? (u < .5 ? ss(0, .34, u) : 1 - ss(.66, 1, u)) : 0; if (u < 1 && gone > .998) gone = 1.1; cast(); use('metal'); var n, q, a, ti; gl.uniform4f(U.uV, gone, 0, 0, 0);
      for (n in glow) { q = spot(n); a = Math.atan2(q[0], q[1]); ti = ride && ringOf(n) === ride.k ? .62 * Math.sin(PI * ease(ride.t)) : .10 * Math.sin(clock * .9 + +n); var c_ = big(n), up_ = air.filter(function (x) { return x.n === n && x.t > 0; })[0]; if (c_ < .004) continue; if (up_) gl.uniform4f(U.uV, Math.max(gone, 1.1 * (1 - ss(.55, 1, up_.t))), 0, 0, 0); else gl.uniform4f(U.uV, gone, 0, 0, 0); if (cur.words) { var w0 = 3.3 + .07 * ORDER.indexOf(n), g0_ = u === 1 || !shown ? Math.max(gone, 1.1 * (1 - ss(w0, w0 + 1, bt))) : gone; gl.uniform4f(U.uV, g0_, 0, 0, 0); if (g0_ >= 1) continue; } put(coin, mul(M.disc, mul(mul(ry(ti * Math.sin(a)), rx(-ti * Math.cos(a))), rz(-(cur.roll || turnOf)[ringOf(n)] * PI / 180))), inDisc(q), c_, ATLAS[RELIEF[n]], .5, glow[n] * .5); }
      var tg = cur.words ? Math.max(gone, u === 1 || !shown ? 1.1 * (1 - ss(4.2, 5.1, bt)) : 0) : Math.max(gone, hg * 1.1); if (tg < 1) { gl.uniform4f(U.uV, tg, 0, 0, 0); gl.uniform1i(U.uX, 2); put(heart, M.disc, inDisc(middle()), cur.h, ATLAS.heart, .55, alive * .10 * (1 + Math.sin(clock * 5)), ATLAS.plain, 1 - cur.words); gl.uniform1i(U.uX, 0); }
      gl.uniform4f(U.uV, 0, 0, 0, 0);
      put(rim, M.disc, M.o, 1, null, .82); gl.uniform1i(U.uX, 1); put(bowl, M.base, M.bo, cur.bs, ATLAS.bowl, .4, 0, null, 0, ease(form * 2) * (1 + .12 * Math.sin(clock * 1.3)) + (surge >= 0 ? 1.2 * Math.exp(-Math.pow((surge - .06) / .16, 2)) : 0)); gl.uniform1i(U.uX, 0); 
      var nd = TH * PI / 180; q = mul(M.disc, rz(-nd)); [[0, RE * (1 - Math.min(1, tg * 1.4))], [PI, st || u < 1 ? 0 : .15 * cur.words * (1 - Math.min(1, tg))]].forEach(function (s) { if (s[1] < .015) return; var A = nd + s[0], m = mul(M.disc, rz(-A)); m = [m[0], m[1], m[2], m[3] * s[1], m[4] * s[1], m[5] * s[1], m[6], m[7], m[8]]; put(needle, m, inDisc([Math.sin(A) * cur.h * .985, Math.cos(A) * cur.h * .985 - UP * cur.zh, cur.zh + .03]), 1, null, .95, .16); });
      use('metal'); var W_ = wells(); W_.forEach(function (o, i) { var f = fire[o.n] || 0, fl = flash[o.n] || 0, own = st && ringOf(o.n) === st ? 1 : 0, p = ((clock * .16 + (o.n === one ? 0 : 0)) % 1) * 17 - 2.5 - i, wait = Math.exp(-p * p * .55) * (1 - f);
        gl.uniform4f(U.uV, 0, 0, 0, 0); put(cup, o.m, plus(o.o, on(o.m, [0, 0, -.004])), o.r, null, .55, f * .3 + .22 * wait + .5 * fl); gl.uniform4f(U.uV, 0, mix(.80 - .16 * own - .20 * wait, 0, f), 0, 0); put(coin, o.m, plus(o.o, on(o.m, [0, 0, -.009 * (1 - f)])), o.r * mix(.93, 1, f), ATLAS[RELIEF[o.n]], .5, f * (.60 + .12 * Math.sin(clock * 1.7 + +o.n)) + .9 * fl); }); gl.uniform4f(U.uV, 0, 0, 0, 0);
      air.forEach(function (x) { if (x.t <= 0) return; var t = ease(x.t), o = W_[SHELF.indexOf(x.n)], a = inDisc(x.p), b = o.o, c = [a[0] * .5 + b[0] * 1.15, a[1] * .55 + b[1] * .45 + .05, Math.max(a[2], b[2]) + .75], v = 1 - t, q = between(quat(M.disc), quat(o.m), t), m = [1, 0, 0, 0, 1, 0, 0, 0, 1]; [0, 3, 6].forEach(function (i) { var e = turned(q, m.slice(i, i + 3)); m[i] = e[0]; m[i + 1] = e[1]; m[i + 2] = e[2]; });
        x.at = [0, 1, 2].map(function (i) { return v * v * a[i] + 2 * v * t * c[i] + t * t * b[i]; }); x.now = mix(x.r, o.r, t); put(coin, mul(m, ry(TAU * 2 * t)), x.at, x.now, ATLAS[RELIEF[x.n]], .5, .10); });
      if (BAND) { use('skin'); gl.bindTexture(gl.TEXTURE_2D, BAND); gl.uniformMatrix3fv(U.uM, false, M.base); gl.uniform3fv(U.uO, M.bo); gl.uniform1f(U.uS, cur.bs); gl.uniform4f(U.uK, onF[0], onF[1], 1, 0); gl.uniform4f(U.uD, PAGE.top, PAGE.w, PAGE.h, -.17); gl.bindVertexArray(hull.va); gl.drawElements(gl.TRIANGLES, hull.n, hull.t, 0); gl.bindTexture(gl.TEXTURE_2D, T.atlas); }
      use('spiral'); gl.uniform1f(U.uS, 1); gl.uniform4f(U.uV, 0, .5 * sg, hg, 0); gl.uniform1i(U.uX, 3); gl.uniform4fv(U['uD[0]'], SHD); gl.uniform4f(U.uR, cur.h * .985, cur.g0, cur.g1, cur.zh); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform3fv(U.uO, M.o); gl.uniform4f(U.uK, .82, 0, 0, surge >= 0 ? surge * 1.7 - .35 || 1e-3 : ((clock * .16) % 1.6) - .2 || 1e-3); gl.bindVertexArray(spiral.va); gl.drawElements(gl.TRIANGLES, spiral.n, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use('sheet'); gl.bindVertexArray(quad); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform4fv(U['uD[0]'], SHD); gl.uniform3fv(U.uO, inDisc([0, 0, -.38])); gl.uniform4f(U.uK, 0, 0, .74 * ss(.4, 1, form), 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);   
      if (tale.n) { use('name'); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform1f(U.uS, 1); gl.bindVertexArray(quad); gl.disable(gl.DEPTH_TEST); (tale.q < 1 ? [[tale.old, tale.f * (1 - ss(0, .40, tale.q))], [tale.n, tale.f * ss(.56, 1, tale.q)]] : [[tale.n, tale.v]]).forEach(function (t) { if (!t[0] || t[1] < .02 || !NAMES[t[0]]) return; gl.bindTexture(gl.TEXTURE_2D, NAMES[t[0]]); [[.20, .08], [.225, .84]].forEach(function (z) { gl.uniform3fv(U.uO, inDisc([0, -.02 - UP * z[0], z[0]])); gl.uniform4f(U.uK, t[1], z[1], 0, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); }); }); gl.enable(gl.DEPTH_TEST); }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);   
      use('sheet'); gl.bindVertexArray(quad); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform4fv(U['uD[0]'], SHD); [[-.05, .046]].forEach(function (z) { gl.uniform3fv(U.uO, inDisc([0, 0, z[0]])); gl.uniform4f(U.uK, z[1] * ss(.4, 1, form), z[0], 0, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); });
      LINES = 0; var X = on(M.disc, [1, 0, 0]), Y = on(M.disc, [0, 1, 0]), li, r, al, s_ = surge; function sc(v, s) { return [v[0] * s, v[1] * s, v[2] * s]; }
      [[-.05, .80], [-.20, .34], [-.36, .12]].forEach(function (z, li) { for (r = .24; r < .93; r += .058) { if (r < cur.h || li === 0 && r > cur.g0 && r < cur.g1) continue; al = z[1] * (1 - .62 * sg) * (1 + .30 * Math.sin(9 * r - clock * 1.4 + li)); if (s_ > 0) al += .55 * Math.exp(-Math.pow((r - s_ * 1.7 + .3) / .12, 2)); line(inDisc([0, 0, z[0]]), sc(X, r), sc(Y, r), Math.min(.95, al) * ss(.35, 1, form - .2 * (r - .5)), 2 - z[0], clock * (.5 + li * .3) + r * 20); } });
      var QA = quat(M.disc), B = rx(-66 * PI / 180 + pitch), QB = quat(B), b0 = [0, cur.by + .05, .03], bR = .84 * cur.bs, NB = 13, rise = ease(form / .5);
      for (n = 1; n <= NB; n++) { var g = n / (NB + 1), Q = between(QA, QB, Math.pow(g, .8)), R = mix(.955, bR, g), v = 1 - g; al = .20 + .72 * Math.pow(Math.max(0, 2 * g - 1), 1.2) + .14 * ss(.3, .05, g); [0, .5].forEach(function (o) { var p = (clock * .3 + o) % 1; al += .42 * Math.exp(-Math.pow((v - p * 1.3 + .15) / .07, 2)); }); if (s_ > 0) al += Math.exp(-Math.pow((v - s_ * 3.2 + .1) / .16, 2)); if (form < 1) al = al * ss(v - .1, v + .05, rise * 1.2) + Math.exp(-Math.pow((v - rise * 1.2) / .1, 2)); line([mix(M.o[0], b0[0], g), mix(M.o[1], b0[1], g), mix(M.o[2], b0[2], g)], sc(turned(Q, [1, 0, 0]), R), sc(turned(Q, [0, 1, 0]), R), Math.min(1, al), 0, clock * .8 + n); }
      for (n = 0; n < 32; n++) { a = TAU * n / 32 + clock * .03; var p0 = inDisc([.955 * Math.sin(a), .955 * Math.cos(a), 0]), p1 = plus(on(B, [bR * Math.sin(a + 1.15), bR * Math.cos(a + 1.15), 0]), b0); line(p1, [p0[0] - p1[0], p0[1] - p1[1], p0[2] - p1[2]], [0, 0, 0], .24 * rise, 1, 0); }
      use('glow'); gl.bindVertexArray(quad); function lamp(o, sx, sy, p, kind) { if (p < .01) return; gl.uniform3fv(U.uO, o); gl.uniform2f(U.uS, sx, sy); gl.uniform2f(U.uK, p, kind || 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); }
      lamp([0, cur.by + .02, 0], cur.bs * 1.0, cur.bs * .55,   .46 * rise * (1 + .15 * Math.sin(clock * 1.3))); lamp([0, (cur.by + .2) / 2, -.25], .92, (.2 - cur.by) / 2, .34 * rise * (1 + (surge >= 0 ? 1.1 * Math.sin(PI * Math.min(1, surge)) : 0)), 2 + cur.bs * .92 / .92);
      for (n in glow) if (glow[n] > .02) { q = spot(n); lamp(inDisc([q[0], q[1], q[2] - .05]), big(n) * mix(1.75, 1.33, lit[n]), big(n) * mix(1.75, 1.33, lit[n]), .62 * glow[n] * (cur.words && (u === 1 || !shown) ? ss(3.6, 4.6, bt) : 1) * (air.some(function (x) { return x.n === n && x.t > 0; }) ? 0 : 1), 1); }
      air.forEach(function (x) { if (x.at) lamp(plus(x.at, [0, 0, -.05]), x.now * 2.0, x.now * 2.0, .34, 0); });
      if (cur.words && tg > .02 && bt > .5) { var ba = ss(.5, 1.5, bt) * (1 - ss(3.3, 4.2, bt)) * (u < 1 ? 1 - Math.min(1, gone) : 1); [0, 1].forEach(function (i) { if (i && bt < 1.95) return; var q = twin(i); lamp(inDisc(q), W0[3] * 1.05, W0[3] * 1.05, ba * (bt < 1.95 ? 1 : mix(.75, 1, ss(2.4, 3.0, bt))), 4); }); }
      gl.blendEquationSeparate(gl.MAX, gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);   
      use('glow'); gl.bindVertexArray(quad); W_.forEach(function (o) { var f = flash[o.n]; if (f > .02) lamp(plus(o.o, [0, 0, .05]), o.r * (4.8 - 2.2 * f), o.r * (4.8 - 2.2 * f), 1.05 * f, 0); });   
      use('line'); gl.uniform4fv(U['uD[0]'], SHD); gl.uniform2f(U.uP, w, h); var px = Math.max(2.4, 2.1 * Math.sqrt(S)); gl.uniform1f(U.uZ, px); gl.uniform1f(U.uH, px / Math.max(.62, .52 * Math.sqrt(S))); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, LINES * 12); gl.bindVertexArray(lines); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, LINES);
      cur = real; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.atlas);
      if (tale.n && tale.q < 1) { use('mote'); gl.disable(gl.DEPTH_TEST); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform3fv(U.uO, inDisc([0, -.02 - UP * .225, .225])); gl.uniform1f(U.uQ, tale.q); gl.uniform1f(U.uZ, dpr * Math.sqrt(S)); gl.uniform2f(U.uF, tale.old ? tale.f : 0, tale.f); gl.bindVertexArray(pair); gl.drawArraysInstanced(gl.POINTS, 0, NM, 1); gl.enable(gl.DEPTH_TEST); }
      if (u < 1) { use('grain'); gl.uniform1i(U.uA, 0); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform3fv(U.uO, M.o); gl.uniform4fv(U['uF[0]'], FROM); gl.uniform4fv(U['uG[0]'], TO); gl.uniform4fv(U['uT[0]'], TILES); gl.uniform1f(U.uQ, u); gl.uniform1f(U.uN, clock); gl.uniform1f(U.uZ, 1.02 * dpr * Math.sqrt(S)); gl.uniform4fv(U['uW[0]'], W0); gl.uniform4f(U.uJ, flat0, mode0, 0, 0); gl.uniform4f(U.uV2, 0, -UP * L[''].zh, L[''].zh, L[''].h); gl.bindVertexArray(grain.va); gl.drawArraysInstanced(gl.POINTS, 0, grain.n, 1); }
      if (st === '' && u === 1 && bt < BORN) { use('seed'); born(); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform3fv(U.uO, M.o); gl.uniform4fv(U['uW[0]'], W0); gl.uniform4f(U.uJ, laid(), 0, 0, 0); gl.uniform4f(U.uV2, 0, -UP * L[''].zh, L[''].zh, L[''].h); gl.uniform1f(U.uN, clock); gl.uniform1f(U.uZ, 1.02 * dpr * Math.sqrt(S)); gl.uniform1f(U.uG, bt / 1.3); gl.uniform1f(U.uF, .95 * (1 - ss(4.5, 5.15, bt))); gl.bindVertexArray(grain.va); gl.drawArraysInstanced(gl.POINTS, 0, N0, 1); }
      if (wordN && !shown && (hg > .01 || pq < 1) && u === 1) {   
        var va = figure(RELIEF[wordN]); use('play'); gl.uniformMatrix3fv(U.uM, false, M.disc); gl.uniform3fv(U.uO, M.o); gl.uniform1i(U.uX, RELIEF[wordN]); gl.uniform4fv(U['uD[0]'], SHD); gl.uniform4f(U.uJ, WIDE[wordN] || .4, .775, .075, 1); gl.uniform1f(U.uQ, pq); gl.uniform1f(U.uT, pq * PL.T[RELIEF[wordN]]); gl.uniform1f(U.uG, loose); gl.uniform1f(U.uN, clock); gl.uniform1f(U.uF, hg); gl.uniform1f(U.uZ, dpr * Math.pow(S, .9)); gl.bindVertexArray(va); gl.drawArraysInstanced(gl.POINTS, 0, PL.N, 1);
      }
      use('dust'); gl.uniformMatrix3fv(U.uM, false, M.root); gl.uniform1f(U.uN, clock); gl.uniform1f(U.uZ, dpr * Math.sqrt(S)); gl.uniform1f(U.uF, .8 * up); gl.bindVertexArray(dust); gl.drawArraysInstanced(gl.POINTS, 0, ND, 1); gl.bindVertexArray(null); gl.blendEquation(gl.FUNC_ADD); gl.depthMask(true);
    }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; api.lost = true; if (api.onlost) api.onlost(); });
    var api = {
      L: L, state: function () { return st; }, go: go, step: step, draw: draw, names: names, busy: function () { return u < 1 || form < 1; },
      size: function (w_, h_, S_, d, k0) { w = w_; h = h_; S = S_; dpr = d; if (k0) { L[''].k = k0; if (st === '') { to.k = k0; if (u === 1) cur.k = k0; } } var a = Math.round(w * d), b = Math.round(h * d); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } },
      turn: function (y, p, z) { yaw = y; pitch = p; back = z || 1; }, needle: function (deg, reach) { TH = deg; RE = reach; }, pick: function (n) { pick = n; }, glim: function (n, v) { awake[n] = v; }, won: function (n, off) { if (off) { delete wonSet[n]; fire[n] = 0; air = air.filter(function (x) { return x.n !== String(n); }); } else wonSet[n] = 1; }, reliefs: reliefs, words: function (w_, l_) { WORDS = w_; LANG = l_; if (none || lost || !ready) return; mint(); band(); }, flat: flatWords, end: function () { gone_ = true; if (none) return; var x = gl.getExtension('WEBGL_lose_context'); api.onlost = null; if (x) x.loseContext(); }, fly: function (n) { n = String(n); if (none || lost || !ready) { wonSet[n] = 1; return; } if (wonSet[n] || air.some(function (x) { return x.n === n; })) return; air.push({ n: n, t: -.25 - .3 * air.length, p: spot(n), r: big(n) }); }, lit: function () { form = 1; bt = 0; }, whole: function () { form = 1; surge = -1; bt = BORN; for (var q in wonSet) fire[q] = 1; if (pick) glow[pick] = 1; }, again: function () { form = 0; bt = 0; },
      coin: function (n) { build(); var q = project(inDisc(spot(n))); return { x: q[0], y: q[1], r: big(n) * q[2] }; }, disc: function () { build(); var q = project(inDisc([0, 0, 0])), e = project(inDisc(middle())); return { x: q[0], y: q[1], r: .98 * q[2], hx: e[0], hy: e[1], hr: cur.h * e[2] }; }, now: function () { return cur; }, ring: function (k) { build(); var q = project(inDisc([0, 0, .1])); return { r: RN[k], fs: FS[k], gap: GAP[k], x: q[0], y: q[1], u: q[2] }; }, unit: function () { return 195 / cur.half * S * cur.k; }, angle: function (n) { return cur['a' + n] + orb[ringOf(n)]; }, light: light, hurry: function (v) { haste = v; }, riding: function () { return !!ride || u < 1 || st === '' && bt < BORN; }, wells: function () { build(); return wells().map(function (o) { var q = project(o.o); return { n: o.n, x: q[0], y: q[1], r: o.r * q[2] }; }); }, twin: function (i) { build(); var q = project(inDisc(twin(i))); return { x: q[0], y: q[1], r: W0[3] * q[2] }; }, tablet: function (i) { build(); var X = [], Y = [], m = i ? 1 : -1; [[.04, -.05], [1.2, .28], [1.3, -.02], [.04, -.45]].forEach(function (c) { var q = project(onSkin(c[0] * m, c[1])); X.push(q[0]); Y.push(q[1]); }); return { x: Math.min.apply(0, X), y: Math.min.apply(0, Y), w: Math.max.apply(0, X) - Math.min.apply(0, X), h: Math.max.apply(0, Y) - Math.min.apply(0, Y) }; }, born: function () { return st === '' ? bt / BORN : 1; }, change: function () { return u; }, home: L, wide: WIDE, say: say, lift: function () { return lv() === 'outer' && real3d() ? LIFT : 0; }, word: function () { return [tale.q < 1 ? 0 : tale.v, tale.n]; }, stage: function () { return [sg, hg]; }, play: function () { return one ? PL.T[RELIEF[one]] : 2; }, none: none, ready: false, lost: false, gl: gl
    };
    if (none) { setTimeout(function () { done(null); }, 0); return api; }
    Promise.all([LOOK.bitmap(LOOK.url(base, 'mettamer/atlas.webp')), LOOK.room(gl)]).then(function (i) { if (gone_) return; T.atlas = pack(i[0]); T.tile = i[1].tile; T.env = i[1].env; ready = api.ready = true; done(api); }, function () { done(null); });
    return api;
  };
})();
;
 
(function () {
  'use strict';
  var BODIES = 'people.bin', MASKS = 'wheel/masks.bin', MASKN = 14000, COUNT = [42000, 60000, 44000], FROM = [0, 42000, 102000];
  var sin = Math.sin, cos = Math.cos, R = Math.random, TAU = Math.PI * 2, STILL = /[?&]reduced=1/.test(location.search);
  var FACE = [[0, .93, .27, .235, .10, .09], [0, 1.755, .22, .240, 0, 0], [-.02, 1.90, .19, .225, -.08, -.07]], TOP = 2.20, FOOT = .20, FOV = 20;
  var SHELLS = [[.772,.74,.72,.709,.705,.709,.721,.739,.764,.794,.827,.859,.886,.91,.946,.99,1.031,1.013,.91,.825,.762,.719,.69,.675,.673,.684,.698,.718,.743,.77,.795,.814,.822,.825,.83,.835,.842,.851,.862,.875,.889,.905,.921,.937,.949,.942,.87,.813],
    [.734,.706,.687,.675,.67,.672,.679,.691,.707,.725,.741,.754,.766,.791,.829,.88,.942,1.002,.929,.814,.717,.646,.612,.591,.58,.576,.581,.591,.608,.63,.658,.688,.719,.749,.779,.805,.828,.848,.868,.888,.908,.927,.944,.957,.944,.878,.82,.772],
    [.737,.755,.776,.803,.837,.881,.937,1.006,1.06,1.076,1.034,.991,.951,.912,.873,.833,.794,.753,.719,.694,.676,.666,.662,.666,.679,.699,.73,.772,.829,.899,.907,.914,.918,.919,.916,.911,.908,.907,.911,.913,.908,.89,.856,.814,.775,.745,.728,.725],
    [.704,.703,.724,.761,.812,.878,.963,1.072,1.086,1.036,.983,.946,.922,.906,.898,.892,.885,.867,.829,.794,.765,.744,.731,.726,.73,.744,.767,.804,.85,.885,.907,.92,.928,.933,.936,.935,.93,.919,.899,.869,.83,.786,.742,.709,.708,.707,.706,.705],
    [.597,.584,.577,.575,.58,.619,.785,.929,1.002,1.051,.987,.922,.843,.708,.582,.517,.482,.466,.467,.487,.539,.602,.653,.687,.708,.726,.753,.789,.833,.88,.924,.95,.946,.91,.854,.796,.744,.701,.669,.7,.783,.763,.735,.712,.689,.665,.637,.614],
    [.603,.601,.602,.606,.614,.625,.64,.659,.682,.709,.74,.775,.813,.854,.893,.929,.958,.964,.951,.911,.834,.734,.711,.697,.685,.674,.66,.64,.615,.635,.7,.773,.847,.902,.629,.56,.56,.562,.566,.575,.792,.996,.951,.866,.775,.692,.626,.609],
    [.624,.613,.643,.685,.741,.814,.902,.992,.994,.966,.937,.917,.903,.892,.878,.854,.814,.773,.742,.721,.707,.701,.703,.712,.728,.752,.786,.825,.857,.884,.904,.918,.928,.934,.937,.935,.928,.913,.89,.86,.822,.781,.741,.704,.674,.65,.631,.683],
    [.745,.789,.781,.778,.778,.781,.787,.797,.81,.827,.847,.87,.898,.928,.961,.995,1.028,.992,.904,.818,.742,.679,.631,.597,.593,.596,.608,.627,.654,.69,.733,.769,.733,.827,.792,.84,.704,.625,.641,.661,.682,.703,.726,.753,.785,.825,.819,.782]];
  function grains(buf, from, n, up, deep) {
    var q = new Uint32Array(buf, from * 4, n), a = new Float32Array(n * 4), i, v;
    for (i = 0; i < n; i++) { v = q[i]; a[i * 4] = ((v & 1023) + R() - .5) / 1023 * 2.4 - 1.2; a[i * 4 + 1] = ((v >>> 10 & 2047) + R() - .5) / 2047 * 2.4 - 1.2 + up; a[i * 4 + 2] = (((v >>> 21 & 63) + R() - .5) / 63 - .5) * deep; a[i * 4 + 3] = Math.max(0, ((v >>> 27) + R() * .9 - .45) / 31); }
    return a;
  }
  function bodyTone(l) { return .40 + 1.60 * l; } function bodyLight(l) { return .22 + .84 * Math.pow(l, 1.7); }
  function maskTone(l, r) { return .62 + 1.5 * l + (l > .8 ? .6 * r : 0); } function maskLight(l) { return .26 + 1.05 * l * l; }
  window.__people = function (host) {
    var D = window.DustV2; if (!D) return null;
    var cv, E, body = [], dark = [], face = [], shell = [], glow = [], ground = [], P = null, G = null, goal = [1, .6, .6], lit = [1, .6, .6], kind = -1, started = false, vis = false, raf = 0, t = 0, last = 0, w = 0, h = 0, u = 0, far = 6, place = [0, 0, 0], tries = 0;
    var still = function () { return STILL || D.motion.matches; };
    function canvas() { var c = document.createElement('canvas'); c.className = 'm5-gl'; c.setAttribute('aria-hidden', 'true'); if (cv) cv.replaceWith(c); else host.insertBefore(c, host.firstChild); cv = c; }
    function engine() {
      canvas(); E = D(cv, { maxDpr: 2, nearZ: .5 }); body = []; dark = []; face = []; shell = []; glow = []; ground = [];
      if (!E) return canvas();   
      cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); raf = 0; setTimeout(function () { if (++tries > 2) { E = null; canvas(); } else engine(); if (started && P && measure()) { make(); run(); } }, 400); });
    }
    engine();
    function measure() {
      if (E) E.resize(); w = host.clientWidth; h = host.clientHeight; if (!w || !h) return false;
      var phone = w < 600, gap = w / 3; u = Math.min(h / (TOP + FOOT), gap / (phone ? .80 : 1.12));   
      place = [-1, 0, 1].map(function (s, i) { return s * gap + (phone ? [.044, .010, .006][i] * w : 0); });
      var dist = far = h / u / 2 / Math.tan(FOV * Math.PI / 360);   
      if (E) { var cy = h / u / 2 - FOOT; E.camera({ eye: [0, cy, dist], at: [0, cy, 0], fov: FOV }); }
      return true;
    }
    function cloud(n, f, o) { var q = { n: n, pos: new Float32Array(n * 3), tone: new Float32Array(n), light: new Float32Array(n), size: new Float32Array(n), loose: true }, i, g; for (i = 0; i < n; i++) { g = f(i); q.pos[i * 3] = g[0]; q.pos[i * 3 + 1] = g[1]; q.pos[i * 3 + 2] = g[2]; q.tone[i] = g[3]; q.light[i] = g[4]; q.size[i] = g[5]; } var c = E.cloud(q); for (var k in o) c[k] = o[k]; return c; }
    var bell = function () { return (R() + R() + R() - 1.5) / 1.5; };
    function make() {
      if (!E) return; var px = 1 / u, i; body.concat(dark, ground).forEach(function (c) { c.free(); }); glow.forEach(function (g) { g.free(); }); body = []; dark = []; ground = []; glow = [];
      var dpr = Math.min(2, window.devicePixelRatio || 1), part = Math.min(1, Math.pow(u / 170, 2) * (dpr < 1.5 ? .62 : 1)), S = dpr < 1.5 ? 1.12 : 1;
      for (i = 0; i < 3; i++) (function (i) {
        var A = P[i];
        glow[i] = E.glow({ at: [0, 1, -.6], rx: 10, ry: 10, gain: 0 });
        dark[i] = cloud(9000, function (j) { return [A[j * 4], A[j * 4 + 1], A[j * 4 + 2] - .02, 0, 1, px * 4.6]; }, { live: 0, cover: .30, hide: .012 });   
        var loose = Math.floor(COUNT[i] * .045), whole = COUNT[i] - loose, share = Math.max(.4, part), first = Math.round(whole * share);   
        body[i] = cloud(first + Math.round(loose * share), function (j) { if (j >= first) j += whole - first; var l = A[j * 4 + 3], r = R(); return [A[j * 4], A[j * 4 + 1], A[j * 4 + 2], bodyTone(l) + (l > .86 ? .5 * r : 0), bodyLight(l), px * S * (.56 + .30 * r + .26 * l + (r > .992 ? .7 : 0))]; }, { live: .0016, spread: .5 });
      })(i);
      var W = w / u, H = h / u;   
      ground.push(cloud(3600, function () { var f = R() * 3 | 0, x = bell() * .62, z = bell() * .5, d = Math.hypot(x / .62, z / .5); return [place[f] / u + x, -.012 - .025 * R() + (R() < .1 ? .05 * R() * R() : 0), z, .6 + .9 * R(), (.08 + .5 * R() * R()) * Math.max(0, 1 - d * .95), px * (.6 + .5 * R())]; }, { live: .004, gather: 1 }));
      ground.push(cloud(420, function () { return [(R() - .5) * W, R() * H - FOOT, -.8 + R() * 1.2, 1 + R(), .10 + .5 * Math.pow(R(), 3), px * (.6 + 1.1 * Math.pow(R(), 5))]; }, { live: .03, gather: 1 }));
      dress();
    }
    function dress() {
      if (!E || !G || kind < 0 || !body.length) return; var px = 1 / u, S = SHELLS[kind], i;
      face.concat(shell).forEach(function (c) { c.free(); }); face = []; shell = [];
      for (i = 0; i < 3; i++) {
        var n = Math.min(MASKN, Math.round(8800 * Math.pow(FACE[i][3] * u / 36, 2) * Math.min(2, devicePixelRatio || 1) / 2));
        face[i] = cloud(n, function (j) { var a = j * 4, l = G[a + 3], r = R(); return [G[a], G[a + 1], G[a + 2], maskTone(l, r), maskLight(l), px * (.60 + .30 * r + .28 * l)]; }, { live: .0016, spread: .9 });
        var tri = new Float32Array(48 * 27), o = 0, pt = function (q, f, z) { var a = -Math.PI + (q % 48) / 48 * TAU, r = S[q % 48] * f; tri[o++] = cos(a) * r; tri[o++] = sin(a) * r; tri[o++] = z; };
        for (var q = 0; q < 48; q++) { pt(q, .975, -.24); pt(q + 1, .975, -.24); pt(q, .6, 0); pt(q + 1, .975, -.24); pt(q + 1, .6, 0); pt(q, .6, 0); pt(q, .6, 0); pt(q + 1, .6, 0); pt(0, 0, .06); }
        shell[i] = E.shell(tri);
      }
    }
    function draw() {
      if (!E) return flat();
      for (var i = 0; i < 3; i++) if (body[i]) {
        var l = Math.min(1, lit[i]), s = .95 + .05 * l, f = FACE[i], m = E.model({ at: [place[i] / u, 0, .30 * l - .15], ry: -Math.atan(place[i] / u / far) + (still() ? 0 : .045 * sin(t * .5 + i * 2.1)), scale: s });
        body[i].model = dark[i].model = m; dark[i].gather = body[i].gather; body[i].gain = .66 + .42 * l; body[i].tint = -.14 + .14 * l;
        glow[i].at = [place[i] / u, (i ? .95 : .52) * s, -.6]; glow[i].rx = u * .62; glow[i].ry = u * (i ? 1.05 : .72); glow[i].gain = .03 + .085 * l * l;
        if (face[i]) { face[i].model = shell[i].model = E.mul(m, E.model({ at: [f[0], f[1], f[2]], ry: f[4], rz: f[5], scale: f[3] })); face[i].gain = .84 + .42 * l; shell[i].show = face[i].gather > .6; }
      }
      E.draw(t);
    }
    function flat() {
      var x = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1); if (!x || !P) return; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      function strew(a, n, X, Y, s, tone, light, gain, size) {   
        var bins = [], j, b; for (b = 0; b < 24; b++) bins.push([]); for (j = 0; j < n; j++) bins[Math.max(0, Math.min(23, a[j * 4 + 3] * 24 | 0))].push(j);
        bins.forEach(function (q, b) { var l = (b + .5) / 24, c = D.tint(tone(l, .5), D.TONES); x.fillStyle = 'rgba(' + c.map(function (v) { return Math.round(Math.min(1, v) * 255); }).join(',') + ',' + Math.min(1, .66 * light(l) * gain).toFixed(3) + ')'; q.forEach(function (j) { var d = size * (.8 + .4 * (j % 7) / 7); x.fillRect(X(a[j * 4], a[j * 4 + 1]) - d / 2, Y(a[j * 4], a[j * 4 + 1]) - d / 2, d, d); }); });
      }
      var base = h - FOOT * u, order = [2, 1, 0].sort(function (a, b) { return goal[a] - goal[b]; });
      order.forEach(function (i) {
        var l = goal[i], s = u * (.95 + .05 * l), cx = w / 2 + place[i], X = function (a) { return cx + a * s; }, Y = function (a, b) { return base - b * s; }, g = x.createRadialGradient(cx, base - s * (i ? .95 : .5), 0, cx, base - s * (i ? .95 : .5), s * .8), A = P[i], f = FACE[i], j, k;
        g.addColorStop(0, 'rgba(232,199,126,' + (.05 + .07 * l) + ')'); g.addColorStop(1, 'rgba(232,199,126,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = '#0d0a08'; for (j = 0; j < COUNT[i] * .95; j++) x.fillRect(X(A[j * 4]) - 1.1, Y(0, A[j * 4 + 1]) - 1.1, 2.2, 2.2);
        strew(A, COUNT[i], X, Y, s, bodyTone, bodyLight, .8 + .5 * l, .72);
        for (j = 0; j < 700; j++) { k = bell(); x.fillStyle = 'rgba(232,199,126,' + (.35 * R() * (1 - Math.abs(k))).toFixed(2) + ')'; x.fillRect(cx + k * s * .6, base + (bell() * .07 + .02) * s, 1, 1); }
        if (!G || kind < 0) return; var S = SHELLS[kind], fs = f[3] * s, c = cos(f[5]), n = sin(f[5]), mx = function (a, b) { return cx + f[0] * s + (a * c - b * n) * fs; }, my = function (a, b) { return base - f[1] * s - (a * n + b * c) * fs; };
        x.beginPath(); for (j = 0; j < 48; j++) { k = -Math.PI + j / 48 * TAU; x.lineTo(mx(cos(k) * S[j], sin(k) * S[j]), my(cos(k) * S[j], sin(k) * S[j])); } x.closePath(); x.fillStyle = '#0d0a08'; x.fill();
        strew(G, Math.min(MASKN, Math.round(8800 * Math.pow(fs / 36, 2))), mx, my, fs, maskTone, maskLight, .95 + .25 * l, .78);
      });
    }
    function step(now) {
      var d = Math.min(.25, (now - last) / 1000 || 0), e = 1 - Math.exp(-d * 4.5); last = now; t += d;
      for (var i = 0; i < 3; i++) { lit[i] += (goal[i] - lit[i]) * e; if (body[i]) body[i].gather = Math.min(1, body[i].gather + d * .8); if (face[i]) face[i].gather = Math.min(1, face[i].gather + d * .8); }
      draw(); raf = requestAnimationFrame(step);
    }
    function run() {
      cancelAnimationFrame(raf); raf = 0; if (!started || !P || !w) return;
      if (!E || still()) { t = 2; lit = goal.slice(); body.concat(dark, face).forEach(function (c) { c.gather = 1; }); return draw(); }
      if (vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); }
    }
    new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; run(); }, { threshold: .02 }).observe(host);
    new ResizeObserver(function () { var w0 = w, u0 = u; if (!started || !P || !measure() || w0 === w && u0 === u) return; make(); body.concat(dark, face).forEach(function (c) { c.gather = 1; }); run(); }).observe(host);
    document.addEventListener('visibilitychange', run); D.motion.addEventListener && D.motion.addEventListener('change', run);
    var maskFile = null;
    function wear() { if (!maskFile || kind < 0) return; G = grains(maskFile, kind * MASKN, MASKN, 0, 1); dress(); run(); }
    return {
      start: function () {
        if (started) return; started = true;
        Promise.all([D.bytes(BODIES, BODIES), D.bytes(MASKS, MASKS)]).then(function (r) { P = COUNT.map(function (n, i) { return grains(r[0], FROM[i], n, 1, 1.2); }); maskFile = r[1]; measure(); make(); wear(); run(); })
          .catch(function (e) { started = false; console.warn('people: ' + e.message); });
      },
      at: function (x) { var b = 0, m = 9; place.forEach(function (p, i) { var d = Math.abs(.5 + p / (w || 1) - x); if (d < m) { m = d; b = i; } }); return b; },
      light: function (i, all) { goal = [0, 1, 2].map(function (n) { return n === i ? 1 : all ? .85 : .68; }); run(); },
      mask: function (k) { if (k === kind) return; kind = k; wear(); }
    };
  };
})();
;
 
(function () {
  'use strict';
  if (window.mountHeart) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), LOOK = HERE + '../../_look/v2/', parts = null;
  var TICK = 3.4, WHOLE = 4.4, DIST = 6.2, SN = 24000, tau = Math.PI * 2;   
  var SEAL = [[0, 1.66], [1.57, -.13], [.68, -1.12], [-.68, -1.12], [-1.57, -.13]], NAME = [[0, 31], [-8, 40], [25, 31], [-25, 31], [8, 40]], MARK = ['I', 'II', 'III', 'IV', 'V'];
  var SIGN = { goal: [0, -.06, .92], monster: [0, -.02, 1.08], guide: [-.04, -.10, .90], plan: [0, .06, .86], act: [-.06, .02, .92] };   
  var TONES = ['#9e5421', '#e8bd73', '#ffe6b3', '#fffbf2'], DZ = [-1.3, -3.1, -6, -10.5, -17, -28];
  var rnd = Math.random, cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, sm = function (a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var gs = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(tau * rnd()); }, ex = function () { return -Math.log(1 - rnd()); };
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-heart-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-heart-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(LOOK + 'dust.js', function () { return window.DustV2; }).then(function () { return DustV2.font(); })
    ]));
  }
  window.mountHeart = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', d]); }, pick: function (id) { if (real) real.pick(id); else early.push(['pick', id]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]](e[1]); }); early = []; }); });
    return api;
  };
  function C(t) { return [16 * Math.pow(Math.sin(t), 3) * .1, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.72) * .1]; }
  var M = 2000, arc = [0]; for (var j = 1; j <= M; j++) { var a0 = C((j - 1) / M * tau), b0 = C(j / M * tau); arc.push(arc[j - 1] + Math.hypot(b0[0] - a0[0], b0[1] - a0[1])); }
  function T(s) { s = (s - Math.floor(s)) * arc[M]; var a = 0, b = M; while (b - a > 1) { var m = a + b >> 1; if (arc[m] < s) a = m; else b = m; } return (a + (s - arc[a]) / (arc[b] - arc[a] || 1)) / M * tau; }
  function out(t) { var a = C(t - .001), b = C(t + .001), x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }
  function room(p, o) { return Math.abs(p[0]) / Math.max(.05, Math.abs(o[0])); }   
  function heartDust(n, big) {   
    var A = new Float32Array(n * 3), B = new Float32Array(n * 3), ta = new Float32Array(n), tb = new Float32Array(n), la = new Float32Array(n), lb = new Float32Array(n), sz = new Float32Array(n), od = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var s = (i + rnd()) / n, t = T(s), q = rnd() * tau, r = rnd(); if (r < .34) q = (rnd() < .5 ? 0 : Math.PI) + gs() * .30;   
      var p = C(t), o = out(t), full = .19 * (.12 + .88 * Math.pow(Math.max(0, Math.sin(Math.min(t, tau - t))), .62)), w0 = room(p, o) * .90, r0 = full * w0 / Math.pow(Math.pow(full, 4) + Math.pow(w0, 4), .25), slim = cl(r0 / .07, 0, 1);
      var fold = 1 + (.10 * Math.sin(q * 5 + t * 9) + .05 * Math.sin(q * 11 - t * 14)) * slim, c = Math.cos(q), z = Math.sin(q), x = p[0] + o[0] * c * r0 * fold, y = p[1] + o[1] * c * r0 * fold, zz = z * r0 * 1.5 * fold;
      var nx = o[0] * c, ny = o[1] * c, edge = Math.pow(1 - Math.abs(z), 2), ridge = Math.pow(.5 + .5 * Math.cos(q * 5 + t * 9), 3), lam = cl(-.55 * nx + .55 * ny + .5 * z, 0, 1), s2 = rnd(), calm = .45 + .55 * slim;
      B.set([x, y, zz], i * 3); lb[i] = cl((z > -.2 ? 1 : .35) * (.34 + .70 * edge + .7 * ridge * lam) * (.40 + 1.1 * s2 * s2) * calm, 0, 1); tb[i] = cl(.88 + 1.25 * edge * (.6 + .7 * lam) + 1.3 * lam * ridge + .8 * (s2 - .5), 0, 3);
      var core = rnd() < .5, e = ex(), am = (core ? 1.8 * e : (4 + 2.6 * e * e) * (.45 + 1.1 * Math.pow(Math.sin(t * 9 + q * .7), 2))) / 99, wx = Math.sin(t * 5 + q * 2 + 1) * .045 * (rnd() < .5 ? .3 : 1), wy = Math.cos(t * 6 - q) * .04;
      A.set([x + (o[0] * .9 + nx * .3) * am + wx, y + (o[1] * .9 + ny * .3) * am + wy, zz * 1.6 + gs() * (core ? .06 : .42)], i * 3); la[i] = cl((core ? .80 : .85 * Math.exp(-am / .5)) * (.35 + s2), 0, 1); ta[i] = cl(.40 + .95 * s2 + (core ? .30 : 0), 0, 2.2); var g = rnd();
      sz[i] = (.0125 + .016 * Math.pow(rnd(), 5) + (core ? 0 : .012 * Math.pow(rnd(), 7))) * big; od[i] = s * 5; if (g < .035) { sz[i] = .085 + .06 * rnd(); lb[i] = .13 * calm; tb[i] = .8; la[i] = .10; ta[i] = .6; } else if (g < .06) { sz[i] = .03 + .035 * rnd(); la[i] = .30; lb[i] = .22 * calm; }
    }
    return { n: n, pos: A, pos2: B, tone: ta, tone2: tb, light: la, light2: lb, size: sz, order: od };
  }
  function thinHeart(n, k, big) {   
    var P = new Float32Array(n * 3), t0 = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n);
    for (var i = 0; i < n; i++) { var t = T(rnd()), p = C(t), o = out(t), h = i % 3, f = rnd() < .2 ? ex() * .06 * (rnd() < .45 ? -1 : 1) : gs() * .008, lim = room(p, o) * .85, w = cl((h - 1) * .028 * Math.sin(t * 2 + k), -lim, lim) + f * Math.min(1, lim / .05 + .1), g = .5 + .5 * Math.pow(Math.sin(t * 2.5 + k + h * 1.3), 2), s = rnd();
      P.set([p[0] + o[0] * w, p[1] + o[1] * w, .10 * Math.sin(t * 3 + h) + gs() * .03], i * 3); t0[i] = cl(.7 + 1.5 * s * g + k * .12, 0, 3); l[i] = cl(g * (.25 + .9 * s * s) * (.2 + .8 * sm(.05, .5, Math.min(t, tau - t))), 0, 1); z[i] = (.012 + .012 * Math.pow(s, 5)) * (1 + k * .32) * big; }
    return { n: n, pos: P, tone: t0, light: l, size: z };
  }
  function ball(n, r, tone) { var P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n); for (var i = 0; i < n; i++) { var a = rnd() * tau, h = rnd() * 2 - 1, q = ex() * r, c = Math.sqrt(1 - h * h); P.set([q * c * Math.cos(a), q * c * Math.sin(a), q * h], i * 3); t[i] = cl(tone - q / r * .4, .5, 3); l[i] = cl(Math.exp(-q / r / 2.4), .05, 1); z[i] = .011 + .015 * Math.pow(rnd(), 4); } return { n: n, pos: P, tone: t, light: l, size: z }; }
  function ring(n, r) {   
    var P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n);
    for (var i = 0; i < n; i++) { var a = (i + rnd()) / n * tau * 3, glow = rnd() < .22, q = r + (glow ? ex() * .026 : gs() * .0018); P.set([q * Math.cos(a), q * Math.sin(a), gs() * .01], i * 3); t[i] = glow ? .8 + .5 * rnd() : 1.05 + .55 * rnd() + .5 * Math.max(0, Math.cos(a - 2.2)); l[i] = glow ? .35 * rnd() : (.80 + .20 * Math.cos(a - 2.2)) * (.72 + .28 * rnd()); z[i] = glow ? .014 : .0165; }
    return { n: n, pos: P, tone: t, light: l, size: z };
  }
  function start(host, data, opt, whenReady) {
  var off = new AbortController(), motion = matchMedia('(prefers-reduced-motion: reduce)'), bye = false;
  function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
  function tell(kind, d) { d.control = 'heart'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
  function el(tag, cls, into) { var e = document.createElement(tag); if (cls) e.className = cls; if (into) into.appendChild(e); return e; }
  var stage = el('section', 'heartc', host), cv = el('canvas', 'hrt-cv', stage), title = el('h2', 'hrt-title', stage), box = el('div', 'hrt-seals', stage), how = el('p', 'hrt-how', stage), book = el('div', 'hrt-book', stage), head = el('h3', '', book), line = el('p', '', book), go = el('button', 'hrt-go', stage), next = el('p', 'hrt-next', stage);
  cv.setAttribute('aria-hidden', 'true'); box.setAttribute('role', 'group'); go.type = 'button'; var bar = el('i', '', go), goWord = el('span', '', go), READ = opt.read > 0 ? +opt.read : 2; stage.style.setProperty('--read', READ + 's');
  function still() { return !D || opt.still === true || motion.matches; }
  function asleep() { return bye || document.hidden || !seen || !!data.asleep || still(); }
  var D = DustV2(cv, { maxDpr: 2, tones: tones() }), seals = [], nameW = [], signs = {}, W = 0, H = 0, CY = 0, unit = 0, wide = null, seen = false;
  var cur = -1, held = false, soft = false, now = 0, until = 0, flow = .25, flowA = .25, flowB = .25, flowAt = 0, flowFor = 1, hit = -9, raf = 0, last = 0, readTimer = 0;
  function tones() { return data.tones && data.tones.length === 4 ? data.tones : TONES; }
  MARK.forEach(function (m, k) { var b = el('button', 'hrt-seal', box); b.type = 'button'; b.mark = el('b', '', b); b.word = el('span', '', b); b.setAttribute('aria-pressed', 'false'); hear(b, 'click', function () { tap(k); }); seals.push(b); });
  function read() {   
    if (!data.steps || data.steps.length !== 5) throw new Error('heart: five steps are fixed in v5');
    data.steps.forEach(function (s, k) { if (!SIGN[s.sign]) throw new Error('heart: no sign ' + s.sign); var b = seals[k], m = s.mark == null ? MARK[k] : String(s.mark); b.dataset.id = s.id; b.mark.textContent = m; b.word.textContent = s.label; b.setAttribute('aria-label', m + ' · ' + s.label); });
    var say = data.say || {}; stage.lang = data.lang || ''; if (say.control || data.title) stage.setAttribute('aria-label', say.control || data.title.replace(/\s+/g, ' ')); if (say.steps) box.setAttribute('aria-label', say.steps);
    [[title, data.title], [how, data.how], [next, data.next]].forEach(function (e) { e[0].textContent = e[1] || ''; e[0].hidden = !e[1]; }); goWord.textContent = data.go || ''; go.hidden = !data.go;
    tones().forEach(function (c, i) { stage.style.setProperty('--t' + i, c); });
  }
  function words() { var s = data.steps[cur]; if (!s) return; head.textContent = seals[cur].mark.textContent + ' · ' + s.label; line.textContent = s.line || ''; }
  function layout() {   
    var w = host.clientWidth; if (!w) return false; W = w; unit = Math.min(W * .245, W < 600 ? 108 : 118);
    var small = W < 600, top = small ? 62 : 26, k = unit / 95.55, y = data.title ? top + (title.offsetHeight || 72) : 8; title.style.top = top + 'px';
    CY = Math.round(y + 1.66 * unit + (small ? 61 * k : 50)); H = Math.round(CY + 286 * k); cv.style.height = H + 'px'; y = CY + (small ? 208 * k : 1.9 * unit); how.style.top = y + 'px'; y += data.how ? (small ? 40 : 32) : 10; book.style.top = y + 'px'; y += Math.max(82, book.offsetHeight); if (data.go) { go.style.top = y + 'px'; y += 44; } if (data.next) { y += small ? 10 : 2; next.style.top = y + 'px'; y += next.offsetHeight; } stage.style.height = Math.round(y + (small ? 26 : 16)) + 'px';
    nameW = seals.map(function (b) { b.word.style.fontSize = ''; var n = b.word.offsetWidth, most = W * .36; if (n > most) { b.word.style.fontSize = Math.max(14, 19 * most / n).toFixed(1) + 'px'; n = b.word.offsetWidth; } return n; }); return true;
  }
  function placeAll(at, big) {   
    var quiet = []; seals.forEach(function (b, i) {
      var p = at(i), a = big(i), w = nameW[i] / 2 + 1, x = cl(p.x, 28, W - 28), y = p.y, k = Math.min(1.15, unit / 95.55); b.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
      var nx = cl(x + NAME[i][0] * k, w, W - w), ny = y + NAME[i][1] * k + a * 4; b.word.style.transform = 'translate(-50%,-50%) translate(' + (nx - x).toFixed(2) + 'px,' + (ny - y).toFixed(2) + 'px)'; quiet.push([x, y, 18 + 6 * a, 18 + 6 * a], [nx, ny, w + 3, 17]); b.x = x; });
    return quiet;
  }
  var far, deep, tube, comet, cover, eido, rings, many;
  function build() {   
    if (eido) { [far, tube, cover, eido].concat(deep, comet, rings).forEach(function (c) { c.free(); }); cover = eido = null; }
    wide = W >= 600; deep = []; comet = []; rings = []; many = wide ? { far: 2000, tube: 40000, deep: [4200, 3400, 2700, 2100, 1600, 1100], eido: SN, cover: 3000, ring: 440, big: 1 } : { far: 900, tube: 27000, deep: [3300, 2600, 2000, 1500, 1100, 700], eido: 16000, cover: 2200, ring: 300, big: 1.13 };
    var i, n = many.far, P = new Float32Array(n * 3), t = new Float32Array(n), l = new Float32Array(n), z = new Float32Array(n), span = Math.max(6, W / unit * 1.15);
    for (i = 0; i < n; i++) { var d = i < 90 ? 1 + rnd() * 3.2 : -rnd() * 16, w = (DIST - d) / DIST, near = i > n - 60; if (near) d = 1.4 + rnd() * 2; P.set([(rnd() - .5) * span * w, (rnd() - .5) * 6 * w, d], i * 3); t[i] = .4 + 1.8 * rnd(); l[i] = .15 + .6 * rnd() * rnd(); z[i] = near ? .05 + .05 * rnd() : i < 90 ? .016 + .03 * rnd() * rnd() : .012 + .02 * rnd() + w * .004; }
    far = D.cloud({ n: n, pos: P, tone: t, light: l, size: z }); far.live = .07;
    DZ.slice().reverse().forEach(function (z, k) { k = DZ.length - 1 - k; var c = D.cloud(thinHeart(many.deep[k], k + 1, many.big)); c.z = z; c.k = k; c.dense = .7; deep.push(c); });
    tube = D.cloud(heartDust(many.tube, many.big)); tube.lap = 5; tube.live = .005; tube.dense = .8;
    for (i = 0; i < 5; i++) { var c = D.cloud(ball(i ? 90 : 240, i ? .035 : .055, 3)); c.lag = i * .035; c.loud = true; comet.push(c); }
    SEAL.forEach(function (s, i) { var c = D.cloud(ring(many.ring, .165)); c.loud = true; c.live = .0008; c.dense = .75; c.a = i === cur ? 1 : 0; rings.push(c); });
    if (cur >= 0) show(data.steps[cur].sign);
  }
  function take(name, g) {   
    var o = SIGN[name], n = g.n, P = new Float32Array(n * 3), Q = new Float32Array(3000 * 3);
    for (var i = 0; i < n; i++) { P[i*3] = g.pos[i*3] * o[2] + o[0]; P[i*3+1] = g.pos[i*3+1] * o[2] + o[1]; P[i*3+2] = g.pos[i*3+2] * o[2]; if (i < 3000) Q.set([P[i*3], P[i*3+1], P[i*3+2] - .06], i * 3); }
    signs[name] = { pos: P, tone: g.tone, light: g.light, back: Q };
  }
  function show(name) {
    var g = signs[name]; if (!g || !D || !tube) return; var n = many.eido, m = many.cover, f = { pos: g.pos.subarray(0, n * 3), tone: g.tone.subarray(0, n), light: g.light.subarray(0, n) }, b = g.back.subarray(0, m * 3);
    if (!eido) {   
      var z = new Float32Array(n); for (var i = 0; i < n; i++) z[i] = (.0115 + .010 * Math.pow(rnd(), 5)) * many.big; var loose = !still();
      cover = D.cloud({ n: m, pos: b, tone: 0, light: 1, size: .070, loose: loose }); cover.cover = .9; cover.live = 0; cover.loud = true;
      eido = D.cloud({ n: n, pos: f.pos, tone: f.tone, light: f.light, size: z, loose: loose }); eido.live = .0035; eido.dense = .85; eido.born = now; cover.spread = eido.spread = 1.1; return;
    }
    var sec = still() ? .001 : 1.15; eido.to(f, sec, { spread: .42, turn: 2.6 }); cover.to({ pos: b }, sec, { spread: .42, turn: 2.6 });
  }
  function step(k, quiet) {
    var first = cur < 0; cur = k; until = now + (k === 4 ? WHOLE : TICK);
    flowA = flow; flowB = k + 1.35; flowAt = now; flowFor = still() ? .001 : first ? 1.5 : Math.max(1.3, Math.min(1.9, Math.abs(flowB - flowA) * .5));
    seals.forEach(function (b, i) { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', String(i === k)); });
    book.setAttribute('aria-live', held ? 'polite' : 'off'); words(); book.classList.remove('in'); void book.offsetWidth; book.classList.add('in');
    show(data.steps[k].sign); if (still()) paint(); if (!quiet) tell('change', { step: data.steps[k].id });
  }
  function calm() { clearTimeout(readTimer); readTimer = 0; go.classList.remove('run'); }
  function leave() { calm(); if (!bye && cur >= 0) tell('change', { go: data.steps[cur].id }); }
  function free_() { held = false; until = now + .9; calm(); go.classList.remove('show'); }
  function tap(k, byPage) {
    calm(); hit = now; if (held && !soft && k === cur && !byPage) return free_();   
    held = true; soft = false; if (k !== cur) step(k, true); else book.setAttribute('aria-live', 'polite');
    void go.offsetWidth; go.classList.add('show', 'run'); readTimer = setTimeout(leave, READ * 1000);
    var s = data.steps[k]; tell('pick', { id: s.id, label: s.label, value: s.value === undefined ? null : s.value });
  }
  hear(go, 'click', leave); ['pointerdown', 'wheel', 'keydown', 'scroll'].forEach(function (n) { hear(window, n, calm, { capture: true, passive: true }); });
  function beat(t) { var p = (t / 1.25) % 1; if (p < 0) p++; return Math.exp(-Math.pow((p - .12) / .055, 2)) + .55 * Math.exp(-Math.pow((p - .34) / .065, 2)); }
  function flowAnim(t) { var x = cl((t - flowAt) / flowFor, 0, 1); x = x < .5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2; return flowA + (flowB - flowA) * x; }
  function pose(t, st) {
    var sway = st ? .12 : Math.sin(t * .42) * .30, e = cl((now - flowAt) / 1.7, 0, 1), dolly = st ? 0 : .22 * Math.sin(t * .31) - .34 * Math.sin(Math.PI * e), d = DIST - dolly, up = st ? .1 : .10 + .10 * Math.sin(t * .29 + 1), y0 = (CY - H / 2) / unit;
    D.camera({ eye: [Math.sin(sway) * d, y0 + up * d * .6, Math.cos(sway) * d], at: [0, y0, 0], fov: 2 * Math.atan(H / (2 * unit * DIST)) * 180 / Math.PI, roll: st ? 0 : .012 * Math.sin(t * .5) });
    var b = st ? 0 : beat(t), tapK = st ? 0 : Math.exp(-Math.pow((now - hit - .14) / .10, 2)), m = D.model({ scale: 1 + .026 * b + .03 * tapK, ry: st ? 0 : .05 * Math.sin(t * .7) });
    tube.model = m; tube.flow = flow; tube.gain = 1 + .22 * b + .3 * tapK; tube.wave = (t * .8) % 5; tube.waveGain = st ? 0 : .8; tube.front = st ? .25 : .25 + 1.35 * (1 - sm(flowAt + flowFor * .55, flowAt + flowFor + .5, now));
    deep.forEach(function (c) { var q = st ? 0 : beat(t - .10 * (c.k + 1)), z = c.z; c.model = D.model({ scale: 1 + (.03 + .008 * c.k) * q, at: [.5 * Math.sin(sway) * z, .020 * -z, z] }); c.gain = [1, 1.05, 1.15, 1.3, 1.5, 1.8][c.k] * (.85 + .8 * q); });
    var o = D.project([0, .12, 0]); deep.forEach(function (c) { c.veil = [o.x, o.y, unit * .80, unit * .95, .72]; });
    comet.forEach(function (c) { var f = flowAt + flowFor, a = cl((now - flowAt) / .2, 0, 1) * (1 - sm(f - .35, f + .15, now)), s = flowAnim(now - c.lag), p = C(T(cl(s - .3, 0, 5) / 5)); c.model = D.mul(m, D.model({ at: [p[0], p[1], .16] })); c.gain = st ? 0 : a * (c.lag ? .55 : 1); });
    if (eido) { if (eido.born != null) { eido.gather = cover.gather = st ? 1 : cl((now - eido.born) / 1.5, 0, 1); }
      eido.model = cover.model = D.model({ ry: st ? 0 : sway * .45 + .10 * Math.sin(t * .9), scale: 1 + .012 * b + .02 * tapK, at: [0, st ? 0 : .015 * Math.sin(t * 1.1), .12] }); eido.gain = .92 + .12 * b; }
    var at = [], quiet = placeAll(function (i) { return at[i] = D.project([SEAL[i][0], SEAL[i][1], .05], m); }, function (i) { var c = rings[i]; return c.a += ((i === cur ? 1 : 0) - c.a) * (st ? 1 : .09); });
    rings.forEach(function (c, i) { c.model = D.mul(m, D.model({ at: [SEAL[i][0] + (seals[i].x - at[i].x) / at[i].scale, SEAL[i][1], .05], rz: t * .15, scale: 1 + .30 * c.a + .05 * b * c.a })); c.gain = 1.5 + .5 * c.a; c.tint = 1.3 * c.a; });
    if (data.title) quiet.push([W / 2, parseFloat(title.style.top) + title.offsetHeight / 2, 158, title.offsetHeight / 2 + 12]); D.quiet = quiet;
  }
  function paint() {   
    if (!W && !layout()) return; if (!D) return plain(); if (!tube) build();
    flow = flowB; now = Math.max(now, flowAt + 9); D.resize(); pose(4, true); D.draw(4); D.draw(5);   
  }
  var flat;
  function plain() {   
    var x2 = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), col = tones(), quiet = placeAll(function (i) { return { x: W / 2 + SEAL[i][0] * unit, y: CY - SEAL[i][1] * unit }; }, function (i) { return i === cur ? 1 : 0; });
    if (!x2) return; flat = flat || { tube: heartDust(30000, 1.1), deep: DZ.slice(0, 4).map(function (z, k) { return thinHeart(2600 - k * 450, k + 1, 1); }), ring: ring(700, .165) };
    cv.width = W * dpr; cv.height = H * dpr; x2.setTransform(dpr, 0, 0, dpr, 0, 0);
    function put(x, y, z, tone, light, size) { var k = DIST / (DIST - z) * unit, r = size * k * .8; if (r > 3) return; x2.globalAlpha = Math.min(1, light); x2.fillStyle = col[cl(Math.round(tone), 0, 3)]; x2.fillRect(W / 2 + x * k - r / 2, CY - y * k - r / 2, r, r); }
    flat.deep.forEach(function (q, k) { for (var i = 0; i < q.n; i++) { var z = DZ[k], x = q.pos[i*3] - .055 * z, y = q.pos[i*3+1] - .06 * z; put(x, y, z, q.tone[i], q.light[i] * .8, q.size[i]); } });
    var q = flat.tube, i; for (i = 0; i < q.n; i++) { var w = q.order[i] < cur + 1, P = w ? q.pos2 : q.pos; put(P[i*3], P[i*3+1], P[i*3+2], (w ? q.tone2 : q.tone)[i], (w ? q.light2 : q.light)[i], q.size[i]); }
    var g = signs[data.steps[cur].sign]; if (g) { x2.globalAlpha = 1; x2.globalCompositeOperation = 'destination-out'; for (i = 0; i < 3000; i++) { x2.beginPath(); x2.arc(W / 2 + g.back[i*3] * unit, CY - g.back[i*3+1] * unit, .03 * unit, 0, 7); x2.fill(); } x2.globalCompositeOperation = 'source-over'; for (i = 0; i < SN; i++) put(g.pos[i*3], g.pos[i*3+1], g.pos[i*3+2], g.tone[i], g.light[i], .012); }
    x2.globalAlpha = 1; x2.globalCompositeOperation = 'destination-out'; x2.filter = 'blur(3px)'; quiet.forEach(function (z, i) { x2.beginPath(); x2.ellipse(z[0], z[1], z[2] - (i % 2 ? 2 : 0), z[3] - (i % 2 ? 4 : 0), 0, 0, 7); x2.fill(); }); x2.filter = 'none'; x2.globalCompositeOperation = 'source-over';
    seals.forEach(function (b, k) { var a = k === cur ? 1.3 : 1, r = flat.ring, y = CY - SEAL[k][1] * unit; for (var i = 0; i < r.n; i++) put((b.x - W / 2) / unit + r.pos[i*3] * a, (CY - y) / unit + r.pos[i*3+1] * a, 0, r.tone[i] + (a > 1 ? 1.3 : 0), r.light[i], r.size[i]); }); x2.globalAlpha = 1;
  }
  function frame(ms) {
    raf = 0; if (asleep()) { last = 0; return; } if (D.lost) return lost();
    var dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; now += dt;
    if (!held && opt.auto !== false && now > until) step((cur + 1) % 5);
    flow = flowAnim(now); D.resize(); pose(now); D.draw(now); raf = requestAnimationFrame(frame);
  }
  function lost() { D = null; tube = eido = null; var c = cv.cloneNode(false); cv.replaceWith(c); cv = c; paint(); }   
  function wake() { if (bye || cur < 0) return; if (data.asleep || document.hidden || !seen) calm(); if (still()) { cancelAnimationFrame(raf); raf = 0; paint(); return; } if (asleep()) return; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function fit() { if (bye || !layout()) return; if (D && (W >= 600) !== wide) build(); if (still()) paint(); else if (D && cur >= 0) { D.resize(); pose(now); D.draw(now); } }
  read(); layout(); if (D && W) build();
  function at(id) { return data.steps.findIndex(function (s) { return s.id === id; }); }
  function hold(id) { var k = at(id); if (k < 0) { if (held) free_(); return; } held = soft = true; calm(); go.classList.add('show'); if (k !== cur) step(k, true); }
  held = soft = at(data.step) >= 0; step(Math.max(0, at(data.step)), true); if (held) go.classList.add('show');
  var eye = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }); eye.observe(stage);
  var size = new ResizeObserver(function () { if (host.clientWidth !== W) fit(); }); size.observe(host);
  hear(document, 'visibilitychange', wake); hear(motion, 'change', function () { stage.classList.toggle('still', still()); wake(); }); stage.classList.toggle('still', still());
  if (document.fonts) document.fonts.ready.then(fit);
  var order = data.steps.slice(cur).concat(data.steps.slice(0, cur)).map(function (s) { return s.sign; }).filter(function (s, i, l) { return l.indexOf(s) === i; }), told = false;
  function fetchSigns(list) { return list.reduce(function (p, name) { return p.then(function () { return signs[name] ? 0 : DustV2.sign(name).then(function (g) { if (bye) return; take(name, g); if (data.steps[cur].sign === name) { show(name); if (still()) paint(); } if (!told) { told = true; whenReady(); } }); }); }, Promise.resolve()).catch(function (e) { if (!told) { told = true; whenReady(); } console.warn('heart: ' + e.message); }); }
  fetchSigns(order);
  return {
    set: function (d) {
      var was = data.steps[cur] && data.steps[cur].sign; Object.keys(d).forEach(function (k) { data[k] = d[k]; }); read();
      if (d.tones && D) D.tones(tones()); if (d.steps) { fetchSigns(data.steps.map(function (s) { return s.sign; })); words(); if (data.steps[cur].sign !== was) show(data.steps[cur].sign); }
      layout(); if (d.step !== undefined) hold(d.step); delete data.step; wake();
    },
    pick: function (id) { var k = at(id); if (k >= 0) tap(k, true); },
    destroy: function () { bye = true; if (!told) { told = true; whenReady(); } calm(); cancelAnimationFrame(raf); off.abort(); eye.disconnect(); size.disconnect(); if (D) D.free(); D = null; signs = {}; flat = null; stage.remove(); }
  };
  }
})();
;
 
(function () {
  'use strict';
  if (window.mountAttentiometer) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), parts = null, STEP = 2400;
  function script(url, have) { return have() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { no(new Error('no file ' + url)); }; document.head.appendChild(s); }); }
  function load() {   
    return parts || (parts = Promise.all([
      new Promise(function (ok) { if (document.querySelector('[data-attentiometer-css]')) return ok(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HERE + 'control.css'; l.setAttribute('data-attentiometer-css', ''); l.onload = l.onerror = ok; document.head.appendChild(l); }),
      script(HERE + '../../_look/v2/dust.js', function () { return window.DustV2; }).then(function () { return window.DustV2.font(); }), script(HERE + 'world.js', function () { return mountAttentiometer.world; })
    ]).catch(function (e) { parts = null; throw e; }));
  }
  window.mountAttentiometer = function (host, data, options) {
    var early = [], real = null, over = false, api = {
      set: function (d) { if (real) real.set(d); else early.push(['set', [d]]); }, pick: function (id, v) { if (real) real.pick(id, v); else early.push(['pick', [id, v]]); },
      destroy: function () { over = true; if (real) real.destroy(); real = null; early = []; }, state: function () { return real ? real.state() : null; }, still: function () { return real && real.still.apply(null, arguments); }
    };
    api.ready = load().then(function () { if (over) return api; return new Promise(function (ok) { real = start(host, JSON.parse(JSON.stringify(data)), options || {}, function () { ok(api); }); early.forEach(function (e) { real[e[0]].apply(null, e[1]); }); early = []; }); });
    return api;
  };
  function el(tag, cls, into, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; if (into) into.appendChild(e); return e; }
  function sign(v) { return (v > 0 ? '+' : '') + v; }
  function has(v) { return typeof v === 'number'; }
  function start(host, data, opt, whenReady) {
    var Dust = window.DustV2, off = new AbortController(), bye = false, motion = Dust.motion, X = null, flat = false, W = 0, SC = mountAttentiometer.world.scenes;
    function hear(e, t, f, o) { o = o || {}; o.signal = off.signal; e.addEventListener(t, f, o); }
    function still() { return flat || opt.still === true || motion.matches; }
    function tell(kind, d) { d.control = 'attentiometer'; host.dispatchEvent(new CustomEvent('control:' + kind, { bubbles: true, detail: d })); }
    if (!data.levels || data.levels.length !== 5 || !data.actions || data.actions.length !== 5) throw new Error('attentiometer: five levels and five actions are fixed in v5');
    var root = el('div', 'atm' + (opt.film ? ' film' : ''), host), world = el('div', 'atm-world', root), cv = el('canvas', 'atm-cv', world), bloom = el('canvas', 'atm-bloom', world), img = null, stage = el('div', 'atm-stage', world), tags = el('div', 'atm-tags', world);
    cv.setAttribute('aria-hidden', 'true'); bloom.setAttribute('aria-hidden', 'true'); root.setAttribute('role', 'group');
    var top = el('div', 'atm-top', root), title = el('p', 'atm-title', top), kicker = el('p', 'atm-kicker', top), ask = el('p', 'atm-ask', top); title.setAttribute('role', 'heading'); title.setAttribute('aria-level', '2');
    var low = el('div', 'atm-low', root), go = el('button', 'atm-go', low), gs = el('span', '', go);
    gs.innerHTML = '<svg viewBox="0 0 17 17" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8.5" cy="8.5" r="7.7"/><path stroke="none"/></svg>'; var icon = gs.querySelector('path'), goText = el('i', '', gs);
    var how = el('p', 'atm-how', low), line = el('p', 'atm-line', low), save = el('button', 'atm-save', low), saveText = el('span', '', save), long = el('p', 'atm-long', low), count = el('p', 'atm-count', low), notes = el('div', 'atm-notes', low); line.setAttribute('role', 'status'); count.setAttribute('aria-live', 'polite');
    var nums = [0, 1, 2, 3, 4].map(function (i) { var b = el('button', 'atm-n', tags); el('i', '', b); hear(b, 'click', function () { halt(); level(i, 'tap'); }); return b; });
    var seals = [0, 1, 2, 3, 4].map(function (k) { var b = el('button', 'atm-s', tags); el('u', '', b); el('b', '', b); el('em', '', b); hear(b, 'click', function () { halt(); action(k, 'tap'); }); return b; });
    function where(v, d) { var i = data.levels.findIndex(function (l) { return l.value === v; }); return i < 0 ? d : i; }
    function which(id) { return data.actions.findIndex(function (a) { return String(a.id) === String(id); }); }
    function rated(k) { return (data.rated || {})[data.actions[k].id]; }
    function kind(k) { var i = SC.indexOf(data.actions[k].scene); return i < 0 ? k : i; }
    var lv = where(data.level, 2), cur = Math.max(0, which(data.action)), run = !still() && opt.auto !== false && data.play !== false && !(opt.film && opt.auto !== true), dir = 1, saved = false, timer = 0, flash = 0;
    var val = lv, mark = cur, act = [0, 0, 0, 0, 0], born = 0, t = 0, last = 0, frame = 0, seen = true, asleep = !!data.asleep;
    function name(k) { return String(data.actions[k].name); }
    function sentence(k, i) { return sign(data.levels[i].value) + ' · ' + data.actions[k].say[i]; }
    function fit(e, size, room) { e.style.fontSize = ''; var g = document.createRange(); g.selectNodeContents(e); var w = g.getBoundingClientRect().width; if (w > room && room > 0) e.style.fontSize = Math.floor(size * room / w * 10) / 10 + 'px'; }
    function put(e, s) { if (e.textContent === s) return false; e.textContent = s; return true; }
    function words() {
      if (bye) return; var S = data.say || {}, room = Math.min(root.clientWidth, 640) - 14, n = 0;
      root.lang = data.lang || ''; root.setAttribute('aria-label', data.kicker || data.title || ''); put(title, data.title || ''); put(kicker, data.kicker || ''); put(ask, (data.ask || '').replace('{name}', name(cur))); fit(title, 24.5, room); fit(ask, 21, room);
      var fresh = put(line, sentence(cur, lv)); fit(line, 24, room); if (fresh && !still() && line.animate) line.animate([{ opacity: .2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' });
      nums.forEach(function (b, i) { put(b.firstChild, sign(data.levels[i].value)); b.dataset.value = data.levels[i].value; b.setAttribute('aria-pressed', String(i === lv)); b.setAttribute('aria-label', sentence(cur, i)); });
      seals.forEach(function (b, k) { var v = rated(k), e = b.lastChild; if (has(v)) n++; b.dataset.id = data.actions[k].id; b.setAttribute('aria-pressed', String(k === cur)); put(b.firstChild, has(v) ? sign(v) : ''); put(b.children[1], data.actions[k].n || ''); if (put(e, name(k)) || !e.style.fontSize) fit(e, 16, 72); });
      put(goText, run ? S.stop : S.next); icon.setAttribute('d', run ? 'M5.7 5h2v7h-2zM9.3 5h2v7h-2z' : 'M6.4 4.8l5.4 3.7-5.4 3.7z'); put(how, S.how || ''); how.hidden = !run || !S.how; put(long, data.levels[lv].long || ''); long.hidden = run || saved || !data.levels[lv].long;
      put(saveText, has(rated(cur)) ? S.change : S.save); put(count, (S.count || '').replace('{n}', n).replace('{total}', 5)); count.hidden = !S.count;
      var all = data.notes || []; if (notes.textContent !== all.join('')) { notes.textContent = ''; all.forEach(function (s) { el('p', '', notes, s); }); }
      if (still()) picture();
    }
    function tones() { var T = data.tones; ['ember', 'gold', 'soft', 'line'].forEach(function (n, i) { if (!T) return root.style.removeProperty('--atm-' + n); root.style.setProperty('--atm-' + n, 'rgb(' + Dust.tint([.35, 1.45, 1.6, .75][i], T).map(function (c) { return Math.round(c * 255 * (i === 2 ? .82 : 1)); }) + ')'); }); if (X) X.tones(T || null); }
    function changed(by) { tell('change', { id: data.actions[cur].id, level: data.levels[lv].value, by: by }); }
    function level(i, by) { lv = i; saved = false; words(); changed(by); }
    function action(k, by) { cur = k; var v = rated(k); saved = has(v); if (saved) lv = where(v, lv); words(); changed(by); }
    function halt() { if (!run) return false; run = false; clearInterval(timer); if (X && !flat) lv = Math.max(0, Math.min(4, Math.round(val))); words(); return true; }
    function play() { if (run || still()) return; run = true; saved = false; clock(); words(); }
    function clock() { clearInterval(timer); if (run) timer = setInterval(stroll, STEP); }
    function resting() { return bye || asleep || !seen || document.hidden; }
    function stroll() {   
      if (!run || resting()) return; if (lv + dir > 4 || lv + dir < 0) { dir = -dir; if (data.next !== false) { cur = (cur + 1) % 5; saved = false; words(); changed('walk'); return; } } lv += dir; words(); changed('walk');
    }
    function rate() { halt(); var a = data.actions[cur], v = data.levels[lv].value; data.rated = data.rated || {}; data.rated[a.id] = v; saved = true; flash = 1; words(); tell('pick', { id: a.id, label: a.name, value: v }); }
    hear(go, 'click', function () { if (!halt()) level((lv + 1) % 5, 'tap'); }); hear(stage, 'click', function () { if (!opt.film && !halt()) level((lv + 1) % 5, 'tap'); }); hear(save, 'click', rate);
    hear(root, 'keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !opt.film) { e.preventDefault(); halt(); level(Math.max(0, Math.min(4, lv + d)), 'tap'); } });
    function place(e, q) { e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; }
    function lay(num, seal) { var h = Math.min(W, 1200) / 2; for (var i = 0; i < 5; i++) { place(nums[i], num(i)); var q = seal(i); q.x = Math.max(W / 2 - h + (i ? 38 : 28), Math.min(W / 2 + h - 37, q.x)); place(seals[i], q); } }
    function had() { return [0, 1, 2, 3, 4].map(function (k) { return has(rated(k)); }); }
    function show(dt, calm) { if (!X || X.lost()) return; X.draw({ t: t, dt: dt, born: born, val: val, act: act, mark: mark, flash: flash, had: had(), still: calm }); lay(X.num, X.seal); }
    function goal() { return act.map(function (x, i) { return i === kind(cur) ? 1 : 0; }); }
    function picture() {   
      if (bye) return; if (X && !flat) { val = lv; mark = cur; act = goal(); flash = 0; born = 9; t = 3; show(0, true); return; }
      if (!flat) return; if (!img) { img = el('img', 'atm-still', null); img.alt = ''; img.decoding = 'async'; world.insertBefore(img, stage); } var u = Dust.files['attentiometer/still/' + SC[kind(cur)] + '-' + lv + '.webp'] || HERE + 'still/' + SC[kind(cur)] + '-' + lv + '.webp'; if (img.getAttribute('src') !== u) img.src = u;
      lay(function (i) { var q = mountAttentiometer.world.num(i); q.x += W / 2; return q; }, function (i) { var q = mountAttentiometer.world.seal(i); q.x += W / 2; return q; });
    }
    function tick(now) {
      frame = 0; if (bye || still()) return; if (resting()) { last = 0; return; }
      var raw = last ? Math.min(.25, (now - last) / 1000) : .016, k = function (s) { return 1 - Math.exp(-raw * s); }, g = goal(), i; last = now; t += raw; born += raw;
      val += (lv - val) * k(3.4); mark += (cur - mark) * k(4.5); for (i = 0; i < 5; i++) act[i] += (g[i] - act[i]) * k(2.3); flash *= Math.exp(-raw * 1.8);
      show(raw, false); frame = requestAnimationFrame(tick);
    }
    function wake() { if (still()) { picture(); return; } if (!frame && !resting() && X) { last = 0; frame = requestAnimationFrame(tick); } }
    function without() { if (flat) return; flat = true; run = false; clearInterval(timer); cv.style.display = bloom.style.display = 'none'; words(); }
    hear(cv, 'webglcontextlost', function () { if (!bye) without(); });
    hear(document, 'visibilitychange', wake); hear(motion, 'change', function () { if (still()) { run = false; clearInterval(timer); } words(); wake(); });
    var sight = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '80px' }); sight.observe(root);
    var sizes = new ResizeObserver(function () { if (bye || root.clientWidth === W) return; W = root.clientWidth; if (X) X.size(); words(); wake(); }); sizes.observe(root); W = root.clientWidth;
    tones(); words(); clock();
    mountAttentiometer.world.load(Dust, HERE).then(function (S) { if (bye) return; X = mountAttentiometer.world.make(Dust, cv, bloom, S, data.tones || null); if (!X) return without(); if (still()) picture(); else { show(0, false); wake(); } }).catch(function (e) { console.warn('attentiometer: ' + e.message); if (!bye) without(); }).then(whenReady);
    return {
      set: function (d) {
        d = JSON.parse(JSON.stringify(d || {})); var a = d.action, l = d.level, p = d.play, moved = false; if ('asleep' in d) { asleep = !!d.asleep; } ['action', 'level', 'play', 'asleep'].forEach(function (k) { delete d[k]; }); Object.assign(data, d); if ('tones' in d) tones();
        if (a != null || l != null) halt(); if (a != null && which(a) >= 0) { cur = which(a); saved = has(rated(cur)); if (saved && l == null) lv = where(rated(cur), lv); moved = true; } if (l != null) { lv = where(l, lv); saved = false; moved = true; }
        if (p === false) halt(); if (p === true) play(); words(); if (moved) changed('set'); wake();
      },
      pick: function (id, v) { var k = which(id); if (k < 0) throw new Error('attentiometer: no action ' + id); halt(); cur = k; if (v != null) lv = where(v, lv); rate(); },   
      state: function () { return { action: data.actions[cur].id, level: data.levels[lv].value, rated: Object.assign({}, data.rated), playing: run, flat: flat, live: !!X && !flat, val: val, grains: X ? X.facts.grains : 0, sun: X ? X.facts.sun : null }; },
      still: function (k, i, type, q) { cur = k; lv = i; val = i; mark = k; act = goal(); flash = 0; born = 9; t = 3; show(0, true);
        var o = document.createElement('canvas'), x = o.getContext('2d'); o.width = cv.width; o.height = Math.round(cv.height * 560 / 724); x.fillStyle = '#000'; x.fillRect(0, 0, o.width, o.height); x.drawImage(cv, 0, 0); x.filter = 'blur(' + 8 * cv.width / W + 'px) brightness(1.45)'; x.globalAlpha = .58; x.globalCompositeOperation = 'lighter'; x.drawImage(bloom, 0, 0, cv.width, cv.height); return o.toDataURL(type, q); },   
      destroy: function () { if (bye) return; bye = true; clearInterval(timer); cancelAnimationFrame(frame); off.abort(); sight.disconnect(); sizes.disconnect(); if (X) X.free(); X = null; root.remove(); }
    };
  }
})();
;
 
(function () {
  'use strict';
  if (mountAttentiometer.world) return;
  var F = 810, EY = 1.06, HZ = 362, AD = 6.8, CX = 195, CY = 270, R0 = 121, R1 = 152, RN = 137, u = AD / F, TAU = Math.PI * 2, H = 724;
  var SCENES = ['goal', 'monster', 'guide', 'path', 'climb'], PIX = ['mountain-0', 'mountain-1', 'mountain-2', 'dawn', 'storm'];
  var NODE = [0, 1, 2, 3, 4].map(function (i) { var k = i - 2; return [CX + 74 * k, 510 - 5 * k * k]; });
  function un(x, y, d) { return [(x - CX) * d / F, EY - (y - HZ) * d / F, -d]; }          
  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function px(k) { return k * u; }                                                          
  var numAt = [0, 1, 2, 3, 4].map(function (i) { var a = Math.PI * (1 - (i + .5) / 5); return un(CX + RN * Math.cos(a), CY - RN * Math.sin(a), AD); }), sealAt = NODE.map(function (q) { return un(q[0], q[1], AD - .74); });
  function flat(q) { return { x: F * q[0] / -q[2], y: HZ - (q[1] - EY) * F / -q[2] }; }      
  function beast(m, n) {   
    var sd = 5, ix = [], i, j, k, q = { n: n, pos: new Float32Array(n * 3), tone: new Float32Array(n), light: new Float32Array(n) }; for (i = 0; i < m.n; i++) { sd = sd * 16807 % 2147483647; ix.push([Math.pow(sd / 2147483647, 1 / (.08 + m.light[i])), i]); } ix.sort(function (a, b) { return b[0] - a[0]; });
    for (j = 0; j < n; j++) { i = ix[j][1]; for (k = 0; k < 3; k++) q.pos[j * 3 + k] = m.pos[i * 3 + k]; q.tone[j] = m.tone[i]; q.light[j] = m.light[i]; } return q;
  }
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
      draw: function (q) {   
        if (D.lost) return; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var U = common(sky, q); gl.bindVertexArray(none); gl.uniform2f(U.size, q.w, H);
        q.sky.forEach(function (s) { if (s.gain < .01) return; hang(U, 'L0', 0, tex[s.tex]); gl.uniform3fv(U.at, s.at); gl.uniform2f(U.r, s.rx, s.ry); gl.uniform1f(U.gain, s.gain); gl.uniform1f(U.open, q.open); gl.uniform1f(U.turn, s.turn); gl.uniform1f(U.deep, s.deep || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
        U = common(land, q); hang(U, 'L0', 0, tex[0]); hang(U, 'L1', 1, tex[1]); hang(U, 'L2', 2, tex[2]); gl.uniform3fv(U.mixed, q.light); gl.uniform1f(U.gain, q.gain); gl.uniform1f(U.open, q.gather); gl.uniform1f(U.bias, q.dpr > 1.5 ? -.7 : -.9);
        gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
      },
      free: function () { progs.forEach(function (p) { gl.deleteProgram(p); }); tex.forEach(function (x) { gl.deleteTexture(x); }); bufs.forEach(function (b) { gl.deleteBuffer(b); }); gl.deleteVertexArray(vao); gl.deleteVertexArray(none); }
    };
  }
  function World(Dust, cv, bloom, S, tones) {
    var under = null, phase = 1.1, D = Dust(cv, { maxDpr: 2, tones: tones || undefined }); if (!D) return null;
    var sd = 77, C = {}, G = {}, all = [], bx = bloom.getContext('2d'), W = 390, rich = 1, L = Layers(D, S);
    function r() { sd = sd * 16807 % 2147483647; return sd / 2147483647; } function g() { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r()); }
    function paint(t) { var T = t ? t.map(function (x, i) { return Dust.tint(i, t); }) : Dust.TONES; if (t) D.tones(t); L.tones(T); } paint(tones);
    function bag() { return { p: [], t: [], l: [], s: [], w: [] }; }
    function put(b, q, tone, light, size, w) { b.p.push(q[0], q[1], q[2]); b.t.push(tone); b.l.push(light); b.s.push(size); b.w.push(w || 0); }
    function made(name, b, o) {   
      var n = b.t.length, x = { n: n, pos: new Float32Array(n * 3), tone: new Float32Array(n), light: new Float32Array(n), size: new Float32Array(n), w: new Float32Array(n) }, ix = [], i, j, k; for (i = 0; i < n; i++) ix.push(i); for (i = n - 1; i > 0; i--) { j = r() * (i + 1) | 0; k = ix[i]; ix[i] = ix[j]; ix[j] = k; }
      for (i = 0; i < n; i++) { j = ix[i]; x.pos[i * 3] = b.p[j * 3]; x.pos[i * 3 + 1] = b.p[j * 3 + 1]; x.pos[i * 3 + 2] = b.p[j * 3 + 2]; x.tone[i] = b.t[j]; x.light[i] = b.l[j]; x.size[i] = b.s[j]; x.w[i] = b.w[j]; }
      return keep(name, x, o);
    }
    function keep(name, x, o) { o = o || {}; var c = D.cloud(Object.assign(x, { loose: o.loose })); ['clip', 'live', 'spread', 'wrap', 'hide'].forEach(function (k) { if (o[k] != null) c[k] = o[k]; }); c.loud = !/^(wind|wave|near|ground)$/.test(name); c.few = o.few || .68; all.push(c); if (name) C[name] = c; return c; }
    function baked(name, size, o) { var q = S[name], s = new Float32Array(q.n); for (var i = 0; i < q.n; i++) s[i] = size(); return keep(name, { n: q.n, pos: q.pos, tone: q.tone, light: q.light, day: q.day, w: q.w, size: s }, o); }
    (function build() {
      var b, i, j, k, a, q, x, y, R, t, o;
      b = bag(); for (i = 0; i < 700; i++) { k = Math.pow(r(), 5); put(b, un(60 + 270 * r(), 125 + 270 * r(), 160), 1.2 + 1.8 * r(), .16 + k, .19 * (1 + 1.1 * k)); } made('stars', b, { clip: 1 });
      b = bag(); while (b.t.length < 1500) { a = r() * TAU; R = 170 * Math.pow(r(), .8); k = Math.exp(-R / 80); if (r() < k * 1.2) put(b, [R * Math.cos(a) * 150 / F, R * Math.sin(a) * 118 / F, 0], 1. + 1.8 * Math.exp(-R / 40) + .6 * r(), (.25 + .8 * k) * r(), .15 + .17 * r()); } made('rays', b, { clip: 1 });
      b = bag(); for (i = 0; i < 900; i++) { a = r() * TAU; R = i % 3 ? 11 * Math.sqrt(r()) : 11 + 9 * r() * r(); put(b, [R * Math.cos(a) * 149 / F, R * Math.sin(a) * 149 / F, 0], 2.1 + .9 * r(), (i % 3 ? .55 : .4) * (.4 + r()), .20 + .12 * r()); } made('sun', b, { clip: 1 });
      b = bag(); for (i = 0; i < 1500; i++) { R = 150 * Math.pow(r(), .62); a = (r() * 3 | 0) * 2.094 + R * .047 + g() * .30; k = Math.exp(-Math.pow(R / 118, 2)); put(b, [R * Math.cos(a) * 140 / F, R * Math.sin(a) * 140 / F, g() * 3], 1.2 + 1.7 * r() * r() + .6 * k, (.2 + .8 * k) * (.25 + .75 * r()), .17 + .26 * Math.pow(r(), 4)); } made('storm', b, { clip: 1, few: .4 });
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
      b = bag(); function yN(x) { return 510 - 20 * x * x / 148 / 148; }
      for (i = 0; i < 4600; i++) { x = (r() * 2 - 1) * 172; k = Math.pow(r(), 2); y = yN(x) + g() * (i % 3 ? 1.0 : 4.2); if (NODE.some(function (q) { var a = (CX + x - q[0]) / 25, c = (y - q[1]) / 14; return a * a + c * c < 1; })) continue; put(b, un(CX + x, y, AD - .75 * (1 - x * x / 30000)), 1.1 + 1.5 * r(), (i % 3 ? .95 : .4) * (.3 + .9 * r() * r()), px(.75 + .7 * r() * r()), x / 344 + .5); } made('line', b, { few: .62 });
      C.node = NODE.map(function (q) { var b = bag(); for (i = 0; i < 420; i++) { a = r() * TAU; R = i % 4 ? 1 + g() * .022 : 1 + Math.abs(g()) * .16; put(b, [px(23.5 * R * Math.cos(a)), px(13.2 * R * Math.sin(a)), 0], 1.3 + 1.5 * r(), (i % 4 ? 1.1 : .5) * (.4 + .8 * r()), px(.9 + .6 * r() * r())); } var c = made('', b, { few: .8 }); c.model = D.model({ at: un(q[0], q[1], AD - .74) }); return c; });
      b = bag(); for (i = 0; i < 1100; i++) { a = Math.PI * r(); k = Math.pow(r(), 2.2); R = 1 + g() * .05; put(b, [px(23.5 * R * Math.cos(a) * (1 - .35 * k)), px(13.2 * Math.sin(a) + 34 * k), 0], 1.8 + 1.2 * r(), .75 * (1 - k) * r(), px(.8 + .8 * r() * r())); } made('lit', b, { live: .012 });
      b = bag(); for (i = 0; i < 900; i++) { if (i < 420) { j = i % 8; a = j * Math.PI / 4; R = -Math.log(1 - r() * .97) * (j % 2 ? 3 : 7.6); o = g() * .5 * Math.exp(-R / 12); q = [R * Math.cos(a) - o * Math.sin(a), R * Math.sin(a) + o * Math.cos(a), .02]; put(b, q.map(px), 2.6 + .4 * r(), .95, px(1.2 + 1.0 * r())); } else { a = r() * TAU; R = Math.abs(g()) * 15 + 2; put(b, [px(R * Math.cos(a)), px(R * Math.sin(a)), 0], 1.5 + 1.5 * r(), .8 * Math.exp(-R / 22) * r(), px(.8 + .8 * r())); } } made('star', b, { live: .006, few: .9 });
      b = bag(); while (b.t.length < 1700) { a = g() * .15; R = R0 + 3 + (R1 - R0 - 6) * r() + (r() < .25 ? Math.abs(g()) * 9 : 0); x = R * Math.cos(a); y = R * Math.sin(a); if (Math.hypot(x - RN, y) < 14.5) continue; put(b, [px(x), px(y), 0], 1.4 + 1.6 * r(), .8 * r(), px(.75 + .9 * r() * r())); } made('field', b, { live: .01 });
      b = bag(); for (i = 0; i < 130; i++) { x = (r() * 2 - 1) * 3.2; y = .1 + 2.4 * Math.pow(r(), 1.3); k = -1 - 15 * r(); q = .35 + .65 * r(); for (j = 0; j < 16; j++) put(b, [x + j * .012 + g() * .002, y + j * .005 + g() * .002, k - j * .030], 1.3 + 1.2 * q, .55 * q * (1 - j / 16), .007 + .006 * q); }
      made('wind', b, { wrap: [-16.5, 16], clip: 3, live: .003, few: .8 });
      b = bag(); for (i = 0; i < 9400; i++) { j = i % 4; x = (r() * 2 - 1) * 3.5; var h = .30 + .17 * Math.sin(x * 1.5 + j * 2.1) + .09 * Math.sin(x * 3.7 + j * 5), foam = r() < .34; k = foam ? Math.abs(g()) * .035 : (Math.floor(r() * 7) + .5) / 7 + g() * .012; h = Math.max(.08, h);
        put(b, [x + .30 * k + g() * .004, .02 + h * Math.pow(Math.max(0, 1 - k), 1.5) + (foam ? Math.abs(g()) * .022 : 0), -17.4 + j * 3.4 + .5 * Math.sin(x * 1.1 + j) + .34 * (foam ? 1 : Math.pow(Math.max(0, 1 - k), 3)) - .75 * k], foam ? 2.2 + .8 * r() : 1. + 1.1 * r(), (1 - ss(.5, 1, Math.abs(x) / 3.5)) * (foam ? 1.3 : 1.05 * (1 - .6 * k)) * (.35 + .8 * r()), (foam ? .013 : .011) + .010 * r() * r()); }
      made('wave', b, { wrap: [-18, 13.6], clip: 3, live: .012, few: .54 });
      b = bag(); for (i = 0; i < 90; i++) put(b, [(r() * 2 - 1) * 1.6, .1 + 1.5 * r(), -1.4 - 5 * r()], 1 + 1.6 * r(), .20 * r() + .05, .018 + .03 * r() * r()); made('near', b, { wrap: [-6.6, 5.6], live: .03, few: 1 });
      b = bag(); for (i = 0; i < 1700; i++) { if (i < 800) { j = i % 8; a = j * Math.PI / 4; R = -Math.log(1 - r() * .98) * (j % 2 ? 4 : j === 6 ? 15 : 9); o = g() * .8 * Math.exp(-R / 18); q = [R * Math.cos(a) - o * Math.sin(a), R * Math.sin(a) + o * Math.cos(a), .3]; put(b, q.map(function (z) { return z * 74 / F; }), 2.5 + .5 * r(), .9 * (.4 + .6 * r()), .13 + .10 * r()); } else { a = r() * TAU; R = Math.abs(g()) * 30 + 3; put(b, [R * Math.cos(a) * 74 / F, R * Math.sin(a) * 74 / F, 0], 1.3 + 1.6 * r(), .8 * Math.exp(-R / 34) * r(), .10 + .12 * r()); } } made('goal', b, { loose: 1, clip: 1, live: .05, spread: 9, few: .9 });
      b = bag(); for (j = 0; j < 32; j++) for (i = 0; i < 290; i++) { x = (r() * 2 - 1) * .74; k = i < 170 ? 0 : r(); o = i > 235 ? 1 : 0; if (o) x = (x > 0 ? 1 : -1) * (.74 + g() * .006); put(b, [x + g() * .003, .008 - (o ? 0 : k * .17) + g() * .004, -20 + j * .5 + (o ? k * .5 : g() * .006)], 1.3 + (k ? .2 : 1) + .6 * r(), (o ? .8 : k ? .5 * (1 - k) : 1.3) * (.4 + .8 * r()), .012 + .014 * r()); } made('stair', b, { loose: 1, wrap: [-20, 16], clip: 1, spread: 1.2 });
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
      Object.defineProperty(D.glow({ at: [0, 0, 0], rx: 0, ry: 0 }), 'gain', { get: function () { if (under) L.draw(under); return 0; } });   
    })();
    var gone = 0, gale = 0, climb = 0, facts = {};
    function part(c, k) { c.count = Math.round((rich ? c.n : c.n * c.few) * Math.max(0, Math.min(1, k))); }   
    function set(c, gain, m) { c.gain = gain * c.boost; if (m != null && c.mix != null) c.mix = m; }
    function size() {
      W = cv.clientWidth || 390; D.resize(); var full = W >= 600; if (rich === full) return; rich = full;
      all.forEach(function (c) { c.count = full ? c.n : Math.round(c.n * c.few); c.boost = full ? 1 : 1 / Math.sqrt(c.few); }); bloom.width = Math.round(W / 4); bloom.height = H / 4;
    }
    function draw(s) {   
      if (D.lost) return null; if (cv.clientWidth !== W) size(); if (bloom.width !== Math.round(W / 4)) bloom.width = Math.round(W / 4);
      var i, q, t = s.t, dt = s.dt, act = s.act, v = s.val / 4, day = ss(0, 1, v), night = 1 - ss(.02, .52, v), sun = ss(.30, 1, v), up = act[4], open = ss(0, 1.1, s.born), pace = mix(.62, 1.05, v) * (1 + .15 * up);
      if (!s.still) { phase += dt * pace * 4.6; gone += dt * pace * .78; gale += dt * (1 + 3.0 * night); climb += dt * pace * .62; }
      var ex = .30 * Math.sin(t * .27) + [0, .10, .08, .06, -.10].reduce(function (s, o, i) { return s + o * act[i]; }, 0), ey = .05 * Math.sin(t * .19 + 1) - .05 * act[1] + .07 * act[3] + night * .012 * Math.sin(t * 7.3), ez = .16 * Math.sin(t * .15) + .10 * up, roll = night * .006 * Math.sin(t * 1.3), fov = 2 * Math.atan(HZ / F) * 180 / Math.PI;
      D.camera({ eye: [ex, EY + ey, -ez], at: [0, EY, -AD], fov: fov, roll: roll });
      q = D.project(un(CX, CY, AD)); D.port = [q.x, q.y, AD / (AD - ez)]; D.air = [103, 530];
      var sx = mix(252, 232, sun), sy = v < .5 ? mix(405, 345, ss(0, .5, v)) : mix(345, 262, ss(.5, 1, v)), Q = un(sx, sy, 150); q = D.project(Q); var free = q.x - D.port[0] + CX, want = sx + Math.max(-11, Math.min(11, (free - sx) * .32)); Q[0] += (want - free) * 150 / F; facts.sun = [want, D.project(Q).y - D.port[1] + CY];
      var br = 1 + .05 * Math.sin(t * 1.1); G.sky.at = Q; G.sun.at = [Q[0], Q[1], -149]; G.sky.gain = (.07 * ss(.15, .5, v) + .25 * sun) * open * br; G.sky.rx = 150 + 70 * sun; G.sky.ry = 90 + 70 * sun; G.sun.gain = (.30 * ss(.2, .5, v) + .42 * sun) * open; G.sun.rx = G.sun.ry = 30 + 8 * sun; G.haze.gain = (.04 + .13 * sun) * open * ss(.1, .5, v); G.storm.gain = .26 * night * open * (1 + .5 * Math.sin(t * 2.3) * Math.sin(t * .9));
      set(C.sun, ss(.18, .55, v) * open * .9); C.sun.model = D.model({ at: G.sun.at }); set(C.rays, (.35 * ss(.2, .5, v) + 1.3 * sun) * open); C.rays.model = D.model({ at: Q, rz: .05 * Math.sin(t * .13), scale: .8 + .35 * sun });
      set(C.stars, (.95 - .6 * sun) * open * (1 - .4 * night)); set(C.storm, 2.2 * night * open); var eye = un(182, 226, 140); C.storm.model = D.mul(new Float32Array([1, 0, 0, 0, 0, .74, 0, 0, 0, 0, 1, 0].concat(eye, 1)), D.model({ rz: -t * .16 }));
      set(C.wind, 1.9 * night * open); C.wind.flow = gale; set(C.wave, 2.0 * night * open); C.wave.flow = gale * .62; C.near.flow = t * (.25 + 1.6 * night); set(C.near, open);
      var gather = ss(0, 1.6, s.born); set(C.mount, mix(1.0, 1.25, day) * open, day); C.mount.gather = gather;
      set(C.ground, mix(1.35, 1.5, day) * open * (1 - .45 * up), day); var slope = .40 * up; C.ground.flow = gone; C.ground.model = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, -slope, 1, 0, 0, -slope * AD, 0, 1]);
      var sn = Math.sin(phase), body = D.model({ at: [.020 * sn, .010 + .024 * Math.abs(Math.cos(phase)) * (1 + up), -AD], scale: 1.62, rx: -.03 - .10 * night - .06 * up, ry: .05 * sn + .06, rz: .012 * sn + .02 * night * Math.sin(t * 2.2) }), lit = mix(2.3, 2.5, day) * open, stride = 1.6 + .5 * up, ga = ss(0, 1.15, s.born);
      ['she', 'hair', 'upL', 'upR', 'foL', 'foR'].forEach(function (n) { set(C[n], lit * (n === 'hair' ? .95 : 1), day); C[n].gather = ga; }); C.she.walk = [phase, stride, -.55 * night - .05, 1.0 * night + .10]; C.she.model = body;
      var lean = stride * .011 * sn; C.hair.model = D.mul(body, D.model({ at: [lean * .9, 0, 0], rz: .02 * sn }));
      [['L', -1, -.078, .82, -.0019, -.0985, -.0096], ['R', 1, .078, .82, -.0037, .0976, -.0148]].forEach(function (a) {
        var f = sn * a[1], ahead = Math.max(0, f), m = D.mul(body, D.model({ at: [a[2] + lean, a[3], a[4]], rx: .02 + .40 * f * (1 + .2 * up) + .10 * night, rz: -a[1] * (.055 + .05 * ahead - .03 * Math.max(0, -f)) + .02 * Math.sin(t * .9 + a[1]) }));
        C['up' + a[0]].model = m; C['fo' + a[0]].model = D.mul(m, D.model({ at: [a[5] - a[2], -.16, a[6] - a[4]], rx: .02 + .55 * ahead + .25 * night, rz: -a[1] * (.10 + .16 * ahead) }));
      });
      var p = (s.val + .5) / 5, a = Math.PI * (1 - p), A = un(CX, CY, AD), z = [A[0] + px((R0 - 14) * Math.cos(a)), A[1] + px((R0 - 14) * Math.sin(a)), -AD + .06], wake = .25 + .75 * ss(0, 1.5, s.born), flash = s.flash;
      [C.arch, C.arms, C.line].forEach(function (c) { c.gather = wake; set(c, mix(1.35, 1.6, day) + .5 * flash); }); C.arch.hot = [p, .085, 1.9, .82]; C.arms.hot = [mix(-.6, 1.6, .5 + .5 * Math.sin(t * .5)), .16, .7, .92]; C.line.hot = [.5 + (s.mark - 2) * 74 / 344, .10, 1.4, .8];
      set(C.star, 1); C.star.model = D.model({ at: z, scale: 1 + .10 * Math.sin(t * 2.4) + .5 * flash }); G.star.at = z; G.star.gain = .46 + .3 * flash; C.field.model = D.model({ at: A, rz: a }); set(C.field, .95 + .5 * v);
      for (i = 0; i < 5; i++) set(C.node[i], (1 + .7 * Math.max(0, 1 - Math.abs(s.mark - i)) + .5 * (s.had[i] ? 1 : 0)) * open);
      var m0 = Math.max(0, Math.min(3, Math.floor(s.mark))), fr = s.mark - m0, P = [0, 1, 2].map(function (n) { return mix(sealAt[m0][n], sealAt[m0 + 1][n], fr); }); P[1] += Math.sin(Math.PI * fr) * px(4); C.lit.model = D.model({ at: P }); set(C.lit, 1.2 + .8 * flash); G.lit.at = P; G.lit.gain = .42 + .5 * flash;
      var T = S.top, top = [T[0], T[1] + 1.9, T[2] + 6]; C.goal.gather = ss(.15, .9, act[0]); set(C.goal, act[0] * mix(.6, 1.2, day) * open); C.goal.model = D.model({ at: top, scale: mix(.72, 1.15, day) * (1 + .06 * Math.sin(t * 1.9)) }); G.goal.at = top; G.goal.gain = act[0] * mix(.16, .42, day) * open;
      var far = ss(.05, 1, v), mx = mix(226, 262, far), my = mix(236, 334, far), md = 12, ms = mix(1.27, .66, far) * (1 + .02 * Math.sin(t * 1.3)), Mc = un(mx, my, md);   
      C.monster.gather = ss(.12, .85, act[1]); set(C.monster, act[1] * mix(2.5, 2.3, day) * open); C.monster.model = D.model({ at: [Mc[0], Mc[1] + .05 * Math.sin(t * .9), Mc[2]], scale: ms, rz: .03 * Math.sin(t * .8), ry: -.10 + .20 * Math.sin(t * .5), rx: .06 * Math.sin(t * .37) + .05 * night });
      var mq = D.project([C.monster.model[12], C.monster.model[13], C.monster.model[14]]), dim = [mq.x, mq.y + 4, 98 * ms / 1.27 * 1.02, 100 * ms / 1.27 * 1.02];
      var gd = mix(13.2, 12.2, v), gm = D.model({ at: [mix(.70, .78, v), .42 + .03 * Math.abs(Math.sin(phase * .5)), -gd], scale: mix(2.25, 2.15, v), ry: -.25 + .10 * Math.sin(t * .6), rz: .02 * Math.sin(t * 1.1) }), l = [.335, .735, .19]; C.guide.gather = ss(.15, .85, act[2]); set(C.guide, act[2] * mix(1.8, 2.1, day)); C.guide.model = gm; G.lamp.at = [0, 1, 2].map(function (n) { return gm[n] * l[0] + gm[4 + n] * l[1] + gm[8 + n] * l[2] + gm[12 + n]; }); G.lamp.gain = act[2] * (.75 + .1 * Math.sin(t * 5) * Math.sin(t * 3.1));
      C.path.gather = ss(.1, .85, act[3]); set(C.path, act[3] * mix(1.5, 1.8, day)); C.path.upto = [0, .286, .571, .857, 1].reduce(function (o, x, i) { return s.val > i - .5 ? x + .005 : o; }, .005); C.path.hot = [t * .22 % 1.2, .07, 1.3, .9];
      C.stair.gather = ss(.15, .85, up); set(C.stair, up * mix(1.1, 1.6, day)); C.stair.flow = climb; C.stair.model = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, .15 * up, -.34 * up, 1, 0, .15 * AD * up, -.34 * AD * up, 0, 1]);
      part(C.wave, night); part(C.wind, night); part(C.storm, night); part(C.sun, v * 2.2); part(C.rays, v * 2.2); part(C.goal, act[0]); part(C.monster, act[1]); part(C.guide, act[2]); part(C.path, act[3]); part(C.stair, act[4]);
      D.quiet = sealAt.map(function (p) { var q = D.project(p); return [q.x, q.y + 9, 44, 34]; });   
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

