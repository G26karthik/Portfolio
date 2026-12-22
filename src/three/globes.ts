// One small scene for each job and each project. Each says what the work does, without words.
import * as T from 'three';
import { EMBER, EMERALD, GOLD, INK, PINE, SNOW, ball, box, cyl, glow, mat, picture, rand, ring, roof, uniforms } from './kit';

export interface Prop {
  group: T.Group;
  /** t in seconds; swirl is 0..1 after a shake. */
  tick(t: number, swirl: number): void;
  /** The part that turns when dragged. */
  spin: T.Object3D;
}
type Tick = (t: number) => void;

const wrap = (x: number) => x - Math.floor(x);

/* Jobs */

function papers(g: T.Group): Tick {
  const page = (mark: string, ink: string) => picture(192, 256, (c) => {
    c.fillStyle = '#f7fbf7';
    c.fillRect(0, 0, 192, 256);
    c.fillStyle = '#17332c';
    c.fillRect(20, 22, 120, 13);
    c.fillRect(20, 42, 82, 9);
    for (let i = 0; i < 11; i++) { c.fillStyle = '#9db5ac'; c.fillRect(20, 68 + i * 15, i % 4 === 3 ? 90 : 152, 6); }
    if (!mark) return;
    c.fillStyle = ink;
    c.beginPath(); c.arc(126, 184, 50, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    if (mark === 'yes') { c.moveTo(102, 186); c.lineTo(120, 204); c.lineTo(152, 164); }
    else { c.moveTo(108, 166); c.lineTo(144, 202); c.moveTo(144, 166); c.lineTo(108, 202); }
    c.stroke();
  });
  const face = (t: T.Texture) => new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.42, side: T.DoubleSide, roughness: 0.9 });
  const raw = face(page('', '')), yes = face(page('yes', '#0f8a63')), no = face(page('no', '#e8621a'));
  const sheets = Array.from({ length: 8 }, () => {
    const m = new T.Mesh(new T.PlaneGeometry(1.75, 2.35), raw);
    g.add(m);
    return m;
  });
  const gate = ring(g, mat({ color: PINE, snow: 1, metalness: 0.4, roughness: 0.4 }), [2.35, 0.26], [0, 3, 0]);
  const light = ring(g, glow(0x35f0b4, 1.5), [2.05, 0.06], [0, 3, 0]);
  gate.rotation.y = light.rotation.y = Math.PI / 2;
  box(g, PINE, [1.5, 0.9, 1.7], [0, 0, 0]);
  const beam = new T.Mesh(new T.CircleGeometry(2.05, 40), new T.MeshBasicMaterial({ color: 0x2fe6a8, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
  beam.position.y = 3;
  beam.rotation.y = Math.PI / 2;
  g.add(beam);
  return (t) => sheets.forEach((m, i) => {
    const lap = i / 8 + t * 0.045, k = wrap(lap), x = (k - 0.5) * 13;
    m.position.set(x, 3 + Math.sin(t * 1.3 + i * 2) * 0.12, 0);
    m.rotation.set(0, 0.62 + Math.sin(t * 0.8 + i) * 0.1, Math.sin(t + i * 1.7) * 0.04);
    m.scale.setScalar(Math.min(1, k * 9, (1 - k) * 9));
    m.material = x < 0 ? raw : (i * 5 + Math.floor(lap) * 3) % 8 < 5 ? yes : no;
  });
}

function houses(g: T.Group): Tick {
  const r = rand(11), list: { h: T.Group; hot: boolean; x: number; lamp: T.Mesh; sign: T.Object3D }[] = [];
  const cold = mat({ color: 0x1c4c42, snow: 0 }), hot = glow(EMBER, 1.5), walls = [0x2a6a5a, 0x1d5548, 0x35786a];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const h = new T.Group(), x = (i - 2.5) * 1.55, z = (j - 1.5) * 1.6;
      const tall = 0.75 + r() * 0.5;
      box(h, walls[Math.floor(r() * 3)], [0.98, tall, 0.98], [0, 0, 0]);
      roof(h, 0x0b3a30, [1.22, 0.62, 1.16], [0, tall, 0]);
      const lamp = box(h, cold, [0.34, 0.38, 0.03], [0, 0.26, 0.5], 0);
      const sign = new T.Group();
      cyl(sign, 0xe8dcc8, [0.03, 0.03, 0.9, 6], [0, tall + 0.4, 0], 0);
      box(sign, hot, [0.62, 0.36, 0.05], [0.3, tall + 0.95, 0], 0);
      h.add(sign);
      h.position.set(x, 0, z);
      g.add(h);
      list.push({ h, hot: (i * 7 + j * 5) % 9 < 2, x, lamp, sign });
    }
  const bar = box(g, new T.MeshBasicMaterial({ color: 0x35f0b4, transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), [0.05, 3.1, 7.2], [0, 0, 0], 0);
  return (t) => {
    const k = wrap(t / 9) * 1.5, at = -5 + Math.min(1, k) * 10;
    bar.position.x = at;
    bar.visible = k < 1;
    for (const o of list) {
      const found = o.hot && (k >= 1 || at > o.x) ? 1 : 0;
      o.h.position.y += (found * 0.75 - o.h.position.y) * 0.09;
      o.lamp.material = found ? hot : cold;
      o.sign.visible = o.h.position.y > 0.1;
      o.sign.scale.y = Math.max(0.01, o.h.position.y / 0.75);
    }
  };
}

function gallery(g: T.Group): Tick {
  const art = (seed: number) => picture(256, 320, (c) => {
    const r = rand(seed), set = ['#f96a22', '#07805a', '#f3f8f4', '#0a1024', '#ffc27a', '#35b48c'];
    c.fillStyle = set[seed % 6];
    c.fillRect(0, 0, 256, 320);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = set[(seed + 1 + Math.floor(r() * 5)) % 6];
      c.beginPath();
      if (r() > 0.45) c.arc(r() * 256, r() * 320, 20 + r() * 70, 0, r() > 0.5 ? 7 : 3.2);
      else { c.moveTo(r() * 256, r() * 320); c.lineTo(r() * 256, r() * 320); c.lineTo(r() * 256, r() * 320); }
      c.fill();
    }
  });
  const lit = (map: T.Texture) => new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 });
  const works = [3, 8, 5, 13].map(art);
  const frames = [[-3.7, 0.38, 0], [3.7, -0.38, 1]].map(([x, turn, n]) => {
    const f = new T.Group();
    box(f, 0xc79a5a, [2.3, 2.8, 0.16], [0, 1.1, 0]);
    const p = new T.Mesh(new T.PlaneGeometry(1.96, 2.46), lit(works[n]));
    p.position.set(0, 2.5, 0.09);
    f.add(p);
    for (const s of [-1, 1]) { const leg = cyl(f, 0x5a3a20, [0.06, 0.06, 1.7, 6], [s * 0.7, -0.2, -0.05]); leg.rotation.z = s * -0.1; }
    f.position.set(x, 0.2, -0.4);
    f.rotation.y = turn;
    g.add(f);
    return f;
  });
  const phone = new T.Group();
  box(phone, INK, [2.3, 4.5, 0.24], [0, 0, 0], 0);
  const screen = picture(368, 720, (c) => {
    c.fillStyle = '#f3f8f4'; c.fillRect(0, 0, 368, 720);
    c.fillStyle = '#063b30'; c.font = '700 40px Geist Variable, sans-serif'; c.fillText('Open gigs', 28, 74);
    works.forEach((w, i) => c.drawImage(w.image as HTMLCanvasElement, 28 + (i % 2) * 162, 108 + Math.floor(i / 2) * 228, 150, 212));
    c.fillStyle = '#f96a22'; c.beginPath(); c.roundRect(28, 590, 312, 86, 20); c.fill();
    c.fillStyle = '#2a0f02'; c.font = '700 38px Geist Variable, sans-serif'; c.textAlign = 'center'; c.fillText('Apply', 184, 646);
  });
  const face = new T.Mesh(new T.PlaneGeometry(2.08, 4.2), new T.MeshBasicMaterial({ map: screen }));
  face.position.set(0, 2.25, 0.13);
  phone.add(face);
  g.add(phone);
  return (t) => {
    phone.position.y = 0.75 + Math.sin(t * 1.1) * 0.14;
    phone.rotation.y = Math.sin(t * 0.5) * 0.22;
    frames.forEach((f, i) => (f.position.y = 0.2 + Math.sin(t * 0.9 + i * 2) * 0.05));
  };
}

