// Small shapes shared by the city and the snow globes. Anything facing up turns white, so it always looks snowed on.
import * as T from 'three';

export const INK = 0x0a1024, EMERALD = 0x07805a, PINE = 0x074a37, EMBER = 0xf96a22, SNOW = 0xf3f8f4, GOLD = 0xffc27a;

export const uniforms = { uTime: { value: 0 }, uDay: { value: 0 }, uHover: { value: -1 } };

type Opts = T.MeshStandardMaterialParameters & { snow?: number; windows?: boolean };

export function mat({ snow = 1, windows = false, ...o }: Opts = {}) {
  const m = new T.MeshStandardMaterial({ flatShading: true, roughness: 0.78, ...o });
  if (!snow && !windows) return m;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vAt;${windows ? 'attribute vec4 aDim; varying vec4 vDim; varying vec2 vFace; varying float vId;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAt = position;${windows ? 'vDim = aDim; vFace = uv; vId = float(gl_InstanceID);' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vAt; uniform float uDay, uHover, uTime;
        ${windows ? 'varying vec4 vDim; varying vec2 vFace; varying float vId;' : ''}
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 wn = inverseTransformDirection(normal, viewMatrix);
        float sn = smoothstep(.32, .5, wn.y) * ${snow.toFixed(2)};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.94,.93), sn);
        ${windows ? `if (abs(wn.y) < .3) {
          vec2 n = max(vec2(2.), floor(vDim.xy / vec2(.52, .74))), g = vFace * n, f = fract(g);
          float aa = clamp(fwidth(g.y) * 1.6, 0., 1.);
          float on = step(h21(floor(g) + vDim.w * 17. + floor(wn.xz * 2.) * 3.1), vDim.z);
          float arch = step(abs(f.x - .5), .24) * step(.16, f.y) * step(f.y + abs(f.x - .5) * 1.1, .92);
          float w = mix(arch, .3, aa);
          diffuseColor.rgb *= 1. - .5 * w;
          totalEmissiveRadiance += vec3(1., .42, .1) * mix(on, vDim.z, aa * .6) * w * mix(1.55, .55, uDay);
        }
        if (abs(vId - uHover) < .5) { totalEmissiveRadiance += vec3(1., .36, .07) * 1.3; }` : ''}`);
  };
  m.customProgramCacheKey = () => 'snow' + snow + windows;
  return m;
}

export const glow = (color: number, k = 2) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });

const mats = new Map<string, T.Material>();
const paint = (c: number | T.Material, snow = 1) => {
  if (typeof c !== 'number') return c;
  const key = c + '/' + snow;
  if (!mats.has(key)) mats.set(key, mat({ color: c, snow }));
  return mats.get(key)!;
};

const add = (parent: T.Object3D, g: T.BufferGeometry, c: number | T.Material, x: number, y: number, z: number, snow = 1) => {
  const m = new T.Mesh(g, paint(c, snow));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
/** Shapes standing on y. */
export const box = (p: T.Object3D, c: number | T.Material, [w, h, d]: number[], [x, y, z]: number[], snow = 1) => add(p, new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), c, x, y, z, snow);
export const cyl = (p: T.Object3D, c: number | T.Material, [top, bottom, h, n = 24]: number[], [x, y, z]: number[], snow = 1) => add(p, new T.CylinderGeometry(top, bottom, h, n).translate(0, h / 2, 0), c, x, y, z, snow);
export const ball = (p: T.Object3D, c: number | T.Material, r: number, [x, y, z]: number[]) => add(p, new T.SphereGeometry(r, 20, 14), c, x, y, z, 0);
export const ring = (p: T.Object3D, c: number | T.Material, [r, tube]: number[], [x, y, z]: number[]) => add(p, new T.TorusGeometry(r, tube, 10, 56), c, x, y, z, 0);
/** A house roof: ridge along z. */
export const roof = (p: T.Object3D, c: number | T.Material, [w, h, d]: number[], at: number[]) => {
  const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]);
  return add(p, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, at[0], at[1], at[2]);
};

/** A flat picture painted on a canvas. */
export function picture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const rand = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
