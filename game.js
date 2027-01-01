import { Chess } from './chess.js';
const $ = (i) => document.getElementById(i),
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, u) => a + (b - a) * u,
  rnd = (a) => a[(Math.random() * a.length) | 0],
  body = document.body.classList;
const store = {
  get(k) {
    try {
      return localStorage.getItem('phonkmate.' + k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('phonkmate.' + k, v);
    } catch {}
  },
};
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
  VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// sound
let ac,
  out,
  spk,
  recDest,
  an,
  muted = store.get('mute') === '1',
  music = null;
const buf = {};

const CUE = {
    mate: [5.558, 130],
    queen: [3.712, 130],
    rook: [3.449, 140],
    rook2: [3.449, 140],
    s1: [2.124, 114.05],
    s2: [1.744, 139.2],
    s3: [1.969, 123.15],
    s4: [1.969, 123.15],
  },
  FILES = [
    ...Object.keys(CUE),
    'impact',
    'check',
    'move1',
    'move2',
    'move3',
    'take',
    'castle',
    'vn',
    'vb',
    'vq',
    'vr',
  ];
const raw = Object.fromEntries(
  FILES.map((f) => [
    f,
    fetch(f + '.mp3')
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null),
  ]),
);
function audioOn() {
  if (ac) {
    if (ac.state !== 'running') ac.resume?.();
    return;
  }
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  ac = new A();
  out = ac.createGain();
  out.gain.value = 0.85;
  spk = ac.createGain();
  spk.gain.value = muted ? 0 : 1;
  out.connect(spk).connect(ac.destination);
  if (ac.createMediaStreamDestination) {
    recDest = ac.createMediaStreamDestination();
    out.connect(recDest);
  }
  an = ac.createAnalyser();
  an.fftSize = 1024;
  an.smoothingTimeConstant = 0.55;
  mus = ac.createGain();
  mus.connect(out);
  mus.connect(an);
  for (const f of FILES)
    raw[f]
      .then((b) => b && ac.decodeAudioData(b.slice(0)))
      .then((b) => {
        if (b) buf[f] = b;
      })
      .catch(() => {});
}
function sfx(n, vol = 1, rate = 1) {
  if (!ac || !buf[n]) return;
  const s = ac.createBufferSource(),
    g = ac.createGain();
  s.buffer = buf[n];
  s.playbackRate.value = rate;
  g.gain.value = vol;
  s.connect(g).connect(out);
  s.start();
}
function track(n, L) {
  stopMusic(0.05);
  if (!ac || !buf[n]) return;
  const [d] = CUE[n],
    s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime + 0.02,
    T = 60 / CUE[n][1];
  s.buffer = buf[n];
  s.connect(f).connect(g).connect(mus);
  f.type = 'lowpass';
  if (L > 0.3) {
    f.frequency.setValueAtTime(n === 'mate' ? 2500 : 500, t);
    f.frequency.exponentialRampToValueAtTime(15000, t + L - T / 2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + Math.min(0.5, L * 0.4));
    g.gain.setValueAtTime(0.9, t + L - T / 2);
    g.gain.linearRampToValueAtTime(0.06, t + L - T / 2 + 0.05);
    g.gain.setValueAtTime(0.06, t + L - 0.02);
  }
  f.frequency.setValueAtTime(20000, t + L - 0.015);
  g.gain.linearRampToValueAtTime(1, t + L);
  s.start(t, Math.max(0, d - L));
  music = { ss: [s], f, g };
}
function stab() {
  if (!ac) return;
  if (music && vibe > ac.currentTime + 1.5) {
    const { f, g } = music,
      t = ac.currentTime;
    f.frequency.cancelScheduledValues(t);
    f.frequency.setValueAtTime(14000, t);
    muffle(0.45, 7);
    return;
  }
  const n = small();
  stopMusic(0.05);
  if (!buf[n]) return;
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime;
  s.buffer = buf[n];
  f.type = 'lowpass';
  f.frequency.value = 16000;
  g.gain.value = 0.75;
  s.connect(f).connect(g).connect(mus);
  s.start(t, CUE[n][0]);
  music = { ss: [s], f, g };
  muffle(0.5, 7);
}
let vibe = 0;
function muffle(open = 0.2, len = 11) {
  if (!music) return;
  const { f, g } = music,
    t = ac.currentTime,
    me_ = music;
  f.frequency.cancelScheduledValues(t);
  g.gain.cancelScheduledValues(t);
  f.frequency.setValueAtTime(14000, t);
  f.frequency.setValueAtTime(14000, t + open);
  f.frequency.exponentialRampToValueAtTime(330, t + open + 0.5);
  f.frequency.setValueAtTime(330, t + len * 0.6);
  f.frequency.exponentialRampToValueAtTime(190, t + len);
  g.gain.setValueAtTime(0.95, t);
  g.gain.linearRampToValueAtTime(1, t + open + 0.5);
  g.gain.setValueAtTime(1, t + len * 0.5);
  g.gain.linearRampToValueAtTime(0, t + len);
  for (const s of me_.ss)
    try {
      s.stop(t + len + 0.05);
    } catch {}
  vibe = t + len;
  vlen = len;
  groove();
}
let vlen = 1,
  vr = 0,
  kk = 0,
  rot = 0,
  vl = 0;
const fq = new Uint8Array(512),
  eqc = $('eq'),
  ex = eqc.getContext('2d'),
  root = document.documentElement.style;
function groove() {
  if (!vr) {
    vl = performance.now();
    vr = requestAnimationFrame(grv);
  }
}
function grv(now) {
  vr = 0;
  const left = vibe - ac.currentTime,
    dt = Math.min(0.1, (now - vl) / 1000);
  vl = now;
  const on = music && left > 0 && !E ? clamp(left / (vlen * 0.45)) : 0;
  an.getByteFrequencyData(fq);
  let lo = 0;
  for (let i = 1; i < 5; i++) lo += fq[i];
  lo /= 1020;
  avg = mix(avg, lo, 1 - Math.exp(-dt * 3));
  kk = Math.max(kk * Math.exp(-dt * 9), clamp((lo - avg) * 5));
  const K = calm ? 0 : kk * on;
  root.setProperty('--k', K.toFixed(3));
  root.setProperty('--m', (on * (calm ? 0.35 : 1)).toFixed(3));
  rot += dt * on * 260;
  root.setProperty('--r', (rot % 360).toFixed(1));
  const w = (eqc.width = Math.ceil(innerWidth / 2)),
    h = (eqc.height = Math.ceil(innerHeight / 2));
  if (on) {
    ex.fillStyle = '#0b090a';
    ex.fillRect(0, 0, w, h);
    const N = Math.max(9, (w / 26) | 0),
      bw = w / N;
    for (let i = 0; i < N; i++) {
      const q = Math.abs(i - (N - 1) / 2) / (N / 2),
        v = fq[1 + ((q * 13) | 0)] / 255,
        y = h * (0.1 + 0.85 * v * v) * on;
      ex.fillStyle = i % 2 ? '#6d0f14' : '#a3141b';
      ex.fillRect(i * bw + 1, h - y, bw - 2, y);
      ex.fillRect(i * bw + 1, 0, bw - 2, y * 0.35);
    }
  }
  if (on && music) vr = requestAnimationFrame(grv);
  else {
    for (const k of ['--k', '--m']) root.setProperty(k, 0);
  }
}
let avg = 0;
const WORD = { n: 0.356, b: 0.4, q: 0.26, r: 1.6 };
function voice(p, L) {
  if (!ac || !buf['v' + p]) return;
  const s = ac.createBufferSource(),
    g = ac.createGain(),
    t = ac.currentTime + 0.02 + L - WORD[p];
  s.buffer = buf['v' + p];
  g.gain.value = 1.25;
  s.connect(g).connect(out);
  s.start(Math.max(ac.currentTime, t), Math.max(0, ac.currentTime - t));
  const d = mus.gain;
  d.cancelScheduledValues(ac.currentTime);
  d.setValueAtTime(1, Math.max(ac.currentTime, t));
  d.linearRampToValueAtTime(0.6, Math.max(ac.currentTime, t) + 0.08);
  d.setValueAtTime(0.6, t + WORD[p] + 0.55);
  d.linearRampToValueAtTime(1, t + WORD[p] + 1);
  shout = s;
}
let shout = null;
let mus;
let sN = (Math.random() * 4) | 0,
  rN = 0;
const small = () => 's' + (sN = (sN % 4) + 1);
function stopMusic(d = 0.9) {
  if (!music) return;
  const { ss, f, g } = music,
    t = ac.currentTime;
  music = null;
  f.frequency.cancelScheduledValues(t);
  g.gain.cancelScheduledValues(t);
  f.frequency.setValueAtTime(12000, t);
  f.frequency.exponentialRampToValueAtTime(160, t + d);
  g.gain.setValueAtTime(1, t);
  g.gain.linearRampToValueAtTime(0, t + d);
  for (const s of ss)
    try {
      s.stop(t + d + 0.02);
    } catch {}
}

// edit canvas
let g;
const cv = $('cv'),
  sc = document.createElement('canvas'),
  TAU = Math.PI * 2;
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }),
  c2 = gl ? null : cv.getContext('2d');
