// The home page's scene: a year of GitHub work as a snowy night city, inside a snow globe.
// One camera walks around it. Each section of the page owns one stop.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { makeDragon } from './dragon';
import { glass, makeProp, type Prop } from './globes';
import { EMBER, EMERALD, PINE, SNOW, box, cyl, glow, mat, picture, rand, uniforms } from './kit';

export interface Calendar { start: string; counts: number[]; levels: string }

const TAU = Math.PI * 2, rad = (d: number) => (d * Math.PI) / 180;
const on = (a: number, r: number, y = 0) => new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;

/* Stops: where the camera stands (angle, radius, height), what it looks at, and which side the subject sits on. */
interface Stop { a: number; r: number; h: number; look: T.Vector3; side: number; fog: number; out: number; lift: number }
const PROP_R = 60;
const OPEN = ['ramaniq', 'hecta', 'chkchk']; // places; the rest are snow globes
const FIXED: Record<string, Stop> = {
  hero: { a: 0, r: 99, h: 8, look: new T.Vector3(0, 23.5, 0), side: 0.17, fog: 0.0058, out: 0, lift: 0.17 },
  year: { a: rad(320), r: 90, h: 106, look: new T.Vector3(0, 0, 0), side: 0.2, fog: 0.0035, out: 0, lift: 0.16 },
  end: { a: rad(360), r: 490, h: 96, look: new T.Vector3(0, 32, 0), side: 0.2, fog: 0.0007, out: 1, lift: 0.18 },
};
/** The props stand around the tower at even steps, in the order the page tells them. */
const plan = (props: string[]) => {
  const stops = { ...FIXED };
  props.forEach((id, i) => {
    const a = rad(props.length > 1 ? 40 + (i * 238) / (props.length - 1) : 159), open = OPEN.includes(id);
    stops[id] = { a, r: PROP_R + (open ? 17.5 : 14), h: open ? 7.5 : 5.6, look: on(a, PROP_R, open ? 3 : 4.1), side: open ? 0.23 : -0.26, fog: 0.0095, out: 0, lift: 0.22 };
  });
  return { stops, ORDER: ['hero', ...props, 'year', 'end'] };
};

const noise = (x: number, z: number) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13) + 0.5 * Math.sin(x * 0.27 + z * 0.21) + 0.25 * Math.cos(x * 0.6 - z * 0.5);
const ground = (x: number, z: number) => {
  const r = Math.hypot(x, z), a = Math.atan2(x, z);
  const gate = 1 - Math.exp(-(a * a) / 0.05);
  return T.MathUtils.smoothstep(r, 84, 116) * (9 + 5 * noise(x, z)) * (0.12 + 0.88 * gate) + T.MathUtils.smoothstep(r, 44, 60) * noise(x * 1.4, z * 1.4) * 0.22 - 0.1;
};