/* Projects. Each stands on y = 0 inside glass of radius 3. */

function ghost(g: T.Group): Tick {
  const steel = mat({ color: 0x23705f, metalness: 0.35, roughness: 0.45 });
  box(g, steel, [1.7, 2.3, 1.3], [-0.55, 0, 0]);
  const drawers = [0, 1, 2].map((i) => {
    const d = new T.Group();
    box(d, 0x2f8a75, [1.5, 0.62, 1.1], [0, 0, 0], 0.3);
    box(d, GOLD, [0.42, 0.09, 0.08], [0, 0.3, 0.58], 0);
    for (let k = 0; k < 4; k++) box(d, SNOW, [1.2, 0.3, 0.03], [0, 0.5, -0.3 + k * 0.2], 0);
    d.position.set(-0.55, 0.12 + i * 0.72, 0.16);
    g.add(d);
    return d;
  });
  const pts = [[0, 1.5], [0.3, 1.45], [0.56, 1.24], [0.68, 0.9], [0.7, 0.4], [0.8, 0]].map(([x, y]) => new T.Vector2(x, y)).reverse();
  const geo = new T.LatheGeometry(pts, 28);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.1) p.setY(i, Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 6) * 0.13);
  geo.computeVertexNormals();
  const body = new T.Mesh(geo, new T.MeshStandardMaterial({ color: SNOW, emissive: 0xbfffe9, emissiveIntensity: 0.14, roughness: 0.4, side: T.DoubleSide }));
  const spook = new T.Group();
  spook.add(body);
  for (const s of [-1, 1]) { const e = ball(spook, INK, 0.1, [s * 0.22, 1.02, 0.55]); e.scale.y = 1.5; }
  const mouth = ball(spook, INK, 0.08, [0, 0.76, 0.64]);
  spook.add(mouth);
  g.add(spook);
  return (t) => {
    drawers[2].position.z = 0.55 + Math.sin(t * 0.9) * 0.3;
    spook.position.set(1.0 + Math.sin(t * 0.7) * 0.22, 1.5 + Math.sin(t * 1.5) * 0.24, 0.75);
    spook.rotation.set(0, -0.15 + Math.sin(t * 0.7) * 0.35, Math.sin(t * 1.1) * 0.09);
  };
}