const fx = { ab: 0, zm: 0, gl: 0, fl: 0, iv: 0, gm: 0, bl: 0, sx: 0, sy: 0, t: 0 };
let post = () => c2?.drawImage(sc, 0, 0);
if (gl) {
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      return o;
    },
    P = gl.createProgram();
  gl.attachShader(
    P,
    sh(
      gl.VERTEX_SHADER,
      '#version 300 es\nout vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,0.,1.);}',
    ),
  );
  gl.attachShader(
    P,
    sh(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D tx;uniform float fy;uniform vec2 r;uniform float t,ab,zm,gl,fl,iv,gm,bl,sx,sy;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 T(vec2 p){return texture(tx,vec2(p.x,fy>.5?p.y:1.-p.y)).rgb;}vec3 L(vec2 p,float l){return textureLod(tx,vec2(p.x,fy>.5?p.y:1.-p.y),l).rgb;}
void main(){vec2 p=u+vec2(sx,sy),c=p-.5;
 if(gl>0.){float k=floor(t*24.),w=floor(p.y*18.),g=step(1.-gl*.5,h(vec2(w,k)));p.x+=g*(h(vec2(k,w))-.5)*.26*gl;c=p-.5;}
 float d=length(c),j=.5;vec2 a=vec2(ab,0.)+c*ab*.9;vec3 s=vec3(0.);const int N=20;
 if(zm>.002){for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);vec2 q=.5+c*(1.-zm*f*(.25+d));s+=vec3(T(q+a).r,T(q).g,T(q-a).b);}s/=float(N);}
 else s=vec3(T(p+a).r,T(p).g,T(p-a).b);
 vec3 b=vec3(0.);for(int i=0;i<8;i++){float n=float(i)*.785+j*.6;vec2 q=vec2(cos(n),sin(n)*r.x/r.y);vec3 x=L(p+q*.012,3.),y=L(p+q*.04,5.);b+=x*x+y*y;}
 s+=b*.125*bl;float l=dot(s,vec3(.3,.55,.15));
 if(gm>.5&&gm<1.5){float k=smoothstep(.12,.78,l);s=vec3(k);}
 else if(gm>1.5&&gm<2.5){float k=smoothstep(.1,.5,l);s=mix(vec3(.02,0.,0.),vec3(1.,.03,.07),k);s=mix(s,vec3(1.,.95,.9),smoothstep(.6,.85,l));}
 else if(gm>2.5&&gm<3.5){s=mix(vec3(l),s,1.9);s=smoothstep(.03,.9,s);}
 else if(gm>3.5){float k=step(.42,l);s=vec3(k);}
 s=mix(s,1.-s,iv);s*=1.-smoothstep(.4,1.,d)*.55*(1.-iv);
 s=mix(s,vec3(1.),fl);o=vec4(s,1.);}`,
    ),
  );
  gl.linkProgram(P);
  gl.useProgram(P);
  const un = {};
  for (const k of [...Object.keys(fx), 'r', 'tx', 'fy']) un[k] = gl.getUniformLocation(P, k);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
    [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const main = gl.getParameter(gl.TEXTURE_BINDING_2D);
  post = () => {
    gl.useProgram(P);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.uniform1i(un.tx, 0);
    gl.uniform1f(un.fy, is3 ? 1 : 0);
    if (is3) gl.bindTexture(gl.TEXTURE_2D, G3.tex());
    else {
      gl.bindTexture(gl.TEXTURE_2D, main);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sc);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    for (const k in fx) gl.uniform1f(un[k], fx[k]);
    gl.uniform2f(un.r, W, H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
let W = 1,
  H = 1,
  DPR = Math.min(devicePixelRatio || 1, 1.6),
  rec = null,
  me = 'w';
function resize() {
  W = rec ? 720 : Math.round((innerWidth || 1) * DPR);
  H = rec ? 1280 : Math.round((innerHeight || 1) * DPR);
  if (cv.width !== W || cv.height !== H) {
    cv.width = sc.width = W;
    cv.height = sc.height = H;
  }
}
new ResizeObserver(() => {
  resize();
  draw();
}).observe($('stage'));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outQ = (x) => 1 - Math.pow(1 - clamp(x), 4);

g = sc.getContext('2d', { alpha: false });

const IM = {},
  load1 = (n) =>
    new Promise((y, x) => {
      const i = new Image();
      i.onload = () => {
        IM[n.split('.')[0]] = i;
        y();
      };
      i.onerror = () => x(Error(n));
      i.src = n;
    }),
  Z = 640,
  tints = {};
function tint(k, col, glow = 0) {
  const id = k + col + glow;
  if (tints[id]) return tints[id];
  const c = document.createElement('canvas'),
    s = (c.width = c.height = glow ? Z * 1.5 : Z),
    x = c.getContext('2d'),
    o = (s - Z) / 2;
  const f = document.createElement('canvas');
  f.width = f.height = s;
  const y = f.getContext('2d');
  y.drawImage(IM[k], o, o, Z, Z);
  y.globalCompositeOperation = 'source-in';
  y.fillStyle = col;
  y.fillRect(0, 0, s, s);
  if (glow) {
    x.shadowColor = col;
    for (const b of [glow, glow * 0.45, glow * 0.16]) {
      x.shadowBlur = b;
      x.drawImage(f, 0, 0);
    }
  } else x.drawImage(f, 0, 0);
  return (tints[id] = c);
}
const put = (im, x, y, s, rot = 0, al = 1, k = 1, op) => {
  g.save();
  g.globalAlpha *= al;
  if (op) g.globalCompositeOperation = op;
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s * k, s * k);
  g.drawImage(im, -0.5, -0.5, 1, 1);
  g.restore();
};
const glow = (k, col, x, y, s, rot = 0, al = 1, b = 70) => put(tint(k, col, b), x, y, s, rot, al, 1.5);
const EYES = {
  p: [0.5, 0.27, 0.05],
  n: [0.318, 0.345, 0],
  b: [0.5, 0.41, 0.085],
  r: [0.5, 0.5, 0.09],
  q: [0.5, 0.68, 0.1],
  k: [0.5, 0.47, 0.15],
};
function eyes(k, x, y, s, rot, al) {
  if (al <= 0) return;
  const [ex, ey, d] = EYES[k[1]];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.translate(ex - 0.5, ey - 0.5);
  g.globalAlpha = Math.min(1, al);
  for (const m of d ? [-1, 1] : [-1]) {
    g.save();
    g.translate(m * d, 0);
    g.scale(d ? -m : 1, 1);
    g.fillStyle = '#ff0f1e';
    g.beginPath();
    g.moveTo(-0.045, -0.032);
    g.quadraticCurveTo(0.012, -0.018, 0.045, 0.02);
    g.quadraticCurveTo(-0.02, 0.034, -0.045, -0.032);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(-0.006, 0.002, 0.0085, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    const w = 0.34 * al;
    let q = g.createRadialGradient(0, 0, 0, 0, 0, 0.13);
    q.addColorStop(0, '#ff2030cc');
    q.addColorStop(1, '#ff000000');
    g.fillStyle = q;
    g.fillRect(-0.13, -0.13, 0.26, 0.26);
    q = g.createLinearGradient(-w, 0, w, 0);
    q.addColorStop(0, '#ff000000');
    q.addColorStop(0.5, '#ff5a60');
    q.addColorStop(1, '#ff000000');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(-w, 0);
    g.lineTo(0, -0.007);
    g.lineTo(w, 0);
    g.lineTo(0, 0.007);
    g.fill();
    g.restore();
  }
  g.restore();
}
const wash = (c) => {
    g.fillStyle = c;
    g.fillRect(-W, -H, W * 3, H * 3);
  },
  rs = (n) => {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };

const vel = (x) => (0.6 * (1 - Math.exp(-6 * x))) / 0.9975 + 0.4 * x,
  hand = (t, k = 1) =>
    calm
      ? { x: 0, y: 0, r: 0 }
      : {
          x: k * (Math.sin(t * 1.7 + 1) * 0.05 + Math.sin(t * 3.9) * 0.022),
          y: k * (Math.cos(t * 1.4) * 0.045 + Math.sin(t * 4.6 + 2) * 0.02),
          r: k * (Math.sin(t * 1.15 + 0.6) * 0.02 + Math.sin(t * 2.9) * 0.008),
        };
function smoke(a, t) {
  const s = Math.max(W, H) * 1.6,
    x = -(s - W) / 2 + Math.sin(t * 0.7) * s * 0.08,
    y = -(s - H) / 2 + Math.cos(t * 0.5) * s * 0.08;
  g.save();
  g.globalAlpha = a;
  g.globalCompositeOperation = 'lighter';
  g.drawImage(IM.smoke, x, y, s, s);
  g.restore();
}

function lines(cx, cy, col, k, inner = 0.3, n = 70) {
  const R = Math.hypot(W, H);
  g.fillStyle = col;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = ((i + rs(i + k * 7)) / n) * TAU,
      w = 0.004 + rs(i * 3 + k) * 0.028,
      r = Math.min(W, H) * (inner + rs(i * 5 + k) * 0.28);
    g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
    g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
  }
  g.fill();
}

// the board inside the edit
function flatCam() {
  if (rec) return { x: 4, y: 4, z: 90, r: 0, ox: 0, oy: 0 };
  const r = $('bd').getBoundingClientRect(),
    z = (r.width * DPR) / 8;
  return {
    x: 4 - ((r.left + r.width / 2) * DPR - W / 2) / z,
    y: 4 - ((r.top + r.width / 2) * DPR - H / 2) / z,
    z,
    r: 0,
  };
}
function view(c) {
  g.translate(W / 2, H / 2);
  g.rotate(c.r);
  g.scale(c.z, c.z);
  g.translate(-c.x, -c.y);
}
const ctr = (s) => {
  const [x, y] = xy(s);
  return { x: x + 0.5, y: y + 0.5 };
};
function squares() {
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? DK : LT;
      g.fillRect(x, y, 1.004, 1.004);
    }
}
function arrow(a, b, u, col) {
  if (u <= 0) return;
  const L = Math.hypot(b.x - a.x, b.y - a.y) - 0.1,
    l = L * u;
  g.save();
  g.translate(a.x, a.y);
  g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  g.fillStyle = col;
  const h = Math.min(0.42, l);
  g.beginPath();
  g.moveTo(0.3, -0.11);
  g.lineTo(l - h, -0.11);
  g.lineTo(l - h, -0.29);
  g.lineTo(l, 0);
  g.lineTo(l - h, 0.29);
  g.lineTo(l - h, 0.11);
  g.lineTo(0.3, 0.11);
  g.fill();
  g.restore();
}
function badge(x, y, s, t, col) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#0007';
  g.beginPath();
  g.arc(0.02, 0.05, 0.3, 0, TAU);
  g.fill();
  g.fillStyle = col;
  g.beginPath();
  g.arc(0, 0, 0.29, 0, TAU);
  g.fill();
  g.fillStyle = '#fff';
  g.font = '800 1px Archivo,sans-serif';
  g.scale(0.36, 0.36);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, 0, 0.06);
  g.restore();
}
function others(e, al, col) {
  for (const p of e.men)
    if (p !== e.pa && p !== e.pv && !(e.hit && p === e.gone)) {
      put(IM[p.k], p.x, p.y, 1, 0, al);
      if (col) put(tint(p.k, col), p.x, p.y, 1, 0, 1 - al);
    }
}
function crackPaths(seed) {
  const P = [];
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * TAU + rs(seed + i) * 0.5,
      x = 0,
      y = 0,
      p = [[0, 0]];
    const n = (3 + rs(seed + i * 2) * 4) | 0;
    for (let j = 0; j < n; j++) {
      a += (rs(seed + i * 9 + j) - 0.5) * 0.8;
      const l = 0.12 + rs(seed + i + j * 5) * 0.26;
      x += Math.cos(a) * l;
      y += Math.sin(a) * l;
      p.push([x, y]);
    }
    P.push(p);
  }
  return P;
}
function cracks(e, u) {
  g.save();
  g.translate(e.b.x, e.b.y);
  g.fillStyle = '#050002';
  g.beginPath();
  for (const p of e.cr) {
    const m = p.length - 1,
      L = [],
      R = [];
    p.forEach(([x, y], i) => {
      const q = p[Math.min(i + 1, m)],
        o = p[Math.max(i - 1, 0)],
        a = Math.atan2(q[1] - o[1], q[0] - o[0]),
        w = 0.13 * (1 - i / m) ** 1.3 * (0.7 + rs(i + e.seed + x) * 0.6);
      L.push([x * u - Math.sin(a) * w, y * u + Math.cos(a) * w]);
      R.unshift([x * u + Math.sin(a) * w, y * u - Math.cos(a) * w]);
    });
    [...L, ...R].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.closePath();
  }
  g.fill();
  g.restore();
}
function shards(k, e, x, y, s, u, spread = 2.6) {
  const N = 4;
  for (let i = 0; i < N * N * 2; i++) {
    const cx = (i >> 1) % N,
      cy = ((i >> 1) / N) | 0,
      o = i & 1,
      x0 = cx / N - 0.5,
      y0 = cy / N - 0.5,
      d = 1 / N,
      mx = x0 + d * (o ? 0.66 : 0.33),
      my = y0 + d * (o ? 0.66 : 0.33),
      a = Math.atan2(my, mx) + (rs(i + e.seed) - 0.5) * 0.9,
      v = (0.5 + rs(i * 3 + e.seed)) * spread * outQ(u * 0.9);
    g.save();
    g.globalAlpha = clamp(1.5 - u * 1.35);
    g.translate(
      x + (mx + Math.cos(a) * v + e.dx * v * 0.6) * s,
      y + (my + Math.sin(a) * v + e.dy * v * 0.6 + u * u * 0.9) * s,
    );
    g.rotate((rs(i * 7 + e.seed) - 0.5) * 9 * u);
    g.scale(s, s);
    g.beginPath();
    if (o) {
      g.moveTo(d * 0.34, d * 0.34);
      g.lineTo(-d * 0.66, d * 0.34);
      g.lineTo(d * 0.34, -d * 0.66);
    } else {
      g.moveTo(-d * 0.33, -d * 0.33);
      g.lineTo(d * 0.67, -d * 0.33);
      g.lineTo(-d * 0.33, d * 0.67);
    }
    g.clip();
    g.drawImage(IM[k], -mx - 0.5, -my - 0.5, 1, 1);
    g.restore();
  }
}

// the same flat pieces
const LT = '#d6d0c3',
  DK = '#41538f',
  PAGE = '#0b090a',
  rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
let is3 = false,
  G3 = null;
if (gl) {
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      return o;
    },
    P = gl.createProgram();
  gl.attachShader(
    P,
    sh(
      gl.VERTEX_SHADER,
      `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 q;layout(location=2)in mat4 m;layout(location=6)in vec4 c;layout(location=7)in vec2 k;uniform mat4 vp;out vec3 uv;out vec4 t;out float s,z;
void main(){vec4 w=m*vec4(p,1.);gl_Position=vp*w;uv=vec3(q.xy,k.x);t=c;s=k.y>0.?1.:q.z;z=gl_Position.w;}`,
    ),
  );
  gl.attachShader(
    P,
    sh(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 uv;in vec4 t;in float s,z;out vec4 o;uniform sampler2DArray a;uniform vec4 bg;uniform float add;
void main(){vec4 c=vec4(1.);if(uv.z>=0.){c=texture(a,uv);if(add<.5){c.a=clamp((c.a-.5)/max(fwidth(c.a),.0001)+.5,0.,1.);if(c.a<.05)discard;}}
 vec3 r=mix(c.rgb,t.rgb,t.a)*s;if(add>.5){o=vec4(t.rgb*c.a*t.a,1.);return;}float f=clamp((z-3.)*bg.a,0.,1.);o=vec4(mix(r,bg.rgb,f),c.a);}`,
    ),
  );
  gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(P));
  const u = {};
  for (const k of ['vp', 'a', 'bg', 'add']) u[k] = gl.getUniformLocation(P, k);
  const quad = [
      [-0.5, 0, 0, 0, 1, 1],
      [0.5, 0, 0, 1, 1, 1],
      [0.5, 1, 0, 1, 0, 1],
      [-0.5, 0, 0, 0, 1, 1],
      [0.5, 1, 0, 1, 0, 1],
      [-0.5, 1, 0, 0, 0, 1],
    ].flat(),
    box = [];
  for (const [n, s] of [
    [[0, 1, 0], 1],
    [[0, -1, 0], 0.3],
    [[1, 0, 0], 0.5],
    [[-1, 0, 0], 0.5],
    [[0, 0, 1], 0.62],
    [[0, 0, -1], 0.42],
  ]) {
    const a = n[1] ? [1, 0, 0] : [0, 1, 0],
      b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]],
      c = (i, j) => [0, 1, 2].map((k) => (n[k] + a[k] * i + b[k] * j) / 2 + (k === 1 ? -0.5 : 0.5));
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ])
      box.push(...c(i, j), 0, 0, s);
  }
  const mk = (v) => {
      const o = gl.createVertexArray();
      gl.bindVertexArray(o);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      for (const i of [0, 1]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
      }
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      for (let i = 0; i < 6; i++) {
        gl.enableVertexAttribArray(2 + i);
        gl.vertexAttribPointer(2 + i, i === 5 ? 2 : 4, gl.FLOAT, false, 88, i * 16);
        gl.vertexAttribDivisor(2 + i, 1);
      }
      return { o, ib, n: v.length / 6 };
    },
    Q = mk(quad),
    B = mk(box);
  gl.bindVertexArray(null);
  const arr = gl.createTexture(),
    A = 512;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 8, gl.RGBA8, A, A, 15);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  const lc = document.createElement('canvas');
  lc.width = lc.height = A;
  const lx = lc.getContext('2d');
  const fb = gl.createFramebuffer(),
    rf = gl.createFramebuffer(),
    cr = gl.createRenderbuffer(),
    dr = gl.createRenderbuffer();
  let tex = null,
    fw = 0,
    fh = 0;
  const size = () => {
    if (fw === W && fh === H) return;
    fw = W;
    fh = H;
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, cr);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, W, H);
    gl.bindRenderbuffer(gl.RENDERBUFFER, dr);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, cr);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dr);
    if (tex) gl.deleteTexture(tex);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  };
  G3 = {
    q: [],
    b: [],
    g: [],
    tex: () => tex,
    layer(i, f) {
      lx.clearRect(0, 0, A, A);
      f(lx, A);
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, A, A, 1, gl.RGBA, gl.UNSIGNED_BYTE, lc);
      gl.activeTexture(gl.TEXTURE0);
    },
    mips() {
      gl.activeTexture(gl.TEXTURE1);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.activeTexture(gl.TEXTURE0);
    },
    draw(c, bg, fog) {
      size();
      const asp = W / H,
        f = 1 / Math.tan(c.fov / 2),
        n = 0.05,
        F = 80,
        ce = Math.cos(c.el),
        se = Math.sin(c.el),
        ca = Math.cos(c.az),
        sa = Math.sin(c.az),
        D = [sa * ce, se, ca * ce],
        up = [-sa * se, ce, -ca * se],
        ri = [ca, 0, -sa],
        cr_ = Math.cos(c.r),
        sr = Math.sin(c.r),
        X = ri.map((v, i) => v * cr_ + up[i] * sr),
        Y = up.map((v, i) => v * cr_ - ri[i] * sr),
        E = [c.x + D[0] * c.d, c.y + D[1] * c.d, c.z + D[2] * c.d],
        dt = (v) => -(v[0] * E[0] + v[1] * E[1] + v[2] * E[2]);
      const a = f / asp,
        k = (F + n) / (n - F),
        l = (2 * F * n) / (n - F),
        m = new Float32Array(16);
      for (let i = 0; i < 3; i++) {
        m[i * 4] = X[i] * a;
        m[i * 4 + 1] = Y[i] * f;
        m[i * 4 + 2] = D[i] * k;
        m[i * 4 + 3] = -D[i];
      }
      m[12] = dt(X) * a;
      m[13] = dt(Y) * f;
      m[14] = dt(D) * k + l;
      m[15] = -dt(D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, W, H);
      gl.clearColor(...bg, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(P);
      gl.uniformMatrix4fv(u.vp, false, m);
      gl.uniform1i(u.a, 1);
      gl.uniform4f(u.bg, ...bg, fog);
      gl.uniform1f(u.add, 0);
      const go = (v, d) => {
        if (!d.length) return;
        gl.bindVertexArray(v.o);
        gl.bindBuffer(gl.ARRAY_BUFFER, v.ib);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, v.n, d.length / 22);
      };
      go(B, this.b);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      go(Q, this.q);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.uniform1f(u.add, 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      go(Q, this.g);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rf);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.q = [];
      this.b = [];
      this.g = [];
    },
  };
}
const KEYS = [...'wb'].flatMap((c) => [...'pnbrqk'].map((t) => c + t)),
  LY = (k) => KEYS.indexOf(k);
function prep3(e) {
  if (!G3) return;
  const keep = g;
  G3.layer(12, (x, A) => {
    x.drawImage(IM[e.pa.k], 0, 0, A, A);
    g = x;
    eyes(e.pa.k, A / 2, A / 2, A, 0, 0.9);
    g = keep;
  });
  for (const [i, k] of [
    [13, e.pa.k],
    [14, e.pv.k],
  ])
    G3.layer(i, (x, A) =>
      x.drawImage(tint(k, i === 13 ? '#ff1626' : '#ffffff', i === 13 ? 70 : 40), 0, 0, A, A),
    );
  G3.mips();
}

