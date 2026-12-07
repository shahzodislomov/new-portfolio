import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

type Ring = { r: number; len: number; z: number; color: string; rough: number; metal: number };

// Barrel profile from mount (back, negative z) to front element.
const RINGS: Ring[] = [
  { r: 0.92, len: 0.18, z: -1.05, color: "#2b2b2f", rough: 0.35, metal: 1 },
  { r: 1.0, len: 0.55, z: -0.7, color: "#141416", rough: 0.6, metal: 0.6 },
  { r: 1.04, len: 0.06, z: -0.4, color: "#ff5a1f", rough: 0.3, metal: 0.4 },
  { r: 1.0, len: 0.5, z: -0.1, color: "#1a1a1d", rough: 0.5, metal: 0.7 },
  { r: 1.08, len: 0.62, z: 0.48, color: "#0f0f11", rough: 0.85, metal: 0.3 },
  { r: 1.12, len: 0.22, z: 0.92, color: "#2b2b2f", rough: 0.28, metal: 1 },
];

function Knurl() {
  // 72 thin ribs around the focus ring for a machined grip texture.
  const ribs = useMemo(() => Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2), []);
  return (
    <group position={[0, 0, 0.48]}>
      {ribs.map(a => (
        <mesh key={a} position={[Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0]} rotation={[0, 0, a]}>
          <boxGeometry args={[0.035, 0.05, 0.58]} />
          <meshStandardMaterial color="#232327" roughness={0.7} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Lens() {
  const group = useRef<THREE.Group>(null);
  const wide = useThree(state => state.viewport.width > 4.5);
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.z += dt * 0.08;
  });
  return (
    <group position={wide ? [0.9, 0.3, 0] : [0, 0.45, 0]} scale={wide ? 1 : 0.82} rotation={[0.25, -0.6, 0]}>
      <group ref={group}>
        {RINGS.map(ring => (
          <mesh key={ring.z} position={[0, 0, ring.z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[ring.r, ring.r, ring.len, 96, 1]} />
            <meshStandardMaterial color={ring.color} roughness={ring.rough} metalness={ring.metal} />
          </mesh>
        ))}
        <Knurl />
        {/* Front bezel and inner well. */}
        <mesh position={[0, 0, 1.03]}>
          <torusGeometry args={[1.0, 0.07, 24, 128]} />
          <meshStandardMaterial color="#3a3a40" roughness={0.2} metalness={1} />
        </mesh>
        <mesh position={[0, 0, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.96, 0.6, 0.62, 96, 1, true]} />
          <meshStandardMaterial color="#060607" roughness={0.9} side={THREE.BackSide} />
        </mesh>
        {/* Coated rear element seen through the glass. */}
        <mesh position={[0, 0, 0.45]}>
          <circleGeometry args={[0.62, 64]} />
          <meshPhysicalMaterial color="#1b1030" roughness={0.1} metalness={0.9} iridescence={1} iridescenceIOR={1.6} />
        </mesh>
        {/* Front element: a shallow spherical cap. */}
        <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[0.98, 64, 32, 0, Math.PI * 2, 0, 0.62]} />
          <meshPhysicalMaterial
            color="#c9d4ff"
            transmission={1}
            roughness={0.04}
            thickness={0.4}
            ior={1.52}
            clearcoat={1}
            transparent
          />
        </mesh>
      </group>
    </group>
  );
}

export default function Lens3DCanvas({ reduce }: { reduce: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 6.2], fov: 30 }} gl={{ antialias: true }}>
      <color attach="background" args={["#0b0b0c"]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} />
      <pointLight position={[-4, -1.5, 2.5]} intensity={24} color="#ff5a1f" />
      {/* Local light rig only: no network HDR download. */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 1.2, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff5a1f" position={[4, -1, 3]} scale={1.6} />
      </Environment>
      <PresentationControls
        global
        snap
        speed={1.4}
        rotation={[0, 0, 0]}
        polar={[-0.5, 0.5]}
        azimuth={[-1.2, 1.2]}
      >
        <Float speed={reduce ? 0 : 1.6} rotationIntensity={reduce ? 0 : 0.25} floatIntensity={reduce ? 0 : 0.6}>
          <Lens />
        </Float>
      </PresentationControls>
      <ContactShadows position={[0, -1.7, 0]} opacity={0.55} scale={8} blur={2.6} far={3} />
    </Canvas>
  );
}
