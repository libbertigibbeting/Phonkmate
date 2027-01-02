import { Chess } from './chess.js';
import { BOTS } from './bots.js?v=27';
import { face } from './faces.js?v=27';
import { PIECES, NANNY } from './pieces.js?v=27';
import { DEEDS, PRIZES, WORDS } from './deeds.js?v=27';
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
// achievements so far. up here because unlocked colours depend on them from the first frame
const readDeeds = () => {
  try {
    return JSON.parse(store.get('deeds')) || {};
  } catch {
    return {};
  }
};
const LIST = Object.values(DEEDS).flat(),
  did = { got: {}, n: {}, ...readDeeds() },
  points = () => LIST.reduce((n, d) => n + (did.got[d[0]] ? d[3] : 0), 0),
  keepDeeds = () => store.set('deeds', JSON.stringify(did));
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
  VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// the whole look: colours, type, what's behind the menu and what edits go through
const THEMES = {
  drift: {
    th: 0,
    font: 'Anton',
    pal: ['#0b090a', '#3d0b10', '#6d0f14', '#a3141b'],
    accent: '#ff2a33',
    board: 'steel',
    set: 'classic',
  },
  tape: {
    th: 1,
    name: 'vhs',
    font: 'Tape',
    pal: ['#07080f', '#161a33', '#262c5c', '#3f4bb0'],
    eq: ['#1b2044', '#2c3474'],
    accent: '#ff4d8d',
    hue: -18,
    board: 'dusk',
    set: 'glitch',
  },
  manga: {
    th: 2,
    font: 'Ink',
    pal: ['#f4efe3', '#d8d1c0', '#1a1819', '#1a1819'],
    eq: ['#e6dfcf', '#d3cab6'],
    accent: '#e3182d',
    board: 'paper',
    set: 'tall',
  },
  noir: {
    th: 2,
    name: 'manga dark',
    font: 'Ink',
    dark: true,
    pal: ['#121011', '#2b2728', '#f1ece0', '#f1ece0'],
    eq: ['#1f1b1c', '#332e2f'],
    accent: '#ff2a3c',
    board: 'ink',
    set: 'tall',
  },
  arcade: {
    th: 3,
    font: 'Pixel',
    pal: ['#0c0718', '#241345', '#43207a', '#7a35c9'],
    accent: '#ffc51f',
    hue: 45,
    board: 'grape',
    set: 'pixel',
  },
  heat: {
    th: 4,
    name: 'heat cam',
    font: 'Heat',
    pal: ['#09030f', '#2c0a52', '#7d0f6e', '#d6284a'],
    eq: ['#3d0c5c', '#6a1169'],
    accent: '#ff8a1f',
    hue: 25,
    board: 'night',
    set: 'classic',
  },
  draft: {
    th: 5,
    name: 'blueprint',
    font: 'Draft',
    pal: ['#0a2050', '#12316f', '#1c4490', '#2a5cb5'],
    accent: '#8ed6ff',
    hue: -160,
    board: 'plan',
    set: 'blocky',
  },
};
const BOARDS = {
    steel: ['#d6d0c3', '#41538f'],
    moss: ['#e4e4c8', '#62854e'],
    wood: ['#e6cfa6', '#9c6b43'],
    stone: ['#d3d1cd', '#77767c'],
    blood: ['#e6d5cd', '#8f2026'],
    grape: ['#dccff0', '#6a45a8'],
    frost: ['#e3eef4', '#6f9dbd'],
    paper: ['#f7f2e6', '#a9a294'],
    ink: ['#e6e0d3', '#5b5551'],
    dusk: ['#b9bfe0', '#4a4f96'],
    night: ['#8f7fb8', '#3b2668'],
    plan: ['#7fa6df', '#2b5bb0'],
  },
  SETS_ = {
    classic: ['', 'classic'],
    glitch: ['glitch', 'glitch'],
    neon: ['neon', 'neon'],
    blood: ['blood', 'blood'],
    gold: ['firi', 'gold'],
    tall: ['chessnut', 'tall'],
    viking: ['celtic', 'viking'],
    castle: ['fantasy', 'castle'],
    sharp: ['spatial', 'sharp'],
    book: ['merida', 'book'],
    toy: ['rhosgfx', 'clay'],
    paper: ['papercut', 'paper'],
    blocky: ['totoy', 'blocky'],
    pixel: ['pixel', 'pixel'],
    goofy: ['kiwen', 'goofy'],
    shapes: ['shapes', 'symbols'],
    letters: ['letter', 'letters'],
  };
let skin = THEMES.drift,
  accent = [1, 0.16, 0.2],
  wearing = '';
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
    mate2: [5.558, 130],
    mate3: [5.163, 140],
    mate4: [5.867, 123.15],
    mate5: [6.333, 114.05],
    mate6: [4.167, 173.6],
    queen: [3.712, 130],
    rook: [3.449, 140],
    rook2: [3.449, 140],
    s1: [2.124, 114.05],
    s2: [1.744, 173.6],
    s3: [1.969, 123.15],
    s4: [1.969, 123.15],
    menu: [0.1, 123.15],
    intro: [0, 130],
  },
  FILES = [
    'intro',
    ...Object.keys(CUE).filter((k) => k !== 'intro'),
    'impact',
    'check',
    'move1',
    'move2',
    'move3',
    'take',
    'castle',
    'promo',
    'vn',
    'vb',
    'vq',
    'vr',
    'vm',
    'vt',
  ];
const LATER = ['mate2', 'mate3', 'mate4', 'mate5', 'mate6'];
const grab = (f) =>
  fetch(f + '.mp3?v=7')
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);
const raw = Object.fromEntries(FILES.filter((f) => !LATER.includes(f)).map((f) => [f, grab(f)]));
const decode = (f) =>
  raw[f]
    ?.then((b) => b && ac.decodeAudioData(b.slice(0)))
    .then((b) => {
      if (!b) return;
      buf[f] = b;
      if (f === LOBBY) lobby();
    })
    .catch(() => {});
// the other checkmate songs can wait until the page is up
function grabRest() {
  for (const f of LATER) {
    raw[f] = grab(f);
    if (ac) decode(f);
  }
}
// one song gets most of the checkmates, the others share what's left
const SONGS = {
    brazil: ['mate', 'mate2'],
    subclair: ['mate3'],
    mountain: ['mate4'],
    sosin: ['mate5'],
    apalon: ['mate6'],
  },
  MAIN = 'mountain',
  turn_ = {};
