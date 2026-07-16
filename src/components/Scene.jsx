import { Canvas } from '@react-three/fiber'
import {
  OrbitControls,
  Environment,
  Lightformer,
  ContactShadows,
  PerspectiveCamera,
} from '@react-three/drei'
import * as THREE from 'three'
import Wheel from './Wheel'

/** Warm studio light from lightformers — nothing fetched at runtime. */
function Studio() {
  return (
    <Environment resolution={256}>
      <Lightformer intensity={1.8} position={[0, 8, 4]} scale={[12, 5, 1]} color="#fff0dd" />
      <Lightformer
        intensity={0.8}
        rotation-y={Math.PI / 2}
        position={[-8, 3, 0]}
        scale={[10, 6, 1]}
        color="#ffd9ad"
      />
      <Lightformer
        intensity={0.6}
        rotation-y={-Math.PI / 2}
        position={[8, 3, 0]}
        scale={[10, 6, 1]}
        color="#a8c4e0"
      />
    </Environment>
  )
}

export default function Scene() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <PerspectiveCamera makeDefault position={[4.6, 3.6, 6.4]} fov={35} />
      <color attach="background" args={['#141210']} />
      <fog attach="fog" args={['#141210', 16, 34]} />

      <Studio />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[6, 10, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.1, 30]} />
      </directionalLight>

      {/* Studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.04, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#211d19" roughness={0.85} />
      </mesh>

      <Wheel />
      <ContactShadows position={[0, -1.02, 0]} opacity={0.6} scale={16} blur={2.2} far={4} />

      <OrbitControls
        makeDefault
        target={[0, 1.3, 0]}
        enablePan={false}
        minDistance={3.5}
        maxDistance={16}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2 - 0.05}
        enableDamping
        dampingFactor={0.07}
      />
    </Canvas>
  )
}