function shops(g: T.Group): Tick {
  const shop = (x: number, z: number, wall: number, on: boolean, k = 1) => {
    const s = new T.Group();
    box(s, wall, [1.35, 1.25, 1.1], [0, 0, 0]);
    box(s, on ? glow(GOLD, 1.25) : 0x24483f, [0.5, 0.55, 0.04], [-0.3, 0.3, 0.55], 0);
    box(s, on ? 0x5a2a10 : 0x1a3a32, [0.32, 0.72, 0.04], [0.36, 0, 0.55], 0);
    for (let i = 0; i < 6; i++) { const a = box(s, on ? (i % 2 ? SNOW : EMBER) : i % 2 ? 0x5d7b73 : 0x3d5a52, [0.24, 0.05, 0.5], [-0.6 + i * 0.24, 0.98, 0.72], 0); a.rotation.x = 0.45; }
    s.position.set(x, 0, z);
    s.scale.setScalar(k);
    g.add(s);
  };
  shop(-1.35, 0.35, 0x1d8a69, true);
  shop(1.35, 0.35, 0xd8ebe3, true);
  for (const [x, z] of [[-1.7, -1.3], [-0.55, -1.7], [0.6, -1.7], [1.7, -1.3]]) shop(x, z, 0x33574d, false, 0.72);
  const curve = new T.CatmullRomCurve3([[-1.35, 1.35, 0.5], [-0.7, 2.6, 0.6], [0.7, 2.6, 0.6], [1.35, 1.35, 0.5]].map(([x, y, z]) => new T.Vector3(x, y, z)));
  g.add(new T.Mesh(new T.TubeGeometry(curve, 40, 0.05, 8), glow(EMBER, 1.6)));
  const dots = [0, 1, 2].map(() => ball(g, glow(SNOW, 1.8), 0.12, [0, 0, 0]));
  return (t) => dots.forEach((d, i) => curve.getPoint(wrap(t * 0.16 + i / 3), d.position));
}

