import * as THREE from "three";
import { useCallback, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import cinzel from "@/assets/cinzel-400.ttf.asset.json";
import inter from "@/assets/inter-300.ttf.asset.json";
import { BRAND, BRAND_FULL } from "../data";
import type { V3 } from "../paths";
import { store } from "../store";
import { B, Inst, M, Mountains, Sky, Water, glow, inScene, rng, useCanvasTex } from "./kit";

const WARM = "#ffd7a3";
const LINE = "#fff0d4";
const sphere = new THREE.SphereGeometry(1, 10, 8);

/* ================= Azura ================= */

export function Azura() {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-20, -3.2);
    s.lineTo(11, -3.2);
    s.quadraticCurveTo(18, -2.4, 22, 0);
    s.quadraticCurveTo(18, 2.4, 11, 3.2);
    s.lineTo(-20, 3.2);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: false, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const edges = useMemo(() => new THREE.EdgesGeometry(hull, 20), [hull]);
  const tier = useMemo(() => {
    const mk = (x0: number, x1: number, hw: number, h: number) => {
      const s = new THREE.Shape();
      s.moveTo(x0, -hw);
      s.lineTo(x1 - hw * 2.2, -hw);
      s.quadraticCurveTo(x1 - hw * 0.4, -hw * 0.8, x1, 0);
      s.quadraticCurveTo(x1 - hw * 0.4, hw * 0.8, x1 - hw * 2.2, hw);
      s.lineTo(x0, hw);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return [
      { g: mk(-13, 9, 2.55, 1.5), y: 3.26, k: "win" },
      { g: mk(-16, 11, 3.0, 0.14), y: 4.76, k: "hull" },
      { g: mk(-10, 5, 2.05, 1.3), y: 4.9, k: "win" },
      { g: mk(-13, 7, 2.5, 0.12), y: 6.2, k: "hull" },
      { g: mk(-6.5, 1.5, 1.5, 1.05), y: 6.32, k: "win" },
      { g: mk(-9, 3, 1.9, 0.1), y: 7.37, k: "hull" },
      { g: mk(-19.5, 21.6, 3.1, 0.5), y: 2.76, k: "rail" },
    ] as const;
  }, []);
  const m = useMemo(
    () => ({
      hull: new THREE.MeshStandardMaterial({ color: "#c3c9cc", roughness: 0.35, metalness: 0.5 }),
      win: new THREE.MeshStandardMaterial({ color: "#0a0a0b", roughness: 0.08, metalness: 0.8, emissive: "#ffae62", emissiveIntensity: 0.55 }),
      rail: new THREE.MeshStandardMaterial({ color: "#10161b", roughness: 0.3, metalness: 0.6 }),
      teak: new THREE.MeshStandardMaterial({ color: "#a98356", roughness: 0.7 }),
      line: new THREE.LineBasicMaterial({ color: new THREE.Color("#ffe9c9").multiplyScalar(2), toneMapped: false }),
      bubble: new THREE.MeshBasicMaterial({ color: "#d8ffff", transparent: true, opacity: 0.35, depthWrite: false }),
    }),
    [],
  );
  const solid = useRef<THREE.Group>(null);
  const wire = useRef<THREE.LineSegments>(null);
  const dome = useRef<THREE.Mesh>(null);
  const bub = useRef<THREE.Group>(null);
  useFrame((st) => {
    if (!inScene(1)) return;
    const c = store.c;
    if (solid.current) solid.current.visible = c > 4.38;
    if (wire.current) wire.current.visible = c > 4.12 && c < 4.52;
    const under = st.camera.position.y < 0;
    if (dome.current) dome.current.visible = under;
    if (bub.current) {
      bub.current.visible = c > 4.85;
      bub.current.position.y = (st.clock.elapsedTime * 0.5) % 2;
    }
  });
  const bubbles = useCallback((i: number, o: THREE.Object3D) => {
    const r = rng(i + 31);
    o.position.set(-4 + r() * 20, -9 + r() * 6.6, -22 - r() * 14);
    o.scale.setScalar(0.04 + r() * 0.12);
  }, []);
  const moon: V3 = [0.07, 0.2, -1];
  return (
    <>
      <Sky top="#04080d" hor="#3f586b" moon={moon} moonCol="#f2f7ff" stars={0.4} size={0.00035} />
      <Water deep="#04121c" sky="#5b7c93" light={moon} lightCol="#eef6ff" fog="#3f586b" />
      <directionalLight position={[8, 22, -100]} intensity={1.6} color="#cfe0f2" />
      <directionalLight position={[-10, 12, 40]} intensity={2.2} color="#a9bac6" />
      <mesh ref={dome} visible={false}>
        <sphereGeometry args={[300, 24, 12]} />
        <meshBasicMaterial color="#0b5560" side={THREE.BackSide} fog={false} />
      </mesh>
      <group ref={bub} visible={false}>
        <Inst count={160} m={m.bubble} set={bubbles} geometry={sphere} />
      </group>
      <group position={[0, -0.7, -30]}>
        <lineSegments ref={wire} geometry={edges} material={m.line} visible={false} />
        <group ref={solid} visible={false}>
          <mesh geometry={hull} material={m.hull} />
          <B p={[-1, 3.22, 0]} s={[36, 0.06, 5.4]} m={m.teak} cast={false} />
          {tier.map((t, i) => (
            <mesh key={i} geometry={t.g} position-y={t.y} material={m[t.k]} castShadow={t.k !== "rail"} />
          ))}
          {[3.21, -3.21].map((z) =>
            Array.from({ length: 9 }, (_, i) => <B key={`${z}-${i}`} p={[-15 + i * 3.1, 1.9, z]} s={[1.5, 0.2, 0.05]} m={glow("#ffe2b0", 1.8)} cast={false} />),
          )}
          <B p={[-19.2, 0.9, 0]} s={[1.9, 0.1, 5.2]} m={m.teak} cast={false} />
          <B p={[-17.6, 2.05, 0]} s={[1.6, 2.3, 0.9]} m={m.teak} cast={false} />
          {[-5.5, -1.5].map((x) => (
            <B key={x} p={[x, 8.1, 0]} s={[0.12, 1.3, 3.2]} m={m.hull} cast={false} />
          ))}
          <B p={[-3.5, 8.78, 0]} s={[5.2, 0.1, 3.4]} m={m.hull} />
          <B p={[-3.5, 9.7, 0]} s={[0.08, 1.8, 0.08]} m={m.hull} cast={false} />
          <mesh position={[-2.6, 9.15, 0]} material={m.hull}>
            <sphereGeometry args={[0.38, 16, 12]} />
          </mesh>
          <B p={[-3.5, 10.62, 0]} s={[0.1, 0.1, 0.1]} m={glow("#ff5a4a", 3)} cast={false} />
        </group>
      </group>
    </>
  );
}

/* ================= Noir ================= */

const CORONA_F = `
varying vec2 vUv; uniform float uTime;
void main(){
  vec2 p=vUv*2.-1.; float r=length(p); float a=atan(p.y,p.x);
  float R=.5;
  float ring=smoothstep(.022,0.,abs(r-R))*5.;
  float out_=step(R,r);
  float halo=exp(-(r-R)*7.)*out_*.9;
  float rays=pow(max(0.,cos(a-.55)),5.)*exp(-(r-R)*2.6)*out_*(.65+.35*sin(a*46.+uTime*.3));
  vec3 col=vec3(1.,.6,.22)*(ring+halo+rays*1.8)+vec3(1.,.9,.7)*ring*.6;
  float alpha=r<R?1.:clamp(ring+halo+rays*1.6,0.,1.)*smoothstep(1.,.8,r);
  gl_FragColor=vec4(r<R-.01?vec3(0.):col,alpha);
}`;

export function Noir() {
  const corona = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: CORONA_F,
        transparent: true,
        depthWrite: false,
        fog: false,
        uniforms: { uTime: { value: 0 } },
      }),
    [],
  );
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1a0a04", roughness: 0.06, metalness: 0.3, clearcoat: 1, emissive: "#c2571a", emissiveIntensity: 0.22 }), []);
  const cap = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a4a28", roughness: 0.3, metalness: 0.9, map: M("wood", 14, 1).map }), []);
  const bottle = useRef<THREE.Group>(null);
  const seam = useRef<THREE.Group>(null);
  useFrame((st) => {
    if (!inScene(2)) return;
    corona.uniforms["uTime"]!.value = st.clock.elapsedTime;
    if (seam.current) seam.current.visible = store.c > 5.84;
    if (bottle.current) bottle.current.rotation.y = Math.sin(st.clock.elapsedTime * 0.3) * 0.25 + 0.2;
  });
  return (
    <>
      <Sky top="#000000" hor="#120a04" moon={[0, -1, 0]} stars={1} />
      <mesh position={[1, 9.5, -42]} material={corona}>
        <planeGeometry args={[34, 34]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#121a1f" roughness={0.5} metalness={0.3} />
      </mesh>
      <directionalLight position={[2, 6, -30]} intensity={1.4} color="#ffb070" />
      <pointLight position={[1.6, 2.6, -4.6]} intensity={9} color="#ffd9b0" distance={9} />
      <pointLight position={[0.3, 0.9, -5.1]} intensity={5} color="#ff8a3c" distance={4} />
      <B p={[0.3, 0.2, -6]} s={[3.2, 0.4, 1.7]} m={M("black")} />
      <B p={[0.3, 0.425, -6]} s={[1.3, 0.05, 0.7]} m={glow("#ff9a4a", 1.6)} cast={false} />
      <group ref={bottle} position={[0.3, 0.45, -6]}>
        <B p={[0, 0.72, 0]} s={[1.05, 1.4, 0.46]} m={glass} />
        <mesh position={[0, 1.5, 0]} material={M("bronze")}>
          <cylinderGeometry args={[0.2, 0.24, 0.16, 32]} />
        </mesh>
        <mesh position={[0, 1.86, 0]} material={cap}>
          <cylinderGeometry args={[0.3, 0.3, 0.56, 40]} />
        </mesh>
        <Text font={cinzel.url} position={[0, 0.8, 0.236]} fontSize={0.11} letterSpacing={0.4} anchorX="center">
          NOIR
          <meshBasicMaterial color={[2, 1.5, 1]} toneMapped={false} />
        </Text>
      </group>
      <B p={[10.4, 0.012, -6.4]} s={[14, 0.012, 0.03]} m={glow(LINE, 2)} cast={false} />
      {/* the seam */}
      <group ref={seam} visible={false}>
        <B p={[-18.1, 15, -16]} s={[50, 30, 0.4]} m={M("black")} />
        <B p={[32.1, 15, -16]} s={[50, 30, 0.4]} m={M("black")} />
      </group>
      <B p={[7, 5, -16.3]} s={[0.16, 10, 0.05]} m={glow("#fff6ea", 6)} cast={false} />
    </>
  );
}