/* Sky */
function makeSky() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: true,
    uniforms: { uTime: uniforms.uTime, uDay: uniforms.uDay, uOut: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uTime, uDay, uOut;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = d.y, az = atan(d.x, -d.z);
        vec3 moon = normalize(vec3(-.075, .285, -1.));
        float md = acos(clamp(dot(d, moon), -1., 1.));
        vec3 c = mix(vec3(.008, .078, .082), vec3(.006, .012, .046), smoothstep(-.02, .46, y));
        c += vec3(.55, .16, .03) * exp(-md * 7.) * .5;
        // aurora curtains
        vec2 p = d.xz / (max(y, 0.) + .22);
        float w = fbm(p * .75 + vec2(uTime * .012, 0.)), fold = p.x * .9 + w * 3.4;
        float curtain = pow(1. - abs(fract(fold * .42) * 2. - 1.), 3.) * (.55 + .45 * n(vec2(fold * 9., uTime * .15)));
        curtain *= smoothstep(.07, .24, y) * smoothstep(.95, .35, y) * smoothstep(.25, .6, w);
        c += mix(vec3(.02, .62, .42), vec3(.05, .24, .62), smoothstep(.2, .6, y)) * curtain * 1.05;
        // stars
        vec2 sp = vec2(az * 60., y * 80.); vec2 si = floor(sp); float sr = h(si);
        float star = smoothstep(.09, .0, length(fract(sp) - .5 - (vec2(h(si + 3.), h(si + 9.)) - .5) * .7)) * step(.86, sr) * (.6 + .4 * sin(uTime * (1. + sr * 3.) + sr * 90.));
        c += vec3(.9, 1., .96) * star * smoothstep(.02, .2, y) * 1.1;
        // clouds
        float cl = smoothstep(.48, .85, fbm(vec2(az * 3.2 + uTime * .006, y * 11.))) * smoothstep(.0, .1, y) * smoothstep(.5, .16, y);
        c = mix(c, vec3(.010, .042, .062) + vec3(.6, .18, .04) * exp(-md * 7.) * .6, cl * .7);
        // the moon
        float disc = smoothstep(.146, .143, md);
        vec2 mp = (d.xy - moon.xy) * 13.;
        float crater = fbm(mp * 1.6 + 4.) * .75 + fbm(mp * 5.) * .25;
        vec3 mc = mix(vec3(1.05, .20, .025), vec3(1.55, .60, .15), smoothstep(.3, .66, crater)) * (.72 + .28 * smoothstep(.146, .02, md));
        c = mix(c, mix(mc, c, cl * .42), disc);
        // a snowy morning
        vec3 day = mix(vec3(.93, .86, .82), vec3(.50, .76, .95), smoothstep(-.02, .16, y));
        day = mix(day, vec3(.10, .37, .76), smoothstep(.05, .5, y));
        day = mix(day, vec3(1., .93, .78), exp(-md * 3.2) * .85 + smoothstep(.115, .11, md) * .9);
        day = mix(day, vec3(1., .97, .95), smoothstep(.45, .8, fbm(vec2(az * 2.4 + uTime * .006, y * 7.))) * .55 * smoothstep(-.02, .1, y));
        c = mix(c, mix(vec3(.70, .82, .92), day, smoothstep(-.16, -.04, y)), uDay);
        // outside the glass: a dark room with fairy lights out of focus
        vec3 room = mix(vec3(.004, .040, .034), vec3(.006, .012, .030), smoothstep(-.4, .5, y));
        room = mix(room, vec3(.74, .85, .94), uDay);
        for (int k = 0; k < 2; k++) {
          float s = k == 0 ? 9. : 15.; vec2 q = vec2(az * s, y * s * 1.1) + float(k) * 31.; vec2 qi = floor(q); float r = h(qi + 2.);
          vec2 o = (vec2(h(qi + 5.), h(qi + 7.)) - .5) * .4; float l = length(fract(q) - .5 - o), rr = .17 + .13 * h(qi + 1.);
          float b = smoothstep(rr, rr * .45, l) * step(.6, r);
          vec3 col = r > .84 ? vec3(1., .9, .75) : r > .67 ? vec3(1., .36, .07) : vec3(.03, .55, .36);
          room += col * b * (.06 + .09 * h(qi + 13.)) * (.75 + .25 * sin(uTime * .7 + r * 40.)) * mix(1., .35, uDay);
        }
        c = mix(c, room, uOut);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.SphereGeometry(10, 48, 32), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, u: m.uniforms };
}

/* Falling snow: a box of points that follows the camera. */
function makeSnow(count: number) {
  const r = rand(77), pos = new Float32Array(count * 3), k = new Float32Array(count);
  for (let i = 0; i < count; i++) { pos.set([r(), r(), r()], i * 3); k[i] = r(); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('aK', new T.BufferAttribute(k, 1));
  const u = { uFall: { value: 0 }, uCam: { value: new T.Vector3() }, uPx: { value: 1 }, uK: { value: 1 }, uDay: uniforms.uDay };
  const m = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute float aK; uniform float uFall, uPx; uniform vec3 uCam; varying float vA;
      void main(){ vec3 s = vec3(64., 46., 64.);
      vec3 p = position * s + vec3(sin(uFall * .11 + aK * 40.) * 3. + uFall * .5, -uFall * (1.6 + aK * 1.6), cos(uFall * .09 + aK * 70.) * 3.);
      p = mod(p - uCam, s) - s * .5 + uCam; vec4 v = viewMatrix * vec4(p, 1.);
      gl_PointSize = clamp(uPx * (.05 + .1 * aK) / -v.z, 1.2, 26.); vA = smoothstep(33., 16., -v.z) * smoothstep(.6, 3., -v.z);
      gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float vA; uniform float uK, uDay;
      void main(){ float l = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.93, 1., .98), smoothstep(.5, .1, l) * vA * uK * .85);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const points = new T.Points(g, m);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, u };
}