function card(x, y, z, o) {
  const {
      l,
      pop = 1,
      yaw = 0,
      roll = 0,
      pitch = 0,
      s = 1,
      th = 0.14,
      n = 5,
      edge = [0.1, 0.1, 0.11],
      tc = [0, 0, 0],
      ta = 0,
      list = G3.q,
    } = o,
    a = (-(1 - pop) * Math.PI) / 2 + pitch,
    ca = Math.cos(a),
    sa = Math.sin(a),
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cr = Math.cos(roll),
    sr = Math.sin(roll),
    R = (vx, vy, vz) => {
      const x1 = vx * cr - vy * sr,
        y1 = vx * sr + vy * cr,
        y2 = y1 * ca - vz * sa,
        z2 = y1 * sa + vz * ca;
      return [x1 * cy + z2 * sy, y2, -x1 * sy + z2 * cy];
    },
    X = R(1, 0, 0),
    Y = R(0, 1, 0),
    Z = R(0, 0, 1),
    py = y - 0.125 * s * pop + th * s * (1 - pop) * 0.5,
    pz = z + (0.5 - 0.36 * pop) * s;
  for (let i = 0; i < n; i++) {
    const f = i === 0 || i === n - 1,
      d = (n > 1 ? 0.5 - i / (n - 1) : 0) * th * s;
    list.push(
      X[0] * s,
      X[1] * s,
      X[2] * s,
      0,
      Y[0] * s,
      Y[1] * s,
      Y[2] * s,
      0,
      Z[0] * s,
      Z[1] * s,
      Z[2] * s,
      0,
      x + Z[0] * d,
      py + Z[1] * d,
      pz + Z[2] * d,
      1,
      ...(f ? [...tc, ta] : [...edge.map((v, j) => mix(v, tc[j], ta)), 1]),
      l,
      1,
    );
  }
}
const slab = (x, y, z, w, h, d, c, flat = 0) =>
  G3.b.push(w, 0, 0, 0, 0, h, 0, 0, 0, 0, d, 0, x, y, z, 1, ...c, 1, -1, flat);
function beam(ax, az, bx, bz, u, y, w, c) {
  const dx = bx - ax,
    dz = bz - az,
    l = Math.hypot(dx, dz) * u,
    a = Math.hypot(dx, dz) || 1,
    ux = dx / a,
    uz = dz / a;
  if (l < 0.02) return;
  G3.b.push(
    ux * l,
    0,
    uz * l,
    0,
    0,
    0.06,
    0,
    0,
    -uz * w,
    0,
    ux * w,
    0,
    ax + (uz * w) / 2,
    y,
    az - (ux * w) / 2,
    1,
    ...c,
    1,
    -1,
    1,
  );
}
const cLT = rgb(LT),
  cDK = rgb(DK),
  edgeOf = (k) => (k[0] === 'w' ? [0.55, 0.53, 0.5] : [0.24, 0.24, 0.27]);
function floor3(wave, dark, up) {
  for (let z = 0; z < 8; z++)
    for (let x = 0; x < 8; x++) {
      const c = ((x + z) % 2 ? cDK : cLT).map((v) => v * dark),
        r = up ? up(x, z) : 0;
      slab(x + 0.005, (wave ? wave(x + 0.5, z + 0.5) : 0) + r, z + 0.005, 0.99, 0.4, 0.99, c);
    }
}
const back = (x) => {
    x = clamp(x);
    return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
  },
  dist = (p, x, y) => Math.hypot(p.x - x, p.y - y);
function atk3(e, x, y, z, o = {}) {
  const s = o.s || 1.1;
  card(x, y, z, { l: 12, n: 12, th: 0.2, edge: [0.85, 0.03, 0.07], ...o, s });
  if (o.glow !== 0) {
    const gs = s * 1.5;
    card(x, y + (o.pop === 0 ? 0 : -0.13 * s), z + (o.pop === 0 ? 0.25 * s : 0), {
      ...o,
      l: 13,
      s: gs,
      n: 1,
      tc: [1, 0.06, 0.12],
      ta: o.glow || 0.8,
      list: G3.g,
    });
  }
}
function vic3(e, o = {}) {
  const jx = o.j ? Math.sin(e.t * 67) * o.j : 0,
    s = o.s || 1.05;
  card(e.v.x + jx, o.y || 0, e.v.y, { l: LY(e.pv.k), n: 8, edge: edgeOf(e.pv.k), ...o, s });
}
const pf = () => (W / H < 0.8 ? 1.6 : 1);
function build3(e) {
  const u = clamp(e.t / e.L),
    b = e.t / e.beat,
    N = e.bars * 4,
    S = N < 5,
    h = hand(e.t, 1.1),
    P = creep(e, b, N, S),
    C = creep(e, Math.max(0, b - 0.3), N, S),
    f = flatCam(),
    b0 = S ? 0.15 : N < 9 ? 0.6 : 1.6,
    b1 = S ? 2.4 : N < 9 ? 4 : 6,
    k = ease(clamp((b - b0) / (b1 - b0))),
    far = Math.max(Math.hypot(P.x - e.b.x, P.y - e.b.y), e.mate ? dist(e.v, e.b.x, e.b.y) * 0.5 : 0),
    ld = mix(0.25, 0.6, u * u),
    thump = b > 1 ? Math.exp(-(b % (S ? 1 : 2)) * 6) : 0,
    tn = u * u * u,
    dk = ease(clamp((b - 0.2) / (S ? 1.4 : 2.6)));
  const fov = 0.62,
    c = {
      fov,
      x: mix(f.x, mix(C.x, e.b.x, ld) + h.x, k),
      z: mix(f.y, mix(C.y, e.b.y, ld) + h.y, k),
      y: mix(0, 0.45 + P.up * 0.75, k),
      az: k * (e.sg * mix(-0.75, 0.6, u) + h.r * 3),
      el: mix(Math.PI / 2, mix(0.5, 0.17, u), k),
      r: k * (h.r + e.sg * 0.05 * Math.sin(e.t)),
      d: mix(
        H / (2 * f.z * Math.tan(fov / 2)),
        (3 + far * 1.5) * pf() * (1 - 0.3 * tn) * (1 - thump * 0.05),
        k,
      ),
    };
  if (tn > 0) {
    c.x += Math.sin(e.t * 91) * tn * 0.03;
    c.y += Math.sin(e.t * 73) * tn * 0.03;
  }
  const wv = (x, z) =>
      thump *
      0.1 *
      k *
      Math.cos(Math.hypot(x - P.x, z - P.y) * 2.2) *
      Math.exp(-Math.hypot(x - P.x, z - P.y) * 0.3),
    pp = (p) => clamp((b - b0 - 0.2 - dist(p, e.a.x, e.a.y) * (S ? 0.07 : 0.16)) / (S ? 0.7 : 1.1));
  floor3(wv, 1 - dk * 0.72);
  for (const p of e.men)
    if (p !== e.pa && p !== e.pv) {
      const q = pp(p),
        o = back(q);
      card(p.x, wv(p.x, p.y) + Math.sin(clamp(q) * Math.PI) * 0.55, p.y, {
        l: LY(p.k),
        pop: o,
        yaw: c.az * q,
        edge: edgeOf(p.k).map((v) => v * 0.5),
        ta: dk * 0.78,
      });
    }
  const pv = back(pp(e.pv)),
    pa = back(pp(e.pa));
  beam(e.a.x, e.a.y, e.b.x, e.b.y, ease(clamp((b - (S ? 0.5 : 1.4)) / (S ? 0.9 : 1.8))), 0.03, 0.13, [
    1,
    mix(0.55, 0.05, u),
    0.05,
  ]);
  if (!e.pv.none)
    vic3(e, {
      pop: pv,
      yaw: c.az * clamp(pp(e.pv)),
      j: tn * 0.05,
      y: wv(e.v.x, e.v.y) + Math.sin(pp(e.pv) * Math.PI) * 0.55,
      s: 1,
    });
  atk3(e, P.x, P.up * 0.9 * k + wv(P.x, P.y) * 0.5 + Math.sin(pp(e.pa) * Math.PI) * 0.4, P.y, {
    pop: pa,
    yaw: c.az * 0.85 * clamp(pp(e.pa)),
    s: 1 + P.up * 0.3,
    l: u > 0.45 ? 12 : LY(e.pa.k),
    edge: [mix(0.3, 0.85, dk), 0.03, 0.06],
    glow: dk * 0.6 + thump * 0.3,
    roll: Math.sin(e.t * 5) * 0.05 * u,
  });
  const pg = rgb(PAGE);
  G3.draw(
    c,
    pg.map((v, i) => mix(v, [0.02, 0.005, 0.01][i], dk)),
    k * 0.05,
  );
  is3 = true;
  fx.bl = 0.25 * dk;
  fx.ab = thump * 0.004 + tn * 0.006;
  fx.zm = tn * 0.12;
}
const S3 = {
  slam3(e, t, f) {
    const T = Math.max(t, 0),
      fl = Math.pow(clamp((t + 0.11) / 0.11), 2),
      o = e.from,
      q = 1 - Math.exp(-T * 6),
      wv = (x, z) => {
        const d = Math.hypot(x - e.b.x, z - e.b.y);
        return T <= 0
          ? 0
          : Math.exp(-T * 2.6) * 0.75 * Math.sin(d * 1.9 - T * 15) * clamp(T * 16 - d) * Math.exp(-d * 0.12);
      };
    const c = {
      fov: 0.85,
      x: e.b.x,
      z: e.b.y,
      y: 0.55 + (1 - fl) * 1.3,
      az: e.sg * (-0.55 + 1.15 * f),
      el: mix(0.1, 0.42, q) - 0.1 * f,
      r: e.sg * (0.22 * (1 - q) - 0.08 * f),
      d: (2 + 2.1 * q - 0.6 * f) * pf(),
    };
    floor3(wv, 0.95);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone) {
        const d = dist(p, e.b.x, e.b.y),
          h = clamp((T - d * 0.045) / 0.55);
        card(p.x, wv(p.x, p.y) + Math.sin(h * Math.PI) * (1.5 / (1 + d * 0.35)), p.y, {
          l: LY(p.k),
          yaw: c.az,
          roll: Math.sin(h * 9 + p.x) * 0.35 * (1 - h),
          edge: edgeOf(p.k),
          ta: 0.25,
        });
      }
    if (e.mate) king3(e, T, c.az);
    else if (!e.pv.none)
      vic3(
        e,
        t <= 0
          ? { yaw: c.az }
          : { yaw: c.az, y: T * 7 - T * T * 6, roll: T * 9 * e.sg, pitch: T * 7, s: 1.05 + T * 0.8 },
      );
    atk3(e, mix(o.x, e.b.x, fl), (1 - fl) * 3.4 + 0.02, mix(o.y, e.b.y, fl), {
      yaw: c.az * 0.6,
      s: 1.3 + Math.exp(-T * 9) * 0.4,
    });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + e.seed,
        l = outQ(T / 0.25) * (1.2 + rs(i + e.seed) * 2.2);
      beam(
        e.b.x + Math.cos(a) * 0.35,
        e.b.y + Math.sin(a) * 0.35,
        e.b.x + Math.cos(a) * (0.35 + l),
        e.b.y + Math.sin(a) * (0.35 + l),
        1,
        0.03,
        0.13 * (1 - clamp(T * 1.4)),
        [1, 0.1, 0.12],
      );
    }
    return [c, [0.03, 0.01, 0.015], 0.03];
  },
  orbit3(e, t, f, k) {
    const c = {
        fov: 0.95,
        x: e.b.x,
        z: e.b.y,
        y: 0.62,
        az: e.seed + f * 4.4 * e.sg,
        el: 0.2 + 0.18 * Math.sin(f * 3),
        r: 0.18 * Math.sin(f * 4),
        d: (3 - 0.8 * f) * pf(),
      },
      wv = (x, z) => -0.1 - 0.3 * k * Math.abs(Math.sin(x * 1.9 + z * 2.7 + e.k));
    floor3((x, z) => (Math.hypot(x - e.b.x, z - e.b.y) < 0.1 ? 0 : wv(x, z)), 0.5);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone)
        card(p.x, wv(p.x, p.y) + k * 0.25, p.y, { l: LY(p.k), yaw: c.az, ta: 1, edge: [0, 0, 0] });
    atk3(e, e.b.x, 0, e.b.y, {
      yaw: c.az * 0.0 + e.seed + f * 1.2 * e.sg,
      s: 1.3 + k * 0.15,
      th: 0.26,
      n: 16,
    });
    return [c, [0.78, 0.02, 0.05], 0.02];
  },
  fly3(e, t, f, k) {
    const a = e.sg * 1.35,
      l = Math.pow(1 - f, 1.4) * 7,
      c = {
        fov: 1.35,
        x: e.b.x - e.sg * l,
        z: e.b.y + 0.15 * Math.sin(f * 6),
        y: 0.55 + 0.5 * (1 - f),
        az: a + (f - 0.5) * 0.5,
        el: 0.09,
        r: e.sg * (0.4 * (1 - f) - 0.1),
        d: 2 * pf(),
      };
    floor3(null, 0.8);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone)
        card(p.x, 0, p.y, { l: LY(p.k), yaw: c.az * 0.5, edge: edgeOf(p.k), ta: 0.2 });
    if (e.mate) king3(e, 9, c.az);
    atk3(e, e.b.x, 0, e.b.y, { yaw: c.az, s: 1.35 + k * 0.1 });
    return [c, [0.03, 0.01, 0.015], 0.05];
  },
  sky3(e, t, f, k) {
    const c = {
        fov: 1.05,
        x: e.b.x,
        z: e.b.y,
        y: 1.1,
        az: e.seed * 0.1 + f * 1.5,
        el: mix(0.55, 0.12, f),
        r: f * 0.35 * e.sg,
        d: (4.6 - 1.2 * f) * pf(),
      },
      L = (x, z) =>
        f *
        (0.3 + 2.6 * rs(x * 7.3 + z * 3.1 + 1)) *
        (Math.hypot(x + 0.5 - e.b.x, z + 0.5 - e.b.y) < 0.8 ? 0 : 1);
    floor3(null, 0.85, (x, z) => -L(x, z) * 1.3);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone) {
        const r = rs(p.x * 5 + p.y * 9);
        card(p.x + (r - 0.5) * f, L(p.x - 0.5, p.y - 0.5) + f * (1 + r * 2), p.y, {
          l: LY(p.k),
          yaw: c.az + f * r * 3,
          roll: (r - 0.5) * f * 5,
          pitch: (rs(p.x + p.y) - 0.5) * f * 2,
          edge: edgeOf(p.k),
        });
      }
    if (e.mate) king3(e, 9, c.az);
    atk3(e, e.b.x, 0.1, e.b.y, { yaw: c.az, s: 1.5 + k * 0.12 });
    return [c, [0.02, 0.01, 0.02], 0.02];
  },
  eq3(e, t, f, k) {
    const c = {
        fov: 0.8,
        x: 4,
        z: 4,
        y: 0.3,
        az: 0.4 + f * 1.3 * e.sg,
        el: 0.75 - 0.2 * f,
        r: 0.1 * Math.sin(f * 5),
        d: (9.2 - 2 * f) * pf(),
      },
      H3 = (x, z) => k * 1.9 * rs(x * 3.7 + z * 8.1 + e.k * 2.3) + 0.15 * Math.sin(x + z + t * 9);
    floor3(H3, 1);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone)
        card(p.x, H3(p.x, p.y) + k * 0.2, p.y, { l: LY(p.k), yaw: c.az, edge: edgeOf(p.k) });
    if (e.mate) king3(e, 9, c.az, H3(e.v.x, e.v.y));
    atk3(e, e.b.x, H3(e.b.x, e.b.y), e.b.y, { yaw: c.az, s: 1.6 });
    return [c, [0.9, 0.88, 0.83], 0];
  },
  fall3(e, t, f, k) {
    const a = Math.atan2(e.v.x - e.b.x, e.v.y - e.b.y),
      c = {
        fov: 0.9,
        x: mix(e.v.x, e.b.x, 0.25),
        z: mix(e.v.y, e.b.y, 0.25),
        y: 0.5,
        az: a + e.sg * (0.75 - 0.7 * f),
        el: 0.12,
        r: -e.sg * 0.14 * f,
        d: (2.9 - 0.7 * f) * pf(),
      };
    floor3(null, 0.45);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone)
        card(p.x, 0, p.y, { l: LY(p.k), yaw: c.az, ta: 0.85, edge: [0, 0, 0] });
    king3(e, t * 0.8, c.az);
    atk3(e, e.b.x, 0, e.b.y, { yaw: c.az, s: 1.55 + k * 0.1, glow: 1.1 });
    return [c, [0.5, 0.01, 0.03], 0.06];
  },
  fork3(e, t, f, k) {
    let m = 1.5;
    for (const q of e.fork) m = Math.max(m, dist(q, e.b.x, e.b.y));
    const cx = e.fork.reduce((s, q) => s + q.x, e.b.x) / (e.fork.length + 1),
      cz = e.fork.reduce((s, q) => s + q.y, e.b.y) / (e.fork.length + 1),
      c = {
        fov: 0.8,
        x: mix(e.b.x, cx, f),
        z: mix(e.b.y, cz, f),
        y: 0.4,
        az: e.sg * (-0.9 + 1.5 * f),
        el: mix(0.15, 0.75, f),
        r: e.sg * 0.12 * (1 - f),
        d: mix(2, m * 1.5 + 2.4, f) * pf(),
      },
      wv = (x, z) => k * 0.12 * Math.cos(Math.hypot(x - e.b.x, z - e.b.y) * 2.5);
    floor3(wv, 0.5);
    for (const p of e.men)
      if (p !== e.pa && p !== e.pv && p !== e.gone) {
        const h = e.fork.includes(p);
        if (h) {
          card(p.x + Math.sin(t * 70 + p.x) * 0.04, wv(p.x, p.y) + k * 0.25, p.y, {
            l: LY(p.k),
            yaw: c.az,
            s: 1.25 + k * 0.2,
            n: 10,
            th: 0.2,
            edge: [1, 0.95, 0.9],
          });
        } else card(p.x, wv(p.x, p.y), p.y, { l: LY(p.k), yaw: c.az, ta: 0.82, edge: [0, 0, 0] });
      }
    e.fork.forEach((q, i) => {
      const u = outQ((t - 0.04 - i * 0.07) / 0.16);
      beam(e.b.x, e.b.y, q.x, q.y, u, 0.16 + k * 0.1, 0.2 + k * 0.16, [1, 0.08, 0.12]);
      beam(e.b.x, e.b.y, q.x, q.y, u, 0.2 + k * 0.1, 0.07, [1, 0.9, 0.85]);
    });
    atk3(e, e.b.x, 0, e.b.y, { yaw: c.az, s: 1.45 + k * 0.12 });
    return [c, [0.03, 0.01, 0.015], 0.03];
  },
};
function king3(e, T, yaw, y = 0) {
  const q = clamp(T / 0.7),
    a = -e.sg * (q < 1 ? q * q * q * 1.5 : 1.5 + Math.sin((T - 0.7) * 16) * 0.1 * Math.exp(-(T - 0.7) * 6));
  vic3(e, { yaw, roll: a, y: y + Math.sin(Math.abs(a)) * 0.2, s: 1.25 });
}