let rest = [];
function mateSong() {
  let song = MAIN;
  if (Math.random() > 0.7) {
    if (!rest.length)
      rest = Object.keys(SONGS)
        .filter((k) => k !== MAIN)
        .sort(() => Math.random() - 0.5);
    song = rest.shift();
  }
  const cuts = SONGS[song],
    n = cuts[(turn_[song] = (turn_[song] ?? -1) + 1) % cuts.length];
  return buf[n] ? n : 'mate';
}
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
  for (const f of FILES) decode(f);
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
let introing = false;
// wood on wood. never exactly the same twice
function knock(mv) {
  const n = mv.captured
    ? 'take'
    : mv.promotion
      ? 'promo'
      : /[kq]/.test(mv.flags)
        ? 'castle'
        : /[+#]/.test(mv.san)
          ? 'check'
          : rnd(['move1', 'move2', 'move3']);
  sfx(n, 1, 0.97 + Math.random() * 0.06);
}
function track(n, L) {
  stopMusic(0.05);
  if (broken() || !ac || !buf[n]) return;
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
    f.frequency.setValueAtTime(n.startsWith('mate') ? 2500 : 500, t);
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
  if (!ac || broken()) return;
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
// 24 bars behind the menu
const LOBBY = 'menu';
function lobby() {
  if (!menu || demo || E || introing || !ac || !buf[LOBBY] || music?.loop) return;
  stopMusic(0.2);
  const [d, bpm] = CUE[LOBBY],
    s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime;
  s.buffer = buf[LOBBY];
  s.loop = true;
  s.loopStart = d;
  s.loopEnd = d + (96 * 60) / bpm;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(18000, t + 1.6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.6, t + 0.8);
  s.connect(f).connect(g).connect(mus);
  s.start(t, d);
  music = { ss: [s], f, g, loop: true };
  vibe = Infinity;
  body.add('loud');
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
    ex.fillStyle = skin.pal[0];
    ex.fillRect(0, 0, w, h);
    const N = Math.max(9, (w / 26) | 0),
      bw = w / N;
    for (let i = 0; i < N; i++) {
      const q = Math.abs(i - (N - 1) / 2) / (N / 2),
        v = fq[1 + ((q * 13) | 0)] / 255,
        y = h * (0.1 + 0.85 * v * v) * on;
      ex.fillStyle = (skin.eq || skin.pal.slice(2))[i % 2];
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
const WORD = { n: 0.356, b: 0.4, q: 0.26, r: 1.6, m: 2.44 };
function voice(p, L, vol = 1.25) {
  const b = buf['v' + p];
  if (!ac || !b) return;
  const lead = WORD[p],
    s = ac.createBufferSource(),
    g = ac.createGain(),
    now = ac.currentTime,
    t = now + 0.02 + L - lead,
    at = Math.max(now, t),
    skip = Math.max(0, now - t);
  s.buffer = b;
  g.gain.value = vol;
  s.connect(g).connect(out);
  s.start(at, skip);
  const d = mus.gain;
  d.cancelScheduledValues(now);
  d.setValueAtTime(1, at);
  d.linearRampToValueAtTime(0.6, at + 0.08);
  // the checkmate line ends on the drop, so the music comes back right there
  const back = p === 'm' ? -0.03 : 0.55;
  d.setValueAtTime(0.6, Math.max(at + 0.1, t + lead + back));
  d.linearRampToValueAtTime(p === 'm' ? 0.85 : 1, Math.max(at + 0.13, t + lead + back + 0.05));
  d.linearRampToValueAtTime(1, Math.max(at + 0.2, t + lead + 1));
  shout = s;
}
let shout = null;
// more takes of just "mate": start, length, and where the word opens up. the last one is a whole line
const MORE = [
  [0.0, 0.72, 0.19],
  [0.8, 0.78, 0.19],
  [1.66, 0.88, 0.32],
  [2.62, 0.88, 0.22],
  [3.58, 0.88, 0.24],
  [4.54, 0.76, 0.06],
  [5.38, 1.76, 0.06],
];
let lastTake = 0;
function mateAgain(inSecs, closing) {
  if (!ac || !buf.vt) return;
  lastTake = (lastTake + 1 + ((Math.random() * 4) | 0)) % 6;
  const [from, len, lead] = MORE[closing ? 6 : lastTake],
    s = ac.createBufferSource(),
    f = ac.createGain(),
    t = ac.currentTime + Math.max(0, inSecs - lead),
    cutIn = Math.max(0, lead - inSecs);
  s.buffer = buf.vt;
  f.gain.value = 0.85;
  s.connect(f).connect(out);
  s.start(t, from + cutIn, len - cutIn);
  const d = mus.gain;
  d.setTargetAtTime(0.62, t, 0.03);
  d.setTargetAtTime(1, t + Math.min(len, 0.8) - 0.12, 0.09);
  shout = s;
}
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
const fx = { ab: 0, zm: 0, gl: 0, fl: 0, iv: 0, gm: 0, bl: 0, sx: 0, sy: 0, t: 0, hu: 0, th: 0 };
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
precision highp float;in vec2 u;out vec4 o;uniform sampler2D tx;uniform float fy;uniform vec2 r;uniform float hu,t,ab,zm,gl,fl,iv,gm,bl,sx,sy,th;uniform vec3 ac;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 T(vec2 p){return texture(tx,vec2(p.x,fy>.5?p.y:1.-p.y)).rgb;}vec3 L(vec2 p,float l){return textureLod(tx,vec2(p.x,fy>.5?p.y:1.-p.y),l).rgb;}
void main(){vec2 p=u+vec2(sx,sy),c=p-.5;
 if(gl>0.){float k=floor(t*24.),w=floor(p.y*18.),g=step(1.-gl*.5,h(vec2(w,k)));p.x+=g*(h(vec2(k,w))-.5)*.26*gl;c=p-.5;}
 if(th>.5&&th<1.5){float y=floor(p.y*240.);p.x+=sin(p.y*9.+t*3.)*.0014+(h(vec2(y,floor(t*24.)))-.5)*.003;p.x+=smoothstep(.05,0.,abs(fract(p.y+t*.13)-.5))*(.018+.02*sin(y*1.7));c=p-.5;}
 if(th>2.5&&th<3.5){vec2 q=vec2(min(r.x,r.y)/130.);p=(floor(p*r/q)+.5)*q/r;c=p-.5;}
 float d=length(c),j=.5;vec2 a=vec2(ab,0.)+c*ab*.9;vec3 s=vec3(0.);const int N=20;
 if(zm>.002){for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);vec2 q=.5+c*(1.-zm*f*(.25+d));s+=vec3(T(q+a).r,T(q).g,T(q-a).b);}s/=float(N);}
 else s=vec3(T(p+a).r,T(p).g,T(p-a).b);
 vec3 b=vec3(0.);for(int i=0;i<8;i++){float n=float(i)*.785+j*.6;vec2 q=vec2(cos(n),sin(n)*r.x/r.y);vec3 x=L(p+q*.012,3.),y=L(p+q*.04,5.);b+=x*x+y*y;}
 s+=b*.125*bl;float l=dot(s,vec3(.3,.55,.15));
 if(gm>.5&&gm<1.5){float k=smoothstep(.12,.78,l);s=vec3(k);}
 else if(gm>1.5&&gm<2.5){float k=smoothstep(.1,.5,l);s=mix(vec3(.02,0.,0.),vec3(1.,.03,.07),k);s=mix(s,vec3(1.,.95,.9),smoothstep(.6,.85,l));}
 else if(gm>2.5&&gm<3.5){s=mix(vec3(l),s,1.9);s=smoothstep(.03,.9,s);}
 else if(gm>3.5){float k=step(.42,l);s=vec3(k);}
 float sp=s.r-max(s.g,s.b);
 if(hu!=0.){vec3 k=vec3(.57735);float w=clamp((s.r-max(s.g,s.b))*2.,0.,1.);s=mix(s,clamp(s*cos(hu)+cross(k,s)*sin(hu)+k*dot(k,s)*(1.-cos(hu)),0.,1.)*1.15,w);}
 s=mix(s,1.-s,iv);s*=1.-smoothstep(.4,1.,d)*.55*(1.-iv);
 float q=dot(s,vec3(.3,.55,.15)),mn=min(r.x,r.y);
 if(th>.5&&th<1.5){s=vec3(mix(s.r,T(p+vec2(.007,0.)).r,.55),s.g,mix(s.b,T(p-vec2(.007,0.)).b,.55));s=s*.92+vec3(.02,.025,.06);s*=.84+.16*sin(u.y*r.y/mn*900.);s+=.25*smoothstep(.012,0.,abs(fract(p.y+t*.13)-.5))*step(.45,h(vec2(floor(p.x*90.),floor(t*24.))));}
 else if(th>1.5&&th<2.5){vec2 g=mat2(.7071,-.7071,.7071,.7071)*(u*r)/(mn/88.);float k=pow(smoothstep(0.,.8,q),.7),z=length(fract(g)-.5),i=smoothstep(.06,-.06,z-.74*(1.-k));s=mix(vec3(.965,.945,.9),vec3(.06,.055,.06),i);s=mix(s,ac*mix(1.,.45,step(.55,i)),smoothstep(.22,.34,sp));}
 else if(th>2.5&&th<3.5){vec2 g=floor(p*r/(mn/130.));float b=mod(g.x+g.y*2.,4.)/4.-.375;s=floor(clamp(s*1.1,0.,1.)*5.+.5+b)/5.;vec2 e=fract(u*r/(mn/130.));s*=1.-.1*step(.86,max(e.x,e.y));}
 else if(th>3.5&&th<4.5){vec3 w=L(p,2.);float x=clamp(max(dot(w,vec3(.3,.55,.15))*.95,w.r*.62)+.05,0.,1.);if(iv>.5)x=q;vec3 m=mix(vec3(.03,.0,.12),vec3(.33,.02,.55),smoothstep(0.,.22,x));m=mix(m,vec3(.9,.1,.42),smoothstep(.2,.42,x));m=mix(m,vec3(1.,.5,.05),smoothstep(.4,.62,x));m=mix(m,vec3(1.,.9,.3),smoothstep(.6,.8,x));s=mix(m,vec3(1.,1.,.92),smoothstep(.82,1.,x));}
 else if(th>4.5){vec2 e=1.6*mn/700./r;vec3 v=vec3(.3,.55,.15);float gx=dot(L(p+vec2(e.x,0.),1.)-L(p-vec2(e.x,0.),1.),v),gy=dot(L(p+vec2(0.,e.y),1.)-L(p-vec2(0.,e.y),1.),v);float k=clamp(length(vec2(gx,gy))*4.5-.12,0.,1.);vec2 g=abs(fract(u*r/(mn/22.))-.5);float gr=smoothstep(.47,.5,max(g.x,g.y));s=mix(vec3(.03,.10,.27),vec3(.10,.27,.60),q)+gr*.055;s=mix(s,mix(ac,vec3(1.),.45),k);}
 s=mix(s,vec3(1.),fl);o=vec4(s,1.);}`,
    ),
  );
  gl.linkProgram(P);
  gl.useProgram(P);
  const un = {};
  for (const k of [...Object.keys(fx), 'r', 'tx', 'fy', 'ac']) un[k] = gl.getUniformLocation(P, k);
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
    gl.uniform3f(un.ac, ...accent);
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

const picture = (n) =>
  new Promise((y, x) => {
    const i = new Image();
    i.onload = () => y(i);
    i.onerror = () => x(Error(n));
    i.src = n;
  });
const IM = {},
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
// where each set keeps its eyes
const FACE = {
  classic: {
    p: [0.5, 0.27, 0.05],
    n: [0.318, 0.345, 0],
    b: [0.5, 0.41, 0.085],
    r: [0.5, 0.5, 0.09],
    q: [0.5, 0.68, 0.1],
    k: [0.5, 0.47, 0.15],
  },
  tall: { n: [0.31, 0.46, 0] },
  viking: { p: [0.5, 0.33, 0.05] },
  castle: { p: [0.5, 0.35, 0.05] },
  sharp: { p: [0.5, 0.39, 0.05] },
  gold: { k: [0.5, 0.51, 0.05], n: [0.33, 0.43, 0], p: [0.5, 0.42, 0.05] },
  toy: { n: [0.43, 0.36, 0], p: [0.5, 0.43, 0.05], b: [0.5, 0.56, 0.085], q: [0.5, 0.56, 0.12] },
  blocky: { n: [0.42, 0.37, 0], p: [0.5, 0.36, 0.05], q: [0.5, 0.59, 0.1] },
  goofy: { n: [0.46, 0.37, 0], p: [0.5, 0.35, 0.05], k: [0.5, 0.52, 0.14] },
  shapes: { q: [0.5, 0.31, 0.06], p: [0.5, 0.33, 0.1], n: [0.35, 0.46, 0], k: [0.5, 0.3, 0.12] },
  letters: { q: [0.5, 0.5, 0.1], p: [0.5, 0.5, 0.06], n: [0.5, 0.5, 0], k: [0.42, 0.5, 0.08] },
};
let EYES = FACE.classic;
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
let LT = '#d6d0c3',
  DK = '#41538f',
  PAGE = '#0b090a';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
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
let cLT = rgb(LT),
  cDK = rgb(DK);
const edgeOf = (k) => (k[0] === 'w' ? [0.55, 0.53, 0.5] : [0.24, 0.24, 0.27]);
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
const saved = (k, or) => {
  try {
    return JSON.parse(store.get(k)) ?? or;
  } catch {
    return or;
  }
};
const TYPES = {
  normal: { name: 'normal', about: 'Regular chess.' },
  mixed: { name: 'shuffled', about: 'The back row is random every game. No castling.' },
  hill: {
    name: 'king of the hill',
    about: 'Mate them, or walk your king to one of the four middle squares.',
  },
  three: { name: 'three checks', about: 'Mate them, or check them three times.' },
  pawns: { name: 'pawn war', about: 'Kings and pawns only. Get a queen.' },
};
const MIDDLE = ['d4', 'e4', 'd5', 'e5'];
let game = new Chess(),
  pcs = {},
  sel = null,
  cur = 'e2',
  busy = false,
  hold = false,
  gen = 0,
  over = false,
  menu = true,
  lastMate = null,
  rush = false,
  run = null,
  rv = null,
  foe = BOTS[0],
  kind = 'normal',
  clock = null,
  left = { w: 0, b: 0 },
  undone = false,
  ev = [],
  mates = [],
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
const other = (c) => (c === 'w' ? 'b' : 'w'),
  side = (c) => (c === 'w' ? 'white' : 'black');
const legal = (s) => game.moves({ square: s, verbose: true });
function sync() {
  bd.textContent = '';
  bd.classList.remove('back');
  past = null;
  pcs = {};
  wipeInk(true);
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
  bd.querySelectorAll('.hl:not(.kn),.ck,.dt,.rg,.hint,.bdg,.pmn').forEach((e) => e.remove());
  lineUp();
  const l = game.history({ verbose: true }).pop();
  if (kind === 'hill' && !rush) for (const s of MIDDLE) el('hill', s);
  for (const [s, p] of Object.entries(pcs)) p.classList.toggle('up', pre.length ? false : s === sel);
  if (pre.length && sel) ahead()[sel]?.e.classList.add('up');
  lifted(sel);
  for (const s of [l?.from, l?.to, sel]) if (s) el('hl', s);
  for (const s of new Set(pre.flatMap((m) => [m.from, m.to]))) el('hl pm', s);
  if (pre.length > 1) {
    const last = {};
    pre.forEach((m, i) => (last[m.to] = i + 1));
    for (const [s, n] of Object.entries(last)) el('pmn', s).dataset.n = n;
  }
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
const time = (ms) => {
  const s = Math.max(0, ms) / 1000;
  return s < 10 ? s.toFixed(1) : ((s / 60) | 0) + ':' + String((s % 60) | 0).padStart(2, '0');
};
function checks(g = game) {
  const n = { w: 0, b: 0 };
  for (const m of g.history({ verbose: true })) if (/[+#]/.test(m.san)) n[m.color]++;
  return n;
}
function person(c) {
  if (rv) return { name: rv.names[c], sub: '', pic: c + 'p' };
  if (rush) return { name: c === me ? 'you' : side(c), sub: c === me ? side(c) : '', pic: c + 'k' };
  if (c === me) return { name: 'you', sub: side(c), pic: c + 'k' };
  if (net?.on) return { name: nameOf(net.code, net.name), sub: side(c), pic: c + 'k' };
  return { name: foe.name, sub: foe.shown || foe.rating, pic: 'fc', colour: foe.colour };
}
const faces = () => {
  for (const [p, c] of [
    ['pT', other(me)],
    ['pB', me],
  ]) {
    const st = $(p).querySelector('.st'),
      ms = clock && !rv && !rush ? left[c] : run?.left && c === me ? run.left : null;
    st.textContent = rv ? (rv.acc ? Math.round(rv.acc[c]) + '%' : '') : ms === null ? '' : time(ms);
    st.classList.toggle('hurry', ms !== null && ms < 10000);
  }
};
function hud() {
  const h = game.history({ verbose: true }),
    lostBy = { w: [], b: [] },
    mat = { w: 0, b: 0 },
    given = checks();
  for (const x of h) if (x.captured) lostBy[other(x.color)].push(x.captured);
  for (const row of game.board()) for (const c of row) if (c) mat[c.color] += VAL[c.type];
  for (const [p, c] of [
    ['pT', other(me)],
    ['pB', me],
  ]) {
    const bar = $(p),
      who = person(c),
      b = bar.querySelector('b'),
      s = document.createElement('span'),
      up = mat[c] - mat[other(c)];
    bar.classList.toggle('on', !over && game.turn() === c);
    const i = bar.querySelector('i');
    i.className = who.pic;
    i.style.setProperty('--c', who.colour || '');
    if (who.pic !== 'fc') {
      i.textContent = '';
      delete i.dataset.k;
    } else if (!i.dataset.k?.startsWith(foe.id)) mood();
    b.textContent = who.name;
    s.textContent = kind === 'three' && !rush ? 'checks ' + given[c] + '/3' : who.sub;
    b.append(s);
    bar.querySelector('.cap').innerHTML = rush
      ? ''
      : lostBy[other(c)]
          .sort((x, y) => VAL[x] - VAL[y])
          .map((t) => `<u class="${other(c)}${t}"></u>`)
          .join('') + (up > 0 ? `<em>+${up}</em>` : '');
  }
  faces();
  if (rv) return;
  const q = h.map((m) => m.san);
  let m = '';
  if (!rush)
    for (let i = 0; i < q.length; i += 2)
      m += `<span>${i / 2 + 1}</span><span class="${i === q.length - 1 ? 'l' : ''}">${q[i]}</span><span class="${i + 1 === q.length - 1 ? 'l' : ''}">${q[i + 1] || ''}</span>`;
  $('moves').innerHTML = m;
  $('moves').scrollTop = $('moves').scrollLeft = 1e6;
  if (past !== null) whereAmI();
  $('draw').hidden = rush;
  $('draw').disabled =
    over ||
    (net?.on ? !net.conn?.open || net.draw === 'mine' : busy || game.turn() !== me || h.length < asked + 10);
  $('undo').hidden = rush || !!net?.on;
  $('undo').disabled = busy || over || !h.some((x) => x.color === me);
  $('giveup').disabled = over;
  if (!over) status();
  if (!rush && !menu && !demo && !net?.on)
    store.set(
      'save',
      h.length && !over
        ? JSON.stringify({ pgn: game.pgn(), me, foe: foe.id, kind, clock, left, undone })
        : '',
    );
}
function status() {
  const mine = game.turn() === me;
  $('msg').textContent = rush
    ? run.step
      ? mine
        ? 'yep, now finish it'
        : 'yep'
      : side(me) + SETS[run.set].ask
    : mine
      ? game.inCheck()
        ? 'check'
        : net?.draw === 'theirs'
          ? 'they want a draw'
          : 'your move'
      : !net?.on
        ? foe.name + ' is thinking'
        : net.conn?.open
          ? net.draw === 'theirs'
            ? 'they want a draw'
            : 'their move'
          : 'they dropped, waiting';
  $('sub').textContent = rush ? run.sub() : kind !== 'normal' ? TYPES[kind].about : openingNow();
}
// what this opening is called
let BOOK = null;
const named = new Map();
function openingOf(moves) {
  const key = moves.slice(0, 40).join(' ');
  if (!BOOK || !key) return '';
  if (named.has(key)) return named.get(key);
  const g = new Chess();
  let name = '';
  for (const m of moves.slice(0, 40)) {
    try {
      g.move(m);
    } catch {
      // began from some other position
      name = '';
      break;
    }
    name = BOOK[hash(g.fen().split(' ').slice(0, 3).join(' ')).toString(36)] || name;
  }
  named.set(key, name);
  return name;
}
// only games that began from the normal setup
const openingNow = () => (kind === 'pawns' || kind === 'mixed' ? '' : openingOf(game.history()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// engine
function engine() {
  const open = new Map();
  let w = null,
    n = 0;
  return (job) =>
    new Promise((res) => {
      if (!w) {
        w = new Worker('engine.js', { type: 'module' });
        w.onmessage = (e) => {
          open.get(e.data.id)?.(e.data.out);
          open.delete(e.data.id);
        };
        w.onerror = () => {
          for (const f of open.values()) f(null);
          open.clear();
        };
      }
      open.set(++n, res);
      w.postMessage({ ...job, id: n });
    });
}
const think = engine(),
  judge = engine();
const pct = (cp) => 100 / (1 + Math.exp(-0.00368208 * clamp(cp, -1500, 1500)));
const lossOf = (a, b, mv) =>
  !a || !b || (a.from === mv.from && a.to === mv.to) ? 0 : Math.max(0, pct(a.cp) - pct(-b.cp));
async function weigh(mv) {
  const i = game.history().length,
    my = gen,
    fen = game.fen(),
    r = await judge({ job: 'judge', fen, kind, count: checks(), ms: 140 });
  if (!r || my !== gen) return;
  ev[i] = { ...r, fen };
  if (!mv || over) return;
  theirs = game.turn() === me ? -r.cp : r.cp;
  if (lossOf(ev[i - 1], ev[i], mv) > 20) {
    const s = exposed(mv.color) || mv.to;
    if (mv.color === me) {
      chirp(s, 'hang', { odds: 0.9 });
      later(() => talk('hang', { odds: 0.8 }), 700);
    } else if (chirp(s, 'boss', { odds: 0.75 })) later(() => talk('reply', { t: game.get(s)?.type }), 1500);
    return;
  }
  // once a game they mention how it's going
  if (Math.abs(theirs) > 550 && i > 9 && !told.has('score')) {
    told.add('score');
    talk(theirs > 0 ? 'up' : 'down');
  }
}
let theirs = 0;

// the pieces talk too
let chatty = store.get('chat') !== '0',
  chirped = 0,
  picks = [null, 0],
  wasSel = null;
function chirp(s, k, { odds = 1, now, line: said_ } = {}) {
  const q = s && game.get(s),
    L = said_ ? [said_] : q && PIECES[q.type][k];
  if (!L || !chatty || !pcs[s] || rush || rv || demo || menu || over || E || Math.random() > odds) return '';
  if (!now && performance.now() - chirped < 2400) return '';
  chirped = performance.now();
  bd.querySelectorAll('.say').forEach((e) => e.remove());
  const pool = foe.fish && !net?.on && Math.random() < 0.6 ? NANNY[q.color === me ? 'mine' : 'his'] : L,
    fresh = pool.filter((x) => !spoken.includes(x)),
    l = said_ || rnd(fresh.length ? fresh : pool),
    [x, y] = xy(s),
    b = document.createElement('div'),
    at = (x / 7) * 100;
  spoken.push(l);
  b.className = 'say ' + q.color + (y ? '' : ' under');
  b.textContent = l;
  b.style.cssText = `left:${x * 12.5 + 1 + (x / 7) * 10.5}%;--at:${clamp(at, 11, 89)}%;translate:${-at}% 0;${y ? `bottom:${(8 - y) * 12.5 + 0.6}%` : 'top:13.1%'}`;
  bd.append(b);
  const pitch = PIECES[q.type].pitch * (q.color === me ? 1 : 0.9);
  for (let i = 0; i < Math.min(7, l.length / 2.5); i++)
    setTimeout(
      () => b.isConnected && sfx('move' + (1 + (i % 3)), 0.2, pitch * (0.9 + Math.random() * 0.25)),
      i * 52,
    );
  if (!calm)
    pcs[s].animate(
      ['1', '1.16, .8', '.9, 1.18', '1.06, .95', '1'].map((k) => ({ transform: tr(s) + ` scale(${k})` })),
      { duration: 380 },
    );
  setTimeout(
    () => {
      b.classList.add('gone');
      setTimeout(() => b.remove(), 160);
    },
    1500 + l.length * 48,
  );
  return l;
}
const menOf = (c) => game.board().flatMap((row) => row.filter((p) => p?.color === c));
// the most valuable piece that can just be taken
const exposed = (c) =>
  menOf(c)
    .filter((p) => {
      const hit = p.type !== 'k' && game.attackers(p.square, other(c));
      return (
        hit.length &&
        (!game.attackers(p.square, c).length || hit.some((h) => VAL[game.get(h).type] < VAL[p.type]))
      );
    })
    .sort((a, b) => VAL[b.type] - VAL[a.type])[0]?.square;
const near = (s, c) => {
  const [x, y] = xy(s),
    d = (p) => {
      const [a, b] = xy(p.square);
      return Math.hypot(a - x, b - y);
    };
  return menOf(c)
    .filter((p) => p.square !== s)
    .sort((a, b) => d(a) - d(b))[0]?.square;
};
function banter(mv) {
  const c = mv.color,
    them = other(c),
    n = game.history().length,
    up = c === 'w' ? '7' : '2';
  if (game.inCheck()) {
    chirp(menOf(them).find((p) => p.type === 'k').square, 'check', { odds: 0.85 });
    return;
  }
  if (mv.promotion) {
    chirp(mv.to, 'promo');
    return;
  }
  if (mv.captured) {
    if (Math.random() < 0.5) chirp(mv.to, 'take', { odds: 0.7 });
    else chirp(near(mv.to, them), 'widow', { odds: 0.8 });
    return;
  }
  if (/[kq]/.test(mv.flags)) {
    chirp(mv.to, 'castle');
    return;
  }
  const hot = c !== me && exposed(me);
  if (hot && VAL[game.get(hot).type] > 2 && chirp(hot, 'danger', { odds: 0.6 })) return;
  if (mv.piece === 'p' && mv.to[1] === up && chirp(mv.to, 'near', { odds: 0.9 })) return;
  if (c !== me && n > 24 && !told.has('corner')) {
    const s = ['a', 'h']
      .map((f) => f + (me === 'w' ? 1 : 8))
      .find((s) => game.get(s)?.type === 'r' && game.get(s).color === me);
    if (s && chirp(s, 'corner')) {
      told.add('corner');
      return;
    }
  }
  chirp(mv.to, 'move', { odds: 0.16 });
}
// lifting the same piece over and over annoys it
function lifted(s) {
  if (s === wasSel) return;
  wasSel = s;
  if (!s) return;
  const p = pcs[s];
  if (!p) return;
  picks = picks[0] === p ? [p, picks[1] + 1] : [p, 1];
  if (picks[1] > 2) {
    picks[1] = 0;
    chirp(s, 'poke', { now: true });
  } else chirp(s, 'pick', { odds: 0.14 });
}

// the bot talks
const MOOD = {
  happy: [
    'yap',
    'chill',
    'clap',
    'take',
    'bigtake',
    'hang',
    'check',
    'fork',
    'promo',
    'up',
    'win',
    'hi',
    'back',
    'after',
  ],
  mad: ['reply', 'lockin', 'lose', 'checked', 'undo', 'down', 'loss', 'slow', 'castle'],
  shock: ['matein', 'bigloss', 'forked', 'sac', 'low', 'poke'],
};
const ALWAYS = [
  'lockin',
  'matein',
  'reply',
  'clap',
  'win',
  'loss',
  'draw',
  'hi',
  'back',
  'after',
  'bigtake',
  'bigloss',
  'poke',
];
let said = 0,
  hush = 0,
  typing = 0,
  lost = 'pawn',
  told = new Set(),
  spoken = [];
function mood(m = doom ? 'shock' : 'calm') {
  const i = $('pT').querySelector('i'),
    k = foe.id + m;
  if (i.dataset.k === k) return;
  i.dataset.k = k;
  i.innerHTML = face(foe.id, m);
}
function pickLine(k) {
  const fresh = foe[k].filter((x) => !spoken.includes(x)),
    l = rnd(fresh.length ? fresh : foe[k]);
  spoken.push(l);
  if (spoken.length > 60) spoken.shift();
  return l.replaceAll('{p}', lost);
}
function talk(k, { odds = 1, p, t: type } = {}) {
  if (rush || rv || net?.on || demo || menu || !foe[k] || (Math.random() > odds && !foe.bait)) return '';
  if (performance.now() - said < (foe.bait ? 1700 : 2600) && !ALWAYS.includes(k)) return '';
  said = performance.now();
  if (p) lost = NAME[p];
  const t = $('talk'),
    l = pickLine(k)
      .replaceAll('{t}', NAME[type] || 'piece')
      .replaceAll('{n}', doom),
    hit = Object.keys(MOOD).find((m) => MOOD[m].includes(k)) || 'calm';
  clearTimeout(hush);
  clearInterval(typing);
  t.textContent = '';
  void t.offsetWidth;
  t.setAttribute('aria-label', l);
  t.style.setProperty('--c', foe.colour);
  t.className = foe.id;
  mood(hit);
  if (!calm)
    $('pT')
      .querySelector('i')
      .animate(
        [
          { scale: 1, rotate: '0deg' },
          { scale: '1.25 .85', rotate: '-9deg' },
          { scale: '.9 1.2', rotate: '7deg' },
          { scale: 1, rotate: '0deg' },
        ],
        { duration: 320 },
      );
  let n = calm ? l.length : 1;
  const step = () => {
    t.textContent = l.slice(0, n);
    if (n % 2 && l[n - 1] !== ' ')
      sfx('move' + (1 + (n % 3)), 0.16, foe.pitch * (0.94 + Math.random() * 0.14));
    if (n++ >= l.length) clearInterval(typing);
  };
  step();
  if (!calm) typing = setInterval(step, 26);
  hush = setTimeout(
    () => {
      t.textContent = '';
      if (!over) mood();
    },
    2600 + l.length * 62,
  );
  // your side doesn't just take it
  if (
    ['take', 'bigtake', 'hang', 'up', 'fork', 'yap'].includes(k) &&
    !over &&
    Math.random() < (foe.bait ? 0.45 : 0.3)
  )
    later(
      () => {
        const q = rnd(menOf(me));
        if (chirp(q.square, 'retort') && Math.random() < 0.65) later(() => talk('clap', { t: q.type }), 1500);
      },
      1400 + l.length * 30,
    );
  return l;
}

// clocks
let yapIn = 8000,
  beatAt = performance.now(),
  idle = 0;
setInterval(() => {
  const now = performance.now(),
    dt = now - beatAt;
  beatAt = now;
  if (menu || rv || demo || over || hold || E) return;
  if (foe.yap && !rush && !net?.on && game.turn() === me && now - said > yapIn) {
    yapIn = (foe.bait ? 6500 : 14000) + Math.random() * 6000;
    talk('yap');
  }
  if (!rush && game.turn() === me && (idle += dt) > 24000) {
    idle = 0;
    if (Math.random() < 0.5) chirp(rnd(menOf(me)).square, 'idle');
    else talk('slow');
  }
  if (run?.left) {
    run.left -= dt;
    faces();
    if (run.left <= 0) endRun();
    return;
  }
  if (!clock || rush || !game.history().length || (net?.on && !net.conn?.open)) return;
  const c = game.turn();
  left[c] -= dt;
  if (c === me && left[c] < 15000 && !told.has('low')) {
    told.add('low');
    talk('low');
  }
  faces();
  if (left[c] > 0) return;
  if (!net?.on || c === me) {
    if (net?.on) net.conn.send({ t: 'flag' });
    if (c !== me && broken()) {
      lasers('time');
      return;
    }
    finish(c === me ? 'out of time' : foe.name + ' ran out of time', '', other(c));
  } else if (left[c] < -4000) finish('they ran out of time', '', me);
}, 100);

// playing
const KILL = { n: '', b: '', r: 'the|roooook', q: 'the QUEEN' },
  SACS = { r: 'the ROOOOK', q: 'the QUEEN', b: 'the BISHOP', n: 'the KNIGHT' };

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
      knock(mv);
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
function forks(G, mv) {
  const c = mv.color,
    them = other(c),
    own = mv.promotion || mv.piece;
  if (own === 'k') return null;
  const T = [];
  for (const row of G.board())
    for (const p of row)
      if (
        p &&
        p.color === them &&
        p.type !== 'p' &&
        G.attackers(p.square, c).includes(mv.to) &&
        (p.type === 'k' || VAL[p.type] > VAL[own] || !G.attackers(p.square, them).length)
      )
        T.push(p.square);
  if (T.length < 2) return null;
  const held = G.attackers(mv.to, c).length,
    hit = G.attackers(mv.to, them).filter((s) => G.get(s).type !== 'k' || !held);
  return hit.length && (!held || hit.some((s) => VAL[G.get(s).type] <= VAL[own])) ? null : T;
}
function offers(G, mv) {
  const c = mv.color,
    own = mv.promotion || mv.piece;
  if (!'nbrq'.includes(own)) return null;
  const cover = G.attackers(mv.to, c).length,
    hit = G.attackers(mv.to, other(c)).filter((s) => G.get(s).type !== 'k' || !cover);
  if (!hit.length) return null;
  const least = Math.min(...hit.map((s) => VAL[G.get(s).type]));
  return VAL[own] - (mv.captured ? VAL[mv.captured] : 0) - (cover ? least : 0) < 2 ? null : own;
}
let lastFork = -9,
  lastSac = -9;
function forkOf(mv) {
  const n = game.history().length,
    T = n - lastFork < 4 ? null : forks(game, mv);
  if (T) lastFork = n;
  return T;
}
function sacOf(mv) {
  const n = game.history().length,
    own = n - lastSac < 5 ? null : offers(game, mv);
  if (own) lastSac = n;
  return own;
}
const WINS = { mate: WORDS.mate, hill: ['king of', 'the hill'], three: ['check', 'number 3'] };
function wonWith(G, mv, k) {
  if (G.isCheckmate()) return 'mate';
  if (k === 'hill' && mv.piece === 'k' && MIDDLE.includes(mv.to)) return 'hill';
  if (k === 'three' && checks(G)[mv.color] >= 3) return 'three';
  return null;
}
// which edits play, and where. only the ones turned off get saved
const SHOWS = [
    ['mate', 'checkmate', ['bot', 'pal', 'puz', 'rush']],
    ['fork', 'fork', ['bot', 'pal', 'puz']],
    ['sac', 'sacrifice', ['bot', 'pal']],
    ['q', 'queen taken', ['bot', 'pal', 'puz']],
    ['r', 'rook taken', ['bot', 'pal', 'puz']],
    ['n', 'knight or bishop taken', ['bot', 'pal', 'puz']],
  ],
  PLACES = { bot: 'vs bots', pal: 'vs friends', puz: 'puzzles', rush: 'mate rush' };
let skips = new Set([saved('skips', [])].flat());
const shows = (what) =>
  demo || !skips.has(what + '.' + (rush ? (run.type === 'timed' ? 'rush' : 'puz') : net?.on ? 'pal' : 'bot'));
const passant = (mv) => (mv.flags.includes('e') ? mv.to[0] + mv.from[1] : mv.to);
const shotOf = (o) => {
  const { mv, fork, sac, lv } = o;
  return {
    ...o,
    vs: passant(mv),
    say:
      sac ||
      (fork && WORD[mv.piece] && mv.piece !== 'r' ? mv.piece : mv.captured === 'q' && !fork ? 'q' : ''),
    n: fork || sac ? 7 : [0, 3, 6, 8][lv],
    lines: o.lines ?? (fork ? 'fork' : sac ? SACS[sac] : KILL[mv.captured] || ''),
  };
};
async function play(m) {
  const my = gen,
    drag = dropped;
  comeBack();
  dropped = false;
  busy = hold = true;
  idle = 0;
  const fen = game.fen(),
    mv = game.move(m),
    mine = mv.color === me,
    won = wonWith(game, mv, rush ? 'normal' : kind),
    hit = rush && mine && run.puz.line?.[run.step] === mv.lan,
    loud = hit && run.type !== 'timed',
    fork = won || (rush && !loud) ? null : loud ? forks(game, mv) : forkOf(mv),
    sac = won || rush || fork ? null : sacOf(mv);
  if (net?.draw && (net.draw === 'theirs') === mine) {
    // playing on means no
    net.draw = null;
    offer(mine ? '' : 'they said no');
    $('draw').classList.remove('hot');
    if (!mine) later(offer, 1800);
  }
  if (clock && !rush) left[mv.color] += clock.inc * 1000;
  if (net?.on && mine && net.conn?.open)
    net.conn.send({ t: 'm', from: mv.from, to: mv.to, promotion: mv.promotion || '', left: left[me] });
  if (!rush && !demo) weigh(mv);
  moveDeeds(mv, { fork, sac });
  inkPlayed(mv);
  // don't drop the piece being picked up for the next one
  if ((mine && !auto) || won) sel = null;
  if (won) pre = [];
  auto = false;
  const vs = passant(mv),
    g = pcs[mv.from],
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
  const forkEdit = fork && shows('fork') ? fork : null,
    sacEdit = sac && shows('sac') ? sac : null,
    lv = won ? 4 : forkEdit || sacEdit ? 3 : { p: 0, n: 1, b: 1, r: 2, q: 3 }[mv.captured],
    dud = broken(),
    big =
      ready &&
      !dud &&
      (won
        ? shows('mate')
        : forkEdit ||
          sacEdit ||
          (mv.captured &&
            shows(mv.captured === 'b' ? 'n' : mv.captured) &&
            (!rush || (loud && run.step === run.puz.line.length - 1)) &&
            lv > 0));
  hud();
  if (won && dud) {
    settle();
    sfx('impact', 0.5);
    await wait(900);
    if (my === gen) lasers(mine ? 'mate' : 'bored');
    return;
  }
  if (won) {
    lastMate = (n, drag) => edit({ drag, fen, mv, vs, mine, mate: true, words: wordsFor(won), n });
    prep(mv, won);
    if (!big) {
      if (vic) await nudge(g, vic, mv, drag, settle);
      else {
        settle();
        knock(mv);
      }
      if (my !== gen) return;
      sfx('impact', 0.6);
      if (run?.type === 'timed') later(nextMate, 500);
      else later(showEnd, 700);
      return;
    }
    g.classList.remove('drag');
    g.style.transform = tr(drag ? mv.to : mv.from);
    await wait(60);
    if (my !== gen) return;
    const p = lastMate(run?.type === 'timed' ? 5 : rush ? 10 : 32, drag);
    await wait(260);
    if (my !== gen) return;
    settle();
    await p;
    if (my === gen && run?.type === 'timed') nextMate();
    return;
  }
  if (big) {
    g.classList.remove('drag');
    g.style.transform = tr(drag ? mv.to : mv.from);
    await wait(60);
    if (my !== gen) return;
    const p = edit(shotOf({ drag, fen, mv, mine, lv, fork: forkEdit, sac: sacEdit }));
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
    knock(mv);
    await wait(150);
    if (my !== gen) return;
  }
  if (rush) {
    if (hit) onwards(mv);
    else if (mine) fail(mv);
    else {
      run.step++;
      run.at = game.fen();
      busy = hold = false;
      marks();
      hud();
    }
    return;
  }
  if (demo) return;
  const p = mv.captured;
  const why = dud && upset(mv, fork);
  if (why) {
    marks();
    await wait(450);
    if (my === gen) lasers(why);
    return;
  }
  if (fork) talk(mine ? 'forked' : 'fork');
  else if (p === 'q') talk(mine ? 'bigloss' : 'bigtake', { p });
  else if (sac) talk(mine ? 'sac' : 'gift');
  else if (mv.promotion && mine) talk('promo');
  else if (game.inCheck()) talk(mine ? 'checked' : 'check', { odds: 0.6 });
  else if (lv) talk(mine ? 'lose' : 'take', { odds: 0.75, p });
  else if (p) talk(mine ? 'lose' : 'take', { odds: 0.25, p });
  else if (mine && /[kq]/.test(mv.flags)) talk('castle');
  later(() => banter(mv), 350);
  picks = [null, 0];
  if (drawn()) {
    finish('draw', drawn(), null);
    return;
  }
  busy = hold = false;
  marks();
  hud();
  if (pre.length && game.turn() === me) {
    const p = pre[0],
      k = legal(p.from).find((m) => m.to === p.to);
    // can't be played any more, so neither can the ones after it
    if (!k) {
      pre = [];
      sel = null;
      marks();
      sfx('move3', 0.5, 0.7);
    } else {
      await wait(70);
      if (my !== gen || busy || pre[0] !== p) return;
      pre.shift();
      // it's standing there already
      dropped = auto = true;
      if (k.captured && !rush) earn('pre');
      play({ from: p.from, to: p.to, promotion: 'q' });
      return;
    }
  }
  if (game.turn() === me && sel && game.get(sel)?.color !== me) {
    sel = null;
    marks();
  }
  if (net?.on) pump();
  else if (game.turn() !== me) answer();
}
const drawn = () =>
  game.isStalemate()
    ? 'stalemate'
    : game.isInsufficientMaterial() && kind !== 'hill'
      ? 'not enough pieces left'
      : game.isThreefoldRepetition()
        ? 'same position three times'
        : game.isDrawByFiftyMoves()
          ? 'fifty moves, nothing happened'
          : '';
async function answer() {
  const my = gen,
    at = performance.now(),
    hurry = clock ? clamp(left[other(me)] / 30000, 0.12, 1) : 1;
  busy = true;
  hud();
  if (foe.fish) {
    const m = await deepThink(hurry);
    if (my !== gen || over) return;
    if (m) {
      await wait(Math.max(0, 500 - performance.now() + at));
      if (my === gen && !over) play(m);
      return;
    }
  }
  if (broken() && (theirs < -220 || game.history().length / 2 > fuse)) {
    await wait(900);
    if (my === gen && !over) lasers(theirs < -220 ? 'losing' : 'bored');
    return;
  }
  const level = foe.bait ? baitLevel() : foe.level,
    job = {
      fen: game.fen(),
      level,
      kind,
      count: checks(),
      ms: (level > 4 ? 1100 : 700) * hurry,
    },
    m = (level > 1 && (await think(job))) || beginner();
  await wait(Math.max(0, (450 + Math.random() * 600) * hurry - performance.now() + at));
  if (my === gen && !over) play({ from: m.from, to: m.to, promotion: m.promotion });
}
// the baby is Stockfish. it loads the first time someone picks him
let fish = null,
  doom = 0;
function wakeFish() {
  return (fish ??= new Promise((ok) => {
    let heard = null,
      lines = {};
    const w = new Worker('stockfish/stockfish-19-lite-single.js'),
      tell = (x) => w.postMessage(x);
    w.onerror = () => {
      heard?.(null);
      fish = null;
      ok(null);
    };
    w.onmessage = ({ data }) => {
      const l = String(data);
      if (l === 'readyok')
        ok((moves, fen, ms) => {
          lines = {};
          tell(`position fen ${fen} moves ${moves}`);
          tell('go movetime ' + ms);
          return new Promise((done) => (heard = done));
        });
      const m = !l.includes('bound') && l.match(/ multipv (\d+) score (mate|cp) (-?\d+) .* pv (\S+)/);
      if (m) {
        const n = +m[3],
          mate = m[2] === 'mate' ? n : 0;
        lines[m[1]] = { move: m[4], mate, cp: mate ? Math.sign(n) * (30000 - Math.abs(n) * 100) : n };
      }
      if (l.startsWith('bestmove')) heard?.({ move: l.split(' ')[1], lines: Object.values(lines) });
    };
    tell('uci');
    tell('setoption name MultiPV value 14');
    tell('setoption name Hash value 32');
    tell('isready');
  }));
}
// fastest mate first. without one, throw away as much as it can get away with and still be winning
function cruelest({ move, lines }) {
  const all = lines.sort((a, b) => b.cp - a.cp),
    top = all[0];
  let pick = { move, mate: 0 },
    most = -Infinity;
  for (const a of all) {
    const G = new Chess(game.fen()),
      mv = G.move({ from: a.move.slice(0, 2), to: a.move.slice(2, 4), promotion: a.move[4] }),
      sac = !G.isGameOver() && offers(G, mv),
      drop = top.cp - a.cp;
    if (
      top.mate > 0
        ? !(a.mate > 0 && a.mate <= top.mate + (sac ? 1 : 0))
        : sac
          ? !((a.cp >= 0 && drop <= 25) || (a.cp >= 200 && drop <= Math.max(25, top.cp * 0.6)))
          : drop > 12
    )
      continue;
    const fun =
      (top.mate > 0 ? -a.mate * 100 : a.cp / 10) + (sac ? 1000 + VAL[sac] * 20 : 0) + (G.inCheck() ? 8 : 0);
    if (fun > most) {
      most = fun;
      pick = a;
    }
  }
  return pick;
}
async function deepThink(hurry) {
  const my = gen,
    slow = setTimeout(() => my === gen && ($('msg').textContent = 'baby is waking up'), 1200),
    ask = await Promise.race([wakeFish(), wait(25000)]);
  clearTimeout(slow);
  if (!ask || my !== gen) return null;
  status();
  const h = game.history({ verbose: true }),
    first = h[0]?.before ?? game.fen(),
    ms = Math.round(clock ? clamp(1500 * hurry, 80, left[other(me)] / 12) : 1500),
    r = await Promise.race([ask(h.map((m) => m.lan).join(' '), first, ms), wait(ms + 9000)]);
  if (!r?.move || r.move === '(none)' || my !== gen) return null;
  const a = cruelest(r);
  if (a.mate > 0) {
    // counted after this move lands
    const news = !doom || a.mate - 1 < doom - 2;
    doom = a.mate - 1;
    if (doom && news) talk('matein');
    else mood();
  }
  return { from: a.move.slice(0, 2), to: a.move.slice(2, 4), promotion: a.move[4] };
}

// he can't lose, because the moment something goes wrong there are no pieces left to lose with
let fuse = 10;
function upset(mv, fork) {
  const n = game.history().length;
  if (drawn()) return 'draw';
  if (mv.color !== me || n < 3) return '';
  if (mv.captured && mv.captured !== 'p') return 'took';
  if (fork) return 'fork';
  if (game.inCheck()) return 'check';
  return mv.captured && Math.random() < 0.3 ? 'pawn' : '';
}
async function lasers(why) {
  const my = ++gen,
    alive = () => my === gen,
    G = $('gaze'),
    size = Math.min(innerWidth * 0.62, innerHeight * 0.36, 290),
    R = bd.getBoundingClientRect(),
    top = Math.max(6, R.top - size * 0.72),
    king = menOf(other(me)).find((p) => p.type === 'k').square;
  busy = hold = over = true;
  sel = null;
  pre = [];
  marks();
  clearInterval(typing);
  clearTimeout(hush);
  $('talk').textContent = $('sub').textContent = $('msg').textContent = '';
  bd.querySelectorAll('.say').forEach((e) => e.remove());
  stopMusic(0.2);
  body.add('hush');
  await wait(900);
  if (!alive()) return;
  const line = rnd(foe.why[why]);
  $('msg').textContent = line;
  await wait(700);
  if (!alive()) return;
  G.innerHTML = face(foe.id, 'mad');
  G.style.cssText = `width:${size}px;height:${size}px;left:${R.left + R.width / 2 - size / 2}px;top:${top}px`;
  G.hidden = false;
  await wait(calm ? 300 : 1900);
  if (!alive()) return;
  // sweep back and forth down the board
  const spot = (s) => {
      const [x, y] = xy(s);
      return { x: R.left + ((x + 0.5) * R.width) / 8, y: R.top + ((y + 0.5) * R.height) / 8, row: y, col: x };
    },
    path = Object.keys(pcs)
      .filter((s) => s !== king)
      .map((s) => ({ s, ...spot(s) }))
      .sort((a, b) => a.row - b.row || (a.row % 2 ? b.col - a.col : a.col - b.col)),
    ms = 900 + path.length * 85,
    from = [0.4, 0.6].map((k) => ({ x: R.left + R.width / 2 - size / 2 + size * k, y: top + size * 0.414 }));
  let hit = 0;
  sfx('impact', 0.7, 0.55);
  if (path.length)
    await onWipe(
      ms,
      (u, w, h, d) => {
        if (!alive()) return;
        const at = u * path.length,
          i = Math.min(path.length - 1, at | 0),
          a = path[Math.max(0, i - 1)],
          b = path[i],
          k = ease(clamp((at - i) * 1.5)),
          tx = mix(a.x, b.x, k) * d,
          ty = mix(a.y, b.y, k) * d;
        while (hit <= i && at - hit > 0.55) burn(path[hit++].s);
        wx.clearRect(0, 0, w, h);
        wx.save();
        wx.globalCompositeOperation = 'lighter';
        wx.lineCap = 'round';
        for (const e of from)
          for (const [wd, col] of [
            [34, '#ff001a22'],
            [17, '#ff0a2266'],
            [8, '#ff2a3c'],
            [3, '#ffffff'],
          ]) {
            wx.strokeStyle = col;
            wx.lineWidth = wd * d * (0.9 + 0.1 * Math.sin(u * ms * 0.05 + wd));
            wx.beginPath();
            wx.moveTo(e.x * d, e.y * d);
            wx.lineTo(tx, ty);
            wx.stroke();
          }
        const q = wx.createRadialGradient(tx, ty, 0, tx, ty, 62 * d);
        q.addColorStop(0, '#fff');
        q.addColorStop(0.18, '#ff5a64cc');
        q.addColorStop(1, '#ff001a00');
        wx.fillStyle = q;
        wx.fillRect(tx - 62 * d, ty - 62 * d, 124 * d, 124 * d);
        wx.restore();
      },
      32,
    );
  if (!alive()) return;
  while (hit < path.length) burn(path[hit++].s);
  wipe.hidden = true;
  // nothing. just him and an empty board
  $('msg').textContent = '';
  await wait(1100);
  if (!alive()) return;
  G.innerHTML = face(foe.id, 'calm');
  await wait(1900);
  if (!alive()) return;
  G.classList.add('bye');
  await wait(450);
  if (!alive()) return;
  G.hidden = true;
  G.classList.remove('bye');
  gone(line, why);
}
function burn(s) {
  const e = pcs[s];
  if (!e) return;
  delete pcs[s];
  const m = el('scorch', s);
  m.style.transform = `${tr(s)} rotate(${(hash(s) % 40) - 20}deg)`;
  bd.prepend(m);
  sfx('take', 0.22, 0.5 + Math.random() * 0.25);
  e.animate(
    [
      { filter: 'brightness(1)', opacity: 1, transform: tr(s) },
      {
        filter: 'brightness(0) drop-shadow(0 0 6px #ff2a33)',
        opacity: 1,
        transform: tr(s) + ' scale(1.08)',
        offset: 0.25,
      },
      {
        filter: 'brightness(0) blur(1px)',
        opacity: 0,
        transform: tr(s) + ' translateY(30%) scale(1.3, 0.1)',
      },
    ],
    { duration: 420, fill: 'forwards' },
  )
    .finished.catch(() => {})
    .then(() => e.remove());
}
function gone(line, why) {
  earn('glitch');
  if (why === 'mate') earn('glitchmate');
  const note = record(other(me));
  endCard('you lost', line, note, 'again', { review: !!lastTape });
  faces();
  $('msg').textContent = 'you lost';
  lastWords('win');
  showEnd();
}
addEventListener('load', () => {
  for (const m of ['happy', 'mad', 'shock']) new Image().src = `./pl-${m}.webp`;
});
// things flicker while you play him
setInterval(() => {
  if (!broken() || over || calm || E || document.hidden || Math.random() < 0.45) return;
  const all = Object.values(pcs),
    p = rnd(all);
  if (!p || p.classList.contains('drag')) return;
  const was = p.className,
    kind_ = was.match(/ [wb][pnbrqk]/)[0];
  p.className = was.replace(kind_, ' ' + rnd(['w', 'b']) + rnd([...'pnbrq']));
  p.animate([{ translate: '0 0' }, { translate: '14% 0' }, { translate: '-9% 3%' }, { translate: '0 0' }], {
    duration: 130,
    easing: 'steps(3)',
  });
  setTimeout(() => {
    if (p.className.includes(' up') || p.isConnected)
      p.className = p.className.replace(/ [wb][pnbrqk]/, kind_);
  }, 130);
  if (Math.random() < 0.4) [0, 45, 90].forEach((t) => setTimeout(() => sfx('move1', 0.12, 1.9), t));
}, 1700);
// plays like a clown until he's losing, then suddenly he's good. some games he just lets you have it
let locked = false,
  gift = false;
function baitLevel() {
  const was = locked;
  const late = game.history().length > 50;
  locked = !gift && (locked ? late || theirs < 250 : theirs < -320 || (late && theirs < 500));
  if (locked !== was) talk(locked ? 'lockin' : 'chill');
  return locked ? 5 : theirs > 900 && !gift ? 4 : Math.random() < 0.5 ? 2 : 1;
}
function beginner() {
  const ms = game.moves({ verbose: true });
  if (Math.random() < 0.28) return rnd(ms);
  let best = null,
    bs = -99;
  for (const m of ms) {
    let s = Math.random() * 2.6 + (m.captured ? VAL[m.captured] : 0) + (m.promotion === 'q' ? 7 : 0);
    if ('de'.includes(m.to[0]) && '45'.includes(m.to[1])) s += kind === 'hill' && m.piece === 'k' ? 20 : 0.5;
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

// game over
const later = (f, ms) => {
  const my = gen;
  wait(ms).then(() => my === gen && f());
};
function lastWords(k) {
  const l = k && talk(k);
  $('bye').hidden = !l;
  if (!l) return;
  $('bye').style.setProperty('--c', foe.colour);
  $('bye').innerHTML = `<i>${face(foe.id, k === 'win' ? 'happy' : k === 'loss' ? 'mad' : 'calm')}</i>`;
  $('bye').append(Object.assign(document.createElement('q'), { textContent: l }));
}
function endCard(title, text, note, again, extra = {}) {
  $('eh').textContent = title;
  $('ep').textContent = text;
  $('rank').textContent = note;
  $('again').textContent = again;
  $('again').hidden = !again;
  $('replay').hidden = !extra.edit || !ready;
  $('clip').hidden = !extra.edit || !canRec;
  $('rev').hidden = !extra.review;
  $('bye').hidden = true;
}
const broken = () => !!foe.glitch && !net?.on && !rush && !rv && !demo && !menu;
const moveCount = () => Math.ceil(game.history().length / 2);
function prep(mv, won) {
  const win = mv.color === me;
  over = true;
  if (rush) {
    solved(mv);
    return;
  }
  const title = {
    mate: win ? 'checkmate' : foe.fish && !net?.on ? 'mated by a baby' : 'mated',
    hill: win ? 'king of the hill' : 'they took the hill',
    three: win ? 'three checks' : 'checked three times',
  }[won];
  const note = record(mv.color);
  endCard(title, `${mv.san}, ${moveCount()} moves`, note, net?.on ? 'rematch' : 'again', {
    edit: 1,
    review: !!lastTape,
  });
  hud();
  $('msg').textContent = title;
  $('sub').textContent = '';
  lastWords(win ? 'loss' : 'win');
}
function finish(title, text, winner) {
  if (E) {
    const e = E;
    E = null;
    body.remove('edit', 'cine');
    say('');
    stopMusic(0.5);
    e.res();
  }
  gen++;
  over = busy = true;
  sel = null;
  pre = [];
  $('promo').hidden = true;
  sync();
  const note = winner === undefined ? '' : record(winner);
  endCard(title, text, note, net?.on ? 'rematch' : 'again', { review: !!lastTape });
  hud();
  $('msg').textContent = title;
  $('sub').textContent = text;
  lastWords(!winner ? (winner === null ? 'draw' : '') : winner === me ? 'loss' : 'win');
  showEnd();
}
function showEnd() {
  if (over && !menu && !rv) $('end').hidden = false;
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
          ? o.song || mateSong()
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
      words: o.mate ? o.words : lv < 2 ? [] : o.lines.split('|'),
    };
    E.from = creep(E, 1e3, bars * 4, bars < 2);
    for (const q of [pa.k, pv.k]) {
      tint(q, '#ff1626', 90);
      tint(q, '#ffffff');
    }
    for (const c of ['#ff1020', '#e50d1c', '#f5101f', '#000000', '#d10a18', '#08000a']) tint(pa.k, c);
    prep3(E);
    track(cue, L);
    if (o.mate && Object.values(WORDS).includes(o.words)) E.say = 'm';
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
  if (!rec) tearOff(e);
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
  if (e.say === 'm') {
    const now = t < -WORD.m ? '' : t < -1.5 ? 'it’s over' : t < -0.62 ? '' : 'you got';
    if (now !== (e.line || '')) say((e.line = now), 'lo');
  }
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
  // "mate" again every eight beats
  if (e.say === 'm') {
    const next = Math.floor(b / 8) * 8 + 8,
      wait_ = next * e.beat - t;
    if (next < e.n && e.next !== next && wait_ < 0.4) {
      e.next = next;
      mateAgain(wait_, next + 8 >= e.n && e.n > 16);
    }
  }
  if (b !== e.k) {
    e.k = b;
    if (e.mate) {
      // the voice says "mate" on the drop
      if (e.say === 'm') {
        if (b % 8 === 0) say(w[1], 'r');
        else if (b === 3 || (b > 8 && b % 8 === 2)) say('');
      } else if (b === 0) say(w[0], 'lo');
      else if (b === 2) say(w[1], 'r');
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

// mate in one: streaks, against the clock, daily
const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
const today = () => {
  const d = new Date();
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 31)) / 864e5);
};
// same seed, same boards, and they get harder as you go
const SETS = {
  m1: { name: 'mate in one', ask: ' mates in one', one: 'mate', title: 'checkmate' },
  m2: { name: 'mate in two', ask: ' mates in two', one: 'mate in two', title: 'checkmate' },
  fork: { name: 'forks', ask: ' has a fork', one: 'fork', title: 'forked' },
  pin: { name: 'pins', ask: ' has a pin', one: 'pin', title: 'pinned' },
  win: { name: 'win a piece', ask: ' wins a piece', one: 'won piece', title: 'got it' },
  mix: { name: 'mixed', ask: ' to move', one: 'puzzle', title: 'got it' },
};
const plural = (n, set) =>
  n + ' ' + (n === 1 ? SETS[set].one : set === 'm2' ? 'mates in two' : SETS[set].one + 's');
let tactics = {},
  mixed = null;
function pool(set) {
  if (set === 'mix')
    return (mixed ||= Object.values({ m1: mates, ...tactics })
      .flatMap((P) => P.map((z, i) => [i / P.length, z]))
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]));
  return tactics[set]?.length ? tactics[set] : mates;
}
function boardAt(seed, i, P) {
  const step = Math.max(1, Math.floor(P.length / 50)),
    far = i >= Math.min(50, P.length),
    from = far ? Math.floor(P.length / 2) : i * step;
  return P[from + (hash(seed + ':' + i) % (far ? P.length - from : step))];
}
const dailyAt = (i) => boardAt('day' + today(), [2, 16, 36][i], mates);
const QUEEN = '♛',
  MISS = '✕';
const daySaved = () => {
  const d = saved('day', null);
  return d?.day === today() ? d : { day: today(), rows: [], now: '' };
};
const site = () => location.href.split(/[?#]/)[0];

function startRun(type, o = {}) {
  run = {
    type,
    set: type === 'daily' || !SETS[o.set] ? 'm1' : o.set,
    step: 0,
    seed: o.seed || Math.random().toString(36).slice(2, 7).padEnd(5, 'x'),
    beat: o.beat,
    secs: o.secs,
    left: type === 'timed' ? o.secs * 1000 : 0,
    n: 0,
    got: 0,
    again: o.again,
    day: type === 'daily' ? (o.again ? { rows: [], now: '' } : daySaved()) : null,
    sub() {
      if (type === 'daily')
        return `board ${Math.min(3, this.day.rows.length + 1)} of 3, ${3 - this.day.now.length} ${this.day.now.length === 2 ? 'try' : 'tries'} left`;
      const goal = this.beat ? `, ${this.beat} to beat` : '';
      return (this.got ? (type === 'timed' ? this.got + ' so far' : tally(this.got)) : 'find it') + goal;
    },
  };
  nextMate();
}
function nextMate() {
  const keep = run;
  audioOn();
  reset();
  run = keep;
  rush = true;
  kind = 'normal';
  if (run.type === 'daily' && run.day.rows.length > 2) {
    dayCard();
    return;
  }
  run.puz = run.type === 'daily' ? dailyAt(run.day.rows.length) : boardAt(run.seed, run.n++, pool(run.set));
  run.step = 0;
  run.at = run.puz.fen;
  game = new Chess(run.puz.fen);
  me = game.turn();
  enter(
    run.type === 'daily'
      ? 'daily mate'
      : run.set === 'm1'
        ? { streak: 'mate streak', timed: 'mate rush' }[run.type]
        : SETS[run.set].name,
  );
}
function solved(mv) {
  run.got++;
  into('sets', run.puz.line ? run.puz.k : 'm1');
  if (run.type === 'timed') did.n.rush = Math.max(did.n.rush || 0, run.got);
  if (run.beat && run.got === run.beat + 1) earn('dare');
  if (run.type === 'daily') {
    run.day.rows.push(run.day.now + QUEEN);
    run.day.now = '';
    keepDay();
    endCard('checkmate', mv.san, '', run.day.rows.length > 2 ? 'see your result' : 'next board', { edit: 1 });
  } else {
    const top = saved('tops', {});
    if (run.type === 'streak' && run.got > (top[run.set] || 0))
      store.set('tops', JSON.stringify({ ...top, [run.set]: run.got }));
    if (run.type === 'streak' && run.got > best) {
      best = run.got;
      store.set('best', best);
      const st = STYLES.find((s) => s.need === best);
      if (st) hooray(st);
    }
    endCard(
      run.puz.line && !game.isCheckmate() ? SETS[run.puz.k].title : 'checkmate',
      mv.san,
      tally(run.got),
      'next one',
      { edit: game.isCheckmate() },
    );
  }
  countUp();
  hud();
  $('msg').textContent = $('eh').textContent;
}
// got something new. waits for the edit to finish so it isn't missed
const popups = [],
  HEAD = $('gPic').innerHTML;
let popping = false;
// nothing big gets in the way while you're playing
const free = () => menu || !$('end').hidden || (over && !rush && !rv);
function popup(p) {
  popups.push(p);
  if (!popping) popNext();
}
async function popNext() {
  popping = true;
  const box = $('got');
  await wait(300);
  while (popups.length) {
    while (E || cutting || introing || rec) await wait(150);
    await wait(box.hidden ? 450 : 0);
    if (E || cutting) continue;
    // a pile of them at once becomes one
    const pile = popups.filter((p) => p.deed);
    if (pile.length > 3) {
      for (const p of pile) popups.splice(popups.indexOf(p), 1);
      popups.unshift({
        name: pile.length + ' achievements',
        what: pile.map((p) => p.name).join(', '),
        sum: pile.reduce((n, p) => n + p.sum, 0),
        deed: true,
      });
    }
    let at = 0;
    if (!free()) at = popups.findIndex((p) => p.deed);
    if (at < 0) {
      await wait(400);
      continue;
    }
    const [p] = popups.splice(at, 1),
      slim = !free();
    box.style.setProperty('--c', p.c || redNow());
    $('gPic').innerHTML = p.pic || HEAD;
    $('gName').textContent = p.name;
    $('gWhat').textContent = p.what;
    $('gUse').textContent = p.use ? 'use it' : 'see all';
    $('gUse').hidden = slim;
    $('gX').hidden = slim;
    box.classList.toggle('slim', slim);
    box.classList.toggle('trophy', !!p.deed);
    box.classList.remove('out');
    box.hidden = false;
    sfx('promo', 1);
    sfx('impact', 0.35, 1.2);
    await new Promise((done) => {
      let t = setTimeout(done, p.use ? (popups.length ? 6500 : 10000) : popups.length ? 3200 : 4500);
      const soon = (ms) => {
        clearTimeout(t);
        t = setTimeout(done, ms);
      };
      $('gUse').onclick = () => {
        if (!p.use) {
          trophies();
          soon(0);
          return;
        }
        p.use();
        $('gUse').textContent = 'it’s on';
        sfx('impact', 0.4);
        soon(900);
      };
      $('gX').onclick = () => soon(0);
      // started the next one already
      if (!slim)
        (async () => {
          while (!box.classList.contains('out')) {
            if (!free()) return soon(0);
            await wait(150);
          }
        })();
    });
    box.classList.add('out');
    await wait(calm ? 0 : 220);
    box.hidden = true;
  }
  popping = false;
}
const wearColour = (st) => () => {
  store.set('style', st.id);
  dress();
  looks();
  backdrop();
};
function hooray(st) {
  const next = STYLES.find((x) => x.need > best);
  popup({
    c: st.colour,
    name: st.name + ' unlocked',
    what: next
      ? `new colour. next one at ${next.need} in a row`
      : 'that’s all the streak ones. you’re cooked',
    use: wearColour(st),
  });
}
const uci = (m) => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
const answerOf = () =>
  run.puz.line
    ? new Chess(run.at).move(uci(run.puz.line[run.step - (run.step % 2)])).san
    : run.puz.mate.replace('#', '');
const answerWas = () => (run.puz.line ? 'it was ' + answerOf() : answerOf() + ' was mate');
// right move, now see what they do about it
async function onwards(mv) {
  const my = gen,
    P = run.puz;
  run.step++;
  if (run.step >= P.line.length) {
    over = true;
    sfx('impact', 0.4);
    solved(mv);
    if (run.type === 'timed') later(nextMate, 450);
    else later(showEnd, 500);
    return;
  }
  hud();
  await wait(run.type === 'timed' ? 220 : 420);
  if (my === gen) play(uci(P.line[run.step]));
}
function fail(mv) {
  sfx('impact', 0.5, 0.8);
  if (run.type === 'timed') {
    run.left = Math.max(1, run.left - 5000);
    over = true;
    hud();
    $('msg').textContent = 'no, it was ' + answerOf();
    $('sub').textContent = '5 seconds gone';
    later(nextMate, 900);
    return;
  }
  over = busy = true;
  if (run.type === 'daily') {
    run.day.now += MISS;
    const out = run.day.now.length > 2;
    if (out) {
      run.day.rows.push(run.day.now);
      run.day.now = '';
    }
    keepDay();
    if (!out) {
      $('msg').textContent = 'not mate';
      $('sub').textContent = run.sub();
      later(nextMate, 900);
      return;
    }
    endCard(
      answerWas(),
      'you played ' + mv.san,
      '',
      run.day.rows.length > 2 ? 'see your result' : 'next board',
    );
  } else endCard(answerWas(), 'you played ' + mv.san, runNote(), 'try again');
  hud();
  $('msg').textContent = run.puz.line ? 'nope' : 'not mate';
  $('sub').textContent = '';
  later(showEnd, 450);
}
const runNote = () =>
  (run.type === 'timed' ? `${run.got} in ${run.secs / 60} min` : tally(run.got)) +
  (run.beat
    ? run.got > run.beat
      ? '\nyou beat them'
      : run.got === run.beat
        ? '\nthat’s a tie'
        : `\n${run.beat} was the one to beat`
    : '');
function endRun() {
  gen++;
  over = busy = true;
  run.left = 0;
  sel = null;
  $('promo').hidden = true;
  marks();
  hud();
  endCard('time', run.got ? '' : 'it was ' + answerOf(), runNote(), 'again');
  $('msg').textContent = 'time';
  $('sub').textContent = '';
  showEnd();
}
function keepDay() {
  if (run.again) return;
  store.set('day', JSON.stringify({ day: today(), rows: run.day.rows, now: run.day.now }));
  if (run.day.rows.length < 3) return;
  if (run.day.rows.every((x) => x === QUEEN)) earn('day');
  const d = saved('days', { last: 0, n: 0 });
  if (d.last !== today())
    store.set('days', JSON.stringify({ last: today(), n: d.last === today() - 1 ? d.n + 1 : 1 }));
}
function dayCard() {
  const d = run?.type === 'daily' ? run.day : daySaved(),
    n = saved('days', { n: 0 }).n,
    hits = d.rows.filter((r) => r.endsWith(QUEEN)).length;
  over = true;
  endCard(
    hits === 3 ? 'all three' : hits + ' of 3',
    d.rows.join('\n'),
    n > 1 ? n + ' days in a row' : 'new boards tomorrow',
    '',
  );
  $('end').hidden = false;
}
function shareText() {
  if (rush && run.type === 'daily')
    return `phonkmate daily ${today()}\n${run.day.rows.join('\n')}\n${site()}`;
  if (rush) {
    const link = `${site()}#c-${run.seed}-${run.got}${run.secs ? '-' + run.secs : ''}${run.set === 'm1' ? '' : '-' + run.set}`;
    return run.type === 'timed'
      ? `${plural(run.got, run.set)} in ${run.secs / 60} min on phonkmate. same boards for you: ${link}`
      : `${plural(run.got, run.set)} in a row on phonkmate. same boards for you: ${link}`;
  }
  if (menu) {
    const d = daySaved();
    return `phonkmate daily ${today()}\n${d.rows.join('\n')}\n${site()}`;
  }
  const r = wonBy === me ? 'beat' : wonBy ? 'lost to' : 'drew with';
  return `${r} ${net?.on ? 'a friend' : foe.fish ? 'a baby' : foe.name} in ${moveCount()} moves on phonkmate. ${site()}`;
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
  if (past !== null) return comeBack();
  if (!s || over || menu || (rush && busy) || (net?.on && !net.conn?.open)) return;
  audioOn();
  if (early()) {
    if (sel && s !== sel && reach(sel).includes(s)) {
      pre.push({ from: sel, to: s });
      sel = null;
      sfx('move2', 0.4, 1.25);
    } else {
      const own = ahead()[s]?.color === me;
      // tapping nothing calls them all off
      if (!own && !sel) pre = [];
      sel = own && sel !== s ? s : null;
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
  auto = false,
  pre = []; // moves lined up for later, in order
function ahead() {
  const at = {};
  for (const [s, e] of Object.entries(pcs)) {
    const p = game.get(s);
    if (p) at[s] = { type: p.type, color: p.color, e };
  }
  for (const m of pre) {
    const p = at[m.from];
    if (p?.color !== me) break;
    delete at[m.from];
    at[m.to] = p;
    if (p.type === 'p' && '18'.includes(m.to[1])) p.type = 'q';
    if (p.type === 'k' && m.from[0] === 'e' && 'cg'.includes(m.to[0]) && m.from[1] === m.to[1]) {
      const a = (m.to[0] === 'g' ? 'h' : 'a') + m.to[1],
        R = at[a];
      if (R?.type === 'r' && R.color === me) {
        delete at[a];
        at[(m.to[0] === 'g' ? 'f' : 'd') + m.to[1]] = R;
      }
    }
  }
  return at;
}
// put the pieces where the lined up moves leave them
function lineUp() {
  const at = pre.length ? ahead() : null,
    where = new Map(at && Object.entries(at).map(([s, p]) => [p.e, [s, p.type]]));
  for (const [s, e] of Object.entries(pcs)) {
    const p = game.get(s);
    if (!p) continue;
    const [to, type] = at ? where.get(e) || [] : [s, p.type],
      away = !!to && to !== s;
    e.classList.toggle('ate', !to);
    if (e.classList.contains('drag')) continue;
    if (away || e.dataset.away) {
      e.style.transform = tr(to || s);
      for (const t of 'pnbrqk') e.classList.toggle(p.color + t, t === (type || p.type));
      if (away) e.dataset.away = 1;
      else delete e.dataset.away;
    }
  }
}
function reach(s) {
  const p = ahead()[s],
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
// looking back at earlier moves. it's its own layer, so the game underneath never notices
let past = null,
  tabbed = false,
  wasSaying = [];
function lookBack(i, slide = true) {
  const h = game.history({ verbose: true }),
    was = past ?? h.length;
  i = clamp(i, 0, h.length);
  if (i === was) return;
  if (i === h.length) {
    comeBack();
    sfx('move1', 0.45);
    return;
  }
  if (past === null) wasSaying = [$('msg').textContent, $('sub').textContent];
  past = i;
  sel = null;
  marks();
  $('past')?.remove();
  const o = el('');
  o.id = 'past';
  o.style.transform = 'none';
  bd.classList.add('back');
  const put_ = (c, s) => {
      const e = el(c, s);
      o.append(e);
      return e;
    },
    last = h[i - 1],
    men = {};
  if (last) for (const s of [last.from, last.to]) put_('hl', s);
  const g = new Chess(h[i] ? h[i].before : h[i - 1].after);
  for (const p of g.board().flat()) if (p) men[p.square] = put_('pc ' + p.color + p.type, p.square);
  // one step at a time slides, longer jumps just cut
  const m = i === was + 1 ? h[i - 1] : i === was - 1 ? h[i] : null;
  if (m) {
    const [a, b] = i > was ? [m.from, m.to] : [m.to, m.from];
    if (slide && !calm)
      men[b]?.animate([{ transform: tr(a) }, { transform: tr(b) }], { duration: 130, easing: 'ease-out' });
    sfx(m.captured ? 'take' : rnd(['move1', 'move2', 'move3']), 0.55);
  }
  whereAmI();
  $('msg').textContent = i ? `${Math.ceil(i / 2)}${i % 2 ? '.' : '...'} ${h[i - 1].san}` : 'the start';
  $('sub').textContent = 'tap the board to go back to the game';
}
function comeBack() {
  if (past === null) return;
  past = null;
  $('past')?.remove();
  bd.classList.remove('back');
  marks();
  hud();
  if (over) [$('msg').textContent, $('sub').textContent] = wasSaying;
}
function whereAmI() {
  const L = [...$('moves').children].filter((e, i) => i % 3 && e.textContent),
    i = (past ?? L.length) - 1;
  L.forEach((e, k) => {
    e.classList.toggle('l', k === i);
    e.classList.toggle('now', past !== null && k === i);
  });
  L[Math.max(i, 0)]?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
const canLook = () =>
  !menu &&
  !rv &&
  !demo &&
  !E &&
  !cutting &&
  !dn &&
  !nib &&
  !body.contains('hush') &&
  game.history().length > 0;
$('moves').onclick = (e) => {
  const i = [...$('moves').children].filter((x, k) => k % 3).indexOf(e.target.closest('span'));
  if (i < 0 || !e.target.textContent || !canLook()) return;
  audioOn();
  lookBack(i + 1);
};
// arrows walk the board only for people who got to it with the keyboard
addEventListener('keydown', (e) => (tabbed = e.key === 'Tab' || (tabbed && e.key.length > 1)), true);
addEventListener('pointerdown', () => (tabbed = false), true);
bd.addEventListener('focus', () => (bd.dataset.keys = tabbed ? 1 : ''));
bd.addEventListener('pointerdown', () => (bd.dataset.keys = ''), true);
// thinking out loud: arrows and marked squares. nobody else sees them
const SVG = 'http://www.w3.org/2000/svg',
  layer = (id) => {
    const o = document.createElementNS(SVG, 'svg');
    o.id = id;
    o.setAttribute('viewBox', '0 0 8 8');
    o.setAttribute('aria-hidden', 'true');
    return o;
  },
  under = layer('locks'),
  above = layer('blades'),
  tags = layer('nums');
let inked = [], // { a, b } is an arrow, { a } a marked square
  nib = null,
  penOn = false;
const dot = (p) => p.map((n) => n.toFixed(3)).join(' '),
  poly = (P) => 'M' + P.map(dot).join('L') + 'Z';
// a blade that starts as a point, gets wide and ends in a barbed head. knights go round the corner
function blade(a, b) {
  const A = ctr(a),
    B = ctr(b),
    dx = B.x - A.x,
    dy = B.y - A.y,
    hop = Math.abs(dx * dy) === 2,
    K = hop ? (Math.abs(dx) > Math.abs(dy) ? { x: B.x, y: A.y } : { x: A.x, y: B.y }) : null,
    last = K || A,
    len = Math.hypot(B.x - last.x, B.y - last.y),
    u = { x: (B.x - last.x) / len, y: (B.y - last.y) / len },
    gap = !K && len < 1.5 ? 0.2 : 0.3,
    // stops short so the piece it lands on still shows
    at = (d, w) => [B.x - u.x * (d + gap) - u.y * w, B.y - u.y * (d + gap) + u.x * w],
    left = [at(0.3, 0.09), at(0.47, 0.3), at(0.33, 0.19), at(0, 0)],
    right = [at(0.4, -0.26), at(0.3, -0.16), at(0.27, -0.08)];
  let L, R, mid;
  const l = len - gap;
  if (K) {
    const l0 = Math.hypot(K.x - A.x, K.y - A.y),
      v = { x: (K.x - A.x) / l0, y: (K.y - A.y) / l0 },
      turn = Math.sign(v.x * u.y - v.y * u.x),
      pt = (d, k) => [A.x + v.x * d - v.y * k, A.y + v.y * d + v.x * k],
      c = (k) => [K.x - v.y * k - turn * v.x * k, K.y + v.x * k - turn * v.y * k];
    L = [pt(0.2, 0), pt(l0 * 0.5, 0.04), pt(l0 * 0.5 + 0.07, 0.075), c(0.075)];
    R = [c(-0.075), pt(l0 * 0.68, -0.07), pt(l0 * 0.62, -0.04)];
    mid = [pt(0, 0), [K.x, K.y], at(0, 0)];
  } else {
    // torn a bit on both sides
    L = [at(l - 0.2, 0), at(l * 0.62 + 0.05, 0.05), at(l * 0.62 - 0.04, 0.08)];
    R = [at(l * 0.42 + 0.1, -0.075), at(l * 0.42 + 0.2, -0.04)];
    if (l < 1.3) {
      L.length = 1;
      R = [];
    }
    mid = [at(l, 0), at(0, 0)];
  }
  return {
    d: poly([...L, ...left, ...right, ...R]),
    edge: poly([L[0], ...(K ? [[K.x, K.y]] : []), at(0, 0), ...right, ...R]),
    mid: 'M' + mid.map(dot).join('L'),
    tip: at(0, 0),
    u,
  };
}
let inkId = 0;
// the number sits where the arrow starts. that piece has left anyway
function spotFor(sq, to) {
  const A = ctr(sq),
    B = ctr(to),
    l = Math.hypot(B.x - A.x, B.y - A.y);
  return [A.x - ((B.x - A.x) / l) * 0.14, A.y - ((B.y - A.y) / l) * 0.14];
}
function bladeArt(m, { live, fresh, n, them }) {
  const { d, edge, mid, tip, u } = blade(m.a, m.b),
    id = 'ink' + ++inkId,
    corner = n && spotFor(m.a, m.b),
    path = (c, D = d) => `<path class="${c}" d="${D}"/>`;
  let o = path('sh') + path('cy') + path('rd') + path('ol') + path('bo') + path('ed', edge);
  o += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path class="fl" pathLength="1" d="${mid}"/></g>`;
  // numbers go on top of every arrow
  const no = n
    ? `<g class="no${them ? ' them' : ''}" transform="translate(${dot(corner)}) scale(0.95)"><path d="M-.19-.21 .23-.24 .18.21-.24.18Z"/><text y=".14">${n}</text></g>`
    : '';
  if (fresh) {
    let q = '';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + rs(i + tip[0]) * 0.5,
        l = 0.5 + rs(i * 3 + tip[1]) * 0.45,
        p = (k, w) => [Math.cos(a + w) * k, Math.sin(a + w) * k];
      q += poly([p(0.3, 0.1), p(l, 0), p(0.3, -0.1)]);
    }
    o += `<g transform="translate(${dot(tip)})"><path class="hit" d="${q}"/></g>`;
  }
  return [
    `<g class="ar${live ? ' live' : ''}${fresh ? ' new' : ''}${them ? ' them' : ''}" style="--x:${(-u.x).toFixed(2)};--y:${(-u.y).toFixed(2)}">${o}</g>`,
    no,
  ];
}
function lockArt(m, fresh) {
  const { x, y } = ctr(m.a);
  let c = '';
  for (let i = 0; i < 4; i++)
    c += `<path transform="rotate(${i * 90})" d="M-.49-.49 -.1-.47 -.16-.36 -.37-.37 -.36-.14 -.47-.08Z"/>`;
  return `<g transform="translate(${dot([x, y])})"><g class="lk${fresh ? ' new' : ''}"><path class="tx" d="M-.5-.5H.5V.5H-.5Z"/><path class="cut" d="M-.5.18 .18-.5H.42L-.5.42ZM-.22.5 .5-.22V.02L.02.5Z"/><g class="co4">${c}</g></g></g>`;
}
// follow the arrows as if they were played, one side after the other
function playOut() {
  const g = new Chess(game.fen()),
    line = [];
  for (const m of inked) {
    if (!m.b) continue;
    const p = g.get(m.a);
    if (!p) continue;
    try {
      if (!line.length && p.color !== g.turn()) {
        const f = g.fen().split(' ');
        f[1] = p.color;
        f[3] = '-';
        g.load(f.join(' '));
      }
      line.push({ m, mv: g.move({ from: m.a, to: m.b, promotion: 'q' }) });
    } catch {}
  }
  return { line, g };
}
function inkUp(fresh) {
  if (!above.isConnected) bd.append(under, above, tags);
  bd.querySelectorAll('.gh').forEach((e) => e.remove());
  for (const p of Object.values(pcs)) p.classList.remove('went');
  const { line, g } = playOut(),
    first = inked.find((m) => m.b);
  if (line.length) {
    for (const [s, e] of Object.entries(pcs)) {
      const p = g.get(s);
      if (!p || !e.classList.contains(p.color + p.type)) e.classList.add('went');
    }
    for (const row of g.board())
      for (const p of row)
        if (p && !pcs[p.square]?.classList.contains(p.color + p.type)) el('gh ' + p.color + p.type, p.square);
  }
  under.innerHTML = inked
    .filter((m) => !m.b)
    .map((m) => lockArt(m, m === fresh))
    .join('');
  const art = (m, live) => {
    const i = line.findIndex((x) => x.m === m),
      c = i < 0 ? game.get(m.a)?.color : line[i].mv.color;
    return bladeArt(m, {
      live,
      fresh: m === fresh,
      n: line.length > 1 && i >= 0 ? i + 1 : 0,
      them: c === other(me),
    });
  };
  const drawn = inked.filter((m) => m.b).map((m) => art(m));
  if (nib?.b && nib.b !== nib.a) drawn.push(art({ a: nib.a, b: nib.b }, true));
  above.innerHTML = drawn.map((d) => d[0]).join('');
  tags.innerHTML = drawn.map((d) => d[1]).join('');
  $('think').innerHTML =
    line.length > 1
      ? line
          .map((x, i) => `<b class="${x.mv.color === me ? '' : 'them'}"><i>${i + 1}</i>${x.mv.san}</b>`)
          .join('')
      : '';
  $('app').classList.toggle('thinking', line.length > 1 && !!first);
}
function wipeInk(quiet) {
  nib = null;
  if (!inked.length && !quiet) return;
  inked = [];
  inkUp();
}
// if they play what you drew, the rest of the plan stays
function inkPlayed(mv) {
  nib = null;
  if (!inked.length) return;
  const i = inked.findIndex((m) => m.b);
  if (i >= 0 && inked[i].a === mv.from && inked[i].b === mv.to) inked.splice(i, 1);
  else inked = [];
  later(() => inkUp(), 0);
}
function inkDone(a, b) {
  const old = inked.findIndex((m) => m.a === a && (m.b || '') === b),
    m = b ? { a, b } : { a };
  if (old >= 0) inked.splice(old, 1);
  else inked.push(m);
  inkUp(old < 0 && m);
  if (old >= 0) sfx('move3', 0.35, 1.5);
  else if (b) {
    sfx('take', 0.5, 1.35);
    sfx('move2', 0.5, 0.8);
  } else sfx('check', 0.45, 1.3);
}
const canInk = () => past === null && !menu && !demo && !E && !cutting;
function setPen(on) {
  penOn = on;
  for (const b of document.querySelectorAll('.pen')) {
    b.classList.toggle('hot', on);
    b.setAttribute('aria-pressed', on);
  }
  bd.classList.toggle('inking', on);
}
for (const b of document.querySelectorAll('.pen'))
  b.onclick = () => {
    setPen(!penOn);
    sfx('move1', 0.6, 1.2);
    if (rv) return;
    if (penOn) {
      $('msg').textContent = 'drag an arrow';
      $('sub').textContent = 'or tap a square to mark it';
    } else if (!over) hud();
  };
bd.addEventListener('contextmenu', (e) => e.preventDefault());
const early = () => !rush && (busy || game.turn() !== me || pre.length > 0),
  can = (a, b) => (early() ? reach(a).includes(b) : legal(a).some((m) => m.to === b));
bd.addEventListener('pointerdown', (e) => {
  if (past !== null) {
    comeBack();
    return;
  }
  const right = e.button === 2 || (e.ctrlKey && !e.button);
  if ((right || (penOn && !e.button)) && canInk()) {
    audioOn();
    const a = sqOf(e);
    if (!a || nib) return;
    nib = { a, b: a, id: e.pointerId };
    try {
      bd.setPointerCapture(e.pointerId);
    } catch {}
    return;
  }
  // a plain click on nothing rubs it all out
  if (!e.button && inked.length && canInk()) {
    const s = sqOf(e);
    if (rv || over || (!sel && game.get(s)?.color !== me)) {
      wipeInk();
      sfx('move3', 0.35, 1.5);
    }
  }
  if (menu || over || (rush && busy) || e.button) return;
  audioOn();
  bd.querySelector('.cu')?.remove();
  const s = sqOf(e);
  if (!s) return;
  const held = early() ? ahead()[s] : null,
    own = (held || game.get(s))?.color === me && (!early() || !!held);
  if (own && s !== sel) {
    tap(s);
    dn = { s };
  } else dn = { s, up: true };
  dn.p = own ? held?.e || pcs[s] : null;
  dn.x = e.clientX;
  dn.y = e.clientY;
  try {
    bd.setPointerCapture(e.pointerId);
  } catch {}
});
bd.addEventListener('pointermove', (e) => {
  if (nib) {
    const s = e.pointerId === nib.id && sqOf(e);
    if (s && s !== nib.b) {
      nib.b = s;
      inkUp();
    }
    return;
  }
  if (!dn?.p) return;
  if (!dn.mv && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 6) return;
  if (!dn.mv) for (const a of dn.p.getAnimations()) a.cancel();
  dn.mv = true;
  sel = sel || dn.s;
  // dead centre under the finger
  const r = bd.getBoundingClientRect(),
    k = bd.offsetWidth / r.width,
    z = bd.offsetWidth / 8,
    big = e.pointerType === 'mouse' ? 1.12 : 1.4;
  dn.p.classList.add('drag');
  dn.p.style.transform = `translate(${(e.clientX - r.left) * k - z / 2}px,${(e.clientY - r.top) * k - z / 2}px) scale(${big})`;
});
const drop = (e) => {
  if (nib && e.pointerId === nib.id) {
    const { a } = nib,
      b = e.type === 'pointerup' ? sqOf(e) : null;
    nib = null;
    if (b) inkDone(a, b === a ? '' : b);
    else inkUp();
    return;
  }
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
    } else d.p.style.transform = tr(d.s);
  } else if (d.up && s === d.s) tap(s);
};
bd.addEventListener('pointerup', drop);
bd.addEventListener('pointercancel', drop);
bd.addEventListener('keydown', (e) => {
  const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (D && !bd.dataset.keys) return;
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
  } else if (e.key === 'm' && canInk()) inkDone(cur, '');
  else if (e.key === 'a' && canInk()) {
    // once where it starts, once where it ends
    if (!nib) nib = { a: cur, b: cur };
    else {
      const { a } = nib;
      nib = null;
      if (a !== cur) inkDone(a, cur);
    }
  } else if (e.key === 'Escape') {
    wipeInk();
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
  if (e.key === 'Escape') {
    if (past !== null) comeBack();
    else if (E && !rec) endEdit(true);
    else document.querySelector('.sheet:not([hidden]):not(.low) .x')?.click();
  } else if (
    rv &&
    !E &&
    e.target.tagName !== 'TEXTAREA' &&
    /^Arrow(Left|Right)$/.test(e.key) &&
    (e.target !== bd || !bd.dataset.keys)
  )
    nudgeTape(e.key === 'ArrowLeft' ? -1 : 1);
  else if (
    /^Arrow/.test(e.key) &&
    !/^(TEXTAREA|INPUT)$/.test(e.target.tagName) &&
    !(e.target === bd && bd.dataset.keys) &&
    !document.querySelector('.sheet:not([hidden]):not(.low)') &&
    canLook()
  ) {
    e.preventDefault();
    audioOn();
    const n = game.history().length,
      at = past ?? n;
    lookBack({ ArrowLeft: at - 1, ArrowRight: at + 1, ArrowUp: 0, ArrowDown: n }[e.key], !e.repeat);
  }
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

// screens
function reset() {
  gen++;
  if (E) {
    const r = E;
    E = null;
    r.res();
  }
  halt();
  stopMusic(0.3);
  body.remove('edit', 'cine');
  say('');
  busy = over = hold = undone = false;
  sel = rv = null;
  pre = [];
  setPen(false);
  lastFork = lastSac = -9;
  gave = new Set();
  ev = [];
  idle = 0;
  $('talk').textContent = '';
  clearInterval(typing);
  clearTimeout(hush);
  told = new Set();
  theirs = 0;
  locked = false;
  gift = Math.random() < 0.3;
  doom = 0;
  asked = -99;
  offer();
  $('draw').classList.remove('hot');
  fuse = 7 + Math.random() * 9;
  body.remove('hush', 'glitch');
  $('gaze').hidden = true;
  wasSel = null;
  $('end').hidden = $('promo').hidden = true;
  if (vibe === Infinity) vibe = 0;
  body.remove('loud');
}
function enter(title) {
  menu = demo = false;
  $('home').hidden = true;
  $('app').hidden = false;
  $('title').textContent = title;
  $('tape').hidden = $('deck').hidden = !rv;
  $('info').hidden = $('moves').hidden = $('keys').hidden = !!rv;
  $('list').hidden = true;
  for (const k of ['setup', 'paste', 'nums', 'deeds', 'sett', 'net', 'book']) $(k).hidden = true;
  $('giveup').hidden = run?.type === 'daily';
  unsure();
  cur = me === 'w' ? 'e2' : 'e7';
  if (!history.state?.game) history.pushState({ game: 1 }, '', site());
  sync();
  hud();
  backdrop();
  deal();
}
function toMenu() {
  leave();
  reset();
  rush = demo = false;
  run = null;
  menu = true;
  for (const s of document.querySelectorAll('.sheet')) s.hidden = true;
  $('app').hidden = true;
  $('home').hidden = false;
  front();
  backdrop();
  lobby();
}
const goBack = () => cut(toMenu, { back: true });
addEventListener('popstate', () => menu || rec || goBack());
function front() {
  const s = saved('save', null),
    d = daySaved(),
    days = saved('days', { last: 0, n: 0 });
  $('cont').hidden = !s;
  if (s)
    $('cont').innerHTML =
      `<span>keep playing</span><em>vs ${BOTS.find((b) => b.id === s.foe)?.name || 'bot'}</em>`;
  $('dCount').textContent = `${Object.keys(did.got).length} of ${LIST.length}`;
  $('sInfo').textContent = log.some((x) => x.rate) ? 'rating ' + rating : 'get a rating';
  if (!mates.length) return;
  $('rInfo').textContent = best ? 'best streak ' + best : 'mates, forks, pins';
  $('dInfo').textContent =
    d.rows.length > 2
      ? `done today, ${days.n} ${days.n === 1 ? 'day' : 'days'} in a row`
      : d.rows.length
        ? `${3 - d.rows.length} left today`
        : '3 boards, same for everyone';
  const mini = $('mini');
  mini.textContent = '';
  new Chess(dailyAt(Math.min(2, d.rows.length)).fen).board().forEach((row, y) =>
    row.forEach((p, x) => {
      if (!p) return;
      const i = document.createElement('i');
      i.className = p.color + p.type;
      i.style.gridArea = `${y + 1}/${x + 1}`;
      mini.append(i);
    }),
  );
}
const shutting = new Map();
function shut(s) {
  if (s.hidden || shutting.has(s)) return;
  if (calm) {
    s.hidden = true;
    return;
  }
  s.classList.add('out');
  shutting.set(
    s,
    setTimeout(() => {
      s.hidden = true;
      unshut(s);
    }, 170),
  );
}
function unshut(s) {
  clearTimeout(shutting.get(s));
  shutting.delete(s);
  s.classList.remove('out');
}
const sheet = (id) => {
  unshut($(id));
  $(id).hidden = false;
  $(id).querySelector('.card').scrollTop = 0;
};
for (const s of document.querySelectorAll('.sheet')) {
  const x = s.querySelector('.x');
  if (!x) continue;
  if (s.id !== 'net') x.onclick = () => shut(s);
  s.addEventListener('click', (e) => e.target === s && x.click());
}
function seg(id, items, on, pick) {
  const box = $(id);
  box.textContent = '';
  for (const it of items) {
    const b = document.createElement('button');
    b.textContent = it.name;
    b.disabled = !!it.lock;
    if (it.lock) b.append(Object.assign(document.createElement('small'), { textContent: it.lock }));
    if (it.colour) b.style.setProperty('--sw', it.colour);
    b.setAttribute('aria-pressed', it.id === on);
    b.onclick = () => {
      for (const o of box.children) o.setAttribute('aria-pressed', o === b);
      pick(it.id);
    };
    box.append(b);
  }
}

// setting up a game
const CLOCKS = ['', '1+0', '2+1', '3+0', '3+2', '5+0', '10+0', '15+10'];
const clockOf = (s) => {
  const [m, inc] = s.split('+').map(Number);
  return s ? { mins: m, inc } : null;
};
const opt = {
  bot: 'kevin',
  clock: '',
  kind: 'normal',
  side: 'r',
  mates: 'streak',
  set: 'm1',
  ...saved('opt', {}),
};
const keep = (k) => (v) => {
  opt[k] = v;
  store.set('opt', JSON.stringify(opt));
};
let babyProof = () => {};
function setup(what, go, label) {
  $('setup').classList.toggle('mates', what === 'mates');
  $('sh').textContent = { bot: 'pick a bot', friend: 'play a friend', mates: 'puzzles' }[what];
  $('go').textContent = label;
  $('go').onclick = () => {
    const on = who.querySelector('[aria-pressed="true"]') || $('go');
    if (what === 'friend') {
      shut($('setup'));
      go();
    } else cut(go, { from: on, k: what === 'mates' ? 'wq' : on.querySelector('i').className.split(' ')[0] });
  };
  const who = $('who');
  who.textContent = $('tyInfo').textContent = '';
  if (what === 'mates') {
    const about = { streak: 'One miss and it’s over.', 60: 'As many as you can. A miss costs 5 seconds.' };
    about[180] = about[60];
    const tell = (v) => ($('tyInfo').textContent = about[v]);
    seg(
      'sType',
      [
        { id: 'streak', name: 'streak' },
        { id: '60', name: '1 minute' },
        { id: '180', name: '3 minutes' },
      ],
      opt.mates,
      (v) => {
        keep('mates')(v);
        tell(v);
      },
    );
    tell(opt.mates);
    const tops = { m1: saved('tops', {}).m1 || best, ...saved('tops', {}) },
      why = (v) =>
        ($('setInfo').textContent =
          {
            m1: 'One move, game over.',
            m2: 'Your move, their move, mate.',
            fork: 'Hit two things at once.',
            pin: 'Make something stuck, then take it.',
            win: 'They messed up. Come out ahead.',
            mix: 'Could be anything.',
          }[v] + (tops[v] ? ` Your best is ${tops[v]} in a row.` : ''));
    seg(
      'sSet',
      Object.entries(SETS)
        .filter(([id]) => ['m1', 'mix'].includes(id) || tactics[id]?.length)
        .map(([id, t]) => ({ id, name: t.name })),
      opt.set,
      (v) => {
        keep('set')(v);
        why(v);
      },
    );
    why(opt.set);
    sheet('setup');
    return;
  }
  if (what === 'bot')
    for (const b of BOTS) {
      const e = document.createElement('button');
      e.innerHTML = `<i class="${b.piece} fc">${face(b.id)}</i><span><b>${b.name}</b><em>${b.about}</em></span><em>${b.shown || b.rating}</em>`;
      e.style.setProperty('--c', b.colour);
      e.setAttribute('aria-pressed', b.id === opt.bot);
      e.onclick = () => {
        [...who.children].forEach((o, n) => {
          o.setAttribute('aria-pressed', o === e);
          o.querySelector('i').innerHTML = face(BOTS[n].id, o === e ? 'happy' : 'calm');
          o.querySelector('em').textContent = o === e ? `“${rnd(b.hi)}”` : BOTS[n].about;
        });
        keep('bot')(b.id);
        if (b.fish) wakeFish();
        babyProof();
      };
      who.append(e);
    }
  seg(
    'sTime',
    CLOCKS.map((c) => ({ id: c, name: c || 'none' })),
    opt.clock,
    keep('clock'),
  );
  const tell = (v) => ($('tyInfo').textContent = TYPES[v].about);
  seg(
    'sType',
    Object.entries(TYPES).map(([id, t]) => ({ id, name: t.name })),
    opt.kind,
    (v) => {
      keep('kind')(v);
      tell(v);
    },
  );
  tell(opt.kind);
  babyProof = () => {
    const no = what === 'bot' && opt.bot === 'baby';
    Object.keys(TYPES).forEach((k, i) => {
      const b = $('sType').children[i];
      b.disabled = no && ['hill', 'three'].includes(k);
      if (b.disabled && opt.kind === k) $('sType').children[0].click();
    });
  };
  babyProof();
  seg(
    'sSide',
    [
      { id: 'w', name: 'white' },
      { id: 'r', name: 'either' },
      { id: 'b', name: 'black' },
    ],
    opt.side,
    keep('side'),
  );
  sheet('setup');
}
function firstFen(k) {
  if (k === 'pawns') return '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1';
  if (k !== 'mixed') return '';
  const row = Array(8).fill(''),
    free = () => row.flatMap((p, i) => (p ? [] : i)),
    put = (p, i) => (row[i] = p);
  put('b', rnd([0, 2, 4, 6]));
  put('b', rnd([1, 3, 5, 7]));
  for (const p of 'qnn') put(p, rnd(free()));
  free().forEach((i, n) => put('rkr'[n], i));
  const r = row.join('');
  return `${r}/pppppppp/8/8/8/8/PPPPPPPP/${r.toUpperCase()} w - - 0 1`;
}
function begin(o) {
  audioOn();
  reset();
  rush = false;
  run = null;
  me = o.side === 'r' ? rnd(['w', 'b']) : o.side;
  kind = TYPES[o.kind] ? o.kind : 'normal';
  clock = o.clock || null;
  undone = !!o.undone;
  const full = (clock?.mins || 0) * 6e4;
  left = o.left || { w: full, b: full };
  game = new Chess();
  try {
    if (o.pgn) game.loadPgn(o.pgn);
    else if (o.fen) game.load(o.fen);
  } catch {
    game = new Chess();
  }
  enter(
    [kind === 'normal' ? '' : TYPES[kind].name, clock ? `${clock.mins}+${clock.inc}` : '']
      .filter(Boolean)
      .join(', '),
  );
  weigh();
  if (net?.on) return;
  body.toggle('glitch', broken());
  const met = log.filter((x) => x.vs === foe.id),
    hello = o.again ? 'after' : met.length && Math.random() < 0.6 ? 'back' : 'hi',
    my = gen;
  if (o.vs) splash(hello);
  else if (!game.history().length) talk(hello);
  curtain.then(() => my === gen && !over && !busy && game.turn() !== me && answer());
}
let curtain = Promise.resolve();
// "you against them" card
function splash(k) {
  const l = pickLine(k),
    v = $('vs');
  v.style.setProperty('--c', foe.colour);
  v.innerHTML = `<div class="who">${face(foe.id, 'happy')}</div><div class="line"><h2></h2><p></p></div>`;
  v.querySelector('h2').textContent = foe.name;
  v.querySelector('p').textContent = l;
  v.hidden = false;
  sfx('impact', 0.5, 0.9);
  stab();
  curtain = new Promise((done) => {
    const end = () => {
      clearTimeout(t);
      v.onclick = null;
      done();
    };
    const t = setTimeout(end, 1250 + l.length * 14);
    v.onclick = end;
  });
}
const newGame = () => {
  foe = BOTS.find((b) => b.id === opt.bot) || BOTS[0];
  if (foe.fish && ['hill', 'three'].includes(opt.kind)) opt.kind = 'normal';
  begin({
    side: opt.side,
    kind: opt.kind,
    clock: clockOf(opt.clock),
    fen: firstFen(opt.kind),
    vs: !calm && ready,
  });
};
const newRun = () =>
  opt.mates === 'streak'
    ? startRun('streak', { set: opt.set })
    : startRun('timed', { secs: +opt.mates, set: opt.set });

// whoever is on the menu button changes every few seconds
let guest = (Math.random() * BOTS.length) | 0;
function swapGuest() {
  if (!menu || demo || document.hidden) return;
  guest = (guest + 1) % BOTS.length;
  const i = $('bots').querySelector('i'),
    b = BOTS[guest];
  i.innerHTML = face(b.id, rnd(['calm', 'happy', 'mad', 'shock']));
  $('bots').querySelector('em').textContent = b.name;
  if (!calm)
    i.firstChild.animate(
      [{ translate: '0 110%', rotate: '20deg' }, { translate: '0 -8%', offset: 0.7 }, { translate: 0 }],
      { duration: 300, easing: 'ease-out' },
    );
}
swapGuest();
setInterval(swapGuest, 2600);
$('pT').querySelector('i').onclick = () => {
  if ($('pT').querySelector('.fc') && !over) talk('poke');
};
$('bots').onclick = () => setup('bot', newGame, 'play');
$('rush').onclick = () => setup('mates', newRun, 'go');
$('daily').onclick = () =>
  daySaved().rows.length > 2 ? dayCard() : cut(() => startRun('daily'), { from: $('mini'), k: 'wk' });
$('stats').onclick = numbers;
$('cont').onclick = () => {
  const s = saved('save', null);
  if (!s) return;
  foe = BOTS.find((b) => b.id === s.foe) || BOTS[0];
  cut(() => begin({ ...s, side: s.me }), { from: $('cont'), k: foe.piece });
};
$('again').onclick = () => {
  if (net?.on && !rush) {
    askAgain();
    return;
  }
  const next = $('again').textContent === 'next one';
  cut(() => {
    if (!rush) begin({ side: other(me), kind, clock, fen: firstFen(kind), again: true });
    else if (run.type === 'timed') startRun('timed', { secs: run.secs, set: run.set });
    else if (run.type === 'daily' || next) nextMate();
    else startRun('streak', { set: run.set });
  });
};
$('back').onclick = () => {
  if (net?.on && !over && !confirm('Leave the game? Your friend gets told.')) return;
  goBack();
};
$('menuE').onclick = () => (menu ? shut($('end')) : goBack());
$('replay').onclick = () => {
  if (E) endEdit(true);
  shut($('end'));
  audioOn();
  lastMate?.(rush ? 10 : 32);
};
$('undo').onclick = () => {
  if (busy || over || rush) return;
  undone = true;
  talk('undo');
  later(() => chirp(rnd(menOf(me)).square, 'undo'), 900);
  do game.undo();
  while (game.history().length && game.turn() !== me);
  ev.length = game.history().length + 1;
  sel = null;
  pre = [];
  sync();
  hud();
  if (game.turn() !== me) answer();
  sfx('move2', 0.9);
};
let asking = 0;
function unsure() {
  clearTimeout(asking);
  asking = 0;
  $('giveup').lastElementChild.textContent = 'give up';
}
// draws
let asked = -99;
const offer = (t) => ($('draw').lastElementChild.textContent = t || 'offer draw');
function agree() {
  net.draw = null;
  finish('draw', 'you both agreed', null);
}
$('draw').onclick = async () => {
  if (over || rush) return;
  const k = net?.on && net;
  if (k) {
    if (!k.conn?.open || k.draw === 'mine') return;
    if (k.draw === 'theirs') {
      k.conn.send({ t: 'drawok' });
      agree();
      return;
    }
    k.draw = k.asked = 'mine';
    k.conn.send({ t: 'draw' });
    offer('offered');
    return;
  }
  if (busy || game.turn() !== me) return;
  const n = game.history().length,
    my = gen;
  asked = n;
  busy = true;
  offer('hmm');
  hud();
  await wait(900);
  if (my !== gen) return;
  offer();
  if (foe.fish) earn('ask');
  if (foe.glitch) {
    lasers('draw');
    return;
  }
  const yes =
    !foe.fish &&
    n > 7 &&
    (foe.bait ? theirs < -250 : theirs < -50 || (theirs < (foe.id === 'kevin' ? 250 : 50) && n > 50));
  if (yes) {
    finish('draw', foe.name + ' took it', null);
    return;
  }
  busy = false;
  hud();
  offer('no');
  later(offer, 1800);
  talk('nodraw');
};
$('giveup').onclick = () => {
  if (over) return;
  if (!asking) {
    $('giveup').lastElementChild.textContent = 'sure?';
    asking = setTimeout(unsure, 2500);
    return;
  }
  unsure();
  if (rush) {
    gen++;
    if (run.type === 'timed') {
      endRun();
      return;
    }
    over = busy = true;
    sel = null;
    marks();
    hud();
    endCard(answerWas(), '', runNote(), 'try again');
    showEnd();
    return;
  }
  if (net?.on && net.conn?.open) net.conn.send({ t: 'resign' });
  else if (theirs < -450) earn('poor');
  finish('you gave up', '', other(me));
};

// settings
const STYLES = [
  { id: 'red', name: 'theme', need: 0, hue: 0, colour: '#ff2a33' },
  { id: 'purple', name: 'purple', need: 5, hue: -72, colour: '#b45cff' },
  { id: 'ice', name: 'ice', need: 10, hue: -160, colour: '#2fc4f2' },
  { id: 'acid', name: 'acid', need: 20, hue: 105, colour: '#56e02f' },
  { id: 'gold', name: 'gold', need: 35, hue: 42, colour: '#ffb726' },
  { id: 'pink', name: 'pink', at: 120, hue: -38, colour: '#ff4fa3' },
  { id: 'blue', name: 'blue', at: 350, hue: -125, colour: '#5b82ff' },
  { id: 'mint', name: 'mint', at: 700, hue: 150, colour: '#1fe3a1' },
  { id: 'orange', name: 'orange', at: 1250, hue: 22, colour: '#ff7f22' },
];
const isOpen = (x) => (x.at ? points() >= x.at : x.need <= best);
function dress() {
  const s = STYLES.find((s) => s.id === store.get('style') && isOpen(s)) || STYLES[0],
    id = THEMES[store.get('theme')] ? store.get('theme') : 'drift',
    own = s.id === 'red',
    html = document.documentElement;
  skin = THEMES[id];
  const colour = own ? skin.accent : s.colour,
    hue = own ? skin.hue || 0 : s.hue,
    b = BOARDS[store.get('board')] || BOARDS[skin.board];
  html.dataset.t = id;
  root.setProperty('--red', colour);
  root.setProperty('--hue', (id === 'drift' ? hue : 0) + 'deg');
  root.setProperty('--lt', b[0]);
  root.setProperty('--dk', b[1]);
  [LT, DK] = b;
  [cLT, cDK] = b.map(rgb);
  PAGE = skin.pal[0];
  accent = rgb(colour);
  fx.hu = (hue * Math.PI) / 180;
  fx.th = skin.th;
  document.querySelector('meta[name=theme-color]').content = PAGE;
  if (skin.font !== 'Anton') document.fonts?.load(`40px ${skin.font}`);
  wear(SETS_[store.get('set')] ? store.get('set') : skin.set);
  return s.id;
}
const dirOf = (set) => (SETS_[set][0] ? `pieces/${SETS_[set][0]}/` : '');
async function wear(set) {
  if (wearing === set) return;
  wearing = set;
  const dir = dirOf(set);
  $('men').textContent = dir ? KEYS.map((k) => `.${k}{background-image:url(${dir}${k}.svg)}`).join('') : '';
  for (const i of document.querySelectorAll('img[data-k]')) i.src = `${dir}${i.dataset.k}.svg`;
  if (!ready) return;
  await menOn(set);
  backdrop();
}
// the same pieces, ready for the edits
async function menOn(set) {
  const got = await Promise.all(KEYS.map((k) => picture(`${dirOf(set)}${k}.svg`))).catch(() => null);
  if (!got || wearing !== set) return;
  KEYS.forEach((k, i) => (IM[k] = got[i]));
  for (const k in tints) delete tints[k];
  EYES = { ...FACE.classic, ...FACE[set] };
  if (G3) {
    KEYS.forEach((k, i) => G3.layer(i, (x, A) => x.drawImage(IM[k], 0, 0, A, A)));
    G3.mips();
  }
}
const again_ = () => {
  dress();
  looks();
  backdrop();
};
function looks() {
  const pick = (id, key, on, list) => {
    const box = $(id);
    box.textContent = '';
    for (const [v, html, name, vars] of list) {
      const b = document.createElement('button');
      b.innerHTML = html;
      b.append(Object.assign(document.createElement('span'), { textContent: name }));
      for (const k in vars) b.style.setProperty(k, vars[k]);
      b.setAttribute('aria-pressed', v === on);
      b.onclick = () => {
        if (v) store.set(key, v);
        else store.set(key, '');
        again_();
        sfx('move1', 0.8);
      };
      box.append(b);
    }
  };
  const t = document.documentElement.dataset.t;
  pick(
    'sTheme',
    'theme',
    t,
    Object.entries(THEMES).map(([id, x]) => [
      id,
      `<svg viewBox="0 -2 112 102" aria-hidden="true">${document.querySelector('.logo svg').innerHTML}</svg>`,
      x.name || id,
      {
        '--a': x.pal[0],
        '--b': x.accent,
        '--c': x.font === 'Ink' ? x.pal[1] : x.pal[3],
        '--d': id === 'manga' ? '#1a1819' : '#f4f0e8',
        '--f': x.font,
      },
    ]),
  );
  const two = (b) => ({ '--a': b[0], '--b': b[1] });
  pick('sBoard', 'board', BOARDS[store.get('board')] ? store.get('board') : '', [
    ['', '<i></i>', 'theme', two(BOARDS[skin.board])],
    ...Object.entries(BOARDS).map(([id, b]) => [id, '<i></i>', id, two(b)]),
  ]);
  const men_ = (s) => ['wn', 'bq'].map((k) => `<img src="${dirOf(s)}${k}.svg" alt="" />`).join('');
  pick('sMen', 'set', SETS_[store.get('set')] ? store.get('set') : '', [
    ['', men_(skin.set), 'theme'],
    ...Object.entries(SETS_).map(([id, x]) => [id, men_(id), x[1]]),
  ]);
}
const CELLS = SHOWS.flatMap(([w, , at]) => at.map((p) => w + '.' + p)),
  SETUPS = [
    { id: 'all', name: 'all', off: [] },
    { id: 'mates', name: 'only checkmates', off: CELLS.filter((c) => !c.startsWith('mate')) },
    { id: 'none', name: 'none', off: CELLS },
  ];
function editPicks() {
  const grid = $('edGrid'),
    same = SETUPS.find((x) => x.off.length === skips.size && x.off.every((c) => skips.has(c)));
  $('edNow').textContent = same ? same.name : `${CELLS.length - skips.size} of ${CELLS.length}`;
  const keep = (off) => {
    skips = new Set(off);
    store.set('skips', JSON.stringify([...skips]));
    sfx('move1', 0.8);
    editPicks();
  };
  seg('edAll', SETUPS, same?.id, (v) => keep(SETUPS.find((x) => x.id === v).off));
  if (!grid.children.length) {
    grid.append(document.createElement('span'));
    for (const p in PLACES)
      grid.append(Object.assign(document.createElement('b'), { textContent: PLACES[p] }));
    for (const [w, name, at] of SHOWS) {
      grid.append(Object.assign(document.createElement('span'), { textContent: name }));
      for (const p in PLACES) {
        if (!at.includes(p)) {
          grid.append(document.createElement('s'));
          continue;
        }
        const l = document.createElement('label'),
          c = Object.assign(document.createElement('input'), { type: 'checkbox', name: w + '.' + p });
        c.setAttribute('aria-label', `${name}, ${PLACES[p]}`);
        c.onchange = () => keep(CELLS.filter((x) => (x === c.name ? !c.checked : skips.has(x))));
        l.append(c);
        grid.append(l);
      }
    }
  }
  for (const c of grid.querySelectorAll('input')) c.checked = !skips.has(c.name);
}
const label = () => ($('snd').lastElementChild.textContent = muted ? 'sound off' : 'sound');
function sound(off) {
  muted = off;
  store.set('mute', +muted);
  audioOn();
  if (spk) spk.gain.value = muted ? 0 : 1;
  label();
}
$('snd').onclick = () => sound(!muted);
$('gear').onclick = () => {
  const onOff = [
    { id: true, name: 'on' },
    { id: false, name: 'off' },
  ];
  seg('sSnd', onOff, !muted, (v) => sound(!v));
  editPicks();
  seg(
    'sWords',
    Object.keys(WORDS).map((id) => ({
      id,
      name: WORDS[id].join(id === 'mate' ? '' : ' '),
      lock: wordsOpen(id) ? '' : PRIZES.find((p) => p.id === id).at + ' points',
    })),
    wordsOpen(store.get('words')) && WORDS[store.get('words')] ? store.get('words') : 'mate',
    (v) => store.set('words', v),
  );
  seg('sIntro', onOff, store.get('intro') !== '0', (v) => store.set('intro', v ? '1' : '0'));
  seg('sChat', onOff, chatty, (v) => {
    chatty = v;
    store.set('chat', +v);
  });
  seg('sCalm', onOff, !calm, (v) => {
    calm = !v;
    body.toggle('calm', calm);
    store.set('calm', +calm);
    backdrop();
  });
  looks();
  seg(
    'sStyle',
    STYLES.map((s) => ({ ...s, lock: isOpen(s) ? '' : s.at ? s.at + ' points' : s.need + ' in a row' })),
    dress(),
    (v) => {
      store.set('style', v);
      again_();
    },
  );
  sheet('sett');
};
label();
dress();
body.toggle('calm', calm);
document.addEventListener('visibilitychange', () => {
  if (ac && !rec) document.hidden ? ac.suspend() : ac.resume();
});

// games from somewhere else
$('cut').onclick = () => {
  const old = $('old');
  old.textContent = $('pErr').textContent = '';
  const rows = log
    .filter((x) => x.pgn)
    .slice(-12)
    .reverse();
  if (rows.length)
    old.append(Object.assign(document.createElement('h3'), { textContent: 'or one you played here' }));
  for (const x of rows) {
    const b = document.createElement('button'),
      name = BOTS.find((o) => o.id === x.vs)?.name || (x.vs === 'friend' ? 'friend' : 'a bot');
    b.className = 'row';
    b.innerHTML = `<span>${{ 1: 'beat', 0: 'lost to', 0.5: 'drew with' }[x.r]} ${name}</span><em>${x.acc ? x.acc + '%' : Math.ceil(x.n / 2) + ' moves'}</em>`;
    b.onclick = () => {
      review(
        x.pgn,
        x.kind,
        x.me,
        { [x.me]: 'you', [other(x.me)]: name },
        null,
        x.vs === 'baby' && other(x.me),
      );
    };
    old.append(b);
  }
  sheet('paste');
};
$('pGo').onclick = async () => {
  const err = (t) => ($('pErr').textContent = t);
  let text = $('pgn').value.trim();
  err('');
  if (!text) {
    err('Paste some moves first.');
    return;
  }
  const id = text.match(/lichess\.org\/(?:game\/export\/)?(\w{8})/)?.[1];
  if (/^https?:/.test(text) && !id) {
    err('Only lichess links work. For chess.com, copy the PGN.');
    return;
  }
  if (id && !/^\s*(\[|1\.)/.test(text)) {
    $('pGo').textContent = 'getting it';
    text = await fetch(`https://lichess.org/game/export/${id}?clocks=false&evals=false`)
      .then((r) => (r.ok ? r.text() : ''))
      .catch(() => '');
    $('pGo').textContent = 'review it';
    if (!text) {
      err('Couldn’t get that game. Copy the PGN and paste it here instead.');
      return;
    }
  }
  const tag = (k) => text.match(new RegExp(`\\[${k} "([^"]*)"`))?.[1],
    bare = text
      .replace(/^\s*\[.*\]\s*$/gm, '')
      .replace(/\{[^}]*\}|\$\d+/g, '')
      .trim(),
    fen = tag('FEN'),
    pgn = (fen ? `[SetUp "1"]\n[FEN "${fen}"]\n\n` : '') + bare;
  try {
    review(pgn, 'normal', 'w', { w: tag('White') || 'white', b: tag('Black') || 'black' });
  } catch {
    err('Couldn’t read that. It should look like 1. e4 e5 2. Nf3 and so on.');
    return;
  }
  $('pgn').value = '';
};

// review and stats
const GRADES = {
  brilliant: ['!!', '#12b5c9'],
  great: ['!', '#4c7fd6'],
  best: ['★', '#6a9f3f'],
  good: ['✓', '#6f7f66'],
  shaky: ['?!', '#b98a12'],
  mistake: ['?', '#d9691c'],
  missed: ['✕', '#a8433a'],
  blunder: ['??', '#ef1f2b'],
};
const LOUD = ['brilliant', 'great', 'mistake', 'missed', 'blunder'];
const note = (html, cls = '') => {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  return d;
};
const safe = (s) => String(s).replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);

function tape(pgn, k, mine, names, result) {
  const src = new Chess();
  src.loadPgn(pgn);
  const h = src.history({ verbose: true }),
    G = new Chess(h[0]?.before),
    t = {
      h,
      kind: k,
      me: mine,
      names,
      result,
      fens: [G.fen()],
      count: [{ w: 0, b: 0 }],
      sac: [],
      fork: [],
      won: [],
      ev: [],
      g: [],
      loss: [],
    };
  for (const m of h) {
    G.move({ from: m.from, to: m.to, promotion: m.promotion });
    t.fens.push(G.fen());
    const c = { ...t.count.at(-1) };
    if (/[+#]/.test(m.san)) c[m.color]++;
    t.count.push(c);
    t.won.push(
      G.isCheckmate()
        ? 'mate'
        : k === 'hill' && m.piece === 'k' && MIDDLE.includes(m.to)
          ? 'hill'
          : k === 'three' && c[m.color] > 2
            ? 'three'
            : null,
    );
    t.sac.push(t.won.at(-1) ? null : offers(G, m));
    t.fork.push(t.won.at(-1) ? null : forks(G, m));
  }
  return t;
}
async function listen(t, known = [], step) {
  for (let i = 0; i < t.fens.length; i++) {
    if (t.stop) return false;
    const old = known[i];
    t.ev[i] =
      i && t.won[i - 1]
        ? { cp: -1e5 }
        : old?.fen === t.fens[i]
          ? old
          : (await judge({ job: 'judge', fen: t.fens[i], kind: t.kind, count: t.count[i], ms: 140 })) || {
              cp: 0,
            };
    if (i) grade(t, i - 1);
    step?.(i);
  }
  await listenAgain(t);
  if (t.stop) return false;
  totals(t);
  return true;
}
// when the move it liked best turns out badly a move later, look at that position for longer
async function listenAgain(t) {
  let left = 8;
  for (let i = t.h.length - 1; i >= 0 && left; i--) {
    const a = t.ev[i],
      m = t.h[i];
    if (a.from !== m.from || a.to !== m.to || Math.abs(pct(a.cp) - pct(-t.ev[i + 1].cp)) < 14) continue;
    left--;
    t.ev[i] = (await judge({ job: 'judge', fen: t.fens[i], kind: t.kind, count: t.count[i], ms: 900 })) || a;
  }
  t.h.forEach((_, i) => grade(t, i));
}
function grade(t, i) {
  const m = t.h[i],
    a = t.ev[i],
    b = t.ev[i + 1],
    top = a.from === m.from && a.to === m.to,
    loss = lossOf(a, b, m),
    gift = (t.loss[i - 1] || 0) > 18,
    back = t.h[i - 1]?.captured && t.h[i - 1].to === m.to,
    after = pct(-b.cp);
  t.loss[i] = loss;
  t.g[i] =
    t.its === m.color
      ? 'brilliant'
      : t.sac[i] && loss < 3 && after > 50 && pct(a.cp) < 97
        ? 'brilliant'
        : t.won[i]
          ? 'best'
          : gift && loss > 12
            ? 'missed'
            : loss > 22
              ? 'blunder'
              : loss > 12
                ? 'mistake'
                : loss > 6
                  ? 'shaky'
                  : gift && top && !back
                    ? 'great'
                    : top || loss < 0.5
                      ? 'best'
                      : 'good';
}
function totals(t) {
  t.acc = {};
  t.est = {};
  t.n = { w: {}, b: {} };
  for (const c of ['w', 'b']) {
    let acc = 0,
      cp = 0,
      n = 0,
      w = 0;
    t.h.forEach((m, i) => {
      if (m.color !== c) return;
      const a = t.ev[i].cp,
        b = t.ev[i + 1].cp,
        alive = Math.abs(a) < 700 ? 1 : 0.12; // moves in a game that's already decided barely count
      n++;
      w += alive;
      t.n[c][t.g[i]] = (t.n[c][t.g[i]] || 0) + 1;
      acc += alive * clamp(103.17 * Math.exp(-0.04354 * t.loss[i]) - 3.17, 0, 100);
      if (t.loss[i]) cp += alive * clamp(clamp(a, -1000, 1000) + clamp(b, -1000, 1000), 0, 1000);
    });
    t.acc[c] = n ? acc / w : 0;
    t.est[c] = n < 8 ? 0 : Math.round(clamp(1800 * Math.exp(-cp / w / 90), 100, 1800) / 50) * 50;
  }
  // the baby fills in his own side
  if (t.its) {
    t.acc[t.its] = 100;
    t.est[t.its] = 9999;
    t.n[t.its] = { brilliant: 50 + t.sac.filter((x, i) => x && t.h[i].color === t.its).length };
  }
}

// every finished game goes in the log
let wonBy = null,
  lastTape = null;
const log = saved('log', []);
let rating = +store.get('rating') || 600;
function record(winner) {
  const h = game.history(),
    friend = !!net?.on;
  wonBy = winner;
  lastTape = null;
  if (h.length < 4) return '';
  const r = winner === me ? 1 : winner ? 0 : 0.5,
    rated = !friend && !undone && !foe.glitch,
    was = rating;
  if (rated) {
    const k = log.filter((x) => x.rate).length < 10 ? 64 : 28;
    rating = Math.max(100, Math.round(rating + k * (r - 1 / (1 + 10 ** ((foe.rating - rating) / 400)))));
    store.set('rating', rating);
  }
  const row = {
    at: Date.now(),
    vs: friend ? 'friend' : foe.id,
    r,
    me,
    kind,
    n: h.length,
    pgn: game.pgn(),
    rate: rated ? rating : 0,
    op: openingNow().split(':')[0],
  };
  log.push(row);
  keepLog();
  const fair = !undone;
  gameDeeds(row, winner);
  const foeName = friend ? 'friend' : foe.name,
    t = tape(row.pgn, kind, me, { [me]: 'you', [other(me)]: foeName }, winner),
    first = rated
      ? `rating ${rating} (${rating < was ? '' : '+'}${rating - was})`
      : foe.glitch && !friend
        ? 'doesn’t count, whatever that was'
        : undone
          ? 'took a move back, so no rating'
          : '',
    my = gen;
  lastTape = t;
  if (foe.fish && !friend) t.its = other(me);
  t.known = ev.slice();
  t.ready = listen(t, t.known, (i) => rv === t && progress(i)).then((ok) => {
    if (!ok) return;
    row.acc = Math.round(t.acc[row.me]);
    row.est = t.est[row.me];
    row.c = t.n[row.me];
    keepLog();
    if (fair) cleanDeeds(row);
    if (lastTape === t && over && !menu && !rush)
      $('rank').textContent = [first, `${row.acc}% accuracy` + (row.est ? `, played like ${row.est}` : '')]
        .filter(Boolean)
        .join('\n');
    if (rv === t) analysed();
  });
  return first;
}
// achievements
const wordsOpen = (id) => points() >= (PRIZES.find((p) => p.kind === 'words' && p.id === id)?.at || 0),
  wordsFor = (won) => {
    const id = store.get('words');
    return won === 'mate' && WORDS[id] && wordsOpen(id) ? WORDS[id] : WINS[won];
  };
const shot_ = (k) =>
  k.length === 2 ? `<img src="${dirOf(wearing)}${k}.svg" data-k="${k}" alt="" />` : face(k, 'happy');
const prizeName = (p) => (p.kind === 'words' ? `“${WORDS[p.id].join(' ')}”` : p.id);
function earn(id, quiet) {
  if (did.got[id] || demo) return;
  const d = LIST.find((x) => x[0] === id),
    was = points();
  did.got[id] = Date.now();
  keepDeeds();
  if (quiet) return;
  popup({ deed: true, name: d[1], what: `${d[2]}. ${d[3]} points`, sum: d[3], pic: shot_(d[4]) });
  for (const p of PRIZES)
    if (was < p.at && points() >= p.at) {
      const st = p.kind === 'colour' && STYLES.find((x) => x.id === p.id);
      popup({
        c: st?.colour || '#f4f0e8',
        name: prizeName(p) + ' unlocked',
        what: st ? `new colour for ${p.at} points` : 'new words for your checkmates',
        use: st ? wearColour(st) : () => store.set('words', p.id),
      });
    }
}
const into = (k, v) => {
    did.n[k] ||= [];
    if (v && !did.n[k].includes(v)) did.n[k].push(v);
  },
  LOBBYISTS = ['kevin', 'carol', 'dave', 'jayden', 'park', 'lib'];
// how far along the long ones are
const along = {
  lobby: () => (did.n.beat || []).filter((x) => LOBBYISTS.includes(x)).length,
  s10: () => saved('tops', { m1: best }).m1 || 0,
  s25: () => saved('tops', { m1: best }).m1 || 0,
  two5: () => saved('tops', {}).m2 || 0,
  tac8: () => saved('tops', {}).mix || 0,
  each: () => (did.n.sets || []).length,
  rush12: () => did.n.rush || 0,
  rush25: () => did.n.rush || 0,
  day7: () => saved('days', { n: 0 }).n,
  five: () => did.n.row || 0,
  book: () => (did.n.ops || []).length,
  rules: () => (did.n.rules || []).length,
  fifty: () => did.n.games || 0,
};
function countUp(quiet) {
  keepDeeds();
  for (const [id, , , , , goal] of LIST) if (goal && along[id]() >= goal) earn(id, quiet);
  for (const [id, at] of [
    ['r900', 900],
    ['r1200', 1200],
    ['r1500', 1500],
  ])
    if (rating >= at) earn(id, quiet);
}
let gave = new Set();
function moveDeeds(mv, { fork, sac }) {
  if (demo || rush || undone || mv.color !== me) return;
  if (sac) gave.add(sac);
  if (fork) {
    earn('fork');
    if (fork.length > 2) earn('family');
    if (mv.piece === 'p' && !mv.promotion) earn('pawnfork');
  }
  if (mv.flags.includes('e')) earn('passant');
  if (mv.promotion === 'n') earn('under');
  if (mv.promotion && game.findPiece({ type: 'q', color: me }).length > 2) earn('queens');
}
// what kind of mate was it
function mateDeeds(h) {
  const mv = h.at(-1),
    k = game.findPiece({ type: 'k', color: other(me) })[0],
    at = (s) => [s.charCodeAt(0) - 97, +s[1] - 1],
    [kx, ky] = at(k),
    [mx, my] = at(mv.to),
    far = Math.max(Math.abs(kx - mx), Math.abs(ky - my)),
    home = me === 'w' ? 7 : 0,
    own = mv.promotion || mv.piece;
  earn('mate');
  if (h.length < 21) earn('quick');
  if (own === 'q' && mv.to === (me === 'w' ? 'f7' : 'f2') && h.length < 10) earn('scholar');
  if ('rq'.includes(own) && ky === home && my === home) earn('back');
  if (mv.piece === 'p') earn(mv.promotion ? 'firstday' : 'pawn');
  if (own === 'b' && far >= 4) earn('bishop');
  if (/[kq]/.test(mv.flags)) earn('castlemate');
  else if (mv.piece === 'k') earn('king');
  if (own === 'n') {
    earn('neigh');
    let boxed = true;
    for (let x = Math.max(0, kx - 1); x <= Math.min(7, kx + 1); x++)
      for (let y = Math.max(0, ky - 1); y <= Math.min(7, ky + 1); y++) {
        const p = game.get(String.fromCharCode(97 + x) + (y + 1));
        if (!p || p.color === me) boxed = false;
      }
    if (boxed) earn('smother');
  }
  if (clock && left[me] < 5000) earn('late');
}
function gameDeeds(row, winner) {
  const h = game.history({ verbose: true }),
    friend = row.vs === 'friend',
    mated = game.isCheckmate(),
    mineN = Math.ceil(h.length / 2);
  did.n.games = (did.n.games || 0) + 1;
  if (friend) earn('friend');
  if (h.length >= 140) earn('century');
  let diff = 0,
    low = 0,
    lost = 0;
  for (const m of h) {
    const v = (m.captured ? VAL[m.captured] : 0) + (m.promotion ? VAL[m.promotion] - 1 : 0);
    diff += m.color === me ? v : -v;
    if (m.color !== me && m.captured) lost++;
    low = Math.min(low, diff);
  }
  const ahead = game
    .board()
    .flat()
    .reduce((n, p) => n + (p ? VAL[p.type] * (p.color === me ? 1 : -1) : 0), 0);
  if (winner === null && ahead > 4 && game.isStalemate()) earn('stale');
  if (winner && winner !== me) {
    did.n.row = 0;
    if (row.vs === 'kevin') earn('kevinlost');
    if (row.vs === 'baby') {
      if (mated) earn('baby');
      if (mineN >= 20) earn('baby20');
    }
  }
  if (winner === me && !undone) {
    did.n.row = (did.n.row || 0) + 1;
    if (friend) earn('friendwin');
    else {
      into('beat', row.vs);
      if (LOBBYISTS.includes(row.vs)) earn(row.vs);
    }
    if (row.op) into('ops', row.op);
    if (!mated && ['hill', 'three'].includes(kind)) into('rules', kind);
    if (mated) mateDeeds(h);
    if (gave.has('r')) earn('sacrook');
    if (gave.has('q')) earn('sacqueen');
    if (low <= -8) earn('comeback');
    if (!lost && h.length > 28) earn('whole');
    if (
      game
        .board()
        .flat()
        .every((p) => !p || p.color === me || p.type === 'k')
    )
      earn('ate');
    if (h.some((m) => m.color === me && m.flags.includes('q'))) earn('long');
    if ([3, 4].includes(new Date().getHours())) earn('night');
  }
  countUp();
}
function cleanDeeds(row) {
  const c = row.c || {};
  if (c.brilliant) earn('brill');
  if (c.brilliant > 2) earn('brill3');
  if (row.r !== 1 || row.n < 39) return;
  if (row.acc >= 85) earn('acc');
  if (row.acc >= 95) earn('acc95');
  if (!c.blunder && !c.mistake) earn('clean');
}
// games from before this existed count too
function oldDeeds() {
  if (did.n.old) return;
  did.n.old = 1;
  for (const x of log) {
    did.n.games = (did.n.games || 0) + 1;
    if (x.vs === 'friend') earn('friend', true);
    if (x.r === 0) did.n.row = 0;
    if (x.r === 1) {
      did.n.row = (did.n.row || 0) + 1;
      if (did.n.row >= 5) earn('five', true);
      if (x.vs === 'friend') earn('friendwin', true);
      else into('beat', x.vs);
      if (LOBBYISTS.includes(x.vs)) earn(x.vs, true);
      if (x.op) into('ops', x.op);
      if (x.pgn?.includes('#')) earn('mate', true);
    }
    if (x.vs === 'baby' && x.r === 0) earn('baby', true);
    if (x.vs === 'glitch') earn('glitch', true);
    if (x.c?.brilliant) earn('brill', true);
  }
  countUp(true);
  const n = Object.keys(did.got).length;
  if (n)
    popup({ name: n + ' done already', what: `achievements are new. that’s ${points()} points from before` });
}
function trophies() {
  const box = $('deedsIn'),
    have = points(),
    next = PRIZES.find((p) => p.at > have),
    from = PRIZES.findLast((p) => p.at <= have)?.at || 0,
    seen = did.seen || 0,
    row = ([id, name, what, pts, pic, goal, hidden]) => {
      const ok = did.got[id],
        now = goal && !ok ? Math.min(goal, along[id]()) : 0;
      return `<div class="deed${ok ? ' ok' : ''}${ok > seen ? ' new' : ''}"><i>${shot_(pic)}</i><div><b>${name}</b><span>${hidden && !ok ? 'work it out' : what}</span>${
        goal && !ok ? `<u style="--w:${(100 * now) / goal}%"></u>` : ''
      }</div><em>${ok ? 'done' : goal && now ? `${now} of ${goal}` : pts}</em></div>`;
    },
    todo = LIST.filter((d) => !did.got[d[0]] && !d[6]),
    close = todo
      .filter((d) => d[5] && along[d[0]]() > 0)
      .sort((a, b) => along[b[0]]() / b[5] - along[a[0]]() / a[5])
      .slice(0, 3);
  for (const d of todo) if (close.length < 3 && !close.includes(d)) close.push(d);
  box.textContent = '';
  box.append(
    note(
      `<b>${have}</b><span>${Object.keys(did.got).length} of ${LIST.length} done${next ? `<br>${next.at - have} points to ${next.kind === 'words' ? prizeName(next) : 'the colour ' + next.id}` : '<br>you got everything'}</span><u style="--w:${next ? (100 * (have - from)) / (next.at - from) : 100}%"></u>`,
      'pts',
    ),
  );
  box.append(
    note(
      PRIZES.map((p) => {
        const st = STYLES.find((x) => x.id === p.id);
        return `<div class="${have >= p.at ? 'ok' : ''}"${st ? ` style="--c:${st.colour}"` : ''}><b>${prizeName(p)}</b><span>${have >= p.at ? 'yours' : p.at}</span></div>`;
      }).join(''),
      'prizes',
    ),
  );
  if (close.length) box.append(note('<h3>next up</h3>' + close.map(row).join('')));
  for (const [name, L] of Object.entries(DEEDS))
    box.append(
      note(
        `<h3>${name} <em>${L.filter((d) => did.got[d[0]]).length} of ${L.length}</em></h3>` +
          L.map(row).join(''),
      ),
    );
  box.append(note('Taking moves back doesn’t count, and neither do wins against pl4yer_.', 'fine'));
  did.seen = Date.now();
  keepDeeds();
  sheet('deeds');
}
$('deedsB').onclick = trophies;
function keepLog() {
  while (log.length > 200) log.shift();
  log.slice(0, -25).forEach((x) => delete x.pgn);
  store.set('log', JSON.stringify(log));
}
function openTape(t, at) {
  audioOn();
  reset();
  rush = false;
  run = null;
  rv = t;
  kind = t.kind;
  me = t.me;
  enter('review');
  $('sum').textContent = '';
  over = true;
  busy = false;
  if (t.acc) analysed();
  show(at ?? t.h.length, true);
}
function review(pgn, k, mine, names, result, its) {
  const t = tape(pgn, k, mine, names, result);
  t.its = its;
  if (!t.h.length) throw Error('no moves');
  cut(
    () => {
      openTape(t, 0);
      t.ready = listen(t, [], (i) => rv === t && progress(i)).then((ok) => ok && rv === t && analysed());
    },
    { from: $('pGo'), k: 'wb' },
  );
}
function progress(i) {
  wave();
  if (!rv.acc) $('sum').textContent = `going through the game, ${Math.round((100 * i) / rv.h.length)}%`;
  line();
}
function peak(t) {
  let at = 0,
    top = -1;
  t.h.forEach((m, i) => {
    const s =
      (t.won[i] ? 60 : 0) +
      (t.g[i] === 'brilliant' ? 50 : 0) +
      (t.sac[i] && t.loss[i] < 6 ? 25 : 0) +
      (t.fork[i] ? 20 : 0) +
      (m.captured ? VAL[m.captured] : 0) +
      (t.g[i] === 'great' ? 8 : 0);
    if (s > top) {
      top = s;
      at = i;
    }
  });
  return at;
}
function analysed() {
  const t = rv,
    s = $('sum'),
    at = peak(t),
    m = t.h[at];
  s.textContent = '';
  const hot = document.createElement('button');
  hot.className = 'row';
  hot.innerHTML = `<span>best moment</span><em>${numbered(at)}${safe(m.san)}</em>`;
  hot.onclick = () => {
    halt();
    show(at + 1);
    cutNow();
  };
  s.append(hot);
  const op =
    ['pawns', 'mixed'].includes(t.kind) || t.h[0]?.before !== new Chess().fen()
      ? ''
      : openingOf(t.h.map((x) => x.san));
  if (op) s.append(note(`<span>opening</span><b>${safe(op)}</b>`, 'op'));
  const col = (c) =>
    `<div class="${c === t.me ? 'me' : ''}"><em>${safe(t.names[c])}</em><b>${t.est[c] || '–'}</b><em>${Math.round(t.acc[c])}% accuracy</em></div>`;
  s.append(note(col('w') + col('b'), 'vs'));
  s.append(
    note(
      Object.entries(GRADES)
        .map(
          ([k, [icon, colour]]) =>
            `<span>${k}</span><b>${t.n.w[k] || 0}</b><i style="--c:${colour}">${icon}</i><b>${t.n.b[k] || 0}</b>`,
        )
        .join(''),
      'cnt',
    ),
  );
  s.append(
    note(
      t.its
        ? 'The baby filled in his own side. In crayon.'
        : 'The big number is a guess at how strong that game was. It tops out at 1800, and it’s only as smart as the librarian.',
      'fine',
    ),
  );
  const flip = document.createElement('button');
  flip.className = 'row';
  flip.innerHTML = '<span>flip the board</span>';
  flip.onclick = () => {
    me = t.me = other(t.me);
    sync();
    hud();
    line();
  };
  s.append(flip);
  hud();
  wave();
  line();
}
const numbered = (i) => {
  const [, turn, , , , n] = rv.fens[i].split(' ');
  return n + (turn === 'w' ? '. ' : '... ');
};
function show(i, still) {
  const t = rv,
    step = i === t.i + 1;
  t.i = clamp(i, 0, t.h.length);
  game = new Chess(t.fens[0]);
  for (const m of t.h.slice(0, t.i)) game.move({ from: m.from, to: m.to, promotion: m.promotion });
  sync();
  hud();
  const m = t.h[t.i - 1];
  if (m && step && !still) {
    pcs[m.to].animate([{ transform: tr(m.from) }, { transform: tr(m.to) }], {
      duration: 150,
      easing: 'ease-out',
    });
    knock(m);
  }
  wave();
  line();
}
function line() {
  const t = rv,
    i = t.i - 1,
    m = t.h[i],
    L = $('mvl');
  bd.querySelectorAll('.hint,.bdg').forEach((e) => e.remove());
  $('prev').disabled = t.i === 0;
  $('next').disabled = t.i === t.h.length;
  $('mkEdit').disabled = $('mkClip').disabled = !m;
  if (!m) {
    L.textContent = 'start of the game';
    return;
  }
  const k = t.g[i],
    [icon, colour] = GRADES[k] || ['', ''];
  L.textContent = numbered(i) + m.san;
  if (!k) return;
  L.prepend(Object.assign(document.createElement('i'), { textContent: icon, style: '--c:' + colour }));
  const more = document.createElement('span'),
    a = t.ev[i];
  more.textContent = k;
  if (['shaky', 'mistake', 'blunder', 'missed'].includes(k) && a.from) {
    more.textContent +=
      ', best was ' + new Chess(t.fens[i]).move({ from: a.from, to: a.to, promotion: a.promotion }).san;
    for (const s of [a.from, a.to]) el('hint', s);
  }
  L.append(more);
  const [x, y] = xy(m.to),
    b = el('bdg' + (y ? '' : ' t') + (x === 7 ? ' r' : ''), m.to);
  b.dataset.t = icon;
  b.style.setProperty('--c', colour);
}
// the game as a waveform: up is white, down is black
function wave() {
  const t = rv,
    c = $('wave'),
    d = Math.min(devicePixelRatio || 1, 2),
    w = (c.width = c.clientWidth * d),
    h = (c.height = c.clientHeight * d),
    x = c.getContext('2d'),
    n = Math.max(t.h.length, 20),
    bw = w / n;
  c.setAttribute('aria-valuemax', t.h.length);
  c.setAttribute('aria-valuenow', t.i);
  x.fillStyle = '#3a3235';
  x.fillRect(0, h / 2 - d / 2, w, d);
  for (let i = 0; i < t.h.length; i++) {
    const e = t.ev[i + 1],
      up = e ? (pct(t.h[i].color === 'w' ? -e.cp : e.cp) - 50) / 50 : 0,
      len = Math.max(3 * d, Math.abs(up) * (h / 2 - 3 * d)),
      loud = LOUD.includes(t.g[i]);
    x.globalAlpha = i < t.i ? 1 : 0.38;
    x.fillStyle = loud ? GRADES[t.g[i]][1] : up >= 0 ? '#f4f0e8' : '#8b8186';
    x.fillRect(i * bw + bw * 0.14, up >= 0 ? h / 2 - len : h / 2, Math.max(d, bw * 0.72), len);
    if (loud) {
      x.beginPath();
      x.arc((i + 0.5) * bw, up >= 0 ? h / 2 + 7 * d : h / 2 - 7 * d, Math.min(3.2 * d, bw * 0.6), 0, TAU);
      x.fill();
    }
  }
  x.globalAlpha = 1;
  x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--red');
  x.fillRect(clamp(t.i * bw - d, 0, w - 2 * d), 0, 2 * d, h);
}
const seek = (e) => {
  halt();
  const r = $('wave').getBoundingClientRect(),
    i = clamp(Math.ceil(((e.clientX - r.left) / r.width) * Math.max(rv.h.length, 20)), 0, rv.h.length);
  if (i !== rv.i) show(i);
};
$('wave').onpointerdown = (e) => {
  $('wave').setPointerCapture(e.pointerId);
  seek(e);
};
$('wave').onpointermove = (e) => e.buttons && seek(e);
let rolling = 0;
function halt() {
  clearInterval(rolling);
  rolling = 0;
  $('run').setAttribute('aria-pressed', false);
}
$('run').onclick = () => {
  audioOn();
  if (rolling) {
    halt();
    return;
  }
  if (rv.i === rv.h.length) show(0);
  rolling = setInterval(() => (!rv || rv.i >= rv.h.length ? halt() : show(rv.i + 1)), 650);
  $('run').setAttribute('aria-pressed', true);
};
const nudgeTape = (d) => {
  audioOn();
  halt();
  show(rv.i + d);
};
$('prev').onclick = () => nudgeTape(-1);
$('next').onclick = () => nudgeTape(1);
function loadShot() {
  const t = rv,
    i = t.i - 1,
    mv = t.h[i],
    won = t.won[i],
    grade_ = t.g[i],
    loud = ['brilliant', 'blunder'].includes(grade_),
    sac = loud && grade_ === 'blunder' ? null : t.sac[i],
    fork = sac || loud ? null : t.fork[i],
    lv = loud || sac || fork ? 3 : { q: 3, r: 2 }[mv.captured] || 2,
    base = won
      ? { fen: t.fens[i], mv, vs: passant(mv), mine: true, mate: true, words: wordsFor(won) }
      : shotOf({ fen: t.fens[i], mv, mine: true, lv, fork, sac, lines: loud ? grade_ : undefined });
  lastMate = (n) => edit({ ...base, n: won ? n : base.n });
}
function cutNow() {
  if (!ready || E || rec) return;
  halt();
  audioOn();
  loadShot();
  lastMate(16);
}
$('mkEdit').onclick = cutNow;
$('mkClip').onclick = () => {
  halt();
  loadShot();
  record_();
};
$('rev').onclick = () => lastTape && cut(() => openTape(lastTape), { from: $('rev'), k: 'wb' });

function numbers() {
  const box = $('numsIn'),
    sum = (k) => log.reduce((n, x) => n + (x.c?.[k] || 0), 0),
    done = log.filter((x) => x.acc),
    count = (r) => log.filter((x) => x.r === r).length,
    rates = log.filter((x) => x.rate).map((x) => x.rate),
    played = done.filter((x) => x.est).slice(-10),
    tile = (b, t, hot) => `<div class="${hot ? 'hot' : ''}"><b>${b}</b><em>${t}</em></div>`;
  box.textContent = '';
  if (!log.length) {
    box.append(
      note(
        'Nothing here yet. Play a bot and every game gets checked: accuracy, brilliants, blunders and a rating.',
      ),
    );
  } else {
    if (rates.length > 1) box.append(Object.assign(document.createElement('canvas'), { id: 'rw' }));
    box.append(
      note(
        tile(rates.length ? rating : '–', 'rating against bots', 1) +
          tile(
            played.length ? Math.round(played.reduce((n, x) => n + x.est, 0) / played.length / 10) * 10 : '–',
            'plays like, last 10',
          ) +
          tile(
            done.length ? Math.round(done.reduce((n, x) => n + x.acc, 0) / done.length) + '%' : '–',
            'accuracy',
          ) +
          tile(`${count(1)}–${count(0)}–${count(0.5)}`, 'won, lost, drew') +
          tile(sum('brilliant'), 'brilliants') +
          tile(sum('blunder'), 'blunders'),
        'tot',
      ),
    );
    const bars = BOTS.map((b) => {
      const g = log.filter((x) => x.vs === b.id);
      if (!g.length) return '';
      const won = g.filter((x) => x.r === 1).length;
      return `<div class="bar" style="--c:${b.colour}"><i class="fc">${face(b.id, won * 2 > g.length ? 'mad' : 'happy')}</i><span>${b.name}</span><u style="--w:${(100 * won) / g.length}%"></u><em>${won} of ${g.length}</em></div>`;
    }).join('');
    if (bars) box.append(note('<h3>wins against</h3>' + bars));
    const ops = {};
    for (const x of log) if (x.op) (ops[x.op] ||= []).push(x.r);
    const fav = Object.entries(ops)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 4)
      .map(
        ([n, r]) =>
          `<div><span>${safe(n)}</span><em>won ${r.filter((x) => x === 1).length} of ${r.length}</em></div>`,
      )
      .join('');
    if (fav) box.append(note('<h3>your openings</h3>' + fav, 'ops'));
  }
  box.append(
    note(tile(best, 'best puzzle streak') + tile(saved('days', { n: 0 }).n, 'daily mates in a row'), 'tot'),
  );
  sheet('nums');
  const c = $('rw');
  if (!c) return;
  const w = (c.width = c.clientWidth * 2),
    h = (c.height = c.clientHeight * 2),
    x = c.getContext('2d'),
    R = rates.slice(-60),
    lo = Math.min(...R) - 20,
    hi = Math.max(...R) + 20;
  R.forEach((r, i) => {
    const y = ((r - lo) / (hi - lo)) * h;
    x.fillStyle =
      i === R.length - 1 ? getComputedStyle(document.documentElement).getPropertyValue('--red') : '#5b5256';
    x.fillRect((i * w) / R.length + 1, h - y, Math.min(w / R.length - 3, 40), y);
  });
}

// moving between screens
const wipe = $('wipe'),
  wx = wipe.getContext('2d');
let cutting = false,
  wiping = 0;
function onWipe(ms, paint, z = 30) {
  const my = ++wiping,
    d = Math.min(devicePixelRatio || 1, 1.5),
    w = (wipe.width = Math.ceil(innerWidth * d)),
    h = (wipe.height = Math.ceil(innerHeight * d));
  wipe.style.zIndex = z;
  wipe.hidden = false;
  return new Promise((done) => {
    const t0 = performance.now(),
      tick = () => {
        if (my !== wiping) {
          done();
          return;
        }
        const u = clamp((performance.now() - t0) / ms);
        wx.setTransform(1, 0, 0, 1, 0, 0);
        wx.globalAlpha = 1;
        paint(u, w, h, d);
        if (u < 1) requestAnimationFrame(tick);
        else done();
      };
    tick();
  });
}
const wipeOff = () => {
  wiping++;
  wipe.hidden = true;
};
const redNow = () => getComputedStyle(document.documentElement).getPropertyValue('--red').trim();
// torn strips, one side per strip. q 0 = off screen, 1 = covered
function strips(q, w, h, col, seed, lean) {
  const N = 7,
    R = Math.hypot(w, h),
    th = R / N;
  // skip the part of the sweep that happens off screen
  const half = (w * Math.cos(lean) + h * Math.abs(Math.sin(lean))) / 2 / R;
  q = mix((0.5 - half) / 1.12 / 1.5, (0.5 + half + 0.08) / 1.12, q);
  wx.save();
  wx.translate(w / 2, h / 2);
  wx.rotate(lean);
  wx.fillStyle = col;
  for (let i = 0; i < N; i++) {
    const k = clamp(q * (1 + rs(seed + i * 3) * 0.55)),
      dir = i % 2 ? 1 : -1,
      edge = -R / 2 + R * 1.12 * k,
      y = -R / 2 + i * th;
    if (k <= 0) continue;
    wx.beginPath();
    wx.moveTo(dir * (-R / 2 - 9), y - 2);
    wx.lineTo(dir * edge, y - 2);
    for (let j = 1; j < 6; j++)
      wx.lineTo(dir * (edge + (rs(seed + i * 11 + j) - 0.35) * R * 0.11), y + (th * j) / 6);
    wx.lineTo(dir * (edge - R * 0.03), y + th + 2);
    wx.lineTo(dir * (-R / 2 - 9), y + th + 2);
    wx.fill();
  }
  wx.restore();
}
const fast = (x) => x * x * x;
async function cut(swap, o = {}) {
  audioOn();
  if (cutting || calm || !ready || document.hidden) {
    swap();
    return;
  }
  cutting = true;
  const red = redNow(),
    seed = Math.random() * 99,
    lean = (o.back ? 0.24 : -0.24) + (Math.random() - 0.5) * 0.1,
    box = o.from?.getBoundingClientRect(),
    icon = o.from?.querySelector?.('img,i')?.getBoundingClientRect() || box,
    im = o.k && [skin.pal[2], red, PAGE].map((c) => tint(o.k, c));
  sfx('take', 0.5, 0.8);
  if (o.now) {
    wipeOff();
  } else if (im && icon?.width) {
    await onWipe(330, (u, w, h, d) => {
      wx.clearRect(0, 0, w, h);
      const s0 = Math.max(44, Math.min(icon.width, icon.height)) * d,
        big = Math.hypot(w, h) * 4.2;
      im.forEach((c, i) => {
        const q = clamp(u * 1.35 - i * 0.14);
        if (!q) return;
        const s = s0 * (big / s0) ** (q * q * 0.55 + q * 0.45),
          m = ease(Math.min(1, q * 1.5));
        wx.save();
        wx.translate(
          mix((icon.left + icon.width / 2) * d, w / 2, m),
          mix((icon.top + icon.height / 2) * d, h / 2, m),
        );
        wx.rotate((q - 0.1) * 0.55 * (o.back ? -1 : 1));
        wx.drawImage(c, -s / 2, -s * 0.62, s, s);
        wx.restore();
      });
    });
  } else
    await onWipe(260, (u, w, h) => {
      wx.clearRect(0, 0, w, h);
      strips(1 - fast(1 - clamp(u * 1.25)), w, h, red, seed, lean);
      strips(1 - fast(1 - clamp(u * 1.3 - 0.3)), w, h, PAGE, seed + 5, lean);
    });
  const cover = (_, w, h) => {
    wx.fillStyle = PAGE;
    wx.fillRect(0, 0, w, h);
  };
  onWipe(1, cover);
  try {
    swap();
  } finally {
    cutting = false;
  }
  sfx('impact', 0.3, 1.25);
  await wait(30);
  await curtain;
  $('vs').hidden = true;
  const turn = -lean;
  await onWipe(400, (u, w, h) => {
    wx.clearRect(0, 0, w, h);
    strips(1 - clamp(u * 1.2 - 0.2) ** 1.3, w, h, red, seed + 9, turn);
    strips(1 - clamp(u * 1.3) ** 1.3, w, h, PAGE, seed + 9, turn);
  });
  wipe.hidden = true;
}

// pieces drop onto the board
function deal() {
  if (calm || rv) return;
  let n = 0;
  for (const [s, p] of Object.entries(pcs)) {
    const [x, y] = xy(s),
      far = (me === 'w') === p.className.includes(' w') ? 7 - y : y;
    n = Math.max(n, far);
    p.animate(
      [
        { translate: '0 -90%', scale: 1.7, opacity: 0 },
        { translate: '0 0', scale: 0.9, opacity: 1, offset: 0.6 },
        { translate: '0 0', scale: 1, opacity: 1 },
      ],
      { duration: 300, delay: 90 + x * 26 + far * 30, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'backwards' },
    );
  }
  const my = gen;
  [0, 1, 2, 3].forEach((i) =>
    setTimeout(() => my === gen && sfx('move' + (1 + (i % 3)), 0.45, 0.9 + i * 0.08), 260 + i * 62),
  );
}

// the last frame of an edit gets ripped up and the board comes through
function tearOff(e) {
  if (calm || document.hidden || (menu && !demo) || !ready) return;
  const shot = document.createElement('canvas');
  shot.width = cv.width;
  shot.height = cv.height;
  shot.getContext('2d').drawImage(cv, 0, 0);
  const red = redNow(),
    at = pcs[e.mv.to],
    spot = (at || bd).getBoundingClientRect(),
    N = 8,
    lean = (e.seed % 1 > 0.5 ? 1 : -1) * (0.25 + (e.seed % 0.3)),
    small_ = e.lv < 2;
  onWipe(
    small_ ? 270 : 430,
    (u, w, h, d) => {
      wx.clearRect(0, 0, w, h);
      if (small_) {
        // small captures get sucked back into the square they happened on
        const q = fast(u),
          cx = mix(w / 2, (spot.left + spot.width / 2) * d, q),
          cy = mix(h / 2, (spot.top + spot.height / 2) * d, q),
          sw = mix(w, spot.width * d, q),
          sh = mix(h, spot.height * d, q);
        wx.save();
        wx.translate(cx, cy);
        wx.rotate(lean * 0.5 * Math.sin(u * Math.PI));
        wx.fillStyle = red;
        wx.fillRect(-sw / 2 - 5 * d, -sh / 2 - 5 * d, sw + 10 * d, sh + 10 * d);
        const k = Math.max(sw / shot.width, sh / shot.height);
        wx.beginPath();
        wx.rect(-sw / 2, -sh / 2, sw, sh);
        wx.clip();
        wx.drawImage(shot, (-shot.width * k) / 2, (-shot.height * k) / 2, shot.width * k, shot.height * k);
        wx.restore();
        return;
      }
      const R = Math.hypot(w, h),
        th = R / N,
        z = 1 + u * 0.12;
      for (const [im, late] of [
        [null, 0.13],
        [shot, 0],
      ])
        for (let i = 0; i < N; i++) {
          const q = clamp(u * 1.5 - rs(e.seed + i * 5) * 0.32 - late) ** 2.2,
            dir = i % 2 ? 1 : -1;
          if (q >= 1) continue;
          wx.save();
          wx.translate(w / 2, h / 2);
          wx.rotate(lean);
          wx.translate(dir * q * R * 1.05, 0);
          wx.beginPath();
          wx.rect(-R / 2, -R / 2 + i * th - 0.5, R, th + 1);
          wx.clip();
          if (im) {
            wx.rotate(-lean);
            wx.drawImage(im, (-w / 2) * z, (-h / 2) * z, w * z, h * z);
          } else {
            wx.fillStyle = i % 3 ? red : '#f4f0e8';
            wx.fillRect(-R / 2, -R / 2 + i * th, R, th + 1);
          }
          wx.restore();
        }
    },
    15,
  ).then(() => !cutting && (wipe.hidden = true));
  sfx('take', 0.35, 0.7);
  const k = small_ ? 0.4 : 1,
    late = small_ ? 210 : 120;
  $('left').animate(
    [
      { transform: `scale(${1 + 0.22 * k}) rotate(${lean * 9 * k}deg)` },
      { transform: `scale(${1 - 0.03 * k}) rotate(${-lean * 2 * k}deg)`, offset: 0.55 },
      { transform: 'none' },
    ],
    { duration: 380, delay: late - 80, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
  );
  setTimeout(() => {
    if (menu && !demo) return;
    const f = el('hl kn', e.mv.to);
    f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(
      () => f.remove(),
      () => {},
    );
    pcs[e.mv.to]?.animate(
      [1.5, 0.92, 1].map((k) => ({ transform: tr(e.mv.to) + ` scale(${k})` })),
      { duration: 320, easing: 'ease-out' },
    );
  }, late);
}

// buttons
document.addEventListener('pointerdown', audioOn, { capture: true });
document.addEventListener(
  'click',
  (ev_) => {
    const b = ev_.target.closest('button,a.row');
    if (!b || b.disabled) return;
    const loud = b.matches('.day,.tiles button,.big');
    if (!b.closest('#deck')) {
      sfx(loud ? 'take' : 'move2', loud ? 0.8 : 0.5, loud ? 1.1 : 1.35);
      if (loud) sfx('impact', 0.16, 1.6);
    }
    if (calm) return;
    const n = loud ? 7 : 4;
    b.animate(
      [
        { translate: '0 0', scale: 0.95, filter: 'none' },
        {
          translate: `${-n}px 2px`,
          scale: 1.03,
          filter: `brightness(1.7) drop-shadow(${n}px 0 0 #ff2038) drop-shadow(${-n}px 0 0 #27d6ee)`,
          offset: 0.25,
        },
        {
          translate: `${n * 0.7}px -1px`,
          scale: 1.01,
          filter: `brightness(1.2) drop-shadow(${-n * 0.6}px 0 0 #ff2038) drop-shadow(${n * 0.6}px 0 0 #27d6ee)`,
          offset: 0.55,
        },
        { translate: '0 0', scale: 1, filter: 'none' },
      ],
      { duration: 240 },
    );
    if (!ev_.clientX && !ev_.clientY) return;
    const f = document.createElement('div');
    f.className = 'flare';
    f.style.cssText = `left:${ev_.clientX}px;top:${ev_.clientY}px;rotate:${(Math.random() - 0.5) * 16}deg`;
    document.body.append(f);
    f.onanimationend = () => f.remove();
  },
  { capture: true },
);
// the status line jumps when it changes
let wasMsg = '';
new MutationObserver(() => {
  const m = $('msg');
  if (m.textContent === wasMsg || calm) return;
  wasMsg = m.textContent;
  m.animate(
    [
      { transform: 'translateX(-26px) skewX(-24deg)', opacity: 0 },
      { transform: 'translateX(5px) skewX(7deg)', opacity: 1, offset: 0.6 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 230, easing: 'ease-out' },
  );
}).observe($('msg'), { childList: true, characterData: true, subtree: true });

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
    r = menu
      ? { left: 0, top: innerHeight * 0.2, width: innerWidth, height: innerHeight * 0.6 }
      : $('bd').getBoundingClientRect(),
    cx = (r.left + r.width / 2) * 0.75,
    cy = (r.top + r.height / 2) * 0.75,
    Rr = Math.hypot(w, h);
  const wide = w > h,
    s = wide ? h * 1.5 : w * 1.5,
    ex_ = w * (wide ? 0.79 : 0.8),
    ey_ = Math.max(r.top * 0.75 * 0.46, 18),
    x = ex_ + s * 0.182,
    y = ey_ + s * 0.155,
    j = () => (Math.random() - 0.5) * 3,
    o = { w, h, cx, cy, Rr, s, x, y, j, open: bk % 29 !== 0, span: r.width * 0.75 };
  bx.fillStyle = PAGE;
  bx.fillRect(0, 0, w, h);
  SCENE[skin.th](o);
}
const stamp = (col, x, y, s, al = 1) => {
  bx.globalAlpha = al;
  bx.drawImage(col ? tint('wn', col) : IM.wn, x - s / 2, y - s / 2, s, s);
  bx.globalAlpha = 1;
};
const stare = (o, x = o.x, y = o.y, s = o.s) => {
  const keep = g;
  g = bx;
  eyes('wn', x + o.j(), y + o.j(), s, 0, o.open ? 0.9 + Math.random() * 0.2 : 0);
  g = keep;
};
function rays(o, n, near, thick) {
  bx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = ((i + rs(i + bk * 7) * 0.5) / n) * TAU,
      q = 0.006 * thick + rs(i * 3 + bk) * 0.03 * thick,
      d = o.span * (near + rs(i * 5 + bk) * 0.16);
    bx.moveTo(o.cx + Math.cos(a) * d, o.cy + Math.sin(a) * d);
    bx.lineTo(o.cx + Math.cos(a - q) * o.Rr, o.cy + Math.sin(a - q) * o.Rr);
    bx.lineTo(o.cx + Math.cos(a + q) * o.Rr, o.cy + Math.sin(a + q) * o.Rr);
  }
  bx.fill();
}
const lilCanvas = document.createElement('canvas');
const SCENE = [
  (o) => {
    bx.fillStyle = '#2a0a0d';
    rays(o, 64, 0.56, 1);
    for (let i = 3; i >= 0; i--)
      stamp(['#0b090a', '#3d0b10', '#6d0f14', '#a3141b'][i], o.x - i * o.s * 0.03 + o.j(), o.y + o.j(), o.s);
    stare(o);
  },
  // somebody taped over this
  (o) => {
    const { w, h } = o,
      t = bk * 0.15,
      bars = ['#8f93a8', '#8d8a2c', '#2b8a8f', '#2f8a3a', '#8c2f86', '#8d2b33', '#2c3590'];
    bars.forEach((c, i) => {
      bx.fillStyle = c;
      bx.globalAlpha = 0.2;
      bx.fillRect((i * w) / 7, h * 0.56, w / 7 + 1, h);
    });
    bx.globalAlpha = 1;
    const fade = bx.createLinearGradient(0, h * 0.5, 0, h);
    fade.addColorStop(0, PAGE);
    fade.addColorStop(0.5, PAGE + '66');
    fade.addColorStop(1, PAGE + 'dd');
    bx.fillStyle = fade;
    bx.fillRect(0, h * 0.5, w, h);
    bx.globalCompositeOperation = 'lighter';
    const off = w * 0.012 + (bk % 23 < 3 ? w * 0.05 : 0);
    stamp('#7a0c34', o.x - off, o.y, o.s, 0.7);
    stamp('#0a4656', o.x + off, o.y, o.s, 0.7);
    stamp('#16205a', o.x, o.y, o.s, 0.7);
    bx.globalCompositeOperation = 'source-over';
    stare(o);
    // rows that lost tracking
    const at = ((t * 0.09) % 1.2) * h - h * 0.1;
    for (let i = 0; i < 16; i++) {
      const y = at + (rs(i + 3) - 0.5) * h * 0.1,
        k = rs(i * 7 + bk);
      bx.fillStyle = `rgba(220,228,255,${0.05 + k * 0.22})`;
      bx.fillRect(rs(i + bk) * w - w * 0.2, y, w * (0.1 + k * 0.5), 1 + k * 2);
    }
    const shift = bx.getImageData(0, clamp(at, 0, h - 12) | 0, w, 12);
    bx.putImageData(shift, w * 0.03 + o.j() * 3, clamp(at, 0, h - 12) | 0);
    bx.fillStyle = '#0005';
    for (let y = 0; y < h; y += 3) bx.fillRect(0, y, w, 1);
    const s = (performance.now() / 1000) | 0,
      z = Math.max(17, Math.min(w, h) * 0.062);
    bx.font = `${z}px ${skin.font},monospace`;
    bx.fillStyle = '#eef2ffb0';
    bx.textAlign = 'left';
    bx.fillText(
      'SP ' + [0, (s / 60) % 60, s % 60].map((v) => String(v | 0).padStart(2, '0')).join(':'),
      w * 0.04,
      h - z * 1.1,
    );
    bx.textAlign = 'right';
    if (s % 2) bx.fillText('PLAY', w * 0.96, h - z * 1.1);
  },
  // ink and screentone
  (o) => {
    const { w, h } = o,
      q = Math.max(5, w / 74),
      paper = skin.pal[0],
      ink = skin.pal[2];
    bx.fillStyle = skin.dark ? '#5a5351' : ink;
    for (let yy = 0; yy * q < h; yy++)
      for (let xx = 0; xx * q < w; xx++) {
        const px = (xx + (yy % 2) / 2) * q,
          py = yy * q,
          d = Math.hypot((px - w) / w, (py - h * 0.02) / h),
          v = clamp(0.52 - d * 0.62) + clamp((py / h - 0.72) * 0.9);
        if (v > 0.04) {
          bx.beginPath();
          bx.arc(px, py, q * 0.62 * Math.sqrt(v), 0, TAU);
          bx.fill();
        }
      }
    if (skin.dark) bx.fillStyle = '#3d3738';
    rays(o, 46, 0.66, 0.55);
    stamp(skin.dark ? ink : paper, o.x + o.j() * 0.4, o.y, o.s * (skin.dark ? 1.025 : 1.045));
    stamp(skin.dark ? paper : ink, o.x + o.j() * 0.4, o.y, o.s);
    const keep = g,
      [ex, ey] = EYES.n,
      x = o.x + (ex - 0.5) * o.s,
      y = o.y + (ey - 0.5) * o.s,
      k = o.s * 0.05;
    g = keep;
    if (!o.open) return;
    bx.fillStyle = redNow();
    bx.beginPath();
    bx.moveTo(x - k * 1.5, y - k * 0.9);
    bx.lineTo(x + k * 1.3, y + k * 0.1);
    bx.lineTo(x - k * 0.5, y + k * 0.75);
    bx.fill();
    bx.fillStyle = '#f4efe3';
    bx.beginPath();
    bx.arc(x - k * 0.25, y - k * 0.02, k * 0.24, 0, TAU);
    bx.fill();
  },
  // they come down one row at a time
  (o) => {
    const c = lilCanvas,
      x = c.getContext('2d'),
      z = Math.min(o.w, o.h) / 96,
      w = (c.width = Math.ceil(o.w / z)),
      h = (c.height = Math.ceil(o.h / z)),
      step = (bk / 5) | 0;
    x.fillStyle = PAGE;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      x.fillStyle = ['#7a35c9', '#43207a', '#fff6d6'][i % 3];
      x.fillRect((rs(i) * w) | 0, ((rs(i + 50) * h + bk * (0.2 + (i % 3) * 0.3)) % h) | 0, 1, 1);
    }
    const n = 15,
      go = Math.abs((step % 16) - 8) - 4;
    for (let row = 0; row < 4; row++)
      for (let q = 0; q < Math.ceil(w / n) + 1; q++) {
        if (rs(q * 7 + row * 3 + 1) < 0.16) continue;
        const k = 'rnbp'[row];
        x.drawImage(
          tint('b' + k, ['#43207a', '#5a2aa0', '#3a1a6b', '#2f1558'][row]),
          q * n + go + (row % 2) * 2 - 4,
          ((h * 0.6) | 0) + row * 14 + (step % 2),
          13,
          13,
        );
      }
    const s = o.s / z,
      hx = (o.x / z) | 0,
      hy = ((o.y / z) | 0) + (step % 2);
    for (const [col, d] of [
      ['#43207a', -4],
      ['#7a35c9', -2],
      [PAGE, 0],
    ])
      x.drawImage(tint('wn', col), hx - s / 2 + d, hy - s / 2, s, s);
    if (o.open) {
      const ex = (hx + (EYES.n[0] - 0.5) * s) | 0,
        ey = (hy + (EYES.n[1] - 0.5) * s) | 0;
      x.fillStyle = redNow();
      x.fillRect(ex - 5, ey - 2, 9, 3);
      x.fillRect(ex - 3, ey + 1, 6, 1);
      x.fillStyle = '#fff';
      x.fillRect(ex - 1, ey - 1, 2, 2);
    }
    bx.imageSmoothingEnabled = false;
    bx.drawImage(c, 0, 0, w * z, h * z);
    bx.imageSmoothingEnabled = true;
  },
  // warm body in a cold room
  (o) => {
    const { w, h } = o,
      t = bk * 0.05,
      blob = (x, y, R, c) => {
        const q = bx.createRadialGradient(x, y, 0, x, y, R);
        q.addColorStop(0, c);
        q.addColorStop(1, c.slice(0, 7) + '00');
        bx.fillStyle = q;
        bx.fillRect(x - R, y - R, R * 2, R * 2);
      };
    for (let i = 0; i < 6; i++)
      blob(
        w * (rs(i) + 0.14 * Math.sin(t + i * 2)),
        h * (0.35 + rs(i + 9) * 0.7 + 0.05 * Math.cos(t * 0.7 + i)),
        Math.max(w, h) * (0.16 + rs(i + 4) * 0.16),
        ['#2c0a52cc', '#4a0c6ecc', '#1d0a4ecc'][i % 3],
      );
    bx.filter = `blur(${Math.max(3, o.s * 0.012)}px)`;
    [
      ['#3a0a6e', 1.1],
      ['#7d0f8e', 1.04],
      ['#d6286a', 0.99],
      ['#ff7a1f', 0.93],
    ].forEach(([c, k], i) => stamp(c, o.x + o.s * 0.012 * i, o.y + o.s * 0.016 * i, o.s * k));
    bx.filter = 'none';
    const ex = o.x + (EYES.n[0] - 0.5) * o.s,
      ey = o.y + (EYES.n[1] - 0.5) * o.s,
      R = o.s * 0.17;
    blob(ex, ey, R, '#ffe96bff');
    if (o.open) blob(ex, ey, R * 0.42, '#ffffffff');
    bx.strokeStyle = bx.fillStyle = '#ffffffd0';
    bx.lineWidth = Math.max(1, w * 0.003);
    const k = R * 0.9;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      bx.beginPath();
      bx.moveTo(ex + a * k, ey + b * k * 0.55);
      bx.lineTo(ex + a * k, ey + b * k);
      bx.lineTo(ex + a * k * 0.55, ey + b * k);
      bx.stroke();
    }
    const z = Math.max(12, Math.min(w, h) * 0.036);
    bx.font = `${z}px ${skin.font},sans-serif`;
    bx.textAlign = 'right';
    bx.fillText((38.4 + Math.sin(t * 2) * 0.4).toFixed(1) + '°', ex + k, ey + k + z * 1.25);
    // scale down the side
    const bar = bx.createLinearGradient(0, h * 0.97, 0, h * 0.66);
    ['#1d0a4e', '#7d0f8e', '#d6286a', '#ff7a1f', '#ffe96b', '#ffffff'].forEach((c, i) =>
      bar.addColorStop(i / 5, c),
    );
    bx.fillStyle = bar;
    bx.fillRect(w - w * 0.03, h * 0.66, w * 0.014, h * 0.31);
  },
  // drawn to scale
  (o) => {
    const { w, h } = o,
      q = Math.max(13, Math.min(w, h) / 20),
      line = (x1, y1, x2, y2) => {
        bx.beginPath();
        bx.moveTo(x1, y1);
        bx.lineTo(x2, y2);
        bx.stroke();
      };
    bx.lineWidth = 1;
    for (let i = 0; i * q < Math.max(w, h); i++) {
      bx.strokeStyle = i % 5 ? '#ffffff0e' : '#ffffff24';
      line(i * q, 0, i * q, h);
      line(0, i * q, w, i * q);
    }
    const e = o.s * 0.007;
    for (let i = 0; i < 12; i++)
      stamp('#cfe6ff', o.x + Math.cos((i / 12) * TAU) * e, o.y + Math.sin((i / 12) * TAU) * e, o.s);
    stamp('#123a82', o.x, o.y, o.s);
    bx.save();
    bx.beginPath();
    for (let i = -h; i < w + h; i += q * 0.55) {
      bx.moveTo(i, 0);
      bx.lineTo(i - h, h);
    }
    bx.strokeStyle = '#ffffff12';
    bx.stroke();
    bx.restore();
    const ex = o.x + (EYES.n[0] - 0.5) * o.s,
      ey = o.y + (EYES.n[1] - 0.5) * o.s;
    bx.strokeStyle = bx.fillStyle = redNow();
    bx.lineWidth = Math.max(1.2, o.s * 0.003);
    for (const R of [0.035, 0.085]) {
      bx.beginPath();
      bx.arc(ex, ey, o.s * R, 0, TAU);
      bx.stroke();
    }
    if (o.open) {
      bx.beginPath();
      bx.arc(ex, ey, o.s * 0.014, 0, TAU);
      bx.fill();
    }
    bx.setLineDash([q * 0.5, q * 0.2, q * 0.1, q * 0.2]);
    line(0, ey, w, ey);
    line(ex, 0, ex, h);
    bx.setLineDash([]);
    bx.strokeStyle = bx.fillStyle = '#cfe6ffb0';
    const z = Math.max(11, Math.min(w, h) * 0.034),
      y = h * 0.93;
    bx.font = `${z}px ${skin.font},sans-serif`;
    bx.textAlign = 'center';
    line(w * 0.06, y, w * 0.38, y);
    line(w * 0.62, y, w * 0.94, y);
    for (const x of [0.06, 0.94]) line(w * x, y - z * 0.7, w * x, y + z * 0.7);
    bx.fillText('8 x 8', w / 2, y + z * 0.36);
  },
];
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
const script = (src) =>
  new Promise((y, x) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = y;
    s.onerror = () => {
      s.remove();
      x(new Error(src));
    };
    document.head.append(s);
  });