function mic(g: T.Group): Tick {
  const steel = mat({ color: 0x123f35, metalness: 0.5, roughness: 0.35, snow: 0.5 });
  cyl(g, steel, [0.8, 0.95, 0.2], [0, 0, 0]);
  cyl(g, steel, [0.08, 0.08, 1.3, 10], [0, 0.2, 0]);
  const cradle = new T.Mesh(new T.TorusGeometry(0.72, 0.07, 8, 32, Math.PI), steel);
  cradle.rotation.z = Math.PI;
  cradle.position.y = 2.15;
  g.add(cradle);
  const cap = new T.Mesh(new T.CapsuleGeometry(0.5, 0.75, 8, 24), new T.MeshStandardMaterial({ color: 0xe7f1ec, metalness: 0.4, roughness: 0.35 }));
  cap.position.y = 2.35;
  g.add(cap);
  for (let i = 0; i < 5; i++) ring(g, 0x0e5a47, [0.51, 0.025], [0, 2.42 + i * 0.13, 0]).rotation.x = Math.PI / 2;
  ring(g, glow(EMBER, 1.6), [0.52, 0.05], [0, 2.24, 0]).rotation.x = Math.PI / 2;
  const waves = [0, 1, 2].map(() => {
    const m = ring(g, new T.MeshBasicMaterial({ color: new T.Color(EMBER).multiplyScalar(1.5), transparent: true }), [1, 0.025], [0, 2.35, 0]);
    return m;
  });
  // what was said turns into notes
  const cards = [EMBER, 0x24a57d, SNOW, 0x24a57d, GOLD].map((c, i) => {
    const k = new T.Group();
    box(k, c, [0.72, 0.5, 0.05], [0, -0.25, 0], 0);
    for (let n = 0; n < 2; n++) box(k, INK, [n ? 0.3 : 0.48, 0.05, 0.02], [n ? -0.09 : 0, 0.05 - n * 0.16, 0.035], 0);
    g.add(k);
    return { k, a: (i / 5) * Math.PI * 2 };
  });
  return (t) => {
    waves.forEach((w, i) => {
      const k = wrap(t * 0.35 + i / 3);
      w.scale.setScalar(0.7 + k * 1.5);
      (w.material as T.MeshBasicMaterial).opacity = (1 - k) * 0.9;
    });
    for (const { k, a } of cards) {
      const b = a + t * 0.35;
      k.position.set(Math.sin(b) * 1.9, 1.15 + Math.sin(b * 2 + a) * 0.35, Math.cos(b) * 1.9);
      k.rotation.y = b;
    }
  };
}

function bloch(g: T.Group): Tick {
  const line = glow(0x57e0b4, 0.9), ball0 = new T.Group();
  for (const [x, y] of [[0, 0], [0, Math.PI / 2], [Math.PI / 2, 0]]) ring(ball0, line, [1.75, 0.018], [0, 0, 0]).rotation.set(x, y, 0);
  for (const s of [-1, 1]) for (const o of [0.6, 0.85]) { const m = ring(ball0, line, [1.75 * Math.sqrt(1 - o * o), 0.01], [0, s * o * 1.75, 0]); m.rotation.x = Math.PI / 2; }
  ball0.add(new T.Mesh(new T.SphereGeometry(1.72, 32, 20), new T.MeshBasicMaterial({ color: 0x07805a, transparent: true, opacity: 0.14, depthWrite: false })));
  const inner = new T.Group(), r = rand(5);
  // two classes; training turns them together and never pulls them apart
  for (const [c, a, b] of [[glow(EMBER, 1.5), 0.7, 0.3], [glow(SNOW, 1.2), 2.2, 2.6]] as const)
    for (let i = 0; i < 15; i++) {
      const th = a + (r() - 0.5) * 0.75, ph = b + (r() - 0.5) * 0.9;
      ball(inner, c, 0.085, [Math.sin(th) * Math.cos(ph) * 1.75, Math.cos(th) * 1.75, Math.sin(th) * Math.sin(ph) * 1.75]);
    }
  const arrow = new T.Group();
  cyl(arrow, glow(EMBER, 1.5), [0.04, 0.04, 1.35, 8], [0, 0, 0], 0);
  cyl(arrow, glow(EMBER, 1.5), [0, 0.14, 0.34, 12], [0, 1.35, 0], 0);
  arrow.rotation.set(0.45, 0, -0.62);
  inner.add(arrow);
  ball0.add(inner);
  ball0.position.y = 2.15;
  g.add(ball0);
  return (t) => {
    inner.rotation.set(Math.sin(t * 0.3) * 0.7, t * 0.45, Math.cos(t * 0.23) * 0.5);
  };
}