// shots after the drop
const SHOT = {
  slam(e, t, u, c) {
    const m = Math.min(W, H) * (e.lv < 2 ? 0.6 : 1),
      fl = Math.pow(clamp((t + 0.11) / 0.11), 2.2),
      o = e.from,
      T = Math.max(t, 0),
      h = hand(e.t, 0.8),
      q = 1 - Math.exp(-T * 7),
      c0 = {
        x: e.b.x + h.x + e.sg * T * 0.1,
        y: e.b.y - 0.05 + h.y - T * 0.07,
        z: m * (0.64 - 0.22 * q + 0.07 * T),
        r: e.sg * (0.17 * (1 - q) + 0.02 - T * 0.07) + h.r,
      };
    let cm = c0,
      home = 0;
    if (e.lv < 2) {
      const d = e.beat * e.n,
        x = clamp((t - 0.12) / (d - 0.16)),
        f = flatCam(),
        l = e.lc || c0,
        a = clamp((t + 0.11) / 0.16);
      home = x * x * (3 - 2 * x);
      cm = {};
      for (const j of ['x', 'y', 'z', 'r']) cm[j] = mix(mix(l[j], c0[j], a), f[j], home);
    }
    wash(home ? PAGE : '#090203');
    if (home) wash(`rgba(9,2,3,${1 - home})`);
    g.save();
    view(cm);
    squares();
    g.fillStyle = `rgba(18,0,3,${e.lv < 2 ? 0.27 * (1 - home) : 0.4})`;
    g.fillRect(-9, -9, 26, 26);
    others(e, e.lv < 2 ? mix(0.8, 1, home) : 0.55, '#000');
    if (e.lv > 1) cracks(e, outQ(t / 0.1));
    for (let i = 7; i > 0; i--) {
      const q = clamp(fl - i * 0.07);
      put(
        tint(e.pa.k, '#ff1020'),
        mix(o.x, e.b.x, q),
        mix(o.y, e.b.y, q) - (1 - q) * 1.1,
        1.25 + (1 - q),
        0,
        (1 - i / 8) * clamp(1.2 - t * 3.2),
        1,
        'lighter',
      );
    }
    if (t > 0 && t < 0.44) {
      const r = outQ(t / 0.5);
      g.lineWidth = 0.16 * (1 - r);
      g.strokeStyle = '#fff';
      g.beginPath();
      g.arc(e.b.x, e.b.y, 0.4 + r * 2.8, 0, TAU);
      g.stroke();
    }
    if (e.mate) {
      king(e, t);
      if (e.gone && t > 0) shards(e.gone.k, e, e.b.x, e.b.y, 1, t * 1.1);
    } else if (e.pv.none);
    else if (t <= 0) put(IM[e.pv.k], e.v.x, e.v.y, 1);
    else shards(e.pv.k, e, e.v.x, e.v.y, 1, t * 1.1);
    const s = mix(1.25, 1, home) + (1 - fl) * 1.5 + (t > 0 ? Math.exp(-t * 9) * 0.35 : 0),
      hx = mix(o.x, e.b.x, fl),
      hy = mix(o.y, e.b.y, fl) - (1 - fl) * 1.1;
    glow(e.pa.k, '#ff1020', hx, hy, s, 0, 1 - home);
    put(IM[e.pa.k], hx, hy, s);
    eyes(e.pa.k, hx, hy, s, 0, 1 - home * 1.6);
    const p = clamp((t - 0.16) / 0.16);
    if (p > 0)
      badge(
        e.b.x + 0.58,
        e.b.y - 0.58,
        (1.25 + (1 - p) * (1 - p) * 1.1) * (1 - clamp(home * 1.5 - 0.5)),
        e.good ? '!!' : '??',
        e.good ? '#16a8a0' : '#e0262f',
      );
    g.restore();
  },
  hero(e, t, u, c) {
    const s = Math.max(Math.min(H * 0.98, W * 1.45), W * 0.6) * (1 + u * 0.07),
      x = W / 2 + e.sg * (0.04 - u * 0.05) * W,
      y = H * 0.53;
    wash('#050001');
    smoke(0.95, t + c);
    for (let i = 4; i > 0; i--)
      put(
        tint(e.pa.k, '#e50d1c'),
        x + e.sg * i * W * 0.055 * (1 - u * 0.4),
        y,
        s,
        0,
        0.34 - 0.06 * i,
        1 + i * 0.05,
        'lighter',
      );
    glow(e.pa.k, '#ff1626', x, y, s, 0, 1, 90);
    put(tint(e.pa.k, '#ffffff'), x, y, s, 0, 1, 1.018);
    put(IM[e.pa.k], x, y, s);
    eyes(e.pa.k, x, y, s, 0, 1.1);
  },
  impact(e, t, u, c) {
    const f = (t * 12) | 0,
      n = ((t / (e.beat / 2)) | 0) % 2;
    wash(n ? '#000' : '#fff');
    lines(W / 2, H / 2, n ? '#fff' : '#000', f, 0.34, 90);
    const s = Math.min(W * 1.05, H * 0.8) * (1.12 - u * 0.1);
    put(tint(e.pa.k, n ? '#000000' : '#ffffff'), W / 2, H / 2, s, e.sg * -0.09, 1, 1.07);
    put(tint(e.pa.k, n ? '#ffffff' : '#000000'), W / 2, H / 2, s, e.sg * -0.09);
    eyes(e.pa.k, W / 2, H / 2, s, e.sg * -0.09, 1.2);
  },
  tunnel(e, t, u, c) {
    const m = Math.min(W * 1.1, H * 0.85);
    wash('#a8000c');
    for (let i = 7; i >= 0; i--) {
      const q = i + u * 1.6,
        s = m * 0.16 * Math.pow(1.62, q);
      put(
        tint(e.pa.k, i % 2 ? '#08000a' : '#f5101f'),
        W / 2,
        H / 2 + m * 0.02 * q,
        s,
        e.sg * (q * 0.05 - 0.1),
      );
    }
    const s = m * 0.3 * (1 + u * 0.9);
    put(tint(e.pa.k, '#ffffff'), W / 2, H / 2, s, 0, 1, 1.05);
    put(IM[e.pa.k], W / 2, H / 2, s);
    eyes(e.pa.k, W / 2, H / 2, s, 0, 1);
  },
  slices(e, t, u, c) {
    const n = 4,
      s = Math.max(H * 0.95, W * 1.1);
    wash('#000');
    for (let i = 0; i < n; i++) {
      const q = outQ((t - i * 0.045) / 0.16),
        o = (i % 2 ? 1 : -1) * (1 - q) * H * 0.9 + (i % 2 ? 1 : -1) * u * H * 0.045;
      g.save();
      g.beginPath();
      g.rect(
        i ? (i * W) / n + W * 0.006 : -W,
        -H,
        (i ? 0 : W * 1.006 + 0) + (i === n - 1 ? W * 2 : W / n - W * 0.012),
        H * 3,
      );
      g.clip();
      wash(i % 2 ? '#f2f0ea' : '#d10a18');
      put(tint(e.pa.k, i % 2 ? '#d10a18' : '#000000'), W / 2 + W * 0.02, H * 0.53 + o, s, 0, 1, 1.03);
      put(IM[e.pa.k], W / 2, H * 0.53 + o, s);
      eyes(e.pa.k, W / 2, H * 0.53 + o, s, 0, 1);
      g.restore();
    }
  },
  victim(e, t, u, c) {
    const s = Math.min(W * 1.15, H * 0.85),
      k = e.pv.k,
      q = outQ((t - 0.1) / 0.5),
      a = -0.5 * e.sg,
      nx = Math.sin(a),
      ny = -Math.cos(a);
    wash('#060001');
    smoke(0.55, t + 3);
    for (const m of [-1, 1]) {
      g.save();
      const o = q * s * 0.13 * m;
      g.translate(W / 2 + Math.cos(a) * o + nx * m * -o * 0.35, H / 2 + Math.sin(a) * o);
      g.rotate(a + m * q * 0.05);
      g.beginPath();
      g.rect(-W * 2, m < 0 ? -H * 2 : 0, W * 4, H * 2);
      g.clip();
      g.rotate(-a);
      glow(k, '#ff1626', 0, 0, s, 0, 0.8);
      put(tint(k, '#ffffff'), 0, 0, s, 0, 1, 1.02);
      put(IM[k], 0, 0, s);
      g.restore();
    }
    const l = clamp(t / 0.09),
      w = Math.max(W, H) * 1.3;
    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(a);
    g.fillStyle = '#fff';
    const th = H * 0.016 * Math.exp(-t * 5);
    g.beginPath();
    g.moveTo(-w, 0);
    g.lineTo(-w + w * 2 * l, -th);
    g.lineTo(-w + w * 2 * l, th);
    g.fill();
    g.restore();
  },
  whip(e, t, u, c) {
    const q = u,
      m = Math.min(W, H),
      z = m * mix(0.2, 0.36, q);
    wash('#070102');
    g.save();
    view({ x: mix(8 - e.b.x, e.b.x, q), y: mix(8 - e.b.y, e.b.y, q), z, r: e.sg * mix(-0.75, 0.14, q) });
    squares();
    g.fillStyle = '#2a000678';
    g.fillRect(-9, -9, 26, 26);
    others(e, 1);
    cracks(e, 1);
    if (e.mate) king(e, e.t - e.L);
    glow(e.pa.k, '#ff1020', e.b.x, e.b.y, 1.5);
    put(IM[e.pa.k], e.b.x, e.b.y, 1.5);
    eyes(e.pa.k, e.b.x, e.b.y, 1.5, 0, 1);
    g.restore();
  },
  fall(e, t, u, c) {
    const s = Math.min(W * 1.05, H * 0.78),
      q = clamp((e.t - e.L) / (e.beat * 8)),
      a = -e.sg * (0.12 + ease(q) * 1.35);
    wash('#050001');
    smoke(0.8, t);
    for (let i = 4; i > 0; i--)
      put(tint(e.pv.k, '#d90c1b'), W / 2, H * 0.52, s, a + e.sg * i * 0.1, 0.3 - 0.06 * i, 1, 'lighter');
    glow(e.pv.k, '#ff1626', W / 2, H * 0.52, s, a, 0.9);
    put(tint(e.pv.k, '#ffffff'), W / 2, H * 0.52, s, a, 1, 1.02);
    put(IM[e.pv.k], W / 2, H * 0.52, s, a);
  },
};
function king(e, t) {
  const q = clamp(t / 0.75),
    a =
      -e.sg *
      (q < 1 ? q * q * q * 1.52 : 1.52 + Math.sin((t - 0.75) * 16) * 0.09 * Math.exp(-(t - 0.75) * 6));
  g.save();
  g.translate(e.v.x - e.sg * -0.3 * 0, e.v.y + 0.36);
  g.rotate(a);
  glow(e.pv.k, '#ffffff', 0, -0.36, 1.1, 0, 0.7, 40);
  put(IM[e.pv.k], 0, -0.36, 1.1);
  g.restore();
}

// flat board
const bd = $('bd');
let game = new Chess(),
  pcs = {},
  sel = null,
  cur = 'e2',
  busy = false,
  gen = 0,
  over = false,
  menu = true,
  pick = 'w',
  lastMate = null,
  rush = false,
  streak = 0,
  ended = 0,
  mates = [],
  puz = null,
  seen = [],
  best = +store.get('best') || 0,
  calm = store.get('calm')
    ? store.get('calm') === '1'
    : matchMedia('(prefers-reduced-motion:reduce)').matches;

const xy = (s) => {
    let x = s.charCodeAt(0) - 97,
      y = 8 - s[1];
    if (me === 'b') {
      x = 7 - x;
      y = 7 - y;
    }
    return [x, y];
  },
  tr = (s) => {
    const [x, y] = xy(s);
    return `translate(${x * 100}%,${y * 100}%)`;
  };
