import * as THREE from "three";
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { sceneOf, store } from "../store";
import type { V3 } from "../paths";

export const unitBox = new THREE.BoxGeometry(1, 1, 1);

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ---------- canvas textures (light greyscale maps, tinted by the material colour) ---------- */

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
function makeCanvas(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  return c;
}

function speck(g: CanvasRenderingContext2D, w: number, h: number, seed = 1) {
  const r = rng(seed);
  g.fillStyle = "#e4e4e4";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * h, s = 30 + r() * 110;
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    const v = r() > 0.5 ? 255 : 0;
    grd.addColorStop(0, `rgba(${v},${v},${v},0.10)`);
    grd.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grd;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 14000; i++) {
    const v = r() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.07})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5);
  }
}

const canvases: Record<string, () => HTMLCanvasElement> = {
  speck: () => makeCanvas(512, 512, (g, w, h) => speck(g, w, h, 3)),
  board: () =>
    makeCanvas(512, 512, (g, w, h) => {
      speck(g, w, h, 7);
      const r = rng(11);
      for (let b = 0; b < 8; b++) {
        const y = b * 64;
        g.fillStyle = `rgba(0,0,0,${r() * 0.07})`;
        g.fillRect(0, y, w, 64);
        g.fillStyle = "rgba(0,0,0,0.42)";
        g.fillRect(0, y, w, 2);
        g.fillStyle = "rgba(255,255,255,0.22)";
        g.fillRect(0, y + 2, w, 1.5);
        for (let i = 0; i < 3; i++) {
          const x = ((i + (b % 2) * 0.5) * w) / 3 + 40;
          g.fillStyle = "rgba(0,0,0,0.55)";
          g.beginPath();
          g.arc(x % w, y + 32, 3.5, 0, 6.3);
          g.fill();
        }
      }
    }),
  slats: () =>
    makeCanvas(512, 64, (g, w, h) => {
      const r = rng(5);
      for (let x = 0; x < w; x += 16) {
        const v = 170 + r() * 70;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, 0, 11, h);
        g.fillStyle = "#101010";
        g.fillRect(x + 11, 0, 5, h);
      }
    }),
  pavers: () =>
    makeCanvas(512, 512, (g, w, h) => {
      speck(g, w, h, 9);
      g.fillStyle = "rgba(0,0,0,0.5)";
      for (let i = 0; i < 2; i++) {
        g.fillRect(0, i * 256, w, 2);
        g.fillRect(i * 256 + (i ? 0 : 128), i * 256, 2, 256);
        g.fillRect((i * 256 + 384) % w, i * 256, 2, 256);
      }
    }),
};
const canvasCache = new Map<string, HTMLCanvasElement>();
function tex(name: string, rx: number, ry: number, srgb = true) {
  let c = canvasCache.get(name);
  if (!c) canvasCache.set(name, (c = canvases[name]!()));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const DEF = {
  basalt: { c: "#1b1e20", r: 0.42, m: 0.65, t: "speck" },
  paver: { c: "#5d5f5e", r: 0.82, m: 0, t: "pavers" },
  concrete: { c: "#a5a199", r: 0.9, m: 0, t: "speck" },
  step: { c: "#9a917f", r: 0.9, m: 0, t: "speck" },
  board: { c: "#b3a58e", r: 0.88, m: 0, t: "board" },
  dark: { c: "#3b3c3b", r: 0.9, m: 0, t: "speck" },
  roof: { c: "#0b0c0d", r: 0.9, m: 0, t: "" },
  floorDark: { c: "#0d0e0f", r: 0.28, m: 0.25, t: "" },
  ivory: { c: "#ece8df", r: 0.92, m: 0, t: "speck" },
  wood: { c: "#8a5a36", r: 0.6, m: 0.1, t: "slats" },
  white: { c: "#e9e7e2", r: 0.7, m: 0, t: "" },
  black: { c: "#070707", r: 0.22, m: 0.35, t: "" },
  bronze: { c: "#b99b75", r: 0.32, m: 1, t: "" },
  frame: { c: "#2e241a", r: 0.4, m: 0.7, t: "" },
  plinth: { c: "#c2b9ab", r: 0.86, m: 0, t: "speck" },
  panel: { c: "#d2cdc3", r: 0.85, m: 0, t: "speck" },
} as const;
export type Kind = keyof typeof DEF;

const mats = new Map<string, THREE.MeshStandardMaterial>();
/** Shared PBR material; rx/ry tile its surface map across the face it covers. */
export function M(kind: Kind, rx = 1, ry = 1) {
  const key = `${kind}:${rx}:${ry}`;
  let m = mats.get(key);
  if (!m) {
    const d = DEF[kind];
    m = new THREE.MeshStandardMaterial({ color: d.c, roughness: d.r, metalness: d.m });
    if (d.t) {
      m.map = tex(d.t, rx, ry);
      if (d.t === "board" || d.t === "slats" || d.t === "pavers") {
        m.bumpMap = tex(d.t, rx, ry, false);
        m.bumpScale = 2;
      }
    }
    mats.set(key, m);
  }
  return m;
}

const glows = new Map<string, THREE.MeshBasicMaterial>();
/** Unlit material brighter than white, so it blooms. */
export function glow(hex: string, k = 3) {
  const key = hex + k;
  let m = glows.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false });
    glows.set(key, m);
  }
  return m;
}