function curves(g: T.Group): Tick {
  box(g, 0x0c4a3b, [3.9, 0.12, 0.7], [0, 0.3, 0]);
  box(g, 0x0c4a3b, [0.12, 3.2, 0.7], [-1.95, 0.3, 0]);
  const path = (f: (x: number) => number) => new T.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new T.Vector3(-1.8 + (i / 11) * 3.4, 0.5 + f(i / 11), 0)));
  const bad = path((x) => x ** 2.6 * 2.7), good = path((x) => x * 0.55);
  g.add(new T.Mesh(new T.TubeGeometry(bad, 50, 0.07, 8), glow(EMBER, 1.5)), new T.Mesh(new T.TubeGeometry(good, 50, 0.07, 8), glow(0x35e0a4, 1.1)));
  const a = ball(g, glow(EMBER, 2.2), 0.17, [0, 0, 0]), b = ball(g, glow(0x35e0a4, 1.5), 0.17, [0, 0, 0]);
  // the magnifier follows the curve that blows up
  const lens = new T.Group();
  ring(lens, 0xe7f1ec, [0.52, 0.07], [0, 0, 0]);
  lens.add(new T.Mesh(new T.CircleGeometry(0.5, 32), new T.MeshBasicMaterial({ color: 0xbdf5e2, transparent: true, opacity: 0.18, depthWrite: false })));
  const grip = cyl(lens, 0xb9511d, [0.08, 0.1, 0.85, 10], [0.4, -0.4, 0], 0);
  grip.rotation.z = -Math.PI * 0.75;
  g.add(lens);
  return (t) => {
    const k = 0.5 - 0.5 * Math.cos(t * 0.6);
    bad.getPoint(k, a.position);
    good.getPoint(k, b.position);
    lens.position.copy(a.position).add(new T.Vector3(0, 0, 0.45));
  };
}
function clock(g: T.Group): Tick {
  const red = mat({ color: 0x07805a, metalness: 0.4, roughness: 0.35, snow: 0.7 });
  const body = new T.Group();
  body.position.set(0, 1.75, 0);
  g.add(body);
  const shell = cyl(body, red, [1.35, 1.35, 0.7, 44], [0, 0, -0.35], 0);
  shell.rotation.x = Math.PI / 2;
  const dial = picture(512, 512, (c) => {
    c.fillStyle = '#f7fbf7'; c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    // the last ten minutes before the hour
    c.fillStyle = '#f96a22'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 214, -Math.PI / 2 - Math.PI / 3, -Math.PI / 2); c.fill();
    c.strokeStyle = '#17332c'; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { c.lineWidth = i % 3 ? 9 : 18; c.beginPath(); c.moveTo(0, -224); c.lineTo(0, i % 3 ? -200 : -184); c.stroke(); c.rotate(Math.PI / 6); }
  });
  const face = new T.Mesh(new T.CircleGeometry(1.2, 44), new T.MeshStandardMaterial({ map: dial, emissiveMap: dial, emissive: 0xffffff, emissiveIntensity: 0.4 }));
  face.position.z = 0.37;
  body.add(face);
  ring(body, mat({ color: 0xffa050, snow: 0, metalness: 0.7, roughness: 0.25 }), [1.27, 0.1], [0, 0, 0.36]);
  const hand = (w: number, h: number, z: number) => box(body, INK, [w, h, 0.03], [0, 0, z], 0);
  hand(0.13, 0.66, 0.4).rotation.z = 0.06;
  const minute = hand(0.09, 0.98, 0.43);
  for (const x of [-0.72, 0.72]) {
    const bell = new T.Mesh(new T.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat({ color: 0xffa050, metalness: 0.7, roughness: 0.25 }));
    bell.position.set(x, 1.16, 0);
    bell.rotation.z = -x * 0.8;
    body.add(bell);
    const leg = cyl(body, red, [0.1, 0.07, 0.8, 10], [x * 1.15, -1.8, 0], 0);
    leg.rotation.z = x * 0.5;
  }
  // drafts, ready to send
  const mail = picture(256, 170, (c) => {
    c.fillStyle = '#f7fbf7'; c.fillRect(0, 0, 256, 170);
    c.strokeStyle = '#07805a'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 160);
    c.beginPath(); c.moveTo(8, 10); c.lineTo(128, 100); c.lineTo(248, 10); c.stroke();
  });
  const paper = new T.MeshStandardMaterial({ map: mail, emissiveMap: mail, emissive: 0xffffff, emissiveIntensity: 0.45, side: T.DoubleSide });
  const drafts = Array.from({ length: 6 }, () => { const m = new T.Mesh(new T.PlaneGeometry(0.84, 0.56), paper); g.add(m); return m; });
  return (t) => {
    minute.rotation.z = Math.PI / 3 - wrap(t * 0.05) * Math.PI / 3;
    drafts.forEach((m, i) => {
      const a = (i / 6) * Math.PI * 2 + t * 0.3;
      m.position.set(Math.sin(a) * 2.05, 1.5 + Math.sin(a * 2 + i) * 0.75, Math.cos(a) * 2.05);
      m.rotation.set(0, a, Math.sin(t + i) * 0.15);
    });
  };
}