const el = (c, s) => {
  const e = document.createElement('div');
  e.className = c;
  if (s) e.style.transform = tr(s);
  bd.append(e);
  return e;
};
const legal = (s) => game.moves({ square: s, verbose: true });
function sync() {
  bd.textContent = '';
  pcs = {};
  for (const row of game.board())
    for (const c of row) if (c) pcs[c.square] = el('pc ' + c.color + c.type, c.square);
  for (let i = 0; i < 8; i++) {
    const f = me === 'w' ? i : 7 - i,
      r = me === 'w' ? 8 - i : i + 1,
      a = el('co');
    a.textContent = r;
    a.style.cssText = `top:${i * 12.5}%;color:var(--${i % 2 ? 'lt' : 'dk'})`;
    const b = el('co');
    b.textContent = 'abcdefgh'[f];
    b.style.cssText = `left:${i * 12.5}%;top:87.5%;display:flex;align-items:flex-end;justify-content:flex-end;color:var(--${i % 2 ? 'dk' : 'lt'})`;
  }
  marks();
}
function marks() {
  bd.querySelectorAll('.hl:not(.kn),.ck,.dt,.rg').forEach((e) => e.remove());
  const l = game.history({ verbose: true }).pop();
  for (const s of [l?.from, l?.to, sel]) if (s) el('hl', s);
  if (pre) for (const s of [pre.from, pre.to]) el('hl pm', s);
  if (sel) {
    const E_ = early(),
      T = E_ ? reach(sel) : legal(sel).map((m) => m.to);
    for (const s of new Set(T))
      el(E_ ? 'dt' : legal(sel).some((m) => m.to === s && m.captured) ? 'rg' : 'dt', s);
  }
  if (game.inCheck())
    for (const row of game.board())
      for (const c of row) if (c?.type === 'k' && c.color === game.turn()) el('ck', c.square);
}
const tally = (n) => n + ' in a row';
function hud() {
  const h = game.history({ verbose: true }),
    lostBy = { w: [], b: [] };
  for (const x of h) if (x.captured) lostBy[x.color === 'w' ? 'b' : 'w'].push(x.captured);
  const mat = { w: 0, b: 0 };
  for (const row of game.board()) for (const c of row) if (c) mat[c.color] += VAL[c.type];
  const foe = me === 'w' ? 'b' : 'w',
    puzzle = rush || menu,
    bar = (p, c, n, sub) => {
      const e = $(p),
        o = c === 'w' ? 'b' : 'w',
        d = mat[c] - mat[o],
        b = e.querySelector('b'),
        s = document.createElement('span');
      e.querySelector('i').textContent = c === 'w' ? 'A' : 'B';
      b.textContent = n;
      s.textContent = sub;
      b.append(s);
      e.querySelector('.cap').innerHTML =
        lostBy[o]
          .sort((x, y) => VAL[x] - VAL[y])
          .map((t) => `<u class="${o}${t}"></u>`)
          .join('') + (d > 0 && !puzzle ? `<em>+${d}</em>` : '');
      const st = e.querySelector('.st'),
        on = !over && game.turn() === c;
      st.className = 'st' + (on ? ' on' : '');
      st.textContent = on ? 'to move' : '';
    };
  bar(
    'pT',
    foe,
    puzzle ? (foe === 'w' ? 'white' : 'black') : net?.on ? 'friend' : 'bot',
    puzzle ? '' : net?.on ? (foe === 'w' ? 'white' : 'black') : 'easy',
  );
  bar(
    'pB',
    me,
    puzzle ? (me === 'w' ? 'white' : 'black') : 'you',
    puzzle ? 'you' : me === 'w' ? 'white' : 'black',
  );
  $('score').innerHTML = rush ? (streak ? tally(streak) : 'mate in 1') : menu && best ? 'best: ' + best : '';
  const s = game.history(),
    off = rush && me === 'b' ? ['…'] : [],
    q = [...off, ...s];
  let m = '';
  for (let i = 0; i < q.length; i += 2)
    m += `<span>${i / 2 + 1}</span><span class="${i === q.length - 1 ? 'l' : ''}">${q[i]}</span><span class="${i + 1 === q.length - 1 ? 'l' : ''}">${q[i + 1] || ''}</span>`;
  $('moves').innerHTML = m;
  $('moves').scrollTop = $('moves').scrollLeft = 1e6;
  $('undo').disabled = busy || over || rush || menu || !h.some((x) => x.color === me);
  if (!over)
    $('msg').textContent = rush
      ? (me === 'w' ? 'white' : 'black') + ' mates in one'
      : game.turn() === me
        ? game.inCheck()
          ? 'check'
          : 'your move'
        : net?.on
          ? net.conn?.open
            ? 'their move'
            : 'they dropped, waiting'
          : 'bot’s move';
  $('undo').lastElementChild.textContent = net?.on ? 'give up' : 'take back';
  if (net?.on) $('undo').disabled = over;
  if (!puzzle && !net?.on) {
    store.set('pgn', h.length && !over ? game.pgn() : '');
    store.set('me', me);
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// playing
const KILL = { n: [''], b: [''], r: ['the|roooook'], q: ['the QUEEN'] };
const HURT = { n: [''], b: [''], r: ['the|roooook'], q: ['the QUEEN'] };

function nudge(g, vic, mv, drag, settle) {
  const A = tr(mv.from),
    B = tr(mv.to),
    [x0, y0] = xy(mv.from),
    [x1, y1] = xy(mv.to),
    dx = Math.sign(x1 - x0),
    dy = Math.sign(y1 - y0),
    z = bd.clientWidth / 8;
  g.classList.remove('drag');
  g.style.transition = 'none';
  g.style.zIndex = 4;
  const near = `translate(${(x1 - dx * 0.34) * 100}%,${(y1 - dy * 0.34) * 100}%) scale(1.14)`;
  return g
    .animate(drag ? [{ transform: B }, { transform: near }] : [{ transform: A }, { transform: near }], {
      duration: drag ? 190 : 330,
      easing: 'cubic-bezier(.3,0,.5,1)',
    })
    .finished.catch(() => {})
    .then(() => {
      const v = vic.cloneNode();
      vic.replaceWith(v);
      settle();
      sfx('take', 1);
      sfx('impact', 0.14, 1.25);
      stab();
      bd.append(v);
      g.animate([{ transform: near }, { transform: B + ' scale(1.1)', offset: 0.35 }, { transform: B }], {
        duration: 230,
        easing: 'ease-out',
      });
      v.animate(
        [
          { transform: v.style.transform, opacity: 1 },
          {
            transform:
              v.style.transform +
              ` translate(${dx * z * 0.75}px,${dy * z * 0.75 - z * 0.1}px) rotate(${dx * 55 || 40}deg) scale(.7)`,
            opacity: 0,
          },
        ],
        { duration: 360, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' },
      )
        .finished.catch(() => {})
        .then(() => v.remove());
      const f = el('hl kn', mv.to);
      f.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 420, fill: 'forwards' })
        .finished.catch(() => {})
        .then(() => f.remove());
      if (!calm)
        bd.animate(
          [
            { transform: 'none' },
            { transform: `translate(${dx * 4}px,${dy * 4}px)` },
            { transform: `translate(${-dx * 2}px,${-dy * 2}px)` },
            { transform: 'none' },
          ],
          { duration: 190 },
        );
      setTimeout(() => {
        g.style.transition = '';
        g.style.zIndex = '';
      }, 240);
      return wait(330);
    });
}
let lastFork = -9;
function forkOf(mv) {
  const c = mv.color,
    foe = c === 'w' ? 'b' : 'w',
    own = mv.promotion || mv.piece;
  if (own === 'k' || game.history().length - lastFork < 4) return null;
  const T = [];
  for (const row of game.board())
    for (const p of row)
      if (
        p &&
        p.color === foe &&
        p.type !== 'p' &&
        game.attackers(p.square, c).includes(mv.to) &&
        (p.type === 'k' || VAL[p.type] > VAL[own] || !game.attackers(p.square, foe).length)
      )
        T.push(p.square);
  if (T.length < 2) return null;
  const hit = game
    .attackers(mv.to, foe)
    .filter((s) => game.get(s).type !== 'k' || !game.attackers(mv.to, c).length);
  if (hit.length && (!game.attackers(mv.to, c).length || hit.some((s) => VAL[game.get(s).type] <= VAL[own])))
    return null;
  lastFork = game.history().length;
  return T;
}
let lastSac = -9;
function sacOf(mv) {
  const c = mv.color,
    foe = c === 'w' ? 'b' : 'w',
    own = mv.promotion || mv.piece,
    n = game.history().length;
  if (!'nbrq'.includes(own) || n - lastSac < 5) return null;
  const cover = game.attackers(mv.to, c).length,
    hit = game.attackers(mv.to, foe).filter((s) => game.get(s).type !== 'k' || !cover);
  if (!hit.length) return null;
  const least = Math.min(...hit.map((s) => VAL[game.get(s).type]));
  if (VAL[own] - (mv.captured ? VAL[mv.captured] : 0) - (cover ? least : 0) < 2) return null;
  lastSac = n;
  return own;
}
async function play(m) {
  const my = gen,
    drag = dropped;
  dropped = false;
  busy = true;
  const fen = game.fen(),
    mv = game.move(m),
    sent =
      net?.on &&
      mv.color === me &&
      net.conn?.open &&
      net.conn.send({ t: 'm', from: mv.from, to: mv.to, promotion: mv.promotion || '' }),
    mate = game.isCheckmate(),
    mine = mv.color === me,
    fork = mate || rush ? null : forkOf(mv),
    sac = mate || rush || fork ? null : sacOf(mv);
  if (mine) sel = null;
  let vs = mv.to;
  if (mv.flags.includes('e')) vs = mv.to[0] + mv.from[1];
  const g = pcs[mv.from],
    vic = mv.captured ? pcs[vs] : null;
  delete pcs[mv.from];
  if (vic) delete pcs[vs];
  pcs[mv.to] = g;
  const settle = () => {
    g.classList.remove('drag');
    g.style.transform = tr(mv.to);
    vic?.remove();
    if (/[kq]/.test(mv.flags)) {
      const r = mv.to[1],
        k = mv.flags.includes('k'),
        a = (k ? 'h' : 'a') + r,
        b = (k ? 'f' : 'd') + r;
      pcs[b] = pcs[a];
      delete pcs[a];
      pcs[b].style.transform = tr(b);
    }
    if (mv.promotion) g.className = 'pc ' + mv.color + mv.promotion;
    marks();
  };
  const lv = mate ? 4 : fork || sac ? 3 : { p: 0, n: 1, b: 1, r: 2, q: 3 }[mv.captured],
    E3 = ready && (mate || fork || sac || (mv.captured && !rush && lv > 0));
  hud();
  if (mate) {
    lastMate = (n, drag) => edit({ drag, fen, mv, vs, mine, mate: true, win: mine, n });
    prep(mv);
    if (E3) {
      g.classList.remove('drag');
      g.style.transform = tr(drag ? mv.to : mv.from);
      await wait(60);
      if (my !== gen) return;
      const p = lastMate(rush ? 10 : 32, drag);
      await wait(260);
      if (my !== gen) return;
      settle();
      await p;
    } else {
      settle();
      sfx('impact');
      showEnd();
    }
    return;
  }
  if (E3) {
    g.classList.remove('drag');
    g.style.transform = tr(drag ? mv.to : mv.from);
    await wait(60);
    if (my !== gen) return;
    const p = edit({
      drag,
      fen,
      mv,
      vs,
      mine,
      lv,
      fork,
      sac,
      say:
        sac ||
        (fork && WORD[mv.piece] && mv.piece !== 'r' ? mv.piece : mv.captured === 'q' && !fork ? 'q' : ''),
      n: fork || sac ? 7 : [0, 3, 6, 8][lv],
      lines: fork
        ? 'fork'
        : sac
          ? { r: 'the ROOOOK', q: 'the QUEEN', b: 'the BISHOP', n: 'the KNIGHT' }[sac]
          : rnd((mine ? KILL : HURT)[mv.captured]),
    });
    await wait(260);
    if (my !== gen) return;
    settle();
    await p;
    if (my !== gen) return;
  } else if (vic && !rush) {
    await nudge(g, vic, mv, drag, settle);
    if (my !== gen) return;
  } else {
    settle();
    sfx(
      vic
        ? 'take'
        : /[kq]/.test(mv.flags)
          ? 'castle'
          : game.inCheck()
            ? 'check'
            : rnd(['move1', 'move2', 'move3']),
      1,
    );
    await wait(150);
    if (my !== gen) return;
  }
  if (rush) {
    fail(mv);
    return;
  }
  if (!demo && game.isGameOver()) {
    draw_();
    return;
  }

  if (demo) {
    busy = true;
    return;
  }
  busy = false;
  marks();
  hud();
  if (pre && game.turn() === me) {
    const p = pre;
    pre = null;
    const k = legal(p.from).find((m) => m.to === p.to);
    marks();
    if (k) {
      await wait(70);
      if (my === gen) play({ from: p.from, to: p.to, promotion: 'q' });
      return;
    }
  }
  if (net?.on) {
    pump();
    return;
  }
  if (game.turn() !== me) {
    busy = true;
    hud();
    await wait(450 + Math.random() * 450);
    if (my === gen) play(bot());
  }
}
function bot() {
  const ms = game.moves({ verbose: true });
  if (Math.random() < 0.28) return rnd(ms);
  let best = null,
    bs = -99;
  for (const m of ms) {
    let s = Math.random() * 2.6 + (m.captured ? VAL[m.captured] : 0) + (m.promotion === 'q' ? 7 : 0);
    if ('de'.includes(m.to[0]) && '45'.includes(m.to[1])) s += 0.5;
    if ('nb'.includes(m.piece) && '18'.includes(m.from[1])) s += 0.6;
    if (m.piece === 'k' && !/[kq]/.test(m.flags)) s -= 1;
    if (/[kq]/.test(m.flags)) s += 1.5;
    game.move(m);
    if (game.isCheckmate()) s += 4;
    if (game.isDraw()) s -= 3;
    if (game.isAttacked(m.to, me)) s -= VAL[m.piece] * 0.6;
    game.undo();
    if (s > bs) {
      bs = s;
      best = m;
    }
  }
  return best;
}
function prep(mv) {
  over = true;
  const win = mv.color === me;
  if (rush) {
    ended = ++streak;
    if (streak > best) {
      best = streak;
      store.set('best', best);
    }
  } else ended = 0;
  $('eh').textContent = win ? 'checkmate' : 'mated';
  $('ep').textContent = rush
    ? mv.san
    : win
      ? mv.san + ', ' + Math.ceil(game.history().length / 2) + ' moves'
      : mv.san + (net?.on ? '' : '. the easy bot got you.');
  $('rank').innerHTML = rush ? tally(streak) : '';
  $('again').textContent = rush ? 'next one' : net?.on ? 'rematch' : 'again';
  $('replay').hidden = !ready;
  $('clip').hidden = !canRec;
  hud();
  $('msg').textContent = win ? 'checkmate' : 'mated';
}
function fail(mv) {
  over = busy = true;
  ended = streak;
  streak = 0;
  sfx('impact', 0.5, 0.8);
  $('eh').textContent = puz.mate.replace('#', '') + ' was mate';
  $('ep').textContent = 'you played ' + mv.san + (ended ? '. that’s ' + ended + ' in a row.' : '.');
  $('rank').innerHTML = ended ? tally(ended) : '';
  $('again').textContent = 'try again';
  $('clip').hidden = $('replay').hidden = true;
  hud();
  $('msg').textContent = 'not mate';
  const my = gen;
  wait(450).then(() => my === gen && showEnd());
}
function draw_() {
  over = true;
  const why = game.isStalemate()
    ? 'stalemate'
    : game.isInsufficientMaterial()
      ? 'not enough pieces left'
      : game.isThreefoldRepetition()
        ? 'same position three times'
        : 'fifty moves, nothing happened';
  $('eh').textContent = 'draw';
  $('ep').textContent = why;
  $('rank').innerHTML = '';
  $('again').textContent = net?.on ? 'rematch' : 'again';
  $('replay').hidden = $('clip').hidden = true;
  hud();
  $('msg').textContent = 'draw';
  showEnd();
}
function showEnd() {
  if (over && !menu) $('end').hidden = false;
}

// the edit
let net = null,
  demo = false,
  E = null,
  cap = { t: '', c: '', at: 0 },
  ready = false;
function say(t, cls = '') {
  cap = { t, c: cls, at: performance.now() };
  const c = $('cap');
  c.textContent = '';
  if (!t) return;
  const b = document.createElement('b');
  b.textContent = t;
  b.className = cls;
  c.append(b);
}
const ORD = {
    2: ['slam', 'orbit3', 'hero', 'victim', 'fly3', 'impact'],
    3: ['slam3', 'orbit3', 'victim', 'fly3', 'impact', 'eq3', 'hero', 'slices'],
    4: [
      'slam3',
      'hero',
      'fall3',
      'orbit3',
      'impact',
      'sky3',
      'slices',
      'fly3',
      'tunnel',
      'eq3',
      'fall',
      'whip',
    ],
    s: ['slam3', 'orbit3', 'hero', 'fly3', 'sky3', 'impact', 'eq3'],
    f: ['slam3', 'fork3', 'impact', 'fork3', 'orbit3', 'fork3', 'hero'],
  },
  FLAT = {
    slam3: 'slam',
    orbit3: 'hero',
    fly3: 'whip',
    sky3: 'tunnel',
    eq3: 'impact',
    fall3: 'fall',
    fork3: 'whip',
  },
  LOOK = {
    slam: [3],
    hero: [0, 1, 2],
    impact: [0],
    tunnel: [0, 1],
    slices: [0],
    victim: [0, 1],
    whip: [3, 2, 1],
    fall: [0, 1],
    slam3: [3],
    orbit3: [0, 2],
    fly3: [3, 1],
    sky3: [0, 3],
    eq3: [2, 3],
    fall3: [0, 1],
    fork3: [3],
  };
function edit(o) {
  return new Promise((res) => {
    resize();
    const { mv } = o,
      men = [];
    for (const row of new Chess(o.fen).board())
      for (const c of row) if (c) men.push({ k: c.color + c.type, sq: c.square, ...ctr(c.square) });
    const fk = o.fork?.map((s) => men.find((p) => p.sq === s)),
      pa = men.find((p) => p.sq === mv.from),
      gone = mv.captured ? men.find((p) => p.sq === o.vs) : null,
      pv = o.mate
        ? men.find((p) => p.k === (mv.color === 'w' ? 'bk' : 'wk'))
        : gone || { k: pa.k, x: ctr(mv.to).x, y: ctr(mv.to).y, none: 1 },
      a = ctr(mv.from),
      b = ctr(mv.to),
      v = { x: pv.x, y: pv.y },
      l = Math.hypot(v.x - a.x, v.y - a.y) || 1;
    const lv = o.mate ? 4 : o.lv,
      cue =
        lv === 4
          ? 'mate'
          : o.sac === 'r'
            ? 'rook'
            : lv === 3
              ? 'queen'
              : lv === 2
                ? (rN ^= 1)
                  ? 'rook'
                  : 'rook2'
                : small(),
      beat = 60 / CUE[cue][1],
      bars = o.fork ? 1 : [0, 0.5, 1, 2, 3][lv];
    const L = bars * 4 * beat,
      seed = Math.random() * 99;
    E = {
      ...o,
      lv,
      cue,
      men,
      fork: fk,
      d3: !!G3 && !calm && lv > 2,
      pa,
      pv,
      gone,
      a,
      b,
      v,
      dx: (v.x - a.x) / l,
      dy: (v.y - a.y) / l,
      sg: v.x >= a.x ? 1 : -1,
      good: o.mine,
      seed,
      cr: crackPaths(seed),
      t: 0,
      L,
      beat,
      bars,
      len: 1,
      ord: ORD[o.fork ? 'f' : o.sac ? 's' : lv] || ['slam'],
      k: -1,
      bk: -1,
      hit: false,
      res,
      words: o.mate ? ['check', 'mate'] : lv < 2 ? [] : o.lines.split('|'),
    };
    E.from = creep(E, 1e3, bars * 4, bars < 2);
    for (const q of [pa.k, pv.k]) {
      tint(q, '#ff1626', 90);
      tint(q, '#ffffff');
    }
    for (const c of ['#ff1020', '#e50d1c', '#f5101f', '#000000', '#d10a18', '#08000a']) tint(pa.k, c);
    prep3(E);
    track(cue, L);
    if (E.say) voice(E.say, L);
    say('');
    body.add('edit');
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  });
}
function endEdit(skip) {
  if (!E) return;
  const e = E;
  if (skip)
    try {
      shout?.stop();
    } catch {}
  E = null;
  body.remove('edit', 'cine');
  say('');
  muffle(0.05, e.mate ? 14 : 11);
  if (rec) stopRec();
  else if (e.mate) showEnd();
  e.res();
}
function creep(e, b, N, S) {
  const l = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y) || 1,
    stop = 1 - Math.min(0.5, l * 0.4) / l,
    s0 = e.drag ? (N < 4 ? 0.6 : S ? 1 : 1.8) : S ? 0.35 : 0.7;
  if (e.drag && b < s0) {
    const q = 1 - ease(clamp(b / s0));
    return { x: mix(e.a.x, e.b.x, q), y: mix(e.a.y, e.b.y, q), up: 0.12 * (1 - q) };
  }
  const pb = Math.max(0, b - s0),
    w = clamp((pb * 0.5 + 0.5 * (Math.floor(pb) + 1 - Math.exp(-4.5 * (pb % 1)))) / (N - 0.5 - s0)),
    q = stop * (w * 0.5 + w * w * 0.5);
  return { x: mix(e.a.x, e.b.x, q), y: mix(e.a.y, e.b.y, q), up: 0.12 + w * w * 0.6 };
}
function build(e) {
  const u = clamp(e.t / e.L),
    b = e.t / e.beat,
    N = e.bars * 4,
    k = Math.floor(b),
    t = e.t - e.L,
    quiet = e.lv > 1 && t > -e.beat / 2,
    S = N < 5;
  if (k !== e.bk) {
    e.bk = k;
    if (k === 1 && e.lv > 1) body.add('cine');
    if (e.sac === 'r' && !e.sd && e.t > e.L - 1.5) {
      e.sd = 1;
      say('he sacrifices', 'lo');
    }
    if (e.sd === 1 && e.t > e.L - e.beat / 2) {
      e.sd = 2;
      say('');
    }
  }
  if (e.d3) {
    const q3 = quiet,
      near = t > -0.11;
    if (near) {
      const [c, bg, fg] = S3.slam3(e, t, 0, 0);
      G3.draw(c, bg, fg);
      is3 = true;
      fx.zm = 0.35;
      return;
    }
    if (!q3) {
      build3(e);
      return;
    }
  }
  if (t > -0.11) {
    SHOT.slam(e, t, 0, 0);
    if (!calm) fx.zm = e.lv < 2 ? 0.15 : 0.5;
    return;
  }
  if (quiet) {
    wash('#000');
    const s = Math.min(W * 1.1, H * 0.85),
      q = clamp((t + e.beat / 2) / (e.beat / 2)),
      k = calm ? 1 : 1 + q * 0.08 + q * q * q * 0.5,
      a = calm ? 0 : e.sg * (q * 0.03 + q * q * q * 0.08);
    put(tint(e.pa.k, '#1c0004'), W / 2, H / 2, s * k, a);
    eyes(e.pa.k, W / 2, H / 2, s * k, a, 0.5 + q * 0.8);
    if (!calm) fx.zm = q * q * q * 0.5;
    if (!calm) fx.ab = 0.002;
    return;
  }
  const m = Math.min(W, H),
    f = flatCam(),
    P = creep(e, b, N, S),
    l = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y),
    far = Math.max(
      Math.hypot(P.x - e.b.x, P.y - e.b.y),
      e.mate ? Math.hypot(e.v.x - e.b.x, e.v.y - e.b.y) * 0.55 : 0,
    );
  const q = ease(clamp(b / (N < 4 ? 1.5 : S ? 1.4 : 2.6))),
    h = hand(e.t, e.lv < 2 ? 0.5 : 1),
    ld = mix(0.25, 0.6, u * u),
    C = creep(e, Math.max(0, b - 0.3), N, S),
    T = {
      x: mix(C.x, e.b.x, ld) + h.x,
      y: mix(C.y, e.b.y, ld) + h.y,
      z: (((e.lv < 2 ? 0.62 : 1) * m * (0.62 + 0.1 * u)) / (far + 0.75)) * (1 + 0.3 * u * u * u),
      r: e.sg * mix(-0.1, 0.1, u * u) + h.r,
    },
    c = {};
  for (const j of ['x', 'y', 'z', 'r']) c[j] = mix(f[j], T[j], q);
  e.lc = c;
  const thump = b > 1 ? Math.exp(-(b % (S ? 1 : 2)) * 6) : 0,
    tn = u * u * u;
  if (!calm) {
    c.z *= 1 + thump * 0.06;
    c.x += Math.sin(e.t * 91) * tn * 0.03;
    c.y += Math.sin(e.t * 73) * tn * 0.03;
  }
  const dk = ease(clamp(b / (S ? 1.2 : 2.2))) * (e.lv < 2 ? 0.6 : 1);
  wash(dk < 1 ? PAGE : '#050303');
  if (dk < 1) wash(`rgba(5,3,3,${dk})`);
  g.save();
  view(c);
  squares();
  g.fillStyle = `rgba(6,0,2,${dk * 0.8})`;
  g.fillRect(-20, -20, 48, 48);
  others(e, 1 - dk * 0.86, '#000000');
  const sh = tn * 0.05,
    on = dk,
    up = P.up * 1.1,
    jx = calm ? 0 : Math.sin(e.t * 79) * tn * 0.025;
  arrow(
    e.a,
    e.b,
    ease(clamp((b - (S ? 0.5 : 1.2)) / (S ? 0.9 : 1.6))),
    `rgba(255,${mix(160, 20, u) | 0},${mix(0, 30, u) | 0},.7)`,
  );
  if (!e.pv.none) {
    glow(e.pv.k, '#ffffff', e.v.x + (calm ? 0 : Math.sin(e.t * 67) * sh), e.v.y, 1, 0, on * 0.5, 40);
    put(IM[e.pv.k], e.v.x + (calm ? 0 : Math.sin(e.t * 67) * sh), e.v.y, 1);
  }
  put(tint(e.pa.k, '#000000'), P.x + up * 0.16, P.y + up * 0.3, 1 + up * 0.3, 0, 0.5 * on * clamp(up * 4));
  const s = 1 + up * 0.5;
  glow(e.pa.k, '#ff1626', P.x + jx, P.y - up * 0.22, s, 0, on * (0.6 + thump * 0.4));
  put(IM[e.pa.k], P.x + jx, P.y - up * 0.22, s);
  eyes(e.pa.k, P.x + jx, P.y - up * 0.22, s, 0, clamp((u - 0.45) * 3));
  g.restore();
  fx.bl = dk * 0.3;
  if (!calm) {
    fx.ab = thump * 0.004 * dk + tn * 0.006;
    fx.zm = tn * 0.1;
  }
}
function runEdit(dt) {
  const e = E;
  e.t += dt;
  const t = e.t - e.L;
  if (t < 0) {
    build(e);
    return;
  }
  if (!e.hit) {
    e.hit = true;
    sfx('impact', [0, 0.3, 0.45, 0.55, 0.6][e.lv]);
    body.remove('cine');
  }
  const b = Math.floor(t / e.beat);
  e.len = e.mate && b < 4 ? 2 : 1;
  const c = e.mate ? (b < 4 ? b >> 1 : b - 2) : b,
    ph = (t / e.beat) % 1,
    ct = t - (e.mate ? (b < 4 ? c * 2 : b) : c) * e.beat,
    cu = ct / (e.len * e.beat),
    kick = Math.exp(-ph * 6),
    w = e.words;
  if (b !== e.k) {
    e.k = b;
    if (e.mate) {
      if (b === 0) say('check', 'lo');
      else if (b === 2) say('mate', 'r');
      else if (b === 4) say('');
      if (b === 9 && e.n === 32) showEnd();
    } else if (e.fork) {
      if (b === 1) say('fork', 'lo');
      else if (b === 4) say('');
    } else if (w.length === 2) {
      if (b < 2) say(w[b], b ? 'r' : 'hi');
    } else if (w.length === 1 && w[0]) {
      if (b === 0) say(w[0], 'lo');
    } else if (b < w.length) say(w[b], b === w.length - 1 ? 'r' : ['lo', 'hi'][b % 2]);
    if (!e.mate && !e.fork && e.lv > 1 && b === 3) say('');
  }
  const nm =
      e.lv < 2
        ? 'slam'
        : calm
          ? t < e.beat * 2
            ? 'slam'
            : 'hero'
          : c === 0
            ? e.d3
              ? 'slam3'
              : 'slam'
            : ((x) => (G3 ? x : FLAT[x] || x))(e.ord[1 + ((c - 1) % (e.ord.length - 1))]),
    z = calm ? 1 : 1 + kick * (e.lv < 2 ? 0.015 : 0.055),
    rt = calm ? 0 : Math.sin(c * 2.4) * 0.012 * kick;
  g.save();
  g.translate(W / 2, H / 2);
  g.scale(z, z);
  g.rotate(rt);
  g.translate(-W / 2, -H / 2);
  const f = calm ? clamp(t / (e.beat * e.n)) : vel(cu),
    wh = Math.pow(clamp((cu - 0.78) / 0.22), 2);
  if (!calm && e.lv > 1) {
    const a = (e.seed + c * 2.4) % TAU,
      z2 = (c === 0 ? 1.06 : c % 2 ? 1.06 + 0.15 * f : 1.22 - 0.14 * f) * (1 + wh * 0.3),
      r2 = (c % 2 ? 1 : -1) * (0.045 * (f - 0.35) + wh * 0.06),
      w = Math.min(W, H) * 0.07 * (f - 0.5);
    g.translate(W / 2 + Math.cos(a) * w, H / 2 + Math.sin(a) * w);
    g.rotate(r2);
    g.scale(z2, z2);
    g.translate(-W / 2, -H / 2);
  }
  if (S3[nm] && G3 && !calm) {
    const [c3, bg, fg] = S3[nm](e, nm === 'slam3' ? t : ct, f, kick);
    c3.d *= 1 - kick * 0.1 - wh * 0.25;
    c3.r += (c % 2 ? 1 : -1) * wh * 0.12;
    c3.x += Math.sin(t * 97) * 0.05 * kick;
    c3.y = Math.max(0.15, c3.y + Math.sin(t * 83) * 0.05 * kick);
    G3.draw(c3, bg, fg);
    is3 = true;
  } else SHOT[nm](e, nm === 'slam' ? t : ct, f, c);
  g.restore();
  const lk = LOOK[nm];
  fx.gm = calm ? 0 : lk[(c * 7 + (e.seed | 0)) % lk.length];
  fx.bl = nm === 'impact' || nm === 'slices' ? 0 : S3[nm] ? 0.15 : 0.4;
  if (e.lv < 2) {
    fx.gm = 0;
    fx.bl = 0.2;
    if (!calm && b === 0) {
      fx.sx = Math.sin(t * 97) * 0.007 * kick;
      fx.sy = Math.sin(t * 83) * 0.007 * kick;
      fx.ab = 0.004 * kick;
      fx.fl = Math.exp(-t * 22) * 0.25;
    }
  } else if (!calm) {
    const sn = b % 2 === 1,
      sh = (b === 0 ? 0.03 : sn ? 0.006 : 0.012) * Math.exp(-ph * 7);
    fx.sx = Math.sin(t * 97) * sh;
    fx.sy = Math.sin(t * 83 + 1) * sh;
    fx.ab = 0.0015 + (sn ? 0.016 : 0.004) * kick;
    fx.zm = Math.max(kick * (b === 0 ? 0.9 : 0.22), wh * 0.55);
    fx.gl = e.lv > 2 && sn && ph < 0.2 && c % 3 === 1 ? 0.8 : 0;
    fx.fl = b === 0 ? Math.exp(-t * 16) * 0.95 : 0;
    fx.iv = e.lv > 2 && c % 5 === 4 && ph < 0.18 ? 1 : 0;
  }
  if (t > e.beat * e.n) endEdit();
}

