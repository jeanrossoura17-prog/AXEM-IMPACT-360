import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { samplePath, type V3 } from "../paths";
import { sceneOf, store } from "../store";
import { Building } from "./Building";
import { Azura, Gallery, Noir, Studio, Terrace } from "./Rooms";
import { SceneGroup } from "./kit";

function Rig({ onReady }: { onReady: () => void }) {
  const p = useMemo<V3>(() => [0, 0, 0], []);
  const l = useMemo<V3>(() => [0, 0, 0], []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const frames = useRef(0);
  const scene = useThree((s) => s.scene);
  useFrame((st, delta) => {
    const dt = Math.min(delta, 0.05);
    if (store.snap || Math.abs(store.target - store.c) > 1.2) {
      store.c = store.target;
      store.snap = false;
    } else store.c += (store.target - store.c) * (1 - Math.exp(-dt * 7));
    const k = 1 - Math.exp(-dt * 6);
    store.yaw += (store.yawT - store.yaw) * k;
    store.pitch += (store.pitchT - store.pitch) * k;
    samplePath(sceneOf(store.c), store.c, p, l);
    const cam = st.camera;
    cam.position.set(p[0], p[1], p[2]);
    look.set(l[0] - p[0], l[1] - p[1], l[2] - p[2]).normalize();
    const yaw = Math.atan2(-look.x, -look.z) + store.yaw + store.mx * -0.02;
    const pitch = Math.asin(look.y) + store.pitch + store.my * 0.012;
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    if (++frames.current === 4 && scene.environment) onReady();
    else if (frames.current >= 4 && !scene.environment) frames.current = 3;
  });
  return null;
}

export default function World({ onReady }: { onReady: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current!;
    let drag = false, x = 0, y = 0;
    const down = (e: PointerEvent) => {
      drag = true; x = e.clientX; y = e.clientY;
      el.classList.add("is-grabbing");
    };
    const move = (e: PointerEvent) => {
      store.mx = (e.clientX / window.innerWidth) * 2 - 1;
      store.my = -((e.clientY / window.innerHeight) * 2 - 1);
      if (!drag) return;
      store.yawT = Math.max(-0.7, Math.min(0.7, store.yawT + (e.clientX - x) * 0.003));
      store.pitchT = Math.max(-0.35, Math.min(0.35, store.pitchT + (e.clientY - y) * 0.003));
      x = e.clientX; y = e.clientY;
    };
    const up = () => {
      drag = false; store.yawT = 0; store.pitchT = 0;
      el.classList.remove("is-grabbing");
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  return (
    <div ref={wrap} className="stage">
      <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 48, near: 0.1, far: 1200 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
        <color attach="background" args={["#030405"]} />
        <Environment resolution={128} environmentIntensity={0.3}>
          <color attach="background" args={["#0b0e11"]} />
          <Lightformer intensity={2.2} color="#dfe8f0" position={[0, 6, -4]} scale={[12, 3, 1]} />
          <Lightformer intensity={1.6} color="#ffcf9a" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer intensity={1.2} color="#8ea0ab" position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        </Environment>
        <Rig onReady={onReady} />
        <SceneGroup i={0}><Building /></SceneGroup>
        <SceneGroup i={1}><Azura /></SceneGroup>
        <SceneGroup i={2}><Noir /></SceneGroup>
        <SceneGroup i={3}><Gallery /></SceneGroup>
        <SceneGroup i={4}><Studio /></SceneGroup>
        <SceneGroup i={5}><Terrace /></SceneGroup>
        <EffectComposer>
          <N8AO aoRadius={1.6} intensity={2.2} halfRes />
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.5} />
          <Vignette darkness={0.58} offset={0.24} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