let libbing = null;
const lib = () =>
  window.Peer
    ? Promise.resolve()
    : (libbing ||= script('peerjs.min.js')
        .catch(() => script('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'))
        .finally(() => (libbing = null)));
// have it ready before anyone asks for a link
addEventListener('load', () => setTimeout(() => lib().catch(() => {}), 2500));
function pane(t, b, f) {
  unshut($('net'));
  $('net').hidden = false;
  $('np').textContent = t;
  $('nb').hidden = !b;
  $('nb').textContent = b || '';
  $('nb').onclick = f || null;
  $('nl').hidden = true;
}
// everybody has a code. type somebody's code and their phone rings
const ABC = 'bcdfghjkmnpqrstvwxyz23456789',
  tidy = (v) =>
    [...String(v).toLowerCase()]
      .filter((c) => ABC.includes(c))
      .join('')
      .slice(0, 6),
  caps = (c) => c.toUpperCase(),
  nick = (v) =>
    String(v ?? '')
      .replace(/[^\p{L}\p{N} _.-]/gu, '')
      .trim()
      .slice(0, 14);
const mine = (() => {
  let c = store.get('code');
  if (!c || tidy(c) !== c || c.length !== 6) {
    c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (v) => ABC[v % ABC.length]).join('');
    store.set('code', c);
  }
  return c;
})();
const pals = () => {
  const l = saved('pals', []);
  return Array.isArray(l) ? l.filter((p) => p && tidy(p.code) === p.code) : [];
};
const nameOf = (c, n) => n || (c ? '' : 'friend') || pals().find((p) => p.code === c)?.name || caps(c);
function befriend(code, name) {
  const l = pals(),
    was = l.find((p) => p.code === code);
  store.set(
    'pals',
    JSON.stringify([{ code, name: name || was?.name || '' }, ...l.filter((p) => p !== was)].slice(0, 12)),
  );
}
const unfriend = (code) => store.set('pals', JSON.stringify(pals().filter((p) => p.code !== code)));