// controls
const sqOf = (e) => {
  const r = bd.getBoundingClientRect();
  let x = Math.floor(((e.clientX - r.left) / r.width) * 8),
    y = Math.floor(((e.clientY - r.top) / r.height) * 8);
  if (x < 0 || y < 0 || x > 7 || y > 7) return null;
  if (me === 'b') {
    x = 7 - x;
    y = 7 - y;
  }
  return 'abcdefgh'[x] + (8 - y);
};
function tap(s) {
  if (!s || over || menu || (rush && busy) || (net?.on && !net.conn?.open)) return;
  audioOn();
  if (early()) {
    if (sel && s !== sel && reach(sel).includes(s)) {
      pre = { from: sel, to: s };
      sel = null;
    } else {
      pre = null;
      sel = game.get(s)?.color === me && sel !== s ? s : null;
    }
    dropped = false;
    marks();
    return;
  }
  if (sel && s !== sel) {
    const c = legal(sel).filter((m) => m.to === s);
    if (c.length) {
      if (c[0].promotion) ask(sel, s);
      else play({ from: sel, to: s });
      return;
    }
  }
  const q = game.get(s);
  sel = q && q.color === me && sel !== s ? s : null;
  marks();
}
function ask(f, t) {
  const p = $('promo');
  for (const b of p.querySelectorAll('button')) b.className = me + b.dataset.p;
  p.hidden = false;
  p.querySelector('button').focus();
  p.onclick = (e) => {
    const k = e.target.dataset?.p;
    p.hidden = true;
    if (!k) dropped = false;
    if (k) play({ from: f, to: t, promotion: k });
    else {
      sel = null;
      pcs[f].style.transform = tr(f);
      marks();
    }
  };
}
let dn = null,
  dropped = false,
  pre = null;