/* ================= Axem gallery ================= */

type P2 = [number, number];
function Beam({ a, b, z, t = 0.55 }: { a: P2; b: P2; z: number; t?: number }) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const rot: V3 = [0, 0, Math.atan2(dy, dx)];
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z];
  return (
    <group position={mid} rotation={rot}>
      <B p={[0, 0, 0]} s={[len + t * 0.6, t, t]} m={M("black")} />
      <B p={[0, 0, t / 2 + 0.005]} s={[len, 0.02, 0.01]} m={glow(LINE, 2.2)} cast={false} />
    </group>
  );
}

const LETTERS: Record<string, [P2, P2][]> = {
  A: [[[-3.4, 0], [0, 8.6]], [[3.4, 0], [0, 8.6]], [[-2.1, 3.3], [2.1, 3.3]]],
  X: [[[-3.3, 0], [3.3, 8.6]], [[3.3, 0], [-3.3, 8.6]]],
  E: [[[-3.2, 0], [-3.2, 8.6]], [[-3.2, 8.4], [3, 8.4]], [[-3.2, 4.6], [2.2, 4.6]], [[-3.2, 0.14], [3, 0.14]]],
  M: [[[-3.4, 0], [-3.4, 8.6]], [[3.4, 0], [3.4, 8.6]], [[-3.4, 8.6], [0, 3.6]], [[3.4, 8.6], [0, 3.6]]],
};