let hq = null,
  signal = 'off',
  bumps = 0,
  ringing = null;
const nope = {};
const LINE = {
  off: 'not connected',
  wait: 'connecting',
  on: 'you’re on. friends can call you while this page is open',
  tab: 'phonkmate is already open in another tab. use that one',
  dead: 'can’t connect. check your internet',
};
function lamp(v) {
  signal = v;
  $('cs').textContent = LINE[v];
  $('cs').classList.toggle('lit', v === 'on');
  for (const f of waiting.splice(0)) v === 'wait' ? waiting.push(f) : f(v === 'on');
}
const waiting = [];
function online() {
  if (signal === 'on' && hq?.open) return Promise.resolve(true);
  if (signal !== 'wait') plug();
  return new Promise((y) => waiting.push(y));
}
async function plug() {
  lamp('wait');
  try {
    await lib();
  } catch {
    lamp('dead');
    return;
  }
  if (hq && !hq.destroyed) hq.destroy();
  const p = (hq = new Peer('phonkmate-' + mine, window.PHONK_PEER || {})),
    ours = () => hq === p;
  p.on('open', () => {
    if (!ours()) return;
    bumps = 0;
    store.set('calls', '1');
    lamp('on');
  });
  p.on('connection', (c) => ours() && incoming(c));
  p.on('disconnected', () => {
    if (!ours() || p.destroyed || signal === 'tab' || signal === 'dead') return;
    lamp('wait');
    setTimeout(() => ours() && !p.destroyed && p.disconnected && p.reconnect(), 1500);
  });
  p.on('error', (e) => {
    if (!ours()) return;
    if (e.type === 'peer-unavailable') {
      if (!net || net.host) return;
      if (net.on) retry();
      else missed(`${nameOf(net.code)} isn’t on right now. they need phonkmate open.`);
      return;
    }
    if (e.type === 'webrtc') return;
    // a refresh can leave the old line open for a few seconds
    if (++bumps < 7)
      setTimeout(
        () => ours() && !(p.open && !p.disconnected) && plug(),
        e.type === 'unavailable-id' ? 2500 : 1500 * bumps,
      );
    else {
      bumps = 0;
      lamp(e.type === 'unavailable-id' ? 'tab' : 'dead');
    }
  });
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && hq && !hq.destroyed && hq.disconnected) hq.reconnect();
});