function reach(s) {
  const p = game.get(s),
    x = s.charCodeAt(0) - 97,
    y = +s[1] - 1,
    o = [],
    add = (a, b) => a >= 0 && b >= 0 && a < 8 && b < 8 && (o.push('abcdefgh'[a] + (b + 1)), true);
  if (!p) return o;
  const t = p.type,
    f = p.color === 'w' ? 1 : -1;
  if (t === 'p') {
    for (const d of [-1, 0, 1]) add(x + d, y + f);
    if (y === (f > 0 ? 1 : 6)) add(x, y + 2 * f);
  } else if (t === 'n') {
    for (const [a, b] of [
      [1, 2],
      [2, 1],
      [2, -1],
      [1, -2],
      [-1, -2],
      [-2, -1],
      [-2, 1],
      [-1, 2],
    ])
      add(x + a, y + b);
  } else
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      if (t === 'q' || t === 'k' || (t === 'r') === !(a && b))
        for (let i = 1; i < (t === 'k' ? 2 : 8) && add(x + a * i, y + b * i); i++);
  if (t === 'k' && x === 4 && y === (f > 0 ? 0 : 7)) {
    add(6, y);
    add(2, y);
  }
  return o;
}
const early = () => !rush && (busy || game.turn() !== me),
  can = (a, b) => (early() ? reach(a).includes(b) : legal(a).some((m) => m.to === b));
bd.addEventListener('pointerdown', (e) => {
  if (menu || over || (rush && busy) || e.button) return;
  audioOn();
  bd.querySelector('.cu')?.remove();
  const s = sqOf(e);
  if (!s) return;
  const own = game.get(s)?.color === me;
  if (own && s !== sel) {
    tap(s);
    dn = { s };
  } else dn = { s, up: true };
  dn.p = own ? pcs[s] : null;
  dn.x = e.clientX;
  dn.y = e.clientY;
  try {
    bd.setPointerCapture(e.pointerId);
  } catch {}
});
bd.addEventListener('pointermove', (e) => {
  if (!dn?.p) return;
  if (!dn.mv && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 6) return;
  dn.mv = true;
  sel = sel || dn.s;
  const r = bd.getBoundingClientRect(),
    z = r.width / 8;
  dn.p.classList.add('drag');
  dn.p.style.transform = `translate(${e.clientX - r.left - z / 2}px,${e.clientY - r.top - z / 2}px)`;
});
const drop = (e) => {
  const d = dn;
  dn = null;
  if (!d) return;
  const s = e.type === 'pointerup' ? sqOf(e) : null;
  if (d.mv) {
    d.p.classList.remove('drag');
    if (s && s !== d.s && can(d.s, s)) {
      const w = early();
      sel = d.s;
      dropped = !w;
      tap(s);
      if (w) d.p.style.transform = tr(d.s);
    } else d.p.style.transform = tr(d.s);
  } else if (d.up && s === d.s) tap(s);
};
bd.addEventListener('pointerup', drop);
bd.addEventListener('pointercancel', drop);
bd.addEventListener('keydown', (e) => {
  const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (D) {
    e.preventDefault();
    const k = me === 'w' ? 1 : -1;
    cur = 'abcdefgh'[clamp(cur.charCodeAt(0) - 97 + D[0] * k, 0, 7)] + clamp(+cur[1] + D[1] * k, 1, 8);
    bd.querySelector('.cu')?.remove();
    el('cu', cur);
    const q = game.get(cur);
    $('msg').textContent =
      cur + (q ? ', ' + (q.color === 'w' ? 'white ' : 'black ') + NAME[q.type] : ', empty');
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    tap(cur);
  } else if (e.key === 'Escape') {
    sel = null;
    marks();
  }
});
$('stage').onclick = () => {
  if (!E || rec) return;
  if (E.t < E.L - 0.3) skipBuild();
  else if (E.t > E.L + 0.4) endEdit(true);
};
addEventListener('keydown', (e) => {
  if (E && !rec && e.key === 'Escape') endEdit(true);
});
function skipBuild() {
  const e = E;
  e.t = e.L - 0.12;
  try {
    shout?.stop();
  } catch {}
  track(e.cue, 0.1);
  if (e.say) voice(e.say, 0.1);
}
function reset() {
  gen++;
  if (E) {
    const r = E;
    E = null;
    r.res();
  }
  stopMusic(0.3);
  body.remove('edit', 'cine');
  say('');
  busy = over = false;
  sel = pre = null;
  lastFork = lastSac = -9;
  $('end').hidden = $('promo').hidden = true;
}
function enter() {
  menu = demo = false;
  $('tests').hidden = true;
  $('menu').hidden = true;
  $('game').hidden = false;
  sync();
  hud();
}
function nextMate() {
  audioOn();
  reset();
  rush = true;
  const lo = Math.max(0, Math.min(streak * 4, mates.length - 24)),
    pool = mates.slice(lo, lo + 24).filter((m) => !seen.includes(m.fen));
  puz = rnd(pool.length ? pool : mates);
  seen.push(puz.fen);
  if (seen.length > 60) seen.shift();
  game = new Chess(puz.fen);
  me = game.turn();
  cur = me === 'w' ? 'e2' : 'e7';
  enter();
}
function begin(side, pgn) {
  audioOn();
  reset();
  rush = demo = false;
  me = side === 'r' ? rnd(['w', 'b']) : side;
  game = new Chess();
  if (pgn)
    try {
      game.loadPgn(pgn);
    } catch {}
  cur = me === 'w' ? 'e2' : 'e7';
  enter();
  if (net?.on) return;
  if (game.turn() !== me) {
    const my = gen;
    busy = true;
    hud();
    wait(700).then(() => my === gen && play(bot()));
  }
}
function toMenu() {
  leave();
  reset();
  $('net').hidden = true;
  demo = false;
  $('tests').hidden = true;
  streak = 0;
  rush = false;
  menu = true;
  $('menu').hidden = false;
  $('game').hidden = true;
  $('cont').hidden = !store.get('pgn');
  if (mates.length) {
    puz = rnd(mates.slice(0, 24));
    game = new Chess(puz.fen);
    me = game.turn();
  } else me = 'w';
  sync();
  hud();
}
document.querySelector('.seg').onclick = (e) => {
  const s = e.target.dataset.s;
  if (!s) return;
  pick = s;
  for (const b of e.currentTarget.children) b.setAttribute('aria-pressed', b.dataset.s === s);
};
$('rush').onclick = () => {
  streak = 0;
  if (menu && puz) {
    audioOn();
    const p = puz;
    reset();
    rush = true;
    puz = p;
    seen.push(p.fen);
    cur = me === 'w' ? 'e2' : 'e7';
    enter();
  } else nextMate();
};
$('play').onclick = () => begin(pick);
$('cont').onclick = () => begin(store.get('me') === 'b' ? 'b' : 'w', store.get('pgn'));
$('again').onclick = () => (rush ? nextMate() : net?.on ? askAgain() : begin(me));
$('menuB').onclick = $('menuE').onclick = toMenu;
$('replay').onclick = () => {
  if (E) endEdit(true);
  $('end').hidden = true;
  audioOn();
  lastMate?.(rush ? 10 : 32);
};
$('undo').onclick = () => {
  if (net?.on) {
    if (!over) {
      net.conn?.open && net.conn.send({ t: 'resign' });
      quit('you gave up');
    }
    return;
  }
  if (busy || over || rush) return;
  do game.undo();
  while (game.history().length && game.turn() !== me);
  sel = null;
  sync();
  if (game.turn() !== me) {
    busy = true;
    const my = gen;
    wait(500).then(() => my === gen && play(bot()));
  }
  hud();
  sfx('move2', 0.9);
};
const lab = () => {
  $('snd').lastElementChild.textContent = muted ? 'sound off' : 'sound';
  $('calm').lastElementChild.textContent = calm ? 'flash off' : 'flashing';
  $('calm2').setAttribute('aria-pressed', calm);
  $('calm2').textContent = 'flashing: ' + (calm ? 'off' : 'on');
};
$('snd').onclick = () => {
  muted = !muted;
  store.set('mute', +muted);
  audioOn();
  if (spk) spk.gain.value = muted ? 0 : 1;
  lab();
};
$('calm').onclick = $('calm2').onclick = () => {
  calm = !calm;
  store.set('calm', +calm);
  lab();
  backdrop();
};
lab();
document.addEventListener('visibilitychange', () => {
  if (ac && !rec) document.hidden ? ac.suspend() : ac.resume();
});

// page backdrop
const bgc = $('bg'),
  bx = bgc.getContext('2d');
let bk = 0,
  bt = 0;
function backdrop() {
  clearTimeout(bt);
  if (!calm) bt = setTimeout(backdrop, 150);
  if (E || document.hidden || !IM.wn) return;
  bk++;
  const w = (bgc.width = Math.ceil(innerWidth * 0.75)),
    h = (bgc.height = Math.ceil(innerHeight * 0.75)),
    r = $('bd').getBoundingClientRect(),
    cx = (r.left + r.width / 2) * 0.75,
    cy = (r.top + r.height / 2) * 0.75,
    Rr = Math.hypot(w, h);
  bx.fillStyle = '#0b090a';
  bx.fillRect(0, 0, w, h);
  bx.fillStyle = '#2a0a0d';
  bx.beginPath();
  for (let i = 0; i < 64; i++) {
    const a = ((i + rs(i + bk * 7) * 0.5) / 64) * TAU,
      q = 0.006 + rs(i * 3 + bk) * 0.03,
      d = r.width * 0.75 * (0.56 + rs(i * 5 + bk) * 0.16);
    bx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
    bx.lineTo(cx + Math.cos(a - q) * Rr, cy + Math.sin(a - q) * Rr);
    bx.lineTo(cx + Math.cos(a + q) * Rr, cy + Math.sin(a + q) * Rr);
  }
  bx.fill();
  const wide = w > h,
    s = wide ? h * 1.5 : w * 1.5,
    ex_ = w * (wide ? 0.79 : 0.8),
    ey_ = Math.max(r.top * 0.75 * 0.46, 18),
    x = ex_ + s * 0.182,
    y = ey_ + s * 0.155,
    j = () => (Math.random() - 0.5) * 3;
  for (let i = 3; i >= 0; i--)
    bx.drawImage(
      tint('wn', ['#0b090a', '#3d0b10', '#6d0f14', '#a3141b'][i]),
      x - s / 2 - i * s * 0.03 + j(),
      y - s / 2 + j(),
      s,
      s,
    );
  const keep = g;
  g = bx;
  eyes('wn', x + j(), y + j(), s, 0, bk % 29 === 0 ? 0 : 0.9 + Math.random() * 0.2);
  g = keep;
}
document.addEventListener('visibilitychange', () => document.hidden || backdrop());
new ResizeObserver(() => backdrop()).observe($('bd'));

// play a friend
const tab = (() => {
  try {
    let t = sessionStorage.getItem('phonkmate.tab');
    if (!t) sessionStorage.setItem('phonkmate.tab', (t = Math.random().toString(36).slice(2)));
    return t;
  } catch {
    return Math.random().toString(36).slice(2);
  }
})();
const lib = () =>
  window.Peer
    ? Promise.resolve()
    : new Promise((y, x) => {
        const s = document.createElement('script');
        s.src = 'peerjs.min.js';
        s.onload = y;
        s.onerror = x;
        document.head.append(s);
      });
