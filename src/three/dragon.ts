// A winged dragon built in code: the body is lofted along the path it flies, the wings are four fingers and a membrane.
import * as T from 'three';
import { uniforms } from './kit';

type V = T.Vector3;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

const RINGS = 60;
const SIDES = 12;
const LENGTH = 23;
/** [distance from the nose 0..1, half width, half height] */
const SHAPE = [
  [0, 0.42, 0.42], [0.05, 0.44, 0.48], [0.14, 0.46, 0.56], [0.24, 0.66, 0.82], [0.31, 1.1, 1.3], [0.38, 1.28, 1.42],
  [0.46, 1.05, 1.14], [0.54, 0.86, 0.94], [0.6, 0.62, 0.68], [0.72, 0.36, 0.4], [0.86, 0.18, 0.2], [1, 0.05, 0.05],
];
/** Wing fingers from the wrist: [outwards, forwards] */
const FINGERS = [[8.2, -0.8], [6.9, -4.7], [3.9, -7.2], [0.6, -7.4]];

const mixTable = (s: number, col: number) => {
  let i = 1;
  while (i < SHAPE.length - 1 && SHAPE[i][0] < s) i++;
  const a = SHAPE[i - 1], b = SHAPE[i];
  const k = T.MathUtils.smoothstep(s, a[0], b[0]);
  return a[col] + (b[col] - a[col]) * k;
};

/** Closed surface through cross-sections [z, half width, top, bottom]. */
function loft(sections: number[][], sides = 8) {
  const pos: number[] = [], idx: number[] = [];
  for (const [z, w, top, bottom] of sections)
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2 + Math.PI / sides;
      const s = Math.sin(a), c = Math.cos(a);
      pos.push(Math.sign(c) * Math.abs(c) ** 0.8 * w, s > 0 ? s * top : -s * bottom, z);
    }
  const n = sections.length;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + ((j + 1) % sides), c = a + sides, d = b + sides;
      idx.push(a, b, d, a, d, c);
    }
  for (const [i, flip] of [[0, true], [n - 1, false]] as const)
    for (let j = 1; j < sides - 1; j++) idx.push(i * sides, i * sides + (flip ? j + 1 : j), i * sides + (flip ? j : j + 1));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

/** Tapered horn along a curve. */
function horn(points: V[], radius: number, segments = 9, sides = 6) {
  const curve = new T.CatmullRomCurve3(points);
  const g = new T.TubeGeometry(curve, segments, radius, sides);
  const p = g.attributes.position as T.BufferAttribute;
  for (let i = 0; i <= segments; i++) {
    const c = curve.getPointAt(i / segments), k = 1 - (i / segments) * 0.94;
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j;
      p.setXYZ(n, c.x + (p.getX(n) - c.x) * k, c.y + (p.getY(n) - c.y) * k, c.z + (p.getZ(n) - c.z) * k);
    }
  }
  return g;
}

export interface Dragon {
  group: T.Group;
  /** Fly along the path. fire is 0..1. */
  update(dt: number, at: (distance: number) => V, distance: number, fire: number): void;
  mouth: V;
}