export function B({ p, s, r, m, cast = true }: { p: V3; s: V3; r?: V3; m: THREE.Material; cast?: boolean }) {
  return <mesh geometry={unitBox} position={p} scale={s} {...(r ? { rotation: r } : {})} material={m} castShadow={cast} receiveShadow />;
}

export function Inst({ count, m, set, geometry = unitBox }: { count: number; m: THREE.Material; geometry?: THREE.BufferGeometry; set: (i: number, o: THREE.Object3D) => void }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      set(i, o);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [count, set]);
  return <instancedMesh ref={ref} args={[geometry, m, count]} castShadow receiveShadow />;
}

/** One room of the walk; drawn only while the camera is in it. */
export function SceneGroup({ i, children }: { i: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = sceneOf(store.c) === i;
  });
  return (
    <group ref={ref} visible={i === 0}>
      {children}
    </group>
  );
}
export const inScene = (i: number) => sceneOf(store.c) === i;

/** Canvas texture that redraws once the web fonts are in. */
export function useCanvasTex(w: number, h: number, draw: Draw) {
  const t = useMemo(() => {
    const tx = new THREE.CanvasTexture(makeCanvas(w, h, draw));
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return tx;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts.load("400 40px Cinzel"), document.fonts.load("300 40px Inter"), document.fonts.load("200 40px Inter")]).then(() => {
      if (!live) return;
      const c = t.image as HTMLCanvasElement;
      draw(c.getContext("2d")!, w, h);
      t.needsUpdate = true;
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);
  return t;
}

/* ---------- sky ---------- */

const SKY_V = `varying vec3 vD; void main(){ vD=position; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; }`;
const SKY_F = `
uniform vec3 uTop,uHor,uMoon,uMoonCol; uniform float uAurora,uStars,uTime,uSize; varying vec3 vD;
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){
  vec3 d=normalize(vD); float h=max(d.y,0.);
  vec3 col=mix(uHor,uTop,pow(h,.45));
  if(d.y<0.) col=uHor*max(0.,1.+d.y*3.);
  float m=max(dot(d,uMoon),0.);
  col+=uMoonCol*(smoothstep(1.-uSize,1.-uSize*.55,m)*6.+pow(m,900.)*.8+pow(m,60.)*.07);
  float s=h3(floor(d*240.)); col+=step(.9982,s)*uStars*smoothstep(.05,.4,d.y)*vec3(.8,.86,1.)*(.5+s);
  float a=atan(d.x,-d.z);
  float band=smoothstep(.16,.34,d.y+.06*sin(a*3.+uTime*.1))*smoothstep(.78,.36,d.y);
  float cur=.55+.45*sin(a*7.+d.y*9.+uTime*.25)*sin(a*2.3-uTime*.07);
  col+=vec3(.08,.62,.46)*band*cur*uAurora;
  gl_FragColor=vec4(col,1.);
}`;

export function Sky({ top, hor, moon, moonCol = "#ffffff", aurora = 0, stars = 0.6, size = 0.0006 }: { top: string; hor: string; moon: V3; moonCol?: string; aurora?: number; stars?: number; size?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_V,
        fragmentShader: SKY_F,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTop: { value: new THREE.Color(top) },
          uHor: { value: new THREE.Color(hor) },
          uMoon: { value: new THREE.Vector3(...moon).normalize() },
          uMoonCol: { value: new THREE.Color(moonCol) },
          uAurora: { value: aurora },
          uStars: { value: stars },
          uSize: { value: size },
          uTime: { value: 0 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useFrame((st) => {
    if (!ref.current) return;
    ref.current.position.copy(st.camera.position);
    mat.uniforms["uTime"]!.value = st.clock.elapsedTime;
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[480, 48, 24]} />
    </mesh>
  );
}

/* ---------- water ---------- */

const WATER_V = `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const WATER_F = `
uniform float uTime,uFar; uniform vec3 uDeep,uSky,uL,uLCol,uFog; varying vec3 vW;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){float t=uTime*.3; return noise(p*.16+vec2(t,t*.6))+.5*noise(p*.4-vec2(t*.8,t))+.25*noise(p*.9+vec2(-t,t*1.3));}
void main(){
  vec2 p=vW.xz; float e=.2; float h0=H(p);
  vec3 n=normalize(vec3(-(H(p+vec2(e,0.))-h0)/e*1.5,1.,-(H(p+vec2(0.,e))-h0)/e*1.5));
  vec3 V=normalize(cameraPosition-vW);
  vec3 col;
  if(cameraPosition.y<vW.y){
    col=mix(vec3(.03,.3,.36),vec3(.75,.98,1.)*1.6,pow(h0/1.75,2.5));
  } else {
    float fres=pow(1.-max(dot(n,V),0.),4.);
    vec3 R=reflect(-V,n); float rl=max(dot(R,uL),0.);
    col=mix(uDeep,uSky,fres*.75)+uLCol*(pow(rl,160.)*7.+pow(rl,14.)*.4);
    float d=length(cameraPosition-vW); col=mix(col,uFog,smoothstep(uFar*.25,uFar,d));
  }
  gl_FragColor=vec4(col,1.);
}`;

export function Water({ y = 0, deep, sky, light, lightCol, fog, far = 420 }: { y?: number; deep: string; sky: string; light: V3; lightCol: string; fog: string; far?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_V,
        fragmentShader: WATER_F,
        side: THREE.DoubleSide,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
          uFar: { value: far },
          uDeep: { value: new THREE.Color(deep) },
          uSky: { value: new THREE.Color(sky) },
          uL: { value: new THREE.Vector3(...light).normalize() },
          uLCol: { value: new THREE.Color(lightCol) },
          uFog: { value: new THREE.Color(fog) },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useFrame((st) => {
    mat.uniforms["uTime"]!.value = st.clock.elapsedTime;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} material={mat}>
      <planeGeometry args={[1000, 1000]} />
    </mesh>
  );
}

/* ---------- mountains ---------- */

export function Mountains({ radius, height, seed, color, from = 0, to = Math.PI * 2, y = -2 }: { radius: number; height: number; seed: number; color: string; from?: number; to?: number; y?: number }) {
  const geo = useMemo(() => {
    const r = rng(seed);
    const N = 260;
    const oct = [0, 1, 2, 3].map(() => ({ f: 3 + r() * 5, ph: r() * 10 }));
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = from + (to - from) * u;
      let h = 0, amp = 1, tot = 0;
      oct.forEach((o, k) => {
        const x = a * o.f * (k + 1) + o.ph;
        h += amp * (1 - Math.abs(Math.sin(x)));
        tot += amp;
        amp *= 0.5;
      });
      h = (h / tot) ** 1.6 * height * (0.55 + 0.45 * Math.sin(u * Math.PI)) + height * 0.08;
      const x = Math.sin(a) * radius, z = -Math.cos(a) * radius;
      pos.push(x, y, z, x, y + h, z);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  }, [radius, height, seed, from, to, y]);
  return (
    <mesh geometry={geo} frustumCulled={false}>
      <meshBasicMaterial color={color} side={THREE.DoubleSide} fog={false} />
    </mesh>
  );
}