function coins(g: T.Group): Tick {
  const gold = mat({ color: 0xffc04a, emissive: 0x9a5200, emissiveIntensity: 0.7, metalness: 0.15, roughness: 0.35, snow: 0.35 }), edge = mat({ color: 0xe0901f, emissive: 0x6a3000, emissiveIntensity: 0.6, metalness: 0.15, roughness: 0.4, snow: 0 });
  // cash in hand over the weeks: it dips when rent goes out, then recovers
  const weeks = [7, 5, 3, 2, 4, 6, 9, 12];
  const at = (i: number): [number, number] => [Math.sin((i / 7 - 0.5) * 2.5) * 1.95, Math.cos((i / 7 - 0.5) * 2.5) * 1.95 - 1.75];
  const tops = weeks.map((n, i) => {
    const [x, z] = at(i);
    for (let k = 0; k < n; k++) cyl(g, k % 2 ? edge : gold, [0.27, 0.27, 0.13, 22], [x, k * 0.135, z], k === n - 1 ? 0.35 : 0);
    return new T.Vector3(x, n * 0.135, z);
  });
  const gift = new T.Group();
  box(gift, 0x07805a, [0.72, 0.6, 0.72], [0, 0, 0], 0.4);
  box(gift, glow(EMBER, 1.25), [0.74, 0.61, 0.14], [0, 0, 0], 0);
  box(gift, glow(EMBER, 1.25), [0.14, 0.61, 0.74], [0, 0, 0], 0);
  for (const s of [-1, 1]) { const b = ring(gift, glow(EMBER, 1.25), [0.15, 0.045], [s * 0.15, 0.7, 0]); b.rotation.z = s * 0.5; }
  gift.scale.setScalar(1.25);
  g.add(gift);
  return (t) => {
    // the present waits its turn and lands on the week that can pay for it
    const k = Math.min(1, wrap(t * 0.09 + 0.93) * 1.25) * 7, i = Math.min(6, Math.floor(k)), f = k - i;
    gift.position.lerpVectors(tops[i], tops[i + 1], f);
    gift.position.y = Math.max(tops[i].y, tops[i + 1].y) * f + tops[i].y * (1 - f) + Math.sin(f * Math.PI) * 0.6;
    gift.rotation.y = 0.5 + k * 0.4;
  };
}


/** closer and buy-or-wait appear only as stills on the inner pages. */
export const SCENES: Record<string, (g: T.Group) => Tick> = { ramaniq: papers, hecta: houses, chkchk: gallery, 'ghost-data': ghost, bizmatch: shops, founderos: mic, qnc: bloch, algosentinel: curves, closer: clock, 'buy-or-wait': coins };
const OPEN = ['ramaniq', 'hecta', 'chkchk'];