function missed(t) {
  const { code, ask, link } = net;
  if (link) {
    drop_();
    pane(t, 'try again', () => join(link));
    return;
  }
  drop_();
  pane(t, 'try again', () => call(code, ask));
  $('nl').hidden = false;
}
const askFor = () => ({
  kind: opt.kind,
  clock: clockOf(opt.clock),
  fen: firstFen(opt.kind),
  color: opt.side === 'r' ? rnd(['w', 'b']) : opt.side,
});
async function call(code, ask) {
  audioOn();
  hush_();
  const k = (net = { peer: null, conn: null, q: [], tries: 0, code, ask, back: !ask });
  const cancel = () => {
    if (net === k) leave();
    shut($('net'));
  };
  pane(ask ? `calling ${nameOf(code)}` : 'getting you back in', 'cancel', cancel);
  const ok = await online();
  if (net !== k) return;
  if (!ok) {
    missed(LINE[signal]);
    return;
  }
  k.go = () => {
    if (net !== k || !hq || hq.destroyed) return;
    if (!hq.open || hq.disconnected) {
      retry();
      return;
    }
    wire(
      hq.connect('phonkmate-' + code, {
        reliable: true,
        metadata: { tab, code: mine, name: nick(store.get('name')), ask, back: k.back },
      }),
    );
  };
  k.go();
  setTimeout(() => {
    if (net !== k || k.on || k.conn?.open) return;
    missed('can’t get through. one of your networks is probably blocking it, try mobile data.');
  }, 20000);
}
// the older way, for when codes won't work: a link that's good for one game
const ALL = 'abcdefghjkmnpqrstuvwxyz23456789';
function keepUp(p, k) {
  p.on('disconnected', () => {
    if (net === k && !p.destroyed) setTimeout(() => net === k && !p.destroyed && p.reconnect(), 1500);
  });
}
async function host() {
  audioOn();
  hush_();
  const code = Array.from(crypto.getRandomValues(new Uint8Array(7)), (v) => ALL[v % ALL.length]).join(''),
    { color, ...game_ } = askFor(),
    k = (net = { game: game_, host: true, conn: null, color, q: [] }),
    again = () => {
      if (net === k) leave();
      host();
    };
  pane('getting a link');
  try {
    await lib();
  } catch {
    if (net === k) pane(LINE.dead, 'try again', again);
    return;
  }
  if (net !== k) return;
  const p = (k.peer = new Peer('phonkmate-' + code, window.PHONK_PEER || {}));
  keepUp(p, k);
  p.on('open', () => {
    if (net !== k || k.on) return;
    const u = site() + '#' + code;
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
    const old = k.conn;
    if (net !== k || (old?.open && c.metadata?.tab !== k.guest)) {
      refuse(c, 'busy');
      return;
    }
    k.guest = c.metadata?.tab;
    wire(c);
    if (old && old !== c) old.close();
  });
  p.on('error', (e) => {
    if (net === k && !k.on) pane(`couldn’t make a link (${e.type}).`, 'try again', again);
  });
}
async function join(link) {
  audioOn();
  hush_();
  const k = (net = { conn: null, q: [], tries: 0, link }),
    again = () => {
      if (net === k) leave();
      join(link);
    };
  pane('connecting');
  try {
    await lib();
  } catch {
    if (net === k) pane(LINE.dead, 'try again', again);
    return;
  }
  if (net !== k) return;
  const p = (k.peer = new Peer(window.PHONK_PEER || {}));
  keepUp(p, k);
  k.go = () => {
    if (net !== k || p.destroyed) return;
    if (p.disconnected) retry();
    else wire(p.connect('phonkmate-' + link, { reliable: true, metadata: { tab } }));
  };
  p.on('open', () => net === k && !k.conn && k.go());
  p.on('error', (e) => {
    if (net !== k) return;
    if (k.on) retry();
    else
      pane(
        e.type === 'peer-unavailable'
          ? 'that game isn’t open anymore. ask for a new link.'
          : `couldn’t connect (${e.type}).`,
        'try again',
        again,
      );
  });
  setTimeout(() => {
    if (net === k && !k.on)
      pane(
        'still trying. one of your networks is probably blocking it, try mobile data.',
        'try again',
        again,
      );
  }, 15000);
}
const oneLink = () => {
  for (const q of ['book', 'net']) shut($(q));
  $('nh').textContent = 'one-time link';
  setup('friend', host, 'get a link');
};
function refuse(c, t) {
  const bye = () => {
    c.send({ t });
    setTimeout(() => c.close(), 500);
  };
  if (c.open) bye();
  else c.on('open', bye);
}
function incoming(c) {
  const m = c.metadata || {},
    code = tidy(m.code);
  if (code.length !== 6 || code === mine) {
    c.close();
    return;
  }
  // same person, same game, their phone just dropped for a bit
  if (m.back) {
    if (net?.host && net.on && net.guest === m.tab && net.code === code) {
      const old = net.conn;
      wire(c);
      if (old && old !== c) old.close();
    } else refuse(c, 'bye');
    return;
  }
  // both of us called at the same time
  if (net && !net.on && !net.host && net.code === code) {
    if (mine < code) answerCall(c, m);
    return;
  }
  if (net || ringing || rec) refuse(c, 'busy');
  else if ((nope[code] || 0) > 1) refuse(c, 'no');
  else ring(c, m, code);
}
function ring(c, m, code) {
  const a = fair(m.ask || {}),
    who = nameOf(code, nick(m.name)),
    bits = [a.clock ? `${a.clock.mins}+${a.clock.inc}` : 'no clock', TYPES[a.kind]?.name || 'normal'];
  ringing = c;
  $('rName').textContent = who;
  $('rWhat').textContent =
    `wants to play. ${bits.join(', ')}, you’re ${m.ask?.color === 'w' ? 'black' : 'white'}`;
  $('ring').hidden = false;
  const buzz = () => {
    sfx('check', 0.7);
    setTimeout(() => ringing === c && sfx('check', 0.7, 1.25), 170);
  };
  buzz();
  const t = setInterval(buzz, 2600),
    stop = () => {
      clearInterval(t);
      clearTimeout(late);
      if (ringing !== c) return false;
      ringing = null;
      $('ring').hidden = true;
      return true;
    },
    late = setTimeout(() => stop() && refuse(c, 'no'), 45000);
  ringing.stop = stop;
  c.on('close', stop);
  // the caller checks in every few seconds. silence means they hung up
  let heard = Date.now();
  const gone_ = setInterval(() => {
    if (ringing !== c) clearInterval(gone_);
    else if (Date.now() - heard > 10000) stop();
  }, 1000);
  c.on('data', (d) => {
    heard = Date.now();
    if (d?.t === 'bye') stop();
  });
  $('ry').onclick = () => {
    audioOn();
    if (stop()) answerCall(c, m);
  };
  $('rn').onclick = () => {
    if (!stop()) return;
    nope[code] = (nope[code] || 0) + 1;
    refuse(c, 'no');
  };
}
const hush_ = () => {
  const c = ringing;
  if (c?.stop()) refuse(c, 'busy');
};
function answerCall(c, m) {
  const old = net;
  const { kind: k, clock: t, fen } = fair(m.ask || {});
  net = {
    game: { kind: TYPES[k] ? k : 'normal', clock: t, fen },
    host: true,
    conn: null,
    code: tidy(m.code),
    name: nick(m.name),
    color: m.ask?.color === 'w' ? 'b' : 'w',
    guest: m.tab,
    q: [],
  };
  try {
    new Chess(fen || undefined);
  } catch {
    net.game.fen = firstFen(net.game.kind);
  }
  old?.conn?.close();
  wire(c);
}
function retry() {
  const k = net;
  if (!k || k.host || k.wait) return;
  if (++k.tries > 20) {
    finish('lost connection', '');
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
  const opened = () => {
    if (net !== k || k.conn !== c) return;
    k.seen = Date.now();
    k.tries = 0;
    if (k.host) {
      const keep = k.on && !over && game.history().length;
      c.send({
        t: 'start',
        name: nick(store.get('name')),
        color: other(k.color),
        ...k.game,
        ...(keep && { pgn: game.pgn(), left }),
      });
      if (!k.on || over) start(k.color, k.game);
      else hud();
    } else if (!k.on && !k.back && k.code)
      pane(`${nameOf(k.code)}’s phone is ringing`, 'cancel', $('nb').onclick);
  };
  if (c.open) opened();
  else c.on('open', opened);
  c.on('data', (m) => {
    if (net !== k || k.conn !== c || !m || typeof m !== 'object') return;
    k.seen = Date.now();
    if (m.t === 'start' && !k.host) {
      if (m.name) k.name = nick(m.name);
      start(m.color === 'b' ? 'b' : 'w', fair(m));
    } else if (m.t === 'm' && k.on) {
      k.q.push(m);
      pump();
    } else if (m.t === 'draw' && k.on && !over) {
      if (k.draw === 'mine') {
        agree();
        return;
      }
      k.draw = 'theirs';
      offer('accept draw');
      $('draw').classList.add('hot');
      sfx('check', 0.6);
      hud();
    } else if (m.t === 'drawok' && k.on && k.asked && !over) agree();
    else if (m.t === 'resign' && k.on && !over) finish('they gave up', '', me);
    else if (m.t === 'flag' && k.on && !over) finish('they ran out of time', '', me);
    else if (m.t === 'again') {
      k.theirs = true;
      if (over && !k.mine) $('again').textContent = 'rematch? they’re in';
      both();
    } else if (m.t === 'bye' && !k.on) missed('that game is over.');
    else if (m.t === 'bye') {
      drop_();
      if (!over) finish('they left', '');
      $('again').textContent = 'play a bot';
    } else if (m.t === 'no' && !k.on) missed(`${nameOf(k.code)} said no, or didn’t pick up.`);
    else if (m.t === 'busy' && !k.on) missed(`${nameOf(k.code)} is in a game right now.`);
  });
  c.on('close', () => {
    if (net !== k || k.conn !== c) return;
    if (k.on) {
      hud();
      retry();
    } else if (!k.host) missed('the call dropped.');
  });
}
setInterval(() => {
  const k = net;
  if (!k?.conn?.open) return;
  k.conn.send({ t: 'hi' });
  if (k.on && Date.now() - k.seen > 20000) k.conn.close();
}, 4000);
const fair = (m) => {
  const n = (x, top) => clamp(Number(x) || 0, 0, top),
    clock = m.clock && { mins: n(m.clock.mins, 60), inc: n(m.clock.inc, 60) };
  return {
    kind: m.kind,
    clock,
    fen: String(m.fen || ''),
    pgn: String(m.pgn || ''),
    left: m.left && clock ? { w: n(m.left.w, 9e6), b: n(m.left.b, 9e6) } : null,
  };
};
async function start(color, o) {
  const k = net;
  while (rec) await wait(300);
  if (net !== k) return;
  if (E) endEdit(true);
  k.on = k.back = true;
  if (k.code) befriend(k.code, k.name);
  if (!k.host) put_('call', k.code || k.link);
  k.mine = k.theirs = false;
  k.draw = k.asked = null;
  k.q = [];
  cut(() => begin({ ...o, side: color }), { now: true });
}
function pump() {
  if (!net?.on || busy || over || menu || game.turn() === me || !net.q.length) return;
  const m = net.q.shift(),
    l = game
      .moves({ verbose: true })
      .find((x) => x.from === m.from && x.to === m.to && (x.promotion || '') === (m.promotion || ''));
  if (l) {
    if (clock && m.left >= 0) left[other(me)] = Math.min(+m.left, left[other(me)] + 5000) - clock.inc * 1000;
    play({ from: l.from, to: l.to, promotion: l.promotion });
  } else if (!net.host) net.conn.close();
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
  k.color = other(k.color);
  k.game.fen = firstFen(k.game.kind);
  k.conn.send({ t: 'start', color: other(k.color), ...k.game });
  start(k.color, k.game);
}
// which game to walk back into after a refresh
function put_(k, v) {
  try {
    if (v) sessionStorage.setItem('phonkmate.' + k, v);
    else sessionStorage.removeItem('phonkmate.' + k);
  } catch {}
}
function drop_() {
  const k = net;
  net = null;
  put_('call');
  if (!k) return;
  clearTimeout(k.wait);
  const c = k.conn,
    end = () => {
      c?.close();
      k.peer?.destroy();
    };
  // hung up before it even connected, so say it once it does
  if (c && !c.open)
    c.on('open', () => {
      c.send({ t: 'bye' });
      setTimeout(end, 400);
    });
  setTimeout(end, c && !c.open ? 9000 : 400);
}
function leave() {
  if (net?.conn?.open) net.conn.send({ t: 'bye' });
  drop_();
}
addEventListener('pagehide', () => {
  if (net?.host && net.conn?.open) net.conn.send({ t: 'bye' });
  hq?.destroy();
});
addEventListener('pageshow', (e) => e.persisted && store.get('calls') && plug());
if (window.RTCPeerConnection) {
  $('friend').onclick = () => phonebook();
  if (store.get('calls')) addEventListener('load', () => setTimeout(() => signal === 'off' && plug(), 1200));
} else $('friend').disabled = true;
function phonebook() {
  audioOn();
  if (signal !== 'on' && signal !== 'wait') plug();
  $('mine').textContent = caps(mine);
  $('dn').value = nick(store.get('name'));
  $('dc').value = $('de').textContent = '';
  const box = $('pals'),
    l = pals();
  box.textContent = '';
  $('ph').hidden = !l.length;
  for (const p of l) {
    const row = document.createElement('div'),
      b = document.createElement('button'),
      n = document.createElement('b'),
      c = document.createElement('em'),
      x = document.createElement('button');
    n.textContent = p.name || caps(p.code);
    c.textContent = p.name ? caps(p.code) : '';
    b.append(n, c);
    b.onclick = () => dial(p.code);
    x.textContent = 'remove';
    x.onclick = () => {
      unfriend(p.code);
      row.remove();
      $('ph').hidden = !box.children.length;
    };
    row.append(b, x);
    box.append(row);
  }
  sheet('book');
}
function dial(code) {
  $('nh').textContent = 'play a friend';
  shut($('book'));
  setup('friend', () => call(code, askFor()), 'call ' + nameOf(code));
}
$('ol').onclick = $('nl').onclick = () => {
  if (net && !net.on) leave();
  oneLink();
};
$('dial').onsubmit = (e) => {
  e.preventDefault();
  const c = tidy($('dc').value);
  $('de').textContent =
    c.length !== 6 ? 'codes are 6 letters and numbers' : c === mine ? 'that’s your own code' : '';
  if ($('de').textContent) return;
  $('dc').blur();
  dial(c);
};
$('dc').oninput = () => {
  const v = caps(tidy($('dc').value));
  if (v !== $('dc').value) $('dc').value = v;
  $('de').textContent = '';
};
$('dn').onchange = () => store.set('name', ($('dn').value = nick($('dn').value)));
const flash = (b, t) => {
  const was = b.dataset.t || (b.dataset.t = b.textContent);
  b.textContent = t;
  setTimeout(() => (b.textContent = was), 1200);
};
$('cc').onclick = async () => {
  try {
    await navigator.clipboard.writeText(caps(mine));
    flash($('cc'), 'copied');
  } catch {
    flash($('cc'), 'can’t copy');
  }
};
$('cl').onclick = async () => {
  const u = site() + '#' + mine;
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches)
      await navigator.share({ text: `play me, my code is ${caps(mine)}: ${u}` });
    else {
      await navigator.clipboard.writeText(u);
      flash($('cl'), 'copied');
    }
  } catch {}
};
$('nx').onclick = () => {
  if (location.hash) history.replaceState(null, '', site());
  $('nh').textContent = 'play a friend';
  if (net && !net.on) leave();
  toMenu();
};

