/* controls/_look/v1 · what all controls share: one gold, one ground, the light of one room, one old bronze, one letter; the loader, the start of WebGL, „may it move“.
   A plain script: window.ControlLook. A control loads it by itself. Files come by relative address (fetch → blob → bitmap, so a texture is allowed in a sandboxed frame);
   ControlLook.files['_look/tile.webp'] = 'data:…' takes the place of any file. */
(function () {
  'use strict';
  if (window.ControlLook) return;
  var HERE = ((document.currentScript || {}).src || '').replace(/[^\/]*$/, ''), motion = matchMedia('(prefers-reduced-motion: reduce)'), font = null;
  var L = window.ControlLook = {
    version: 'v1', gold: '#E8C77E', ground: '#0D0A08', cream: '#fff5d6', letter: 'Control Cormorant', files: {}, motion: motion,
    url: function (base, key) { return L.files[key] || base + key.replace(/^.*\//, ''); },
    // an image as it is on the disk: no colour change, no alpha change (the reliefs are numbers, not colours)
    bitmap: function (url) {
      function img(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
      if (/^data:/.test(url)) return img(url);
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + url); return r.blob(); }).then(function (b) {
        return Promise.resolve().then(function () { return createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }).catch(function () { return img(URL.createObjectURL(b)); });
      });
    },
    // the one letter (Cormorant Garamond, OFL), weight 300 to 700; without it the page's serif stands
    font: function () {
      return font || (font = Promise.resolve().then(function () {
        var u = L.url(HERE, '_look/cormorant.woff'); if (/^data:/.test(u)) return 'url(' + u + ')';
        return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + u); return r.arrayBuffer(); });
      }).then(function (d) { var f = new FontFace(L.letter, d, { weight: '300 700' }); return f.load().then(function () { document.fonts.add(f); }); }).catch(function () {}));
    },
    /* WebGL2, or null: then the still picture stands */
    gl: function (cv) { return cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false }); },
    program: function (gl, name, v, f) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(name + ' ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ' ' + gl.getProgramInfoLog(p)); var u = {}, i, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), a; for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u };
    },
    texture: function (gl, src, o) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return L.filters(gl, t, o); },
    filters: function (gl, t, o) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); var x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; },
    // the skin of old bronze (slope x, slope y, metal; it repeats) and the light of the room (five rows, from sharp to soft)
    room: function (gl) { return Promise.all([L.bitmap(L.url(HERE, '_look/tile.webp')), L.bitmap(L.url(HERE, '_look/env.png'))]).then(function (i) { return { tile: L.texture(gl, i[0], { mip: 1, rep: 2 }), env: L.texture(gl, i[1], { rep: 1 }) }; }); },
    glsl: {
      head: '#version 300 es\nprecision highp float;\n',
      // one yellow (K74): the shadows are old bronze, but every tone that reads as yellow lies on the line from the ground to #E8C77E; nothing goes past it
      gold: 'vec3 ramp(float t){vec3 c=mix(vec3(0.0510,0.0392,0.0314),vec3(0.1882,0.1255,0.0588),clamp(t/.14,0.,1.));c=mix(c,vec3(0.4275,0.3216,0.1686),clamp((t-.14)/.20,0.,1.));c=mix(c,vec3(0.4589,0.3913,0.2512),clamp((t-.34)/.02,0.,1.));float q=clamp((t-.36)/.54,0.,1.);return mix(c,vec3(0.9098,0.7804,0.4941),q);}' +
        'float tone(float l){float t=1.-exp(-1.5*pow(max(l,0.)*1.22,.96));return clamp(t+1.35*t*(1.-t)*(t-.42),0.,1.);}',
      // the room light on metal: N the normal, P the place, A how much metal; uW the bronze, uL the room, uC the eye
      room: 'uniform sampler2D uW,uL;uniform vec3 uC;float env(vec3 d,float k){vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265);float s=texture(uL,vec2(u.x,(k*32.+clamp(u.y*32.,.5,31.5))/160.)).r;return s*s*24.;}' +
        'float metal(vec3 N,vec3 P,float A){vec3 V=normalize(uC-P);float nv=max(dot(N,V),.02);vec3 R=reflect(-V,N);float g=clamp((A-.14)/.65,0.,1.),q=mix(.42,.3,g);vec4 r=q*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 ab=vec2(-1.04,1.04)*a+r.zw;float F=mix(.04,A,.62);return .38*A*env(N,4.)+(F*ab.x+ab.y)*mix(env(R,2.),env(R,1.),g);}'
    }
  };
})();