export function Gallery() {
  const fin = useCallback((i: number, o: THREE.Object3D) => {
    o.position.set(0, 9.3, 6 - i * 2.2);
    o.scale.set(12, 1.4, 0.18);
  }, []);
  const knot = useRef<THREE.Mesh>(null);
  useFrame((st) => {
    if (inScene(3) && knot.current) knot.current.rotation.set(st.clock.elapsedTime * 0.2, st.clock.elapsedTime * 0.3, 0);
  });
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 20, 10]} intensity={1.2} />
      <pointLight position={[0, 7, -52]} intensity={120} color="#fff2df" />
      <B p={[0, -0.05, -26]} s={[12, 0.1, 70]} m={M("black")} />
      <B p={[-6.15, 5, -26]} s={[0.3, 10, 70]} m={M("ivory", 12, 2)} />
      <B p={[6.15, 5, -26]} s={[0.3, 10, 70]} m={M("ivory", 12, 2)} />
      <B p={[0, 5, -58.6]} s={[12, 10, 0.3]} m={M("ivory", 3, 2)} />
      <B p={[0, 5, 9.2]} s={[12, 10, 0.3]} m={M("ivory", 3, 2)} />
      <B p={[0, 10.05, -26]} s={[12, 0.1, 70]} m={glow("#dfe8ee", 1.15)} cast={false} />
      <Inst count={30} m={M("white")} set={fin} />
      <B p={[0, 0.012, -26]} s={[0.05, 0.012, 64]} m={glow(LINE, 2.4)} cast={false} />
      {BRAND.split("").map((ch, i) => (LETTERS[ch] ?? []).map(([a, b], j) => <Beam key={`${i}-${j}`} a={a} b={b} z={-8 - i * 12} />))}
      <B p={[0, 4.3, -58.4]} s={[7.6, 5, 0.1]} m={glow("#141c3a", 1)} cast={false} />
      <B p={[0, 4.3, -58.34]} s={[0.025, 5, 0.02]} m={M("black")} cast={false} />
      <B p={[0, 7.0, -58.1]} s={[8, 0.3, 0.9]} m={M("ivory", 2, 1)} />
      <pointLight position={[0, 8.6, -57.2]} intensity={30} color="#fff2df" distance={8} />
      <mesh position={[1.9, 4.6, -58.3]}>
        <circleGeometry args={[1.5, 64]} />
        <meshBasicMaterial color="#4a4352" transparent opacity={0.55} />
      </mesh>
      <Text font={inter.url} position={[-3.2, 5, -58.33]} fontSize={0.42} lineHeight={1.15} anchorX="left" color="#f1ede5">
        {"Le design au-delà\nde l'attendu."}
      </Text>
      <Text font={cinzel.url} position={[-3.2, 2.6, -58.33]} fontSize={0.2} letterSpacing={0.6} anchorX="left" color="#f1ede5">
        {BRAND}
      </Text>
      <mesh position={[1.9, 4.6, -58.1]} material={M("bronze")}>
        <torusGeometry args={[1.25, 0.05, 12, 80]} />
      </mesh>
      <mesh ref={knot} position={[1.9, 4.6, -58]} scale={0.62}>
        <torusKnotGeometry args={[1, 0.42, 160, 24, 2, 3]} />
        <meshStandardMaterial color="#d9b88c" roughness={0.12} metalness={1} />
      </mesh>
      <pointLight position={[1, 5, -56]} intensity={12} color="#ffcf9a" distance={6} />
    </>
  );
}

