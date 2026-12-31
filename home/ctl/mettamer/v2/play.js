/* mettamer/v1 (from the home r4, MET-3456) The twelve plays of the dust, one for each sign of the Mettamer. Used by holo.js.
   After Eidolon („from dust something“): every grain has a home in the figure and a resting place in a slow cloud where the heart stood; they gather one after another, so the form breathes, and go back.
   The figure stands in the free middle, over the coin in the light. It never lies on a coin or on the name: the page gives the shader the places of all coins, and a grain that comes over one goes dark there.
   A figure: x -.75 … .75, y 0 (over the coin) … 1 (under the upper rim), z depth. Each grain: home and its turn to come (a) · part, three numbers of its own (e) · four chances (r). */
(function () {
  'use strict';
  var PI = Math.PI, N = 7000;
  function maker(seed) {
    var q = seed, out = []; function R() { q = (q * 16807) % 2147483647; return q / 2147483647; }
    var m = { out: out, R: R, add: function (x, y, z, g, k, a, b, c) { if (out.length < N) out.push([x, y, z, g, k || 0, a || 0, b || 0, c || 0]); },
      // a line of dust through points, n grains, w wide; the turn runs from g0 to g1 along it
      line: function (P, n, w, g0, g1, k, a, b, c) { var L = [0], i, s = 0; for (i = 1; i < P.length; i++) L.push(s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], (P[i][2] || 0) - (P[i - 1][2] || 0))); for (i = 0; i < n; i++) { var u = (i + R()) / n, d = u * s, j = 1; while (j < P.length - 1 && L[j] < d) j++; var t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1), p = P[j - 1], o = P[j], e = (R() + R() + R() - 1.5) * w, e2 = (R() + R() + R() - 1.5) * w; m.add(p[0] + (o[0] - p[0]) * t + e, p[1] + (o[1] - p[1]) * t + e2, (p[2] || 0) + ((o[2] || 0) - (p[2] || 0)) * t + (R() - .5) * w, g0 + (g1 - g0) * u, k, a, b, c); } },
      curve: function (f, n, w, g0, g1, k, a, b, c) { var P = []; for (var i = 0; i <= 60; i++) P.push(f(i / 60)); m.line(P, n, w, g0, g1, k, a, b, c); } };
    return m;
  }
  function rad(a) { return a * PI / 180; }

  var FIG = {
    1: function (m) { for (var i = 0; i < N; i++) m.add(0, 0, 0, 0, i < 700 ? 1 : 0); },   // Здраве: the serpent climbs and lifts its head (all in the shader)
    2: function (m) { for (var i = 0; i < N; i++) m.add(0, 0, 0, 0, i < 4300 ? 0 : i < 5500 ? 1 : 2); },   // Емоции: a wave runs in, curls over, breaks
    3: function (m) {   // Ум: a labyrinth seen from above, with walls that have height; a light finds the way in
      var W = [[.94, 180, 13], [.75, 28, 15], [.56, 205, 20], [.37, 330, 30]], S = .52, i, h; function arc(r, a0, a1, n) { m.curve(function (u) { var a = rad(a0 + (a1 - a0) * u); return [Math.sin(a) * r * S, Math.cos(a) * r * S, 0]; }, n, .007, r * .8, r * .8 + .1, 0, 0); }
      W.forEach(function (w) { for (h = 0; h < 2; h++) { var n0 = m.out.length, n = Math.round(620 * w[0]); arc(w[0], w[1] + w[2], w[1] + 360 - w[2], n); for (i = n0; i < m.out.length; i++) m.out[i][2] = h ? .085 : m.R() * .085; } });
      [[162, .75, .94], [8, .56, .75], [228, .37, .56]].forEach(function (w) { var a = rad(w[0]), n0 = m.out.length; m.line([[Math.sin(a) * w[1] * S, Math.cos(a) * w[1] * S], [Math.sin(a) * w[2] * S, Math.cos(a) * w[2] * S]], 130, .007, .5, .6); for (i = n0; i < m.out.length; i++) m.out[i][2] = m.R() * .085; });
      var P = []; function to(a0, a1, r0, r1) { for (var i = 0; i <= 40; i++) { var a = rad(a0 + (a1 - a0) * i / 40), r = r0 + (r1 - r0) * i / 40; P.push([Math.sin(a) * r * S, Math.cos(a) * r * S, .02]); } } to(180, 180, 1.10, .845); to(180, 388, .845, .845); to(388, 388, .845, .655); to(388, 565, .655, .655); to(565, 565, .655, .465); to(565, 330, .465, .465); to(330, 330, .465, 0);
      m.line(P, 1500, .010, 0, 1, 1); for (i = 0; i < 400; i++) { var a = m.R() * 2 * PI, r = Math.sqrt(m.R()) * .10; m.add(Math.sin(a) * r, Math.cos(a) * r, .03 + m.R() * .12, 1, 2); }
    },
    4: function (m) {   // Характер: a short sword is drawn, one clean stroke, the air keeps its arc
      var i, u, b; function half(u) { return .062 * Math.min(1, (1 - u) * 3.2 + .04) * (1 - .22 * Math.exp(-Math.pow((u - .30) / .18, 2))); }
      for (i = 0; i < 2100; i++) { u = m.R(); b = m.R() * 2 - 1; m.add(b * half(u), .22 + u * .74, 0, .15 + u * .7, 0, Math.abs(b)); }
      [-1, 1].forEach(function (s) { m.curve(function (u) { return [s * half(u), .22 + u * .74]; }, 420, .005, .15, .85, 0, 1.6); }); m.curve(function (u) { return [0, .24 + u * .66]; }, 300, .004, .15, .85, 0, 1.6);
      m.curve(function (u) { u = u * 2 - 1; return [u * .105, .205 + .03 * u * u]; }, 330, .014, .1, .2, 0, 1.3); m.line([[0, .06], [0, .19]], 380, .022, 0, .12, 0, 1); for (i = 0; i < 160; i++) { var a = m.R() * 2 * PI, r = Math.sqrt(m.R()) * .034; m.add(Math.sin(a) * r, .035 + Math.cos(a) * r, 0, 0, 0, 1.3); }
      while (m.out.length < N) { u = Math.pow(m.R(), .7); m.add(0, .30 + u * .66, 0, 0, 1, m.R(), u); }
    },
    5: function (m) {   // Любов: a lyre; its strings are struck one after another and sing
      [-1, 1].forEach(function (s) { m.curve(function (u) { var y = .06 + u * .82; return [s * (.13 + .24 * Math.sin(PI * Math.pow(u, .75) * .98) - .05 * u + .10 * Math.pow(u, 6)), y]; }, 850, .017, 0, .5, 0, 1); m.curve(function (u) { var a = -u * 4.6, r = .055 * (1 - u * .72); return [s * (.245 + Math.cos(a) * r), .90 - Math.sin(a) * r]; }, 190, .008, .5, .6, 0, 1.3); });
      m.curve(function (u) { var a = PI * (u - .5); return [.16 * Math.sin(a), .10 - .07 * Math.cos(a)]; }, 500, .020, 0, .2, 0, 1); m.line([[-.235, .76], [.235, .76]], 420, .013, .5, .6, 0, 1.2); m.line([[-.10, .155], [.10, .155]], 160, .009, .1, .2, 0, 1.2);
      for (var i = 0; i < 6; i++) { var x0 = (i - 2.5) * .036, x1 = (i - 2.5) * .062; for (var j = 0; j < 430; j++) { var v = m.R(); m.add(x0 + (x1 - x0) * v, .16 + .60 * v, 0, .5 + .06 * i, 1, i, v, m.R()); } }
    },
    6: function (m) {   // Род: many ears from one root; the wind carries the seed on
      for (var i = 0; i < 11; i++) (function (i) { var s = (i - 5) / 5, lean = s * .47, top = .86 - .20 * s * s + .05 * (i % 2), ph = m.R(), f = function (u) { return [lean * Math.pow(u, 1.7) + s * .02, u * top - .16 * Math.abs(s) * Math.pow(u, 4), (i % 3 - 1) * .08]; };
        m.curve(function (u) { return f(u * .74); }, 150, .005, 0, .55, 0, ph, .8); for (var j = 0; j < 9; j++) { var u = .70 + .30 * j / 9, p = f(u), o = f(u + .02), an = Math.atan2(o[0] - p[0], o[1] - p[1]); [-1, 1].forEach(function (d) { var a = an + d * .50, c, v, w, q; for (c = 0; c < 21; c++) { v = m.R(); w = (m.R() - .5) * .024 * Math.sin(PI * Math.min(1, v + .1)); m.add(p[0] + Math.sin(a) * v * .062 + Math.cos(a) * w, p[1] + Math.cos(a) * v * .062 - Math.sin(a) * w, p[2], .5 + .4 * u, 0, ph, 1.15); } q = an + d * .22; if (j > 2) for (c = 0; c < 3; c++) { v = .06 + m.R() * .10; m.add(p[0] + Math.sin(q) * v, p[1] + Math.cos(q) * v, p[2], 1, 0, ph, .55); } }); } })(i);
      for (var y = 0; y < 260; y++) m.add((m.R() - .5) * .10, .20 + (m.R() - .5) * .035, 0, .3, 0, .5, 1.3); for (y = 0; y < 440; y++) { var k = Math.floor(m.R() * 11), z = (k - 5) / 5; m.add(z * .40, .80 - .22 * z * z, 0, 1, 1, m.R(), m.R(), m.R()); }
    },
    7: function (m) {   // Среда: eight people hand in hand walk round a fire
      for (var i = 0; i < 8; i++) (function (f) { function P(n, k, F) { for (var j = 0; j < n; j++) { var q = F(m.R(), m.R()); m.add(q[0], q[1], 0, .15 + .6 * f, 0, f, q[2] || 1, k); } }
        P(95, 0, function (u, v) { var a = u * 2 * PI, r = Math.sqrt(v) * .036; return [Math.sin(a) * r, .335 + Math.cos(a) * r * 1.15, 1.2]; }); P(170, 0, function (u, v) { var w = .030 + .016 * u; return [(v - .5) * 2 * w, .165 + u * .125]; });
        [-1, 1].forEach(function (s) { P(75, s, function (u, v) { return [s * (.022 + .018 * (1 - u)) + (v - .5) * .020, u * .17]; }); P(80, 0, function (u, v) { return [s * (.04 + u * .150), .275 - .055 * Math.sin(PI * u * .5) + .03 * u * u + (v - .5) * .014]; }); }); })(i / 8);
      for (i = 0; i < 1500; i++) m.add(0, 0, 0, .1 + .3 * m.R(), 2, m.R(), m.R(), m.R());
    },
    8: function (m) {   // Финанси: coins fall and stand up in three towers, 3, 8 and 5
      var H = .098; [[-.40, 3, .06], [0, 8, -.03], [.39, 5, .05]].forEach(function (t) { for (var i = 0; i < t[1]; i++) { var g = (i + .5 * m.R()) / 8, cx = t[0] + (m.R() - .5) * .018, cy = .055 + i * H, last = i === t[1] - 1, n = last ? 560 : 330; for (var j = 0; j < n; j++) { var a = m.R() * 2 * PI, k = m.R(), r = .165, x, y, b, q;
        if (k < .34) { x = Math.sin(a) * r; y = Math.cos(a) * r * .30 + H * .78; b = 1.4; } else if (k < .62) { a = PI / 2 + m.R() * PI; x = Math.sin(a) * r; y = Math.cos(a) * r * .30; b = 1.1; } else if (k < .85) { a = Math.round((PI / 2 + m.R() * PI) * 9) / 9; x = Math.sin(a) * r; y = Math.cos(a) * r * .30 + m.R() * H * .78; b = .7; } else { q = last ? (m.R() < .5 ? .72 : Math.sqrt(m.R()) * .3) : 1; x = Math.sin(a) * r * q; y = Math.cos(a) * r * .30 * q + H * .78; b = 1.1; } m.add(cx + x, cy + y, t[2] - Math.cos(a) * .1, g, 0, b, i, m.R()); } } });
    },
    9: function (m) {   // Призвание: the mountains rise, over the highest a star is lit
      var A = [[-.66, .03], [-.50, .20], [-.42, .15], [-.27, .38], [-.20, .33], [0, .60], [.09, .47], [.15, .50], [.30, .27], [.38, .32], [.53, .13], [.66, .03]], B = [[-.60, .02], [-.44, .10], [-.30, .19], [-.18, .11], [.05, .24], [.20, .13], [.36, .19], [.58, .02]], i, x, y;
      function top(P, x) { for (var i = 1; i < P.length; i++) if (x < P[i][0]) { var t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 0; }
      m.line(A, 1100, .008, .1, .5, 0, 1.5); m.line(B, 500, .007, .0, .4, 0, 1.2, 1); var pk = [-.50, -.27, 0, .15, .38], vl = [-.66, -.42, -.20, .09, .30, .66];
      for (i = 0; i < 3500; i++) { x = -.64 + 1.28 * m.R(); var h = top(A, x), v0 = Math.pow(m.R(), .8), j = 0; while (j < 4 && x > vl[j + 1]) j++; y = h * v0; var fall = top(A, pk[j]) - y, edge = pk[j] + .035 * Math.sin(fall * 38 + j * 2) * Math.min(1, fall * 9) + fall * .16, lit = x < edge, rib = Math.sin((x - pk[j]) * 46 + fall * 30 + j); m.add(x, y, -.05, .3, 0, (lit ? .62 + .40 * (rib > 0) : .10 + .14 * (rib > .5)) * (.55 + .45 * y / h)); }
      for (i = 0; i < 1500; i++) { var k = Math.floor(m.R() * 8), v = Math.pow(m.R(), 1.6); m.add(0, .82, 0, .6, 1, rad(k * 45), v, k % 2 ? .10 : k % 4 ? .22 : .30); }
    },
    10: function (m) {   // Творчество: a feather comes down, touches and writes
      for (var i = 0; i < 4300; i++) m.add(0, 0, 0, 0, 0); while (m.out.length < N) m.add(0, 0, 0, m.R(), 1);
    },
    11: function (m) {   // Мъдрост: a nautilus grows, room after room, and turns
      var TT = 5.4 * PI, i, t, a, c; for (i = 0; i < 1700; i++) { t = TT * Math.pow(m.R(), .55); m.add(0, 0, 0, .05 + .7 * t / TT, 0, t, 0, 1.5); }
      for (i = 0; i < 26; i++) { t = TT - i * .43; if (t < 6.4) break; for (c = 0; c < 105; c++) { a = m.R(); m.add(0, 0, 0, .05 + .7 * t / TT, 1, t - .34 * Math.sin(PI * a) + (m.R() - .5) * .03, a, 1.05); } }
      while (m.out.length < N) { t = m.R() < .4 ? TT * (.35 + .65 * m.R()) : TT - Math.floor(m.R() * 42) * .13; m.add(0, 0, 0, .05 + .7 * t / TT, 2, t, m.R(), .50); }
    },
    12: function (m) {   // Визия: an eye opens, looks round, and its light goes far
      var i, u, a; [1, -1].forEach(function (s) { for (i = 0; i < 950; i++) { u = m.R() * 2 - 1; m.add(u, 0, 0, .1 + .2 * Math.abs(u), 0, s, (m.R() + m.R() - 1) * .012, 1.5); } }); for (i = 0; i < 520; i++) { u = m.R() * 1.8 - .9; m.add(u, 0, 0, .3, 0, 1.35, (m.R() - .5) * .012, .8); }
      for (i = 0; i < 1000; i++) { a = m.R() * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .3 + .2 * m.R(), 1, .172 + (m.R() - .5) * .016, 0, 1.5); } for (i = 0; i < 1500; i++) { a = Math.round(m.R() * 46) / 46 * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .3 + .2 * m.R(), 1, .078 + m.R() * .086, 0, .75); } for (i = 0; i < 260; i++) { a = m.R() * 2 * PI; m.add(Math.sin(a), Math.cos(a), 0, .5, 1, .068 + m.R() * .008, 0, 1.4); }
      while (m.out.length < N) { i = Math.floor(m.R() * 13); m.add((i - 6) / 6, 0, 0, .6, 2, m.R(), 0, 1); }
    }
  };
  function figure(n) { var m = maker(n * 131 + 7); FIG[n](m); while (m.out.length < N) m.add(0, .28, 0, 2, 9); var q = maker(5), V = new Float32Array(N * 12); m.out.forEach(function (p, i) { V.set(p, i * 12); for (var j = 8; j < 12; j++) V[i * 12 + j] = q.R(); }); return V; }

  // uQ 0…1 the play, uT its seconds, uN the clock, uF the cloud is there · uJ: half angle of the name, the middle of its ring, half its height, light of the figure
  var VS = 'layout(location=0) in vec4 A;layout(location=1) in vec4 E;layout(location=2) in vec4 R;uniform int uX;uniform vec4 uD[14];uniform vec4 uJ;uniform mat3 uM;uniform vec3 uO;uniform float uQ,uT,uZ,uN,uF,uG;out float vA;const float PI=3.14159265;' +
    'float s(float a,float b,float x){return smoothstep(a,b,x);}mat2 rot(float a){float c=cos(a),d=sin(a);return mat2(c,-d,d,c);}' +
    // the skin of the water: q runs from far behind over the crest into the curl; up = how high it stands, cu = how far it curls
    'vec2 wave(float q,float up,float cu){float H=.70*up;if(q<.62){float x=q/.62;return vec2(-.80+.80*x,H*pow(x,2.6-.6*cu)*(1.-.03*x)+.03);}float a=(q-.62)/.38*(1.2+3.0*cu),k=exp(-.20*a);vec2 c=vec2(.0,H*(.965-.30)+.03);return c+vec2(sin(a),cos(a))*H*.30*k*vec2(1.18,1.)+vec2(.10*a*H*(.35+.2*cu),-.03*a*a*H*.35);}' +
    'void main(){float q=uQ,t=uT,a=1.,z=1.,b=s(A.w*.26,A.w*.26+.13+.05*R.x,q),d=max(s(.84+.08*R.y,.92+.08*R.y,q),s(.45*R.y,.45*R.y+.55,uG)),i0=s(0.,.08,q);vec3 w=A.xyz;int k=int(E.x+.5);' +
    'if(uX==1){if(k==1){float y=R.x;w=vec3((R.y-.5)*.034,.02+.98*y,(R.z-.5)*.03);b=s(y*.14,.06+y*.14,q);a=.34+.5*step(R.y,.45);if(y>.965){float f=R.z*6.2832;w=vec3(sin(f)*.036*sqrt(R.w),1.005+cos(f)*.036*sqrt(R.w),0.);a=.95;}}else{float L=mix(-.1,1.,s(.02,.58,q)),B=R.x,S=L-(1.-B)*.90,h=S*13.6+t*.30,th=.056*s(0.,.42,B)*(1.+.62*exp(-pow((B-.962)/.024,2.)));if(B>.987)th*=.5;float r=mix(.17,.115,s(.1,.9,S))+.10*s(.93,1.,S)*s(.5,.7,q),y=.05+.80*S+.05*s(.9,1.,S);vec3 c=vec3(sin(h)*r,y,cos(h)*r),T=normalize(vec3(cos(h)*r*13.6,.80,-sin(h)*r*13.6)),U=normalize(cross(T,vec3(sin(h),0.,cos(h)))),V=cross(T,U);float f=R.y*2.*PI;vec3 n=U*cos(f)+V*sin(f);w=c+n*th;float sc=.62+.38*step(.4,fract(B*46.+floor(R.y*10.)*.5));a=(.42+.85*max(dot(n,normalize(vec3(-.5,.6,.62))),0.))*sc*s(-.02,.03,S);if(n.z<-.1)w=c-n*th*vec3(1.,1.,1.);if(c.z<-.02&&abs(w.x)<.024)a=0.;a*=mix(1.,.50,s(.03,-.12,c.z));b=i0;z=1.22;if(S<0.)a=0.;}}' +
    'else if(uX==2){float up=s(.04,.40,q)*(1.-.92*s(.66,.86,q)),cu=s(.22,.52,q),X=mix(-.42,.16,s(.0,.75,q)),e=s(.60,.74,q);b=s(R.x*.10,.12+R.x*.10,q);' +
      // fifteen lines of water that run up the face and over
      'if(k==0){float l=floor(R.z*15.)/14.,v=fract(R.x+t*(.20+.10*l)),Q=pow(v,.75),sl=l-.5;vec2 p=wave(Q,up*(1.-.30*abs(sl)),cu*(1.-.25*l));w=vec3(p.x+X+sl*.26,p.y+sl*.10*(1.-up*.6),sl*.55)+.006*(R.yzw-.5);w.xy+=e*vec2(.25*R.y*s(.6,1.,Q),-.35*p.y*R.w);a=(.62+.75*s(.45,.75,Q)*(1.-.5*s(.9,1.,Q)))*s(0.,.10,v)*mix(1.,.55,step(.5,fract(l*7.01)));z=.95;}' +
      // the spray that leaves the crest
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
    // the resting place: a slow cloud round the place of the heart
    'float sa=R.z*2.*PI+uN*(.5+.5*R.w)*(1.-.5*R.y),sr=.05+.33*sqrt(R.y);vec3 cl=vec3(sin(sa)*sr,.262+.20*(R.x-.5)*(1.1-sr*2.)+.02*sin(uN*1.3+R.w*9.)+cos(sa)*sr*.30,cos(sa)*sr*.8);float m=b*(1.-d);w=mix(cl,w,m);w.xy+=.05*sin(PI*m)*vec2(sin(uN*2.+R.x*30.),cos(uN*2.3+R.y*30.));a=mix(step(R.x,.55)*(.16+.34*R.w*R.w),a*uJ.w,m);' +
    'vec3 p=vec3(w.x*.90,-.235+w.y*.90,.10+w.z*.55);for(int i=0;i<14;i++){vec4 c=uD[i];float D=length(p.xy-c.xy);a*=smoothstep(c.z*1.02+.004,c.z*1.12+.014,D);}' +
    'float r=length(p.xy),an=abs(atan(p.x,-p.y));a*=1.-smoothstep(uJ.z+.05,uJ.z+.02,abs(r-uJ.y))*smoothstep(uJ.x+.10,uJ.x+.03,an);' +
    'vA=clamp(a*uF,0.,1.);gl_Position=eye(uM*p+uO);gl_PointSize=uZ*z*(1.05+.75*R.w*R.w)*(5.5/gl_Position.w);if(vA<.012)gl_Position=vec4(9.,9.,9.,1.);}';
  mountMettamer.play = { N: N, VS: VS, figure: figure, T: { 1: 3.4, 2: 3.4, 3: 3.4, 4: 2.9, 5: 3.2, 6: 3.4, 7: 3.4, 8: 3.0, 9: 3.1, 10: 3.6, 11: 3.2, 12: 3.4 } };
})();