// every edit on its own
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
$('seeIntro').onclick = () => {
  shut($('sett'));
  opening(true);
};
$('testB').onclick = () => cut(tryEdits, { from: $('testB'), k: 'wn' });
function tryEdits() {
  reset();
  rush = false;
  run = null;
  kind = 'normal';
  me = 'w';
  game = new Chess(DEMO.checkmate[3]);
  enter('every edit');
  menu = demo = true;
  $('info').hidden = $('moves').hidden = $('keys').hidden = true;
  $('list').hidden = false;
}
$('list').innerHTML = Object.keys(DEMO)
  .map((k) => `<button data-k="${k}">${k}</button>`)
  .join('');
$('list').onclick = (e) => {
  const k = e.target.dataset.k;
  if (!k) return;
  audioOn();
  reset();
  const [, a, b, fen] = DEMO[k];
  game = new Chess(fen);
  sync();
  hud();
  for (const x of $('list').children) x.classList.toggle('lit', x === e.target);
  later(() => play({ from: a, to: b }), 450);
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
const brag = () => (rv ? 'from my game, made on phonkmate ' + site() : shareText());
$('clip').onclick = () => record_();
function record_() {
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
    for (const k of ['clip', 'mkClip']) $(k).lastChild.textContent = 'can’t record';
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
    earn('clip');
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
}
function stopRec() {
  const m = rec.m;
  setTimeout(() => {
    if (m.state !== 'inactive') m.stop();
  }, 350);
}
const HORSE = new Path2D(
    'M43 0L55 15L64 27L70 42L72 58V98H18L21 84L39 66L43 53L31 58L24 66L21 74L8 71L2 61L3 53L17 31L21 20L38 12z',
  ),
  MANE = new Path2D(
    'M60 13H84L79 25H68zM71 29H104L99 41H76zM78 45H92L87 57H79zM79 61H111L106 73H79zM79 77H98L93 98H79z',
  ),
  GLARE = new Path2D('M12 46L24 31L53 25L38 38z');

// the opening. four pieces, one eye, then the logo on the drop
const BARS = [
  'M60 13H84L79 25H68z',
  'M71 29H104L99 41H76z',
  'M78 45H92L87 57H79z',
  'M79 61H111L106 73H79z',
  'M79 77H98L93 98H79z',
].map((d) => new Path2D(d));
const io = $('intro'),
  ic = io.querySelector('canvas'),
  ix = ic.getContext('2d'),
  kickOut = (x, k = 2.2) => 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
function opening(now) {
  const again = now === true,
    BEAT = 60 / CUE.intro[1],
    DROP = 6 * BEAT,
    LOGO = DROP + 12 * BEAT,
    FLY = LOGO + 4 * BEAT,
    END = FLY + 0.55,
    home = $('home');
  let t0 = 0,
    off = 0,
    last = -1,
    raf_ = 0,
    src = null,
    spot = null,
    shown = false,
    done = false;
  introing = true;
  io.hidden = false;
  document.documentElement.classList.remove('nointro');
  io.classList.toggle('go', again);
  if (again) stopMusic(0.2);
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
  const look = () => {
    const a = document.querySelector('.logo svg').getBoundingClientRect(),
      b = document.querySelector('.logo span').getBoundingClientRect();
    return { a, b };
  };
  const face_ = (k, x, y, s, rot, al) => {
    const keep = g;
    g = X;
    eyes(k, x, y, s, rot, al);
    g = keep;
  };
  let X = ix;
  // ---- the lens: draw on g, push it through the edit shader, copy it over
  function lens() {
    resize();
    for (const k in fx) if (!['t', 'hu', 'th'].includes(k)) fx[k] = 0;
    fx.t = (performance.now() / 1000) % 97;
    is3 = false;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  function themed(w, h, f) {
    g.save();
    g.scale(W / w, H / h);
    X = g;
    f();
    X = ix;
    g.restore();
  }
  function develop(w, h) {
    post();
    ix.drawImage(cv, 0, 0, w, h);
  }
  // a game that never happened. the knight is about to end it
  let cast_ = null;
  function cast() {
    if (cast_) return cast_;
    const at = (q) => ({ x: q.charCodeAt(0) - 96.5, y: 8.5 - q[1] }),
      men = [];
    for (const row of new Chess('r2q1r1k/pb1n2pp/1p2p3/3pN3/3P4/1BP1P3/P4PPP/R2Q1RK1 w - - 0 1').board())
      for (const c of row) if (c) men.push({ k: c.color + c.type, ...at(c.square) });
    const a = at('e5'),
      b = at('f7'),
      pa = men.find((m) => m.x === a.x && m.y === a.y),
      pv = men.find((m) => m.k === 'bk');
    cast_ = {
      men,
      pa,
      pv,
      gone: null,
      a,
      b,
      v: { x: pv.x, y: pv.y },
      dx: 0.7,
      dy: -0.7,
      sg: 1,
      seed: 12.4,
      cr: crackPaths(12.4),
      t: 0,
      L: 0,
      beat: BEAT,
      bars: 1,
      mate: true,
      good: true,
      lv: 4,
      k: 0,
      fork: null,
      from: { x: a.x, y: a.y, up: 0 },
    };
    for (const q of ['wn', 'bk']) tint(q, '#ff1626', 90);
    prep3(cast_);
    return cast_;
  }
  const RED3 = [1, 0.05, 0.1],
    crowd = (i) => ['bp', 'br', 'bb', 'bn', 'bq', 'bp', 'br', 'bp'][(rs(i * 1.7) * 8) | 0];
  // low and fast between two rows of them, all turning to look
  function aisle(q, e) {
    const z = mix(15, 1.4, q ** 1.5),
      c = {
        fov: 1.2 - q * 0.3,
        x: 4 + Math.sin(q * 9) * 0.25,
        y: 0.42 + 0.25 * (1 - q),
        z,
        az: Math.sin(q * 7) * 0.12,
        el: 0.1 + 0.12 * (1 - q),
        r: Math.sin(q * 11) * 0.13,
        d: 2.4,
      };
    for (let i = 0; i < 20; i++)
      for (let x = 1; x < 7; x++)
        slab(
          x + 0.005,
          0,
          i - 2,
          0.99,
          0.4,
          0.99,
          ((x + i) % 2 ? cDK : cLT).map((v) => v * 0.42),
        );
    for (let i = 0; i < 16; i++)
      for (const m of [-1, 1]) {
        const zz = 1.5 + i,
          near = clamp(1 - (zz - z + 1) / 7),
          up = back(clamp(near * 3.5));
        card(4 + m * (0.86 + 0.08 * Math.sin(i * 3)), 0, zz, {
          l: LY(crowd(i * 2 + (m > 0))),
          pop: up,
          yaw: m * -0.35 * near,
          s: 1.25,
          tc: RED3,
          ta: i % 2 ? 0.75 : 0,
          edge: [0.75, 0.03, 0.07],
        });
        // two hot dots on each of them
        if (up > 0.7 && !((i * 2 + (m > 0)) % 3))
          card(4 + m * 0.83, 0.06, zz + 0.1, { l: 13, s: 0.9, n: 1, tc: RED3, ta: 0.35, list: G3.g });
      }
    beam(4, 16, 4, 0.8, 1, 0.03, 0.1, [1, 0.05, 0.08]);
    atk3(e, 4, 0, 0.5, { s: 1.5 + q * 0.5, glow: 0.5 + q * 0.8, yaw: Math.sin(q * 20) * 0.1 });
    return [c, [0.1, 0.004, 0.014], 0.075];
  }
  // everything on the board gets pulled around him
  function vortex(q, kick, T, e) {
    const c = {
      fov: 1.05,
      x: 0,
      y: 1.5,
      z: 0,
      az: -T * 1.9,
      el: 0.35 - q * 0.55,
      r: q * 1.3 - 0.5,
      d: (6.2 - 3 * q) * pf(),
    };
    for (let i = 0; i < 54; i++) {
      const a = i * 2.399 + T * (7 - i * 0.07),
        R = 1.5 + i * 0.065 - kick * 0.35,
        y = ((i * 0.37 + T * 3.2) % 6.4) - 1.6;
      card(Math.cos(a) * R, y, Math.sin(a) * R, {
        l: LY((i % 4 ? 'b' : 'w') + 'pnbrq'[i % 5]),
        yaw: -a + 1.57,
        roll: a * 1.5 + i,
        pitch: Math.sin(T * 6 + i) * 0.8,
        s: 0.95,
        n: 3,
        edge: [0.25, 0.02, 0.04],
        ta: i % 4 ? 0.15 : 0,
      });
    }
    atk3(e, 0, 0.55, -0.4, { yaw: c.az, s: 2.1 + kick * 0.35, glow: 1.2, n: 14, th: 0.3 });
    return [c, [0.72, 0.01, 0.05], 0.035];
  }
  // a wall of them, and the beat goes through it
  function wall(q, kick, T, e) {
    const c = {
      fov: 0.95,
      x: mix(-0.9, 0.35, q),
      y: mix(1.7, 2.5, q),
      z: 0,
      az: mix(-0.95, 0.5, q),
      el: mix(-0.25, 0.18, q),
      r: mix(0.5, -0.16, q),
      d: mix(3.2, 6.6, q) * pf(),
    };
    for (let y = -4; y < 7; y++)
      for (let x = -6; x < 7; x++) {
        const d = Math.hypot(x, y - 2),
          w = Math.exp(-((d - ((T * 11) % 9)) ** 2) * 0.7),
          me_ = x === 0 && y === 2;
        if (me_) continue;
        card(x * 1.02, y * 1.02, w * 1.5, {
          l: LY(crowd(x * 13 + y * 7 + 90)),
          s: 1 + w * 0.35,
          roll: w * 0.5 * (x % 2 ? 1 : -1),
          n: 3,
          tc: w > 0.25 ? [1, 0.06, 0.12] : [0, 0, 0],
          ta: w > 0.25 ? 0.75 : 0.45,
          edge: [0.3, 0.01, 0.04],
        });
      }
    atk3(e, 0, 2.05, 0.6 + kick * 0.9, { s: 1.9 + kick * 0.3, glow: 1.3, n: 14 });
    return [c, [0.02, 0, 0.01], 0.05];
  }
  // down the throat
  function tube(q, T, e) {
    const c = { fov: 1.5 - q * 0.5, x: 0, y: 0, z: 0, az: 0, el: 0, r: T * 2.6, d: 0.5 };
    for (let k = 0; k < 15; k++) {
      const z = -(((k * 1.5 - q * q * 34) % 22.5) + 22.5) % 22.5;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + k * 0.35;
        card(Math.cos(a) * 2.1, Math.sin(a) * 2.1 - 0.3, z, {
          l: LY(crowd(k * 9 + i)),
          roll: a - 1.57,
          s: 1.35,
          n: 2,
          tc: k % 2 ? RED3 : [0, 0, 0],
          ta: k % 2 ? 0.8 : 0.2,
          edge: [0.4, 0.02, 0.05],
        });
      }
    }
    const near = -20 + q * q * 19.1;
    card(0, -0.95, near, { l: 12, s: 2.3, n: 8, th: 0.3, edge: [0.9, 0.03, 0.08] });
    card(0, -1.3, near + 0.2, { l: 13, s: 3.6, n: 1, tc: RED3, ta: 1, list: G3.g });
    return [c, [0.01, 0, 0.005], 0.06];
  }
  // one letter, as big as it goes
  function letter(ch, q, n) {
    const A = n < 7 ? ['#0b090a', '#ff1a28', '#ffffff'] : ['#d91524', '#0b090a', '#ffffff'],
      sw = n % 2 ? 1 : -1;
    g.fillStyle = A[0];
    g.fillRect(0, 0, W, H);
    lines(W / 2, H / 2, A[1] + '30', n * 7 + ((q * 3) | 0), 0.2, 44);
    g.save();
    g.translate(W / 2, H * 0.5);
    g.rotate(sw * (0.1 - q * 0.05));
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.font = `200px ${skin.font},Impact,sans-serif`;
    const k =
      Math.min((W * 0.98) / g.measureText(ch).width, (H * 0.8) / 200) *
      (0.7 * Math.exp(-q * 13) + 0.8 + q * 0.08);
    g.scale(k, k);
    for (let i = 5; i > 0; i--) {
      g.save();
      const o = 1 + i * (0.1 + q * 0.22);
      g.scale(o, o);
      g.strokeStyle = A[1];
      g.globalAlpha = 0.75 - i * 0.12;
      g.lineWidth = 3.5;
      g.strokeText(ch, 0, 8);
      g.restore();
    }
    g.fillStyle = A[2];
    g.fillText(ch, sw * 9, 15);
    g.fillStyle = A[1];
    g.fillText(ch, 0, 8);
    g.restore();
  }
  // eight of him, folded
  function kalei(q, T) {
    const R = Math.hypot(W, H) * 0.62,
      s = Math.min(W, H) * (0.95 + q * 0.35);
    wash('#0a0002');
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate((i / 8) * TAU + T * 1.4);
      if (i % 2) g.scale(-1, 1);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(-TAU / 15.9) * R, Math.sin(-TAU / 15.9) * R);
      g.lineTo(Math.cos(TAU / 15.9) * R, Math.sin(TAU / 15.9) * R);
      g.closePath();
      g.clip();
      g.fillStyle = i % 2 ? '#d90c1b' : '#14060a';
      g.fillRect(-R, -R, R * 2, R * 2);
      const x = s * (0.52 - q * 0.2),
        y = Math.sin(T * 5) * s * 0.08;
      put(tint('wn', i % 2 ? '#000000' : '#ff1626'), x + s * 0.03, y, s, 0.5 + T);
      put(IM.wn, x, y, s, 0.5 + T);
      eyes('wn', x, y, s, 0.5 + T, 1.2);
      g.restore();
    }
  }
  const CUTS = [
    // from, length, what
    [0, 1.5, 'slam'],
    [1.5, 0.25, 'P'],
    [1.75, 0.25, 'H'],
    [2, 0.25, 'O'],
    [2.25, 0.25, 'N'],
    [2.5, 0.5, 'K'],
    [3, 1, 'orbit'],
    [4, 1, 'vortex'],
    [5, 0.5, 'impact'],
    [5.5, 0.5, 'kalei'],
    [6, 1, 'eq'],
    [7, 0.25, 'M'],
    [7.25, 0.25, 'A'],
    [7.5, 0.25, 'T'],
    [7.75, 0.25, 'E'],
    [8, 1, 'wall'],
    [9, 0.5, 'tunnel'],
    [9.5, 0.5, 'fly'],
    [10, 1, 'fall'],
    [11, 1, 'tube'],
  ];
  function montage(t, w, h) {
    const B = t / BEAT - 6,
      e = cast();
    lens();
    const draw3 = ([c, bg, fog], kick = 0) => {
      c.x += Math.sin(t * 97) * 0.06 * kick;
      c.y += Math.sin(t * 83) * 0.05 * kick;
      c.d *= 1 - kick * 0.12;
      G3.draw(c, bg, fog);
      is3 = true;
    };
    const mine_ = skin.hue || STYLES.find((x) => x.id === store.get('style') && isOpen(x))?.hue || 0;
    fx.hu = (mine_ * Math.PI) / 180;
    if (B < -3) {
      const q = (B + 6) / 3,
        ph = (B + 6) % 1,
        kick = Math.exp(-ph * 6);
      if (G3) draw3(aisle(q, e), kick * 0.5);
      else themed(w, h, () => shot(0, q, w, h));
      fx.bl = 0.3;
      fx.zm = 0.1 + q * 0.45;
      fx.ab = 0.002 + kick * 0.008 + q * 0.006;
      fx.fl = q > 0.94 ? (q - 0.94) * 12 : 0;
    } else if (B < -1) {
      // faces, twice as fast, then twice as fast again
      const k = B + 3,
        n = k < 1 ? (k * 2) | 0 : 2 + (((k - 1) * 4) | 0),
        q = k < 1 ? (k * 2) % 1 : ((k - 1) * 4) % 1;
      fx.hu = 0;
      themed(w, h, () => shot(n % 4, q, w, h));
      fx.gm = fx.iv = n === 1 ? 1 : 0;
      fx.zm = Math.exp(-q * 5) * 0.7;
      fx.ab = 0.004 + Math.exp(-q * 4) * 0.02;
      fx.gl = n > 2 ? 0.7 : 0;
      fx.fl = k < 1 ? Math.exp(-q * 12) * 0.4 : 0;
    } else if (B < 0) {
      const q = (B + 1) / 0.74;
      fx.hu = 0;
      g.fillStyle = skin.pal[0];
      g.fillRect(0, 0, W, H);
      if (q < 1) themed(w, h, () => eye(clamp(q), w, h));
      fx.zm = q * 0.5;
      fx.ab = q * 0.02;
      fx.sx = Math.sin(t * 90) * 0.006 * q;
    } else {
      const n = CUTS.findLastIndex((c) => B >= c[0]),
        [from, len, what] = CUTS[n],
        ct = (B - from) * BEAT,
        cu = clamp((B - from) / len),
        ph = B % 1,
        kick = Math.exp(-ph * 6),
        pop = Math.exp(-cu * len * 7),
        f = vel(cu),
        out_ = clamp((cu - 0.8) / 0.2) ** 2;
      e.t = ct;
      e.k = n;
      e.seed = 12.4 + n * 1.7;
      e.sg = n % 2 ? -1 : 1;
      const S_ = (d3, t_ = ct) => {
        if (!G3) {
          SHOT[FLAT[d3] || 'hero'](e, t_, f, n);
          return;
        }
        draw3(S3[d3](e, t_, f, kick), kick);
      };
      g.save();
      g.translate(W / 2, H / 2);
      const z = 1.08 + kick * 0.09 + out_ * 0.5,
        ro = (n % 2 ? 1 : -1) * (0.05 * (f - 0.4) + out_ * 0.12);
      g.scale(z, z);
      g.rotate(ro);
      g.translate(-W / 2, -H / 2);
      if (what.length === 1) letter(what, cu, n);
      else if (what === 'slam') S_('slam3', ct);
      else if (what === 'orbit') S_('orbit3');
      else if (what === 'eq' && G3) {
        const v = S3.eq3(e, ct, f, kick);
        v[0].x = mix(v[0].x, e.b.x, 0.8);
        v[0].z = mix(v[0].z, e.b.y, 0.8);
        v[0].d *= 0.62;
        draw3(v, kick);
      } else if (what === 'fly') S_('fly3');
      else if (what === 'fall') S_('fall3', ct * 1.9);
      else if (what === 'vortex' && G3) draw3(vortex(f, kick, ct, e), kick);
      else if (what === 'wall' && G3) draw3(wall(f, kick, ct, e), kick);
      else if (what === 'tube' && G3) draw3(tube(cu, ct, e), 0);
      else if (what === 'kalei' || !G3) kalei(f, ct);
      else SHOT[what](e, ct, f, n);
      g.restore();
      const word = what.length === 1;
      fx.gm = { orbit: 0, vortex: 3, eq: 0, wall: 3, fall: 2, fly: 3 }[what] || 0;
      fx.bl = word || what === 'impact' ? 0 : 0.28;
      fx.ab = 0.002 + pop * (word ? 0.03 : 0.022) + kick * 0.005;
      fx.zm = Math.max(pop * (n ? 0.5 : 0.95), out_ * 0.8, what === 'tube' ? cu * 0.5 : 0);
      fx.sx = Math.sin(t * 97) * (n ? 0.012 : 0.034) * pop;
      fx.sy = Math.sin(t * 83 + 1) * (n ? 0.012 : 0.034) * pop;
      fx.gl = ['vortex', 'kalei', 'wall', 'fly'].includes(what) && cu < 0.22 ? 1 : word && n % 2 ? 0.45 : 0;
      fx.iv =
        (what === 'orbit' && cu > 0.45 && cu < 0.6) ||
        (what === 'eq' && cu > 0.7 && cu < 0.82) ||
        (what === 'fall' && cu < 0.12)
          ? 1
          : 0;
      fx.fl = n === 0 ? Math.exp(-ct * 15) : word ? 0 : Math.exp(-ct * 22) * 0.45;
      // dead stop before the logo
      if (B > 11.74) {
        is3 = false;
        g.fillStyle = skin.pal[0];
        g.fillRect(0, 0, W, H);
        fx.hu = 0;
        themed(w, h, () => eye(clamp((B - 11.74) * 5) * 0.62, w, h));
        fx.zm = fx.ab = fx.fl = 0;
      }
    }
    develop(w, h);
  }
  function slab_(w, h, y, th, lean, col) {
    X.fillStyle = col;
    X.beginPath();
    X.moveTo(-9, y + lean);
    X.lineTo(w + 9, y - lean);
    X.lineTo(w + 9, y - lean + th);
    X.lineTo(-9, y + lean + th);
    X.fill();
  }
  function shot(n, q, w, h) {
    const k = ['wp', 'bb', 'wr', 'bq'][n],
      side_ = n % 2 ? 1 : -1,
      hot = n % 2,
      pal = skin.pal,
      red = redNow(),
      m = w > h ? h * 1.02 : Math.max(w * 0.9, h * 0.62),
      sz = m * (1.02 + q * 0.14 + 0.3 * Math.exp(-q * 14)),
      x = w / 2 + side_ * w * (0.07 - q * 0.1),
      y = h * (0.53 - q * 0.02),
      rot = side_ * (0.13 - q * 0.07);
    X.fillStyle = hot ? red : pal[0];
    X.fillRect(0, 0, w, h);
    slab_(w, h, h * (0.3 + 0.1 * n - q * 0.07), h * 0.2, side_ * h * 0.14, hot ? pal[0] : pal[1]);
    slab_(w, h, h * (0.62 - 0.05 * n + q * 0.05), h * 0.09, side_ * h * 0.14, hot ? pal[3] : pal[3]);
    X.save();
    X.translate(x, y);
    X.rotate(rot);
    const put_ = (im, dx, dy, z) => X.drawImage(im, dx - z / 2, dy - z / 2, z, z);
    put_(tint(k, hot ? pal[0] : red), side_ * sz * 0.055, sz * 0.02, sz);
    put_(tint(k, '#ffffff'), 0, 0, sz * 1.025);
    put_(IM[k], 0, 0, sz);
    X.restore();
    face_(k, x, y, sz, rot, 1.1);
  }
  function eye(q, w, h, al = 1) {
    const s = Math.min(w, h * 0.75) * (2.3 + q * 0.5),
      open = clamp(q * 1.35) ** 1.3,
      red = redNow(),
      glow_ = (x, R, a) => {
        const k = X.createRadialGradient(x, 0, 0, x, 0, R);
        k.addColorStop(0, red + a);
        k.addColorStop(1, red + '00');
        X.fillStyle = k;
        X.fillRect(x - R, -R, R * 2, R * 2);
      };
    X.save();
    X.translate(w / 2, h * 0.45);
    X.globalAlpha = al;
    for (const m of [-1, 1]) {
      const x = m * s * 0.085;
      glow_(x, s * 0.16, '77');
      // the streak
      X.fillStyle = red;
      const L = s * (0.07 + 0.3 * q * q),
        T = s * 0.0022;
      X.beginPath();
      X.moveTo(x - L, 0);
      X.lineTo(x, -T);
      X.lineTo(x + L, 0);
      X.lineTo(x, T);
      X.fill();
      X.save();
      X.translate(x, 0);
      X.scale(-m * s, s * (0.05 + open * 0.95));
      X.beginPath();
      X.moveTo(-0.045, -0.032);
      X.quadraticCurveTo(0.012, -0.018, 0.045, 0.02);
      X.quadraticCurveTo(-0.02, 0.034, -0.045, -0.032);
      X.fill();
      X.fillStyle = '#fff';
      X.beginPath();
      X.arc(-0.006, 0.002, 0.0078, 0, TAU);
      X.fill();
      X.restore();
    }
    X.restore();
  }
  // where the logo sits, big in the middle or small up in the corner
  function lockup(t, w, h, u) {
    const red = redNow(),
      col = ink(),
      q = clamp((t - LOGO) / 0.16),
      beat = Math.max(0, (t - LOGO) / BEAT),
      pulse = Math.exp(-(beat % 1) * 5) * (beat < 3.2 ? 1 : 0),
      e = u * u * (3 - 2 * u),
      hs = Math.min(w * 0.56, h * 0.36),
      A = spot.a,
      B = spot.b,
      big = 1 + (1 - outQ(q)) * 2.2,
      shake = calm ? 0 : Math.exp(-(t - LOGO) * 9) * hs * 0.07,
      hx = mix(w / 2, A.left + A.width / 2, e) + (Math.random() - 0.5) * shake,
      hy = mix(h * 0.4, A.top + A.height / 2, e) + (Math.random() - 0.5) * shake,
      s = (mix(hs, A.height, e) / 102) * big * (1 + pulse * 0.05 * (1 - u));
    X.save();
    X.translate(hx, hy);
    X.rotate(mix(Math.sin(t * 1.3) * 0.02, -0.06, e) + (1 - q) * -0.25);
    X.scale(s, s);
    X.translate(-55, -49);
    if (u < 1) {
      // thrown back a bit, in red
      X.save();
      X.translate(7 * (1 - u) + pulse * 5, 2);
      X.globalAlpha = 1 - u;
      X.fillStyle = skin.font === 'Ink' ? red : skin.pal[3];
      X.fill(HORSE);
      X.restore();
    }
    X.fillStyle = col;
    X.fill(HORSE);
    X.fillStyle = red;
    BARS.forEach((p, i) => {
      const k = clamp((t - LOGO - 0.05 - i * 0.045) / 0.2);
      if (!k) return;
      const x0 = [60, 71, 78, 79, 79][i],
        sw = kickOut(k, 3.4) * (1 + (1 - u) * 0.16 * Math.sin(t * (11 + i * 2.3) + i * 2));
      X.save();
      X.translate(x0, 0);
      X.scale(Math.max(0.01, sw), 1);
      X.translate(-x0, 0);
      X.fill(p);
      X.restore();
    });
    X.fill(GLARE);
    X.restore();
    // letters, one after another
    const word = 'PHONKMATE',
      fs = 100;
    X.font = `${fs}px ${skin.font},Impact,sans-serif`;
    const full = X.measureText(word).width,
      z = mix(Math.min(w * 0.86, h * 0.95) / full, B.width / full, e),
      wx_ = mix(w / 2, B.left + B.width / 2, e),
      wy = mix(h * 0.4 + hs * 0.78, B.top + B.height / 2, e);
    X.save();
    X.translate(wx_, wy);
    X.rotate(mix(-0.05, -0.052, e));
    X.scale(z * (1 + pulse * 0.04 * (1 - u)), z * (1 + pulse * 0.04 * (1 - u)));
    X.textBaseline = 'middle';
    X.textAlign = 'left';
    let x = -full / 2;
    [...word].forEach((c, i) => {
      const k = clamp((t - LOGO - 0.16 - i * 0.032) / 0.13),
        cw = X.measureText(c).width;
      if (k) {
        const d = (1 - outQ(k)) * 1.9 + 1,
          o = 3 + (1 - k) * 20 + pulse * 5 * (1 - u);
        X.save();
        X.translate(x + cw / 2, 0);
        X.scale(d, d);
        X.globalAlpha = Math.min(1, k * 2);
        X.fillStyle = red;
        X.fillText(c, -cw / 2 + o, o);
        X.fillStyle = col;
        X.fillText(c, -cw / 2, 0);
        X.restore();
      }
      x += cw;
    });
    X.restore();
  }
  function rays_(T, w, h) {
    const pal = skin.pal;
    // blades of light from behind the horse
    const R = Math.hypot(w, h),
      beat = T / BEAT,
      pl = Math.exp(-(beat % 1) * 4);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + T * 0.22 + rs(i) * 0.1,
        q = 0.028 + rs(i * 3) * 0.05 + pl * 0.02,
        n = Math.min(w, h) * (0.2 - pl * 0.06);
      X.fillStyle = pal[i % 3 === 0 ? 2 : 1];
      if (skin.font === 'Ink') X.fillStyle = skin.dark ? '#332e2f' : '#d8d1c0';
      X.beginPath();
      X.moveTo(w / 2 + Math.cos(a) * n, h * 0.42 + Math.sin(a) * n);
      X.lineTo(w / 2 + Math.cos(a - q) * R, h * 0.42 + Math.sin(a - q) * R);
      X.lineTo(w / 2 + Math.cos(a + q) * R, h * 0.42 + Math.sin(a + q) * R);
      X.fill();
    }
    // shockwave
    const sw = clamp(T / 0.5);
    if (sw < 1) {
      X.strokeStyle = redNow();
      X.lineWidth = Math.min(w, h) * 0.13 * (1 - sw);
      X.beginPath();
      X.arc(w / 2, h * 0.42, outQ(sw) * R * 0.6, 0, TAU);
      X.stroke();
    }
  }
  function paint(t) {
    const d = Math.min(devicePixelRatio || 1, 2),
      w = io.clientWidth,
      h = io.clientHeight;
    if (ic.width !== Math.round(w * d) || ic.height !== Math.round(h * d)) {
      ic.width = Math.round(w * d);
      ic.height = Math.round(h * d);
    }
    ix.setTransform(d, 0, 0, d, 0, 0);
    ix.globalAlpha = 1;
    ix.clearRect(0, 0, w, h);
    const pal = skin.pal;
    if (t < 0) {
      // waiting. it blinks
      ix.fillStyle = pal[0];
      ix.fillRect(0, 0, w, h);
      const n = performance.now() / 1000,
        lid = n % 4.3 > 4.14 ? 0.03 : 0.3 + Math.sin(n * 1.6) * 0.05;
      eye(lid, w, h, 0.85);
      return;
    }
    if (t < FLY) {
      if (t < LOGO && !calm) montage(t, w, h);
      else {
        // same drawing, but through the lens
        const k = (t - LOGO) / BEAT,
          ph = k % 1,
          kick = Math.exp(-ph * 6);
        lens();
        fx.hu = 0;
        if (t < LOGO) {
          g.fillStyle = pal[0];
          g.fillRect(0, 0, W, H);
          themed(w, h, () => eye(clamp(1 - (LOGO - t) / BEAT), w, h));
        } else {
          themed(w, h, () => {
            X.fillStyle = pal[0];
            X.fillRect(-9, -9, w + 18, h + 18);
            rays_(t - LOGO, w, h);
            lockup(t, w, h, 0);
          });
          if (!calm) {
            fx.zm = k < 1 ? kick * 0.8 : kick * 0.14;
            fx.ab = 0.001 + kick * (k < 1 ? 0.02 : 0.007);
            fx.sx = Math.sin(t * 97) * 0.016 * Math.exp(-k * 3);
            fx.sy = Math.sin(t * 83) * 0.016 * Math.exp(-k * 3);
            fx.gl = (k > 1.96 && k < 2.1) || (k > 2.94 && k < 3.06) ? 0.9 : 0;
            fx.fl = Math.exp(-k * 9);
            fx.bl = 0.25;
          }
        }
        develop(w, h);
      }
      return;
    }
    const u = clamp((t - FLY) / (END - FLY)),
      T = t - LOGO;
    X = ix;
    if (u > 0 && !shown) {
      // the menu walks in underneath
      shown = true;
      home.hidden = true;
      void home.offsetWidth;
      home.hidden = false;
      introing = false;
      if (src) src.g.gain.setTargetAtTime(0, ac.currentTime + 0.25, 0.3);
      lobby();
    }
    const gap = u * u * (3 - 2 * u) * (h * 0.5 + w * 0.3),
      lean = w * 0.16;
    for (const up of [1, 0]) {
      ix.save();
      ix.beginPath();
      if (up) {
        ix.moveTo(-9, -9);
        ix.lineTo(w + 9, -9);
        ix.lineTo(w + 9, h * 0.5 - lean - gap);
        ix.lineTo(-9, h * 0.5 + lean - gap);
      } else {
        ix.moveTo(-9, h + 9);
        ix.lineTo(w + 9, h + 9);
        ix.lineTo(w + 9, h * 0.5 - lean + gap);
        ix.lineTo(-9, h * 0.5 + lean + gap);
      }
      ix.closePath();
      if (u) {
        ix.strokeStyle = redNow();
        ix.lineWidth = Math.max(10, h * 0.03);
        ix.stroke();
      }
      ix.clip();
      ix.fillStyle = pal[0];
      ix.fillRect(-9, -9, w + 18, h + 18);
      rays_(T, w, h);
      ix.restore();
    }
    lockup(t, w, h, u);
    const fl = 0;
    if (fl) {
      ix.fillStyle = `rgba(255,255,255,${fl})`;
      ix.fillRect(0, 0, w, h);
    }
    // the last bit of it dissolves into the real one
    ic.style.opacity = u > 0.86 ? (1 - u) / 0.14 : 1;
  }
  function finish_() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf_);
    is3 = false;
    dress();
    io.hidden = true;
    ic.style.opacity = 1;
    home.classList.remove('wait');
    introing = false;
    io.onclick = null;
    try {
      sessionStorage.setItem('phonkmate.seen', '1');
    } catch {}
    lobby();
  }
  const tick = () => {
    const t = t0 ? Math.max(0, (performance.now() - t0) / 1000 + off) : -1;
    if (t > END) {
      finish_();
      return;
    }
    if (ready || !t0) paint(t);
    last = t;
    if (last < FLY) home.classList.add('wait');
    else if (t > END - 0.08) home.classList.remove('wait');
    raf_ = requestAnimationFrame(tick);
  };
  const begin_ = async () => {
    if (t0 || done) return;
    io.onclick = null;
    io.classList.add('go');
    audioOn();
    const give = wait(900);
    while (!ready) await Promise.race([wait(40), give.then(() => 0)]);
    await Promise.race([buf.intro ? 0 : decode('intro'), give]);
    await Promise.race([document.fonts?.ready, wait(200)]);
    if (done) return;
    spot = look();
    if (!calm) cast();
    if (ac && buf.intro) {
      const b = ac.createBufferSource(),
        v = ac.createGain();
      b.buffer = buf.intro;
      b.connect(v).connect(out);
      b.start(ac.currentTime + 0.05, calm ? LOGO - BEAT : 0);
      src = { b, g: v };
    }
    // slow and simple for people who asked for less of this
    if (calm) off = LOGO - BEAT;
    t0 = performance.now() + 50 + (ac?.outputLatency || 0) * 1000;
    // tap again to get on with it
    setTimeout(() => {
      io.onclick = () => {
        const t = (performance.now() - t0) / 1000 + off;
        if (t >= FLY) return;
        off += FLY - t;
        src?.g.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      };
    }, 350);
  };
  io.onclick = begin_;
  tick();
  if (again) begin_();
  else io.focus({ preventScroll: true });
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
        ? `${z}px ${skin.font},Impact,sans-serif`
        : cap.c === 'q'
          ? `800 ${z}px Archivo,sans-serif`
          : `${z}px ${skin.font},Impact,sans-serif`);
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
  rx.font = `50px ${skin.font},Impact,sans-serif`;
  rx.lineWidth = 9;
  const wm = 'PHONKMATE',
    half = rx.measureText(wm).width / 2;
  rx.strokeText(wm, 396, 1120);
  rx.fillStyle = '#f6efe9';
  rx.fillText(wm, 396, 1120);
  rx.save();
  rx.translate(396 - half - 76, 1066);
  rx.scale(0.56, 0.56);
  rx.lineWidth = 16;
  for (const p of [HORSE, MANE]) rx.stroke(p);
  rx.fill(HORSE);
  rx.fillStyle = '#ff2433';
  rx.fill(MANE);
  rx.fill(GLARE);
  rx.restore();
}
$('vx').onclick = () => {
  shut($('clipS'));
  $('vid').pause();
  showEnd();
};
$('save').onclick = async () => {
  const b = $('save');
  try {
    await saver('phonkmate' + (clipBlob.type.includes('mp4') ? '.mp4' : '.webm'), clipBlob);
    b.textContent = 'saved';
  } catch (e) {
    if (e?.name !== 'AbortError') b.textContent = 'didn’t save, try again';
  }
  setTimeout(() => (b.textContent = 'save video'), 2200);
};
const coarse = matchMedia('(pointer:coarse)');
async function share(text, b) {
  const was = b.textContent;
  try {
    if (navigator.share && coarse.matches) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      b.textContent = 'copied';
    }
  } catch (e) {
    if (e?.name !== 'AbortError') b.textContent = 'couldn’t copy';
  }
  if (b.textContent !== was) setTimeout(() => (b.textContent = was), 1600);
}
$('copy').onclick = () => share(shareText(), $('copy'));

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
  for (const k in fx) if (k !== 't' && k !== 'hu' && k !== 'th') fx[k] = 0;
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
  Promise.all([picture('smoke.jpg').then((i) => (IM.smoke = i)), menOn(wearing)]).then(() => {
    if (!IM.wn) throw Error('pieces');
    ready = true;
    resize();
    grabRest();
  });