function pane(t, b, f) {
  $('menu').hidden = $('tests').hidden = true;
  $('net').hidden = false;
  $('np').textContent = t;
  $('nb').hidden = !b;
  $('nb').textContent = b || '';
  $('nb').onclick = f || null;
}
const newPeer = (id) => {
  const o = window.PHONK_PEER || {};
  return id ? new Peer(id, o) : new Peer(o);
};
async function host() {
  audioOn();
  pane('getting a link');
  try {
    await lib();
  } catch {
    pane('couldn’t load the connection script. check your internet.', 'try again', host);
    return;
  }
  const A = 'abcdefghjkmnpqrstuvwxyz23456789',
    code = Array.from(crypto.getRandomValues(new Uint8Array(7)), (v) => A[v % A.length]).join(''),
    p = newPeer('phonkmate-' + code),
    me_ = (net = { host: true, peer: p, conn: null, color: rnd(['w', 'b']), q: [] });
  p.on('open', () => {
    if (net !== me_ || net.on) return;
    const u = location.href.split('#')[0] + '#' + code;
    pane('send this to one friend and keep this page open: ' + u, 'send link', async () => {
      try {
        if (navigator.share && matchMedia('(pointer:coarse)').matches)
          await navigator.share({ text: 'play me: ' + u });
        else {
          await navigator.clipboard.writeText(u);
          $('nb').textContent = 'copied';
        }
      } catch {}
    });
  });
  p.on('connection', (c) => {
    const old = net === me_ && net.conn;
    if (net !== me_ || (old?.open && c.metadata?.tab !== net.guest)) {
      c.on('open', () => {
        c.send({ t: 'full' });
        setTimeout(() => c.close(), 400);
      });
      return;
    }
    net.guest = c.metadata?.tab;
    wire(c);
    if (old && old !== c) old.close();
  });
  p.on(
    'disconnected',
    () =>
      net === me_ &&
      !p.destroyed &&
      setTimeout(() => {
        try {
          p.reconnect();
        } catch {}
      }, 1500),
  );
  p.on('error', (e) => {
    if (net === me_ && !net.on)
      pane('couldn’t make a link (' + e.type + ').', 'try again', () => {
        leave();
        host();
      });
  });
}
async function join(code) {
  audioOn();
  pane('connecting');
  try {
    await lib();
  } catch {
    pane('couldn’t load the connection script. check your internet.', 'try again', () => join(code));
    return;
  }
  const p = newPeer(),
    me_ = (net = { peer: p, conn: null, q: [], tries: 0, code });
  const go = () => {
    if (net !== me_ || p.destroyed) return;
    wire(p.connect('phonkmate-' + code, { reliable: true, metadata: { tab } }));
  };
  net.go = go;
  p.on('open', () => net === me_ && !net.conn && go());
  setTimeout(() => {
    if (net === me_ && !net.on)
      pane(
        'still trying. if nothing happens, your networks are blocking each other. try one of you on mobile data.',
        'try again',
        () => {
          leave();
          join(code);
        },
      );
  }, 15000);
  p.on(
    'disconnected',
    () =>
      net === me_ &&
      !p.destroyed &&
      setTimeout(() => {
        try {
          p.reconnect();
        } catch {}
      }, 1500),
  );
  p.on('error', (e) => {
    if (net !== me_) return;
    if (net.on) retry();
    else
      pane(
        e.type === 'peer-unavailable'
          ? 'that game isn’t open anymore. ask for a new link.'
          : 'couldn’t connect (' + e.type + ').',
        'try again',
        () => {
          leave();
          join(code);
        },
      );
  });
}
function retry() {
  const k = net;
  if (!k || k.host || k.wait) return;
  if (++k.tries > 20) {
    quit('lost connection');
    return;
  }
  k.wait = setTimeout(() => {
    k.wait = 0;
    if (net === k && !k.conn?.open) k.go();
  }, 2000);
}
function wire(c) {
  const k = net;
  k.conn = c;
  c.on('open', () => {
    if (net !== k || k.conn !== c) return;
    k.seen = Date.now();
    k.tries = 0;
    if (k.host) {
      const keep = k.on && !over && game.history().length;
      c.send({ t: 'start', color: k.color === 'w' ? 'b' : 'w', pgn: keep ? game.pgn() : '' });
      if (!k.on || over) start(k.color, '');
      else hud();
    }
  });
  c.on('data', (m) => {
    if (net !== k || k.conn !== c || !m || typeof m !== 'object') return;
    k.seen = Date.now();
    if (m.t === 'start' && !k.host)
      start(m.color === 'b' ? 'b' : 'w', typeof m.pgn === 'string' ? m.pgn : '');
    else if (m.t === 'm' && k.on) {
      k.q.push(m);
      pump();
    } else if (m.t === 'resign' && k.on && !over) quit('they gave up');
    else if (m.t === 'again') {
      k.theirs = true;
      if (over && !k.mine) $('again').textContent = 'rematch? they’re in';
      both();
    } else if (m.t === 'bye') {
      drop_();
      quit('they left');
      $('again').textContent = 'play the bot';
    } else if (m.t === 'full') {
      leave();
      pane('someone’s already playing on that link.');
    }
  });
  c.on('close', () => {
    if (net !== k || k.conn !== c) return;
    if (k.on) {
      hud();
      retry();
    }
  });
}
setInterval(() => {
  const k = net;
  if (!k?.conn?.open) return;
  k.conn.send({ t: 'hi' });
  if (Date.now() - k.seen > 20000) k.conn.close();
}, 4000);
async function start(color, pgn) {
  const k = net;
  while (rec) await wait(300);
  if (net !== k) return;
  k.on = true;
  k.mine = k.theirs = false;
  k.q = [];
  $('net').hidden = true;
  begin(color, pgn);
}
function pump() {
  if (!net?.on || busy || over || menu || game.turn() === me || !net.q.length) return;
  const m = net.q.shift(),
    l = game
      .moves({ verbose: true })
      .find((x) => x.from === m.from && x.to === m.to && (x.promotion || '') === (m.promotion || ''));
  if (l) play({ from: l.from, to: l.to, promotion: l.promotion });
  else if (!net.host) net.conn.close();
}
function askAgain() {
  if (!net.conn?.open) return;
  net.mine = true;
  net.conn.send({ t: 'again' });
  $('again').textContent = 'waiting for them';
  both();
}
function both() {
  const k = net;
  if (!k?.host || !k.mine || !k.theirs) return;
  k.color = k.color === 'w' ? 'b' : 'w';
  k.conn.send({ t: 'start', color: k.color === 'w' ? 'b' : 'w', pgn: '' });
  start(k.color, '');
}
function quit(t) {
  if (E) {
    const e = E;
    E = null;
    gen++;
    body.remove('edit', 'cine');
    say('');
    stopMusic(0.5);
    e.res();
  }
  over = busy = true;
  sel = pre = null;
  sync();
  $('eh').textContent = t;
  $('ep').textContent = '';
  $('rank').innerHTML = '';
  $('again').textContent = 'rematch';
  $('replay').hidden = $('clip').hidden = true;
  hud();
  $('msg').textContent = t;
  showEnd();
}
function drop_() {
  const k = net;
  net = null;
  if (k) {
    clearTimeout(k.wait);
    setTimeout(() => {
      try {
        k.peer.destroy();
      } catch {}
    }, 400);
  }
}
function leave() {
  if (net?.conn?.open) net.conn.send({ t: 'bye' });
  drop_();
}
addEventListener('pagehide', () => {
  if (net?.host && net.conn?.open) net.conn.send({ t: 'bye' });
});
if (window.RTCPeerConnection) {
  $('friend').hidden = false;
  $('friend').onclick = host;
}
$('nx').onclick = () => {
  if (location.hash) history.replaceState(null, '', location.href.split('#')[0]);
  toMenu();
};

// test bench
const DEMO = {
  pawn: ['', 'e4', 'd5', '4k3/ppp2ppp/8/3p4/4P3/8/PPP2PPP/4K3 w - - 0 1'],
  knight: ['', 'b5', 'c6', 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'],
  bishop: ['', 'c3', 'b4', 'rnbqk1nr/1ppp1ppp/p7/4P3/1b6/2P5/PP2PPPP/RNBQKBNR w KQkq - 0 4'],
  rook: ['', 'c1', 'h6', 'rnbqkbn1/1pppppp1/p6r/7p/3P4/P1N5/1PP1PPPP/R1BQKBNR w KQq - 0 4'],
  queen: ['', 'c3', 'd5', 'rnb1kbnr/1pp1pppp/p7/3q4/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 4'],
  fork: ['', 'e4', 'f6', '4k2r/pp1q1p1p/2p5/6p1/4N3/8/PPP2PPP/R3K2R w - - 0 1'],
  'rook sac': ['r', 'h3', 'h7', 'r2q1rk1/ppp2ppp/3p4/8/8/7R/PPPB1PPP/3Q2K1 w - - 0 1'],
  'queen sac': ['q', 'h5', 'h7', 'r1b2rk1/ppp2ppp/3p4/7Q/8/8/PPP2PPP/3R2K1 w - - 0 1'],
  'bishop sac': ['b', 'd3', 'h7', 'r1bq1rk1/ppp2ppp/3p4/8/8/3B4/PPP2PPP/3Q2K1 w - - 0 1'],
  'knight sac': ['n', 'g5', 'f7', 'r1bqr1k1/ppp2ppp/3p4/6N1/8/8/PPP2PPP/3Q2K1 w - - 0 1'],
  checkmate: ['', 'h5', 'f7', 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'],
};
$('tests').querySelector('.g').innerHTML = Object.keys(DEMO)
  .map((k) => `<button class="tr" data-k="${k}">${k}</button>`)
  .join('');
$('testB').onclick = () => {
  $('menu').hidden = true;
  $('tests').hidden = false;
};
$('testX').onclick = () => toMenu();
$('tests').onclick = (e) => {
  const k = e.target.dataset?.k;
  if (!k) return;
  audioOn();
  reset();
  rush = false;
  menu = demo = true;
  const [, a, b, fen] = DEMO[k];
  game = new Chess(fen);
  me = 'w';
  sync();
  hud();
  for (const x of $('tests').querySelectorAll('.tr')) x.classList.toggle('lit', x === e.target);
  const my = gen;
  wait(450).then(() => my === gen && play({ from: a, to: b }));
};

// clips and sharing
const canRec = !!(window.MediaRecorder && cv.captureStream),
  rc2 = document.createElement('canvas'),
  rx = rc2.getContext('2d');
rc2.width = 720;
rc2.height = 1280;
let clipBlob = null,
  saver = null;
(async () => {
  return async (f, b) => {
    const file = new File([b], f, { type: b.type });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] }))
      return navigator.share({ files: [file], text: brag() });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = f;
    a.click();
  };
})().then((f) => (saver = f));
const brag = () =>
  rush
    ? ended + ' mate' + (ended === 1 ? '' : 's') + ' in a row on phonkmate'
    : $('eh').textContent + ' on phonkmate, ' + $('ep').textContent;
$('clip').onclick = () => {
  if (!lastMate || rec) return;
  if (E) endEdit(true);
  audioOn();
  const st = rc2.captureStream(30);
  if (recDest) for (const t of recDest.stream.getAudioTracks()) st.addTrack(t);
  const mime = [
    'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm',
  ].find((m) => MediaRecorder.isTypeSupported(m));
  let m;
  try {
    m = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 9e6 });
  } catch {
    $('clip').textContent = 'can’t record here';
    return;
  }
  const parts = [];
  m.ondataavailable = (e) => e.data.size && parts.push(e.data);
  m.onstop = () => {
    rec = null;
    document.body.classList.remove('rec');
    resize();
    clipBlob = new Blob(parts, { type: (m.mimeType || mime || 'video/webm').split(';')[0] });
    $('vid').src = URL.createObjectURL(clipBlob);
    $('save').hidden = !saver;
    $('vp').textContent = saver
      ? '720 x 1280, vertical'
      : 'can’t save from this page. play it full screen and screen record it.';
    $('clipS').hidden = false;
    $('vid')
      .play()
      .catch(() => {});
  };
  $('end').hidden = true;
  rec = { m };
  document.body.classList.add('rec');
  resize();
  m.start(500);
  lastMate(16);
};
function stopRec() {
  const m = rec.m;
  setTimeout(() => {
    if (m.state !== 'inactive') m.stop();
  }, 350);
}
function drawRec() {
  rx.drawImage(cv, 0, 0, 720, 1280);
  rx.textAlign = 'center';
  rx.lineJoin = 'round';
  rx.strokeStyle = '#000';
  if (cap.t) {
    const a = clamp((performance.now() - cap.at) / 220),
      g = cap.c === 'g',
      red = cap.c === 'r',
      tx = cap.t.toUpperCase(),
      k = 1 + (1 - a) * (1 - a) * 0.9;
    let z = g ? 230 : cap.c === 'q' ? 52 : 160;
    rx.save();
    rx.translate(360, cap.c === 'hi' ? 300 : cap.c === 'lo' ? 1000 : cap.c === 'q' ? 960 : 640);
    rx.textBaseline = 'middle';
    const fo = () =>
      (rx.font = g
        ? `${z}px Anton,Impact,sans-serif`
        : cap.c === 'q'
          ? `800 ${z}px Archivo,sans-serif`
          : `${z}px Anton,Impact,sans-serif`);
    fo();
    const w = rx.measureText(tx).width;
    if (w > 640) {
      z *= 640 / w;
      fo();
    }
    rx.scale(k, k);
    rx.rotate((a - 1) * 0.07);
    const o = z * 0.045;
    if (!red && cap.c !== 'q') {
      rx.fillStyle = '#ff1020';
      rx.fillText(tx, -o, 0);
      rx.fillStyle = '#19e3ff';
      rx.fillText(tx, o, 0);
    }
    rx.lineWidth = z * 0.09;
    rx.strokeText(tx, 0, 0);
    rx.fillStyle = red ? '#ff2433' : '#f6efe9';
    rx.fillText(tx, 0, 0);
    rx.restore();
  }
  rx.font = '50px Anton,Impact,sans-serif';
  rx.lineWidth = 9;
  const wm = 'phonkmate';
  rx.strokeText(wm.toUpperCase(), 360, 1120);
  rx.fillStyle = '#f6efe9';
  rx.fillText(wm.toUpperCase(), 360, 1120);
}
$('vx').onclick = () => {
  $('clipS').hidden = true;
  $('vid').pause();
  showEnd();
};
$('save').onclick = async () => {
  const b = $('save');
  try {
    await saver(
      'phonkmate-' + (ended || 'mate') + (clipBlob.type.includes('mp4') ? '.mp4' : '.webm'),
      clipBlob,
    );
    b.textContent = 'saved';
  } catch (e) {
    if (e?.name !== 'AbortError') b.textContent = 'didn’t save, try again';
  }
  setTimeout(() => (b.textContent = 'save video'), 2200);
};
$('copy').onclick = async () => {
  const own = location.protocol === 'https:' ? ' ' + location.href.split(/[?#]/)[0] : '';
  let ok = 1;
  try {
    await navigator.clipboard.writeText(brag() + own);
  } catch {
    ok = 0;
  }
  $('copy').textContent = ok ? 'copied' : 'couldn’t copy';
  setTimeout(() => ($('copy').textContent = 'copy score'), 1600);
};

// loop
let last = 0,
  slow = 0,
  raf = 0;
function draw() {
  if (!E || !ready) return;
  post();
  if (rec) drawRec();
}
function frame(now) {
  raf = 0;
  if (!E) return;
  const real = Math.max(0, (now - last) / 1000);
  last = now;
  if (real > 0.034 && real < 0.25 && !rec && ++slow > 20 && DPR > 0.7) {
    slow = 0;
    DPR = Math.max(0.7, DPR * 0.8);
    resize();
  }
  for (const k in fx) if (k !== 't') fx[k] = 0;
  fx.t = (fx.t + real) % 97;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  is3 = false;
  runEdit(Math.min(real, 0.25));
  if (E) draw();
  if (E) raf = requestAnimationFrame(frame);
}

// load
const load2 = () =>
  Promise.all(
    [...'wb']
      .flatMap((c) => [...'pnbrqk'].map((t) => c + t + '.svg'))
      .concat('smoke.jpg')
      .map(load1),
  ).then(() => {
    if (G3) {
      KEYS.forEach((k, i) => G3.layer(i, (x, A) => x.drawImage(IM[k], 0, 0, A, A)));
      G3.mips();
    }
    ready = true;
    resize();
  });
(async () => {
  sync();
  hud();
  mates = await fetch('mates.json')
    .then((r) => r.json())
    .catch(() => []);
  toMenu();
  $('play').disabled = false;
  $('rush').querySelector('span').textContent = 'loading';
  await load2().catch((e) => console.error(e));
  $('rush').disabled = !mates.length;
  $('testB').disabled = false;
  backdrop();
  $('rush').querySelector('span').textContent = mates.length ? 'find the mate' : 'puzzles didn’t load';
  const inv = location.hash.match(/^#([a-z2-9]{7})$/);
  if (inv && !$('friend').hidden) pane('your friend is waiting.', 'join', () => join(inv[1]));
})();