/* ================= Studio ================= */

export function Studio() {
  const tubes = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: 16 }, () => {
      const a0 = r() * 6.28, tw = (r() - 0.5) * 5, w = 0.5 + r() * 1.3;
      const pts = Array.from({ length: 9 }, (_, k) => {
        const u = k / 8;
        const a = a0 + tw * u;
        const rad = 1.5 * (1 - Math.sin(u * Math.PI) * (0.55 + 0.4 * Math.sin(w * 3 + u * 4))) + 0.1;
        return new THREE.Vector3(Math.cos(a) * rad, u * 5.6 - 0.2, Math.sin(a) * rad);
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.02 + r() * 0.05, 5);
    });
  }, []);
  const rib = useRef<THREE.Group>(null);
  const tm = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3e0").multiplyScalar(1.5), toneMapped: false, transparent: true, opacity: 0.8 }), []);
  useFrame((_, dt) => {
    if (inScene(4) && rib.current && store.ribbons) rib.current.rotation.y += Math.min(dt, 0.05) * 0.35;
  });
  return (
    <>
      <Sky top="#0a1118" hor="#7d8f9b" moon={[0.1, 0.5, -1]} moonCol="#eef4fa" stars={0.4} size={0.001} />
      <Mountains radius={400} height={90} seed={21} color="#56636d" from={-1.4} to={1.4} />
      <Mountains radius={340} height={36} seed={5} color="#1c252b" from={-1.6} to={1.6} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.2, -112]} material={M("paver", 30, 30)}>
        <planeGeometry args={[200, 200]} />
      </mesh>
      <pointLight position={[-2, 4, -2]} intensity={50} color="#ffcf9a" />
      <pointLight position={[2, 3, -5]} intensity={30} color="#fff0dc" />
      <B p={[2, -0.05, -3.5]} s={[14, 0.1, 17]} m={M("floorDark")} />
      <B p={[2, 5.65, -3.5]} s={[14, 0.3, 17]} m={M("roof")} />
      <B p={[-5.15, 2.75, -3.5]} s={[0.3, 5.5, 17]} m={M("board", 5, 2)} />
      <B p={[9.15, 2.75, -3.5]} s={[0.3, 5.5, 17]} m={M("dark", 5, 2)} />
      <B p={[2, 2.75, 5.15]} s={[14, 5.5, 0.3]} m={M("dark", 5, 2)} />
      <B p={[-3.25, 2.75, -12.15]} s={[3.5, 5.5, 0.3]} m={M("dark", 1, 2)} />
      <B p={[6.75, 2.75, -12.15]} s={[4.5, 5.5, 0.3]} m={M("dark", 1, 2)} />
      <B p={[1.5, 4.9, -12.15]} s={[6, 1.2, 0.3]} m={M("dark", 2, 1)} />
      <B p={[1.5, 0.12, -12.15]} s={[6, 0.24, 0.3]} m={M("roof")} />
      <B p={[1.5, 2.3, -12.15]} s={[0.05, 4, 0.05]} m={M("bronze")} cast={false} />
      <B p={[-4.97, 5.45, -3.5]} s={[0.04, 0.04, 16.6]} m={glow(WARM, 4)} cast={false} />
      {/* info panel on the left wall */}
      <B p={[-4.975, 2.6, -1.5]} s={[0.05, 2.76, 2.76]} m={glow(LINE, 2)} cast={false} />
      <B p={[-4.965, 2.6, -1.5]} s={[0.07, 2.66, 2.66]} m={M("black")} cast={false} />
      <group position={[-4.92, 2.6, -0.42]} rotation-y={Math.PI / 2}>
        <Text font={cinzel.url} position={[0, 0.95, 0]} fontSize={0.2} letterSpacing={0.25} anchorX="left" color="#f1ede5">
          {BRAND_FULL}
        </Text>
        <Text font={inter.url} position={[0, 0.55, 0]} fontSize={0.105} letterSpacing={0.18} anchorX="left" color="#b99b75">
          STUDIO DE DESIGN IMMERSIF
        </Text>
        <Text font={inter.url} position={[0, 0.25, 0]} fontSize={0.115} lineHeight={1.75} anchorX="left" anchorY="top" color="#d9d4ca" maxWidth={2.1}>
          {"Sites immersifs & expériences 3D\nMotion design\nDirection créative\nIdentité de marque\nWorkflow IA"}
        </Text>
        <Text font={inter.url} position={[0, -1.02, 0]} fontSize={0.085} letterSpacing={0.12} anchorX="left" color="#8a867c">
          {"SUR COMMANDE · 2026"}
        </Text>
      </group>
      <group position={[1.5, 0, -5]}>
        <mesh position-y={0.07} material={M("black")}>
          <cylinderGeometry args={[2.35, 2.45, 0.14, 64]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-y={0.15} material={glow("#fff6e6", 2)}>
          <torusGeometry args={[1.9, 0.015, 6, 96]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-y={5.4} material={glow("#fff6e6", 3)}>
          <torusGeometry args={[1.9, 0.025, 6, 96]} />
        </mesh>
        <group ref={rib}>
          {tubes.map((g, i) => (
            <mesh key={i} geometry={g} material={tm} scale={[1, 1, 1]} />
          ))}
        </group>
      </group>
    </>
  );
}