/* The mark in the signal: a dragon with its wings spread. */
const sigil = () => picture(512, 384, (c) => {
  const g = c.createRadialGradient(256, 192, 60, 256, 192, 190);
  g.addColorStop(0, 'rgba(150,255,212,1)');
  g.addColorStop(0.82, 'rgba(46,214,146,.95)');
  g.addColorStop(1, 'rgba(16,160,108,0)');
  c.translate(0, 38); c.scale(1, 0.8);
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 384);
  c.setTransform(1, 0, 0, 1, 256, 192);
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  for (const s of [1, -1]) {
    c.save();
    c.scale(s, 1);
    c.beginPath();
    // head and horn, neck, shoulder, wing with three scallops, body
    c.moveTo(0, -70); c.lineTo(6, -72); c.lineTo(20, -92); c.lineTo(15, -66); c.lineTo(19, -54); c.lineTo(9, -40); c.lineTo(11, -22);
    c.quadraticCurveTo(42, -34, 66, -72); c.lineTo(72, -84); c.lineTo(80, -68);
    c.quadraticCurveTo(132, -58, 158, 2);
    c.quadraticCurveTo(132, -14, 114, 14); c.quadraticCurveTo(92, -6, 74, 24); c.quadraticCurveTo(54, 2, 30, 26);
    c.lineTo(38, 48); c.lineTo(24, 42); c.quadraticCurveTo(14, 58, 6, 70); c.lineTo(3, 96); c.lineTo(12, 104); c.lineTo(0, 122); c.closePath();
    c.fill();
    c.restore();
  }
});

/** The tower clock tells the time in Hyderabad. */
function clockFace() {
  const draw = (c: CanvasRenderingContext2D) => {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: 'numeric' }).format(new Date()).split(':').map(Number);
    c.setTransform(1, 0, 0, 1, 128, 128);
    c.fillStyle = '#ffb469'; c.beginPath(); c.arc(0, 0, 128, 0, 7); c.fill();
    c.strokeStyle = '#3a1405'; c.lineCap = 'round';
    c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 118, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.lineWidth = i % 3 === 2 ? 12 : 6; c.beginPath(); c.moveTo(0, -84); c.lineTo(0, -102); c.stroke(); }
    const hand = (turn: number, len: number, w: number) => { c.save(); c.rotate(turn * TAU); c.lineWidth = w; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -len); c.stroke(); c.restore(); };
    hand(((h % 12) + m / 60) / 12, 54, 14);
    hand(m / 60, 84, 9);
  };
  const map = picture(256, 256, draw);
  return { map, tick: () => { draw((map.image as HTMLCanvasElement).getContext('2d')!); map.needsUpdate = true; } };
}