/** Snow drifting inside glass; a shake throws it up. */
export function flurry(count: number, radius: number, size: number) {
  const r = rand(count + 3), seed = new Float32Array(count * 3).map(() => r());
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(seed, 3));
  g.boundingSphere = new T.Sphere(new T.Vector3(), radius);
  const u = { uTime: uniforms.uTime, uDay: uniforms.uDay, uR: { value: radius }, uSize: { value: size }, uSwirl: { value: 0 }, uFade: { value: 1 } };
  const m = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: `uniform float uTime, uR, uSize, uSwirl;
      void main(){ vec3 s = position; float t = uTime * (.05 + s.x * .05);
      float y = 1. - 2. * fract(s.y + t + uSwirl * .6); float w = sqrt(max(0., 1. - y * y)) * sqrt(s.z);
      float a = s.x * 6.283 + sin(uTime * .3 + s.z * 9.) * .3 + uSwirl * (5. + 6. * s.z);
      vec4 p = modelViewMatrix * vec4(vec3(cos(a) * w, y, sin(a) * w) * uR * .95, 1.);
      gl_Position = projectionMatrix * p; gl_PointSize = clamp(uSize * (.5 + s.z) / -p.z, 1., 14.); }`,
    fragmentShader: `uniform float uFade; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(vec3(.95,1.,.98), (1. - smoothstep(.2,.5,r)) * .9 * uFade); }`,
    transparent: true, depthWrite: false,
  });
  return { points: new T.Points(g, m), u };
}

export function glass(radius: number, strength = 1) {
  const u = { uDay: uniforms.uDay, uK: { value: strength } };
  const m = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 vN, vV; uniform float uDay, uK;
      void main(){ vec3 n = normalize(vN); float f = pow(max(0., 1. - abs(dot(n, vV))), 3.2);
      vec3 h = normalize(vec3(-.55,.75,.6) + vV); float s = pow(max(0., dot(n, h)), 900.) * .5 + smoothstep(.95,.99, dot(n, normalize(vec3(-.62,.62,.48)))) * .16;
      vec3 c = mix(vec3(.45,1.,.82), vec3(1.,.62,.32), smoothstep(.1,-.8, n.y));
      gl_FragColor = vec4((c * f * .85 + s) * uK, (f * .5 + s) * uK);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  });
  return { mesh: new T.Mesh(new T.SphereGeometry(radius, 48, 32), m), u };
}

export function makeProp(id: string): Prop {
  const group = new T.Group(), spin = new T.Group();
  group.add(spin);
  const inner = new T.Group();
  const run = SCENES[id](inner);
  const stone = mat({ color: 0x1b4a40 });
  if (OPEN.includes(id)) {
    cyl(group, stone, [6.4, 6.8, 0.5, 40], [0, -0.1, 0]);
    inner.position.y = 0.45;
    spin.add(inner);
    return { group, spin, tick: (t) => run(t) };
  }
  // pedestal, brass collar, snow bed, glass
  cyl(group, stone, [2.5, 3.1, 0.7, 8], [0, 0, 0]);
  cyl(group, mat({ color: PINE }), [2, 2.35, 1.1, 8], [0, 0.7, 0]);
  cyl(spin, mat({ color: 0x5a2a12, snow: 0, roughness: 0.4 }), [2.15, 2.45, 0.7, 40], [0, 1.8, 0], 0);
  ring(spin, mat({ color: 0xffa050, snow: 0, metalness: 0.7, roughness: 0.25 }), [2.18, 0.08], [0, 2.5, 0]).rotation.x = Math.PI / 2;
  const at = 4.72, bed = new T.Mesh(new T.SphereGeometry(2.93, 40, 12, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.32), mat({ color: 0xe8f4f0, snow: 0 }));
  bed.position.y = at;
  spin.add(bed);
  const top = at - 2.93 * Math.cos(Math.PI * 0.32);
  const lid = new T.Mesh(new T.SphereGeometry(2.42, 40, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.09, 1), mat({ color: 0xe8f4f0, snow: 0, flatShading: false }));
  lid.position.y = top;
  spin.add(lid);
  inner.position.y = top + 0.12;
  inner.scale.setScalar(id === 'qnc' ? 1 : 0.98);
  spin.add(inner);
  const snow = flurry(260, 2.85, 90), g = glass(3);
  snow.points.position.y = g.mesh.position.y = at;
  g.mesh.renderOrder = 3;
  snow.points.renderOrder = 2;
  spin.add(snow.points, g.mesh);
  return { group, spin, tick: (t, swirl) => { run(t); snow.u.uSwirl.value = swirl; } };
}

export { EMERALD };