(async () => {
  if (!document.documentElement.classList.contains('nointro')) opening();
  oldDeeds();
  front();
  mates = await fetch('mates.json?v=2')
    .then((r) => r.json())
    .catch(() => []);
  $('daily').disabled = !mates.length;
  const bits = fetch('tactics.json?v=1')
    .then((r) => r.json())
    .then((T) => {
      for (const [k, L] of Object.entries(T))
        tactics[k] = L.map(([fen, line]) => ({ fen, k, line: line.split(' ') }));
    })
    .catch(() => {});
  fetch('openings.json?v=1')
    .then((r) => r.json())
    .then((o) => (BOOK = o))
    .catch(() => {});
  await load2().catch((e) => console.error(e));
  await bits;
  $('rush').disabled = !mates.length;
  if (mates.length) front();
  else $('rInfo').textContent = $('dInfo').textContent = 'boards didn’t load';
  backdrop();
  const inv = location.hash.match(/^#([a-z2-9]{6})$/i),
    dare = location.hash.match(/^#c-([a-z0-9]{1,8})-(\d{1,3})(?:-(60|180))?(?:-(m2|fork|pin|win|mix))?$/);
  let was = '';
  try {
    was = sessionStorage.getItem('phonkmate.call') || '';
  } catch {}
  const once = /^[a-z2-9]{7}$/;
  if (window.RTCPeerConnection) {
    if (once.test(was)) pane('you were in a game.', 'get back in', () => join(was));
    else if (once.test(location.hash.slice(1))) {
      const l = location.hash.slice(1);
      pane('your friend is waiting.', 'join', () => join(l));
    } else if (was.length === 6) pane(`you were playing ${nameOf(was)}.`, 'get back in', () => call(was));
    else if (inv && tidy(inv[1]) !== mine && tidy(inv[1]).length === 6) {
      history.replaceState(null, '', site());
      dial(tidy(inv[1]));
    }
  }
  if (!dare || !mates.length) return;
  const [, seed, n, secs, set = 'm1'] = dare;
  $('nh').textContent = 'beat this';
  pane(
    (secs
      ? `someone got ${plural(+n, set)} in ${secs / 60} min.`
      : set === 'm1'
        ? `someone got ${n} in a row.`
        : `someone got ${plural(+n, set)} in a row.`) + ' same boards, same order.',
    'go',
    () => {
      cut(
        () => {
          $('nh').textContent = 'play a friend';
          startRun(secs ? 'timed' : 'streak', { seed, set, beat: +n, secs: +secs || 0 });
        },
        { from: $('nb'), k: 'wq' },
      );
    },
  );
})();