export function createWorld(canvas: HTMLCanvasElement, cal: Calendar, PROPS: string[], { small = false } = {}) {
  const { stops, ORDER } = plan(PROPS);
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.5, 1500);
  const fog = (scene.fog = new T.FogExp2(0x0a2233, 0.006));
  const r = rand(4242);

  const sky = makeSky();
  scene.add(sky.mesh);

  /* Light: the moon behind the city, a cool fill from the camera's side, warm lamps near the subject. */
  const hemi = new T.HemisphereLight(0x5b93bd, 0x0a1a30, 1.1);
  const moon = new T.DirectionalLight(0xffa066, 1.1), fill = new T.DirectionalLight(0x9fd0ff, 1.2);
  const near = new T.PointLight(0xffc89a, 90, 34, 1.8), fire = new T.PointLight(EMBER, 0, 60, 1.6);
  scene.add(hemi, moon, moon.target, fill, fill.target, near, fire);

  /* Ground */
  const land = new T.RingGeometry(0.01, 117.4, 120, 46).rotateX(-Math.PI / 2);
  const lp = land.attributes.position as T.BufferAttribute;
  for (let i = 0; i < lp.count; i++) lp.setY(i, ground(lp.getX(i), lp.getZ(i)));
  land.computeVertexNormals();
  const snowMat = mat({ color: 0xd6e9f4, snow: 0, flatShading: false, roughness: 0.92 });
  scene.add(new T.Mesh(land, snowMat));

  /* City: one building for each day of the year, a week to each row, the gate facing the visitor. */
  const days = cal.counts.length, weeks = Math.ceil(days / 7), slots = weeks + 3;
  const max = Math.max(...cal.counts);
  const blocks: { at: T.Vector3; s: number[]; turn: number; lit: number; tint: T.Color }[] = [];
  const caps: { at: T.Vector3; s: number[]; turn: number }[] = [];
  const stone = (k: number) => new T.Color(PINE).lerp(new T.Color(0x23625a), k);
  cal.counts.forEach((n, i) => {
    const a = ((Math.floor(i / 7) + 2) / slots) * TAU, rr = 26 + (i % 7) * 2.75, lvl = Number(cal.levels[i]);
    const w = ((rr * TAU) / slots) * 0.74, h = n ? 1.4 + Math.sqrt(n / max) * 14.5 : 0.35 + r() * 0.25;
    blocks.push({ at: on(a, rr, 0), s: [w, h, 2.05], turn: a, lit: n ? 0.08 + lvl * 0.13 : 0, tint: n ? stone(r()) : new T.Color(0x35736a) });
    if (lvl > 1) caps.push({ at: on(a, rr, h), s: [w * 0.74, 1.6 + lvl * 0.9 + r(), 1.52], turn: a });
  });

  /* Tower */
  const part = (s: number[], at: number[], lit: number, tint = 0.3) => blocks.push({ at: new T.Vector3(...at), s, turn: 0, lit, tint: stone(tint) });
  const spire = (w: number, h: number, at: number[]) => caps.push({ at: new T.Vector3(...at), s: [w * 0.72, h, w * 0.72], turn: 0 });
  part([13, 13, 13], [0, 0, 0], 0.26); part([10.4, 13, 10.4], [0, 13, 0], 0.2); part([7.8, 11, 7.8], [0, 26, 0], 0.1); part([5.6, 4.4, 5.6], [0, 37, 0], 1, 0.8);
  spire(6.4, 15, [0, 41.4, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    part([2.5, 17, 2.5], [x * 6.5, 0, z * 6.5], 0.16); spire(2.7, 6.5, [x * 6.5, 17, z * 6.5]);
    part([2, 13.5, 2], [x * 5.1, 15, z * 5.1], 0.16); spire(2.2, 6, [x * 5.1, 28.5, z * 5.1]);
    part([1.3, 9, 1.3], [x * 3.8, 30, z * 3.8], 0); spire(1.5, 4.6, [x * 3.8, 39, z * 3.8]);
  }
  for (const k of [0, 1, 2, 3]) { const a = k * TAU / 4; part([3, 9, 3], on(a, 7.6).toArray(), 0.4, 0.7); caps.push({ at: on(a, 7.6, 9), s: [2.3, 5, 2.3], turn: 0 }); }

  const city = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat({ windows: true, roughness: 0.7 }), blocks.length);
  const dim = new Float32Array(blocks.length * 4), o = new T.Object3D();
  blocks.forEach((b, i) => {
    o.position.copy(b.at); o.scale.set(b.s[0], b.s[1], b.s[2]); o.rotation.y = b.turn; o.updateMatrix();
    city.setMatrixAt(i, o.matrix); city.setColorAt(i, b.tint);
    dim.set([b.s[0], b.s[1], b.lit, r()], i * 4);
  });
  city.geometry.setAttribute('aDim', new T.InstancedBufferAttribute(dim, 4));
  const roofs = new T.InstancedMesh(new T.CylinderGeometry(0, 0.98, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), mat({ color: 0x0d3f36, roughness: 0.6 }), caps.length);
  caps.forEach((b, i) => { o.position.copy(b.at); o.scale.set(b.s[0], b.s[1], b.s[2]); o.rotation.y = b.turn; o.updateMatrix(); roofs.setMatrixAt(i, o.matrix); });
  scene.add(city, roofs);

  const clock = clockFace(), dial = new T.MeshBasicMaterial({ map: clock.map, color: new T.Color(1.25, 1.1, 0.95) });
  for (let k = 0; k < 4; k++) {
    const f = new T.Mesh(new T.CircleGeometry(2.55, 40), dial);
    f.position.copy(on((k * TAU) / 4, 3.96, 32)); f.rotation.y = (k * TAU) / 4;
    scene.add(f);
  }

  /* Pines on the hills and between the stops */
  const cone = (w: number, h: number, y: number) => new T.CylinderGeometry(0, w, h, 8).translate(0, y + h / 2, 0);
  const pine = mergeGeometries([cone(1.5, 2.4, 0.7), cone(1.18, 2.1, 1.9), cone(0.8, 1.9, 3.1), new T.CylinderGeometry(0.18, 0.24, 1, 6).translate(0, 0.4, 0)]);
  const spots: number[][] = [];
  const angles = PROPS.map((id) => stops[id].a);
  while (spots.length < (small ? 220 : 420)) {
    const a = r() * TAU, inner = r() < 0.3, rr = inner ? 51 + r() * 17 : 86 + Math.sqrt(r()) * 28;
    const off = Math.min(...angles.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))));
    const gate = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (inner ? off < 0.2 || gate < 0.32 : gate < 0.24) continue;
    spots.push([Math.sin(a) * rr, Math.cos(a) * rr, (inner ? 0.7 : 1) * (0.8 + r() * 1.1)]);
  }
  const wood = new T.InstancedMesh(pine, mat({ color: 0x0c5743, snow: 0.82 }), spots.length);
  spots.forEach(([x, z, k], i) => { o.position.set(x, ground(x, z) - 0.2, z); o.scale.set(k, k * (1 + r() * 0.3), k); o.rotation.y = r() * TAU; o.updateMatrix(); wood.setMatrixAt(i, o.matrix); });
  scene.add(wood);

  /* Street lamps */
  const LAMPS = 34, poles = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.12, 3, 6).translate(0, 1.5, 0), mat({ color: 0x0b2b27 }), LAMPS);
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(0.3, 10, 8), glow(0xff9d4d, 2.6), LAMPS);
  for (let i = 0; i < LAMPS; i++) {
    o.position.copy(on(((i + 0.5) / LAMPS) * TAU, 48.5)); o.scale.setScalar(1); o.updateMatrix(); poles.setMatrixAt(i, o.matrix);
    o.position.y = 3.15; o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix);
  }
  scene.add(poles, bulbs);

  /* The Christmas tree at the gate */
  const tree = new T.Group();
  const needles = mat({ color: 0x0d6b4e, snow: 0.7 });
  cyl(tree, 0x4a2513, [0.5, 0.65, 1.6, 10], [0, 0, 0]);
  [[4.1, 4.4, 1.3], [3.3, 3.9, 3.7], [2.5, 3.5, 6], [1.7, 3.1, 8.1], [0.95, 2.6, 10]].forEach(([w, h, y]) => { const c = cyl(tree, needles, [0, w, h, 14], [0, y, 0]); c.rotation.y = y; });
  const LIGHTS = 120, colors = [new T.Color(EMBER).multiplyScalar(2.2), new T.Color(0xffe2b8).multiplyScalar(1.9), new T.Color(0x2fe39f).multiplyScalar(1.7)];
  const lights = new T.InstancedMesh(new T.SphereGeometry(0.15, 8, 6), new T.MeshBasicMaterial(), LIGHTS);
  for (let i = 0; i < LIGHTS; i++) {
    const f = i / LIGHTS, y = 1.7 + f * 10, layer = [1.3, 3.7, 6, 8.1, 10].filter((v) => v <= y).length - 1;
    const [w, h, y0] = [[4.1, 4.4, 1.3], [3.3, 3.9, 3.7], [2.5, 3.5, 6], [1.7, 3.1, 8.1], [0.95, 2.6, 10]][Math.max(0, layer)];
    o.position.copy(on(i * 0.83, Math.max(0.15, w * (1 - (y - y0) / h)) + 0.1, y)); o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.updateMatrix();
    lights.setMatrixAt(i, o.matrix); lights.setColorAt(i, colors[i % 3]);
  }
  const pts = Array.from({ length: 10 }, (_, i) => { const k = i % 2 ? 0.42 : 1, a = (i / 10) * TAU; return new T.Vector2(Math.sin(a) * k, Math.cos(a) * k); });
  const star = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pts), { depth: 0.24, bevelEnabled: false }).translate(0, 0, -0.12), glow(0xffa24a, 2.4));
  star.position.y = 13.2;
  tree.add(lights, star);
  [[2.6, 3.4, 1.5, 0], [-3.2, 3, 1.9, 1], [0.4, 4.6, 1.2, 1], [4.4, 1.4, 1.3, 0]].forEach(([x, z, s, k]) => {
    box(tree, k ? EMERALD : 0xd9531e, [s, s * 0.8, s], [x, 0, z], 0.5);
    box(tree, SNOW, [s * 0.2, s * 0.82, s * 1.03], [x, 0, z], 0);
    box(tree, SNOW, [s * 1.03, s * 0.82, s * 0.2], [x, 0, z], 0);
  });
  tree.position.copy(on(rad(12.5), 57, 0));
  scene.add(tree);

  /* The signal */
  const signal = new T.Group(), K = { value: 0 };
  const mark = new T.Mesh(new T.PlaneGeometry(34, 25.5), new T.MeshBasicMaterial({ map: sigil(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  const from = new T.Vector3(-2.4, 41.6, 2.4), to = new T.Vector3(-43, 45, -10), len = from.distanceTo(to);
  const beam = new T.Mesh(
    new T.CylinderGeometry(13, 0.5, len, 40, 1, true).translate(0, len / 2, 0),
    new T.ShaderMaterial({
      uniforms: { uK: K }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU = uv; vec3 n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.); vF = pow(abs(dot(n, normalize(-p.xyz))), 1.6); gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vU; varying float vF; uniform float uK; void main(){ gl_FragColor = vec4(vec3(.20, .92, .58) * uK * vF * mix(.5, .03, pow(max(vU.y, 0.), .6)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }),
  );
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  mark.position.copy(to);
  mark.renderOrder = beam.renderOrder = 1;
  signal.add(mark, beam);
  scene.add(signal);

  /* The dragon flies around the tower and passes in front of the gate. */
  const dragon = makeDragon();
  const loop = new T.CatmullRomCurve3([[27, 27, 6], [15, 24, 27], [-12, 21, 32], [-31, 24, 12], [-24, 32, -18], [2, 36, -29], [24, 33, -20]].map((p) => new T.Vector3(...p)), true);
  const loopLen = loop.getLength(), at = (d: number) => loop.getPointAt((((d / loopLen) % 1) + 1) % 1);
  let flown = 34, breath = 0;
  scene.add(dragon.group);

  /* Jobs and projects */
  const props: Prop[] = PROPS.map((id) => {
    const p = makeProp(id), a = stops[id].a;
    p.group.position.copy(on(a, PROP_R, ground(...(on(a, PROP_R).toArray().filter((_, i) => i !== 1) as [number, number])) - 0.05));
    p.group.rotation.y = a;
    scene.add(p.group);
    return p;
  });
  const turn = PROPS.map(() => ({ v: 0, swirl: 0 }));

  /* The big globe, seen only from outside */
  const globe = new T.Group(), shell = glass(122, 0);
  shell.mesh.position.y = 35;
  shell.mesh.renderOrder = 6;
  const under = new T.Mesh(new T.SphereGeometry(119.5, 64, 20, 0, TAU, Math.PI * 0.592, Math.PI * 0.2), snowMat);
  under.position.y = 35;
  cyl(globe, mat({ color: 0x4a2210, snow: 0, roughness: 0.42 }), [92, 102, 27, 64], [0, -82, 0], 0);
  const brass = mat({ color: 0xffa050, snow: 0, metalness: 0.75, roughness: 0.28 });
  for (const [rr, y] of [[92.5, -55], [102, -80]]) { const t = new T.Mesh(new T.TorusGeometry(rr, 2.2, 14, 90), brass); t.rotation.x = Math.PI / 2; t.position.y = y; globe.add(t); }
  const table = new T.Mesh(new T.CircleGeometry(700, 64).rotateX(-Math.PI / 2), mat({ color: 0x0a2a2a, snow: 0, roughness: 0.6 }));
  table.position.y = -82.4;
  globe.add(under, shell.mesh, table);
  scene.add(globe);

  const snow = makeSnow(small ? 2200 : 5200);
  scene.add(snow.points);

  /* Drawing: full quality first, then lighter if frames are slow. */
  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.5, 0.55, 0.92);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  let tier = small ? 1 : 0, W = 1, H = 1;
  const RATIO = [2, 1.5, 1.25, 1, 0.8], LAST = RATIO.length - 1;
  const resize = (w = W, h = H) => {
    W = w; H = h;
    // drawn finer than a 1x screen shows, so edges stay sharp; at most 6 million pixels
    const px = Math.min(Math.max(devicePixelRatio, 1.5), RATIO[tier], Math.sqrt(6e6 / (w * h)));
    renderer.setPixelRatio(px); renderer.setSize(w, h, false);
    composer.setPixelRatio(px); composer.setSize(w, h);
    camera.aspect = w / h;
    const tall = w / h < 0.9;
    camera.fov = tall ? 52 : w / h < 1.3 ? 44 : 38;
    camera.updateProjectionMatrix();
    snow.u.uPx.value = (h * px) / (2 * Math.tan(rad(camera.fov / 2)));
  };

  const nightFog = new T.Color(0x0a2233), dayFog = new T.Color(0xc4dcee), night = [new T.Color(0x5b93bd), new T.Color(0x0a1a30)], dayC = [new T.Color(0xdcecff), new T.Color(0xf0d8c4)];
  const eye = new T.Vector3(), look = new T.Vector3(), px = new T.Vector2(), ray = new T.Raycaster(), tmp = new T.Vector3();
  let s = 0, goal = 0, day = 0, dayGoal = 0, t = 0, fall = 0, burst = 0, minute = 0, slow = 0, seen = 0;
  const pointer = new T.Vector2(), soft = new T.Vector2();

  const place = () => {
    const i = clamp(Math.floor(s), 0, ORDER.length - 2), f = ease(clamp(s - i, 0, 1)), A = stops[ORDER[i]], B = stops[ORDER[i + 1]];
    const hop = Math.sin(f * Math.PI), tall = W / H < 0.9, a = lerp(A.a, B.a, f), out = lerp(A.out, B.out, f * f * f);
    const step = ORDER[i] === 'hero' || i > PROPS.length - 1 ? 0 : 1;
    look.lerpVectors(A.look, B.look, f);
    let rr = Math.exp(lerp(Math.log(A.r), Math.log(B.r), f)) + hop * 5 * step;
    const hh = lerp(A.h, B.h, f) + hop * (step ? 4 : 0);
    if (tall) rr += lerp(A === stops.end ? 230 : A === stops.hero ? 12 : 5, B === stops.end ? 230 : B === stops.hero ? 12 : 5, f);
    soft.lerp(pointer, 0.05);
    const close = 1 - out;
    eye.copy(on(a + soft.x * 0.035, rr, hh - soft.y * (0.9 + 5 * out) * 1));
    eye.y = Math.max(eye.y, ground(eye.x, eye.z) * close + 1.6);
    camera.position.copy(eye);
    camera.lookAt(look);
    const side = tall ? 0 : lerp(A.side, B.side, f), lift = tall ? lerp(A.lift, B.lift, f) : 0;
    camera.setViewOffset(W, H, -side * W, lift * H, W, H);
    sky.mesh.rotation.y = a;
    sky.u.uOut.value = out;
    fog.density = lerp(A.fog, B.fog, f) * (1 - 0.68 * day);
    moon.position.copy(on(a + Math.PI + 0.35, 120, 62));
    fill.position.copy(on(a - 0.7, 80, 46));
    globe.visible = out > 0.002;
    shell.u.uK.value = out;
    snow.u.uK.value = 1 - out * 0.4;
    near.position.copy(on(a - 0.09, PROP_R + 7, 9));
    near.intensity = 90 * (1 - out) * (s > 0.4 && s < PROPS.length + 0.6 ? 1 : 0);
    props.forEach((p, k) => { p.group.visible = Math.abs(k + 1 - s) < 1.7 || s < 0.5 && k < 1 || s > PROPS.length + 0.3; });
  };

  const moonC = new T.Color(0xffa066), sunC = new T.Color(0xffe2b8), tableC = [new T.Color(0x0a2a2a), new T.Color(0xd9a870)];
  const paintDay = () => {
    uniforms.uDay.value = day;
    fog.color.lerpColors(nightFog, dayFog, day);
    hemi.color.lerpColors(night[0], dayC[0], day); hemi.groundColor.lerpColors(night[1], dayC[1], day);
    hemi.intensity = lerp(1.15, 2.1, day);
    moon.color.lerpColors(moonC, sunC, day); moon.intensity = lerp(1.1, 2.6, day); fill.intensity = lerp(1.2, 1.5, day);
    (table.material as T.MeshStandardMaterial).color.lerpColors(tableC[0], tableC[1], day);
    bloom.strength = lerp(0.5, 0.12, day);
    renderer.toneMappingExposure = lerp(1.12, 0.92, day);
  };

  /** One frame. still = jump straight to the goal, for reduced motion. */
  const frame = (dt: number, still = false) => {
    // the first browser frame can carry a time from before the start; a slow machine still arrives on time
    const real = clamp(dt, 0, 0.3);
    dt = Math.min(real, 0.05);
    t += still ? 0 : dt;
    s = still ? goal : s + (goal - s) * (1 - Math.exp(-real * 5.5));
    day = still ? dayGoal : day + clamp(dayGoal - day, -real * 1.1, real * 1.1);
    uniforms.uTime.value = t;
    burst = Math.max(0, burst - dt * 0.35);
    fall += dt * (1 + burst * 5);
    snow.u.uFall.value = fall;
    paintDay();
    place();
    snow.u.uCam.value.copy(camera.position);
    snow.points.visible = s < ORDER.length - 1.2;
    const power = 0.5 * (0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 7.3)) * (1 - day);
    K.value = power;
    (mark.material as T.MeshBasicMaterial).color.setScalar(power);
    mark.quaternion.copy(camera.quaternion);
    const lit = s < 1 ? 1 - T.MathUtils.smoothstep(s, 0.6, 0.95) : T.MathUtils.smoothstep(s, ORDER.length - 1.6, ORDER.length - 1.2);
    signal.visible = lit * power > 0;
    K.value *= lit;
    (mark.material as T.MeshBasicMaterial).opacity = lit;
    // each time round it breathes fire once, in front of the tower
    const u = (flown / loopLen) % 1;
    breath = clamp(breath + (u > 0.2 && u < 0.32 ? dt * 2.2 : -dt * 1.3), 0, 1);
    flown += dt * 9;
    dragon.update(dt, at, flown, breath);
    fire.position.copy(dragon.mouth); fire.intensity = breath * 900 * (1 - 0.85 * day);
    props.forEach((p, k) => {
      if (!p.group.visible) return;
      const q = turn[k];
      q.swirl = Math.max(0, q.swirl - dt * 0.28);
      q.v *= Math.exp(-dt * 2.2);
      p.spin.rotation.y += q.v * dt;
      if (Math.abs(q.v) < 0.05) p.spin.rotation.y *= Math.exp(-dt * 0.5);
      p.tick(t, q.swirl);
    });
    star.rotation.y = t * 0.6;
    if ((minute += dt) > 20) { minute = 0; clock.tick(); }
    if (tier < LAST) composer.render(dt); else renderer.render(scene, camera);
    // step down when frames stay slow
    if (!still && ++seen > 40) {
      slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 45 && tier < LAST) { tier++; slow = 0; seen = 0; resize(); }
    }
  };

  const cast = (x: number, y: number) => { ray.setFromCamera(px.set((x / W) * 2 - 1, 1 - (y / H) * 2), camera); return ray; };
  const current = () => Math.round(s) - 1;

  return {
    order: ORDER,
    resize,
    frame,
    ready: () => renderer.compileAsync(scene, camera),
    go: (v: number) => { goal = clamp(v, 0, ORDER.length - 1); },
    jump: (v: number) => { s = goal = clamp(v, 0, ORDER.length - 1); },
    setDay: (v: boolean, now = false) => { dayGoal = v ? 1 : 0; if (now) day = dayGoal; },
    point: (x: number, y: number) => { pointer.set((x / W) * 2 - 1, (y / H) * 2 - 1); },
    /** Is the pointer on the globe in view? */
    touches: (x: number, y: number) => {
      const k = current();
      if (s > ORDER.length - 1.4) return cast(x, y).intersectObject(shell.mesh).length > 0;
      return k >= 0 && k < props.length && cast(x, y).ray.distanceToPoint(tmp.copy(props[k].group.position).setY(4)) < 5.2;
    },
    spin: (v: number) => { const q = turn[current()]; if (q) q.v = clamp(q.v + v, -9, 9); },
    shake: () => { const q = turn[current()]; if (q) { q.swirl = 1; q.v += 2.5; } else burst = 1; },
    /** The day whose building is under the pointer, or -1. */
    dayAt: (x: number, y: number) => {
      const hit = cast(x, y).intersectObject(city)[0], id = hit?.instanceId ?? -1;
      return (uniforms.uHover.value = id < days ? id : -1);
    },
    stats: () => ({ tier, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
  };
}
export type World = ReturnType<typeof createWorld>;
