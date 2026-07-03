import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Icosahedron } from "@react-three/drei";
import { useRef } from "react";

// A slowly morphing, iridescent orb lit by violet + cyan + magenta lights —
// the aurora made physical. Reacts subtly to the cursor.
function Orb({ pointer }) {
  const mesh = useRef();
  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.15;
    mesh.current.rotation.x += delta * 0.05;
    // ease toward cursor
    const tx = pointer.current.x * 0.4;
    const ty = pointer.current.y * 0.3;
    mesh.current.position.x += (tx - mesh.current.position.x) * 0.05;
    mesh.current.position.y += (ty - mesh.current.position.y) * 0.05;
  });
  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.2}>
      <Icosahedron ref={mesh} args={[1.35, 24]}>
        <MeshDistortMaterial
          color="#8b6cff"
          emissive="#6d3bff"
          emissiveIntensity={0.55}
          roughness={0.08}
          metalness={0.9}
          distort={0.45}
          speed={1.8}
        />
      </Icosahedron>
    </Float>
  );
}

export default function Hero3D({ pointer }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 3, 4]} intensity={3.6} color="#22d3ee" />
      <pointLight position={[-4, -2, 3]} intensity={3.2} color="#f45cc9" />
      <pointLight position={[0, 4, -3]} intensity={2.6} color="#b6ff3c" />
      <pointLight position={[0, 0, 5]} intensity={1.6} color="#ffffff" />
      <Orb pointer={pointer} />
    </Canvas>
  );
}