export function makeDragon(): Dragon {
  const group = new T.Group();
  const scale = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, flatShading: true, roughness: 0.46, metalness: 0.25 });
  const hide = new T.MeshStandardMaterial({ color: 0x0d5a48, flatShading: true, roughness: 0.46, metalness: 0.25 });
  const bone = new T.MeshStandardMaterial({ color: 0xf0e2c8, flatShading: true, roughness: 0.5 });
  const skin = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.62, emissive: 0xff5a14, emissiveIntensity: 0.16 });
  const glow = new T.MeshBasicMaterial({ color: new T.Color(0xffa040).multiplyScalar(2.6) });

  // body
  const bodyGeo = new T.BufferGeometry();
  const bodyPos = new Float32Array((RINGS + 1) * SIDES * 3);
  const bodyCol = new Float32Array(bodyPos.length);
  const idx: number[] = [];
  const back = new T.Color(0x083d33), flank = new T.Color(0x128062), belly = new T.Color(0xf08a3c), belly2 = new T.Color(0xb9511d), c = new T.Color();
  for (let i = 0; i <= RINGS; i++)
    for (let j = 0; j < SIDES; j++) {
      const s = Math.sin((j / SIDES) * Math.PI * 2);
      if (s < -0.7) c.copy(i % 2 ? belly : belly2);
      else c.copy(flank).lerp(back, T.MathUtils.clamp(s * 0.9 + (i % 2) * 0.22, 0, 1));
      c.toArray(bodyCol, (i * SIDES + j) * 3);
      if (i < RINGS) {
        const a = i * SIDES + j, b = i * SIDES + ((j + 1) % SIDES);
        idx.push(a, b, b + SIDES, a, b + SIDES, a + SIDES);
      }
    }
  bodyGeo.setAttribute('position', new T.BufferAttribute(bodyPos, 3).setUsage(T.DynamicDrawUsage));
  bodyGeo.setAttribute('color', new T.BufferAttribute(bodyCol, 3));
  bodyGeo.setIndex(idx);
  const body = new T.Mesh(bodyGeo, scale);

  // head, nose towards +z
  const head = new T.Group();
  const skull = new T.Mesh(loft([
    [-0.75, 0.4, 0.42, 0.42], [-0.3, 0.6, 0.62, 0.42], [0.2, 0.62, 0.66, 0.26], [0.55, 0.5, 0.46, 0.16], [1.15, 0.36, 0.34, 0.12], [1.62, 0.33, 0.36, 0.12], [1.92, 0.2, 0.2, 0.08],
  ]), hide);
  const jaw = new T.Group();
  jaw.add(new T.Mesh(loft([[-0.1, 0.46, 0.05, 0.34], [0.6, 0.4, 0.04, 0.26], [1.3, 0.28, 0.04, 0.2], [1.7, 0.15, 0.04, 0.12]]), hide));
  jaw.position.set(0, -0.2, -0.1);
  const throat = new T.Mesh(new T.SphereGeometry(0.24, 8, 6), glow);
  throat.scale.set(1, 0.5, 2.4);
  throat.position.set(0, -0.16, 0.5);
  for (const x of [-1, 1]) {
    head.add(
      new T.Mesh(horn([v(x * 0.34, 0.45, -0.2), v(x * 0.62, 0.95, -0.95), v(x * 0.8, 1.1, -1.9), v(x * 0.72, 1.55, -2.8)], 0.19), bone),
      new T.Mesh(horn([v(x * 0.52, 0.12, -0.35), v(x * 0.95, 0.18, -0.9), v(x * 1.1, 0.42, -1.55)], 0.13), bone),
      new T.Mesh(horn([v(x * 0.45, -0.28, -0.3), v(x * 0.78, -0.45, -0.75), v(x * 0.86, -0.4, -1.2)], 0.1), bone),
      new T.Mesh(horn([v(x * 0.2, 0.34, 1.5), v(x * 0.24, 0.6, 1.42), v(x * 0.2, 0.74, 1.2)], 0.07, 5, 5), bone),
    );
    const eye = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), glow);
    eye.scale.set(0.7, 0.7, 1.5);
    eye.position.set(x * 0.52, 0.3, 0.42);
    eye.rotation.x = 0.35;
    const brow = new T.Mesh(new T.ConeGeometry(0.16, 0.95, 5), hide);
    brow.position.set(x * 0.5, 0.53, 0.3);
    brow.rotation.set(-1.25, 0, x * 0.12);
    head.add(eye, brow);
    for (let i = 0; i < 5; i++) {
      const up = new T.Mesh(new T.ConeGeometry(0.05, i === 4 ? 0.34 : 0.22, 4), bone);
      up.position.set(x * (0.42 - i * 0.055), -0.22, 0.6 + i * 0.27);
      up.rotation.x = Math.PI;
      const low = new T.Mesh(new T.ConeGeometry(0.045, 0.2, 4), bone);
      low.position.set(x * (0.36 - i * 0.05), 0.1, 0.55 + i * 0.24);
      head.add(up);
      jaw.add(low);
    }
  }
  head.add(skull, jaw, throat);
  head.scale.setScalar(1.12);

  // bones, claws and spikes, placed each frame
  const limbs = new T.InstancedMesh(new T.CylinderGeometry(0.55, 1, 1, 6).translate(0, 0.5, 0), hide, 60);
  const spikes = new T.InstancedMesh(new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), bone, 90);
  let nl = 0, ns = 0;
  const m = new T.Matrix4(), q = new T.Quaternion(), d = v(), up = v(0, 1, 0), size = v();
  const bar = (mesh: T.InstancedMesh, i: number, a: V, b: V, r: number) => {
    d.subVectors(b, a);
    const l = d.length();
    q.setFromUnitVectors(up, d.divideScalar(l || 1));
    mesh.setMatrixAt(i, m.compose(a, q, size.set(r, l, r)));
  };
  const limb = (a: V, b: V, r: number) => bar(limbs, nl++, a, b, r);
  const spike = (a: V, b: V, r: number) => bar(spikes, ns++, a, b, r);

  // wings: panels of (across + 1) x (down + 1) points
  const PANELS = [[6, 6], [6, 6], [6, 6], [10, 6], [8, 1]];
  const wingCount = PANELS.reduce((n, [a, b]) => n + (a + 1) * (b + 1), 0);
  const wingPos = new Float32Array(wingCount * 2 * 3), wingCol = new Float32Array(wingCount * 2 * 3);
  const wingIdx: number[] = [];
  const dark = new T.Color(0x4a140c), lit = new T.Color(0xff6a1f), tip = new T.Color(0xffb35c);
  for (let w = 0, k = 0; w < 2; w++)
    PANELS.forEach(([na, nb], p) => {
      for (let i = 0; i <= na; i++)
        for (let j = 0; j <= nb; j++, k++) {
          const u = i / na, t = j / nb;
          c.copy(dark).lerp(lit, Math.min(1, Math.sin(Math.PI * u) * 1.15) * (0.35 + 0.65 * t)).lerp(tip, p < 4 ? t * t * 0.35 * Math.sin(Math.PI * u) : 0);
          c.toArray(wingCol, k * 3);
          if (i < na && j < nb) wingIdx.push(k, k + 1, k + nb + 2, k, k + nb + 2, k + nb + 1);
        }
    });
  const wingGeo = new T.BufferGeometry();
  wingGeo.setAttribute('position', new T.BufferAttribute(wingPos, 3).setUsage(T.DynamicDrawUsage));
  wingGeo.setAttribute('color', new T.BufferAttribute(wingCol, 3));
  wingGeo.setIndex(wingIdx);
  const wings = new T.Mesh(wingGeo, skin);

  // tail blade
  const blade = new T.Mesh(loft([[-2.6, 0.02, 0.02, 0.02], [-0.8, 1.15, 0.08, 0.08], [-0.1, 0.4, 0.12, 0.12], [0.5, 0.06, 0.06, 0.06]], 6), new T.MeshStandardMaterial({ color: 0xff7a2c, flatShading: true, roughness: 0.5, emissive: 0xff5a14, emissiveIntensity: 0.25 }));

  // fire
  const FIRE = 170;
  const firePos = new Float32Array(FIRE * 3), fireLife = new Float32Array(FIRE).fill(1);
  const fireVel = Array.from({ length: FIRE }, () => v());
  const fireGeo = new T.BufferGeometry();
  fireGeo.setAttribute('position', new T.BufferAttribute(firePos, 3).setUsage(T.DynamicDrawUsage));
  fireGeo.setAttribute('life', new T.BufferAttribute(fireLife, 1).setUsage(T.DynamicDrawUsage));
  const fireMat = new T.ShaderMaterial({
    uniforms: { uScale: { value: 900 }, uDay: uniforms.uDay },
    vertexShader: `attribute float life; varying float vL; uniform float uScale;
      void main(){ vL = life; vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p;
      gl_PointSize = life >= 1. ? 0. : min(400., (.7 + life * 4.2) * uScale / -p.z); }`,
    fragmentShader: `varying float vL; uniform float uDay;
      void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., 0., r); a *= a * (1. - vL) * .75;
      vec3 c = mix(vec3(2.2,1.5,.7), mix(vec3(1.9,.5,.08), vec3(.4,.05,.02), smoothstep(.45,1.,vL)), smoothstep(0.,.4,vL + r * .25));
      gl_FragColor = vec4(c * a * mix(a, 1., uDay), a * uDay); }`,
    // adds light at night, covers by day: light added to white snow is only pale pink
    transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  });
  const flames = new T.Points(fireGeo, fireMat);

  group.add(body, head, limbs, spikes, wings, blade, flames);
  for (const o of group.children) o.frustumCulled = false;

  const P = Array.from({ length: RINGS + 1 }, () => v()), X = P.map(() => v()), Y = P.map(() => v()), Z = P.map(() => v());
  const mouth = v();
  let time = 0, next = 0, open = 0;

  function update(dt: number, at: (distance: number) => V, distance: number, fire: number) {
    time += dt;
    const ph = time * 2.7;
    const heave = -Math.sin(ph - 0.5) * 0.45;
    for (let i = 0; i <= RINGS; i++) {
      const s = i / RINGS;
      P[i].copy(at(distance - s * LENGTH));
      const neck = 1 - T.MathUtils.smoothstep(s, 0.02, 0.3), tail = T.MathUtils.smoothstep(s, 0.55, 1);
      P[i].y += heave * (1 - tail) + neck * 1.7 - Math.sin(neck * Math.PI) * 0.35 + Math.sin(time * 1.9 - s * 11) * 1.5 * tail;
    }
    for (let i = 0; i <= RINGS; i++) {
      Z[i].subVectors(P[Math.max(0, i - 1)], P[Math.min(RINGS, i + 1)]).normalize();
      X[i].crossVectors(up, Z[i]).normalize();
      Y[i].crossVectors(Z[i], X[i]);
      // lean into the turn
      const bank = 0.42 * (1 - 0.8 * (1 - T.MathUtils.smoothstep(i / RINGS, 0, 0.2)));
      q.setFromAxisAngle(Z[i], -bank);
      X[i].applyQuaternion(q);
      Y[i].applyQuaternion(q);
      const rx = mixTable(i / RINGS, 1), ry = mixTable(i / RINGS, 2);
      for (let j = 0; j < SIDES; j++) {
        const a = (j / SIDES) * Math.PI * 2, k = (i * SIDES + j) * 3, cx = Math.cos(a) * rx, cy = Math.sin(a) * ry;
        bodyPos[k] = P[i].x + X[i].x * cx + Y[i].x * cy;
        bodyPos[k + 1] = P[i].y + X[i].y * cx + Y[i].y * cy;
        bodyPos[k + 2] = P[i].z + X[i].z * cx + Y[i].z * cy;
      }
    }
    bodyGeo.attributes.position.needsUpdate = true;

    const ring = (s: number) => Math.round(s * RINGS);
    const off = (i: number, x: number, y: number, z: number) => v().copy(P[i]).addScaledVector(X[i], x).addScaledVector(Y[i], y).addScaledVector(Z[i], z);

    nl = ns = 0;
    head.matrix.makeBasis(X[1], Y[1], Z[1]).setPosition(off(0, 0, 0.1, 0.35)).scale(size.setScalar(1.12));
    head.matrixAutoUpdate = false;
    head.matrixWorldNeedsUpdate = true;
    open += ((fire > 0.05 ? 0.62 : 0.12 + 0.05 * Math.sin(time * 1.3)) - open) * Math.min(1, dt * 6);
    jaw.rotation.x = open;
    throat.visible = fire > 0.05;
    blade.matrix.makeBasis(X[RINGS - 1], Y[RINGS - 1], Z[RINGS - 1]).setPosition(P[RINGS]);
    blade.matrixAutoUpdate = false;
    blade.matrixWorldNeedsUpdate = true;

    for (let i = 3; i < RINGS - 3; i += 2) {
      const s = i / RINGS, h = 0.3 + 0.95 * Math.sin(Math.PI * Math.min(1, s * 1.25 + 0.12)) ** 2;
      const y = mixTable(s, 2);
      spike(off(i, 0, y * 0.88, 0), off(i, 0, y + h * 0.8, -h * 0.95), 0.07 + h * 0.2);
    }

    let k = 0;
    const put = (p: V) => { wingPos[k++] = p.x; wingPos[k++] = p.y; wingPos[k++] = p.z; };
    const a = 0.3 + 0.72 * Math.sin(ph), b = -0.1 + 0.42 * Math.sin(ph - 0.9), e = -0.12 + 0.34 * Math.sin(ph - 1.6);
    const fold = (0.5 + 0.5 * Math.cos(ph)) * 0.34;
    const sh = ring(0.345), hip = ring(0.53);
    for (const side of [-1, 1]) {
      const dir = (ang: number, out: number, fwd: number) => v().addScaledVector(X[sh], side * out * Math.cos(ang)).addScaledVector(Y[sh], out * Math.sin(ang)).addScaledVector(Z[sh], fwd);
      const S = off(sh, side * 0.85, 0.75, 0.3);
      const E = dir(a, 3.2, -0.5 - fold).add(S);
      const W = dir(a + b, 4 * (1 - 0.25 * fold), 1.9).add(E);
      const tips = FINGERS.map(([o, f]) => dir(a + b + e, o * (1 - 0.32 * fold), f - fold * 1.6).add(W));
      const R = off(hip, side * 0.6, 0.35, 0);
      const finger = (n: number, t: number) => {
        const p = v().lerpVectors(W, tips[n], t), bend = Math.sin(Math.PI * t);
        return p.addScaledVector(Y[sh], bend * 0.55).addScaledVector(Z[sh], bend * 0.5);
      };
      const arm = (u: number) => (u < 0.5 ? v().lerpVectors(W, E, u * 2) : v().lerpVectors(E, S, u * 2 - 1));
      for (let n = 0; n < 3; n++)
        for (let i = 0; i <= 6; i++)
          for (let j = 0; j <= 6; j++) {
            const u = i / 6, t = (j / 6) * (1 - 0.24 * 4 * u * (1 - u));
            put(finger(n, t).lerp(finger(n + 1, t), u).addScaledVector(Y[sh], Math.sin(Math.PI * u) * t * 0.5));
          }
      for (let i = 0; i <= 10; i++)
        for (let j = 0; j <= 6; j++) {
          const u = i / 10, t = (j / 6) * (1 - 0.2 * 4 * u * (1 - u));
          const end = v().lerpVectors(tips[3], R, u);
          put(arm(u).lerp(end, t).addScaledVector(Y[sh], Math.sin(Math.PI * u) * Math.sin(Math.PI * t) * 0.6));
        }
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, p = arm(u);
        put(p);
        put(v().lerpVectors(W, S, u).addScaledVector(Z[sh], 0.35).lerp(p, 0.25));
      }
      limb(S, E, 0.42);
      limb(E, W, 0.3);
      for (let n = 0; n < 4; n++) {
        const mid = finger(n, 0.5);
        limb(W, mid, 0.17);
        limb(mid, tips[n], 0.09);
      }
      spike(W, v().copy(W).addScaledVector(Z[sh], 1.1).addScaledVector(Y[sh], 0.5), 0.16);

      for (const [at0, sz, swing] of [[ring(0.33), 0.86, 0], [hip, 1.08, 1.4]] as const) {
        const w = mixTable(at0 / RINGS, 1), sw = Math.sin(time * 1.4 + swing + side) * 0.12;
        const h0 = off(at0, side * w * 0.72, -0.35, 0);
        const knee = off(at0, side * (w * 0.72 + 0.55), -1.35 * sz, (swing ? 0.55 : -0.5) * sz);
        const ankle = off(at0, side * (w * 0.72 + 0.5), (-1.75 + sw) * sz, (swing ? -1.1 : 0.7) * sz);
        const toe = off(at0, side * (w * 0.72 + 0.5), (-2.15 + sw) * sz, (swing ? -1.75 : 1.1) * sz);
        limb(h0, knee, 0.5 * sz);
        limb(knee, ankle, 0.27 * sz);
        limb(ankle, toe, 0.22 * sz);
        for (const x of [-0.3, 0, 0.3]) spike(toe, v().copy(toe).addScaledVector(X[at0], x).addScaledVector(Y[at0], -0.42).addScaledVector(Z[at0], swing ? -0.3 : 0.35), 0.1);
      }
    }
    wingGeo.attributes.position.needsUpdate = true;
    wingGeo.computeVertexNormals();
    limbs.count = nl;
    spikes.count = ns;
    limbs.instanceMatrix.needsUpdate = spikes.instanceMatrix.needsUpdate = true;

    mouth.copy(off(0, 0, -0.15, 2.1));
    let born = fire > 0.05 ? Math.ceil(dt * 150) : 0;
    for (let i = 0; i < FIRE; i++) {
      if (fireLife[i] >= 1) {
        if (!born) continue;
        born--;
        fireLife[i] = 0;
        fireVel[i].copy(Z[0]).addScaledVector(Y[0], -0.22).multiplyScalar(15 + 6 * Math.random()).add(d.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(3.4));
        mouth.toArray(firePos, i * 3);
        continue;
      }
      fireLife[i] = Math.min(1, fireLife[i] + dt / 0.95);
      fireVel[i].multiplyScalar(1 - dt * 0.9);
      fireVel[i].y += dt * 3;
      firePos[i * 3] += fireVel[i].x * dt;
      firePos[i * 3 + 1] += fireVel[i].y * dt;
      firePos[i * 3 + 2] += fireVel[i].z * dt;
    }
    flames.visible = fire > 0.05 || next > 0;
    next = fireLife.some((l) => l < 1) ? 1 : 0;
    fireGeo.attributes.position.needsUpdate = fireGeo.attributes.life.needsUpdate = true;
  }

  return { group, update, mouth };
}