/* ================= Terrace ================= */

export function Terrace() {
  const sunset = useCanvasTex(512, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h / 2);
    s.addColorStop(0, "#7b5a78");
    s.addColorStop(0.55, "#e09a86");
    s.addColorStop(0.85, "#ffd2a0");
    s.addColorStop(1, "#ffe9c4");
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    const sun = g.createRadialGradient(256, 236, 0, 256, 236, 90);
    sun.addColorStop(0, "#fffdf2");
    sun.addColorStop(0.25, "#fff1c9");
    sun.addColorStop(1, "rgba(255,220,160,0)");
    g.fillStyle = sun;
    g.fillRect(0, 0, w, h);
    const r = rng(8);
    ["#c98a7c", "#9c6a66", "#5d4148"].forEach((c, k) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 256);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, 236 - (26 - k * 8) * Math.abs(Math.sin(x * 0.02 * (k + 1) + r() * 0.6)) + k * 7);
      g.lineTo(w, 256);
      g.fill();
    });
  });
  const lantern = useCallback((i: number, o: THREE.Object3D) => {
    const r = rng(i + 5);
    const side = r() > 0.5 ? 1 : -1;
    o.position.set(-3 + side * (1.5 + r() * 26), -0.32, -17.5 - r() ** 1.6 * 24);
    o.rotation.y = r() * 3;
    o.scale.setScalar(0.22 + r() * 0.16);
  }, []);
  const arch: V3 = [-3, -0.4, -42];
  return (
    <>
      <Sky top="#070c12" hor="#52616d" moon={[-0.12, 0.62, -1]} moonCol="#f4f8ff" stars={0.7} aurora={1} size={0.0009} />
      <Mountains radius={420} height={120} seed={21} color="#525e68" from={-1.5} to={1.5} />
      <Mountains radius={360} height={40} seed={5} color="#11171b" from={-1.7} to={1.7} />
      <Water y={-0.45} deep="#020405" sky="#2a3038" light={[-0.1, 0.1, -1]} lightCol="#ffb873" fog="#11171b" far={300} />
      <directionalLight position={[-12, 60, -100]} intensity={0.7} color="#c6d6e6" />
      <pointLight position={[-3, 5, -36]} intensity={160} color="#ffb47a" distance={40} />
      <B p={[0, -0.25, -6]} s={[30, 0.5, 22]} m={M("paver", 8, 6)} />
      <B p={[-6, 0.3, -9]} s={[4.5, 0.6, 1.2]} m={M("panel")} />
      <B p={[-1.5, 0.22, -8.4]} s={[1.6, 0.44, 1.6]} m={M("black")} />
      <B p={[-1.5, 0.46, -8.4]} s={[1, 0.03, 1]} m={glow("#ffb970", 2.4)} cast={false} />
      <pointLight position={[-1.5, 1, -8.4]} intensity={6} color="#ffb970" distance={8} />
      <B p={[-3, 0.012, -8]} s={[0.05, 0.012, 18]} m={glow(LINE, 2.4)} cast={false} />
      <B p={[-3, -0.4, -29.5]} s={[0.07, 0.02, 25]} m={glow(LINE, 2)} cast={false} />
      <mesh position={arch}>
        <circleGeometry args={[7, 64, 0, Math.PI]} />
        <meshBasicMaterial map={sunset} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={arch} material={glow("#fff3e2", 2.6)}>
        <torusGeometry args={[7.15, 0.09, 8, 96, Math.PI]} />
      </mesh>
      <Inst count={110} m={glow("#ffc27a", 1.7)} set={lantern} />
    </>
  );
}
