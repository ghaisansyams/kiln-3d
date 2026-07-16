import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  defaultProfile,
  cylinderProfile,
  sculpt,
  smooth,
  vesselGeometry,
  heightToIndex,
  HEIGHT,
} from '../lib/vessel'
import { CLAY, GLAZES } from '../lib/config'
import { setWheelHum, playFiring } from '../lib/audio'
import { useStore } from '../store'

const FIRING_SECONDS = 2.6
const AXIS_TOP = new THREE.Vector3(0, HEIGHT + 0.6, 0)
const AXIS_BOTTOM = new THREE.Vector3(0, 0, 0)

export default function Wheel() {
  const stage = useStore((s) => s.stage)
  const setStage = useStore((s) => s.setStage)
  const glaze = GLAZES[useStore((s) => s.glazeIndex)]
  const spinning = useStore((s) => s.spinning)
  const muted = useStore((s) => s.muted)
  const resetToken = useStore((s) => s.resetToken)

  const controls = useThree((st) => st.controls)

  // The profile mutates on every drag event; it lives outside React on purpose.
  const profile = useRef(defaultProfile())
  const meshRef = useRef()
  const spinGroup = useRef()
  const dragging = useRef(false)
  const firingT = useRef(0)

  // Scratch vectors, allocated once — pointermove fires at display rate.
  const ptOnRay = useMemo(() => new THREE.Vector3(), [])
  const ptOnAxis = useMemo(() => new THREE.Vector3(), [])

  const rebuild = () => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.geometry.dispose()
    mesh.geometry = vesselGeometry(profile.current)
  }

  useEffect(() => {
    if (resetToken > 0) {
      profile.current = cylinderProfile()
      rebuild()
    }
  }, [resetToken])

  // Fire is triggered from the UI; watch for the stage flip.
  useEffect(() => {
    if (stage === 'firing') {
      firingT.current = 0
      if (!muted) playFiring()
    }
  }, [stage, muted])

  // The sponge lives here because the profile does. UI dispatches an event.
  useEffect(() => {
    const onSponge = () => {
      if (useStore.getState().stage !== 'throwing') return
      smooth(profile.current, 0.55)
      rebuild()
    }
    window.addEventListener('kiln:sponge', onSponge)
    return () => window.removeEventListener('kiln:sponge', onSponge)
  }, [])

  const sculptFromRay = (ray) => {
    ray.distanceSqToSegment(AXIS_BOTTOM, AXIS_TOP, ptOnRay, ptOnAxis)
    const idx = heightToIndex(ptOnAxis.y)
    const rTarget = Math.hypot(ptOnRay.x, ptOnRay.z)
    const i = Math.round(idx)
    const delta = THREE.MathUtils.clamp(
      (rTarget - profile.current[i]) * 0.45,
      -0.06,
      0.06,
    )
    sculpt(profile.current, idx, delta)
    rebuild()
  }

  useFrame((_, dt) => {
    // Wheel spin — pure theatre on a lathe-symmetric mesh, but it IS a wheel.
    const speed = spinning && stage !== 'firing' ? 2.6 : 0
    if (spinGroup.current) spinGroup.current.rotation.y += speed * dt
    setWheelHum(muted ? 0 : speed)

    if (stage === 'firing') {
      firingT.current += dt
      const t = firingT.current / FIRING_SECONDS
      const mat = meshRef.current?.material
      if (mat) {
        // Heat up, hold, cool: a sine bump peaking mid-firing.
        mat.emissive.set('#ff5a00')
        mat.emissiveIntensity = Math.sin(Math.min(t, 1) * Math.PI) * 0.9
      }
      if (t >= 1) {
        if (mat) mat.emissiveIntensity = 0
        setStage('fired')
      }
    }
  })

  const fired = stage === 'fired'
  const surface = fired ? glaze : CLAY

  return (
    <group>
      {/* Wheel head and base */}
      <group ref={spinGroup}>
        <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.7, 2.7, 0.28, 96]} />
          <meshStandardMaterial color="#3a3f46" metalness={0.75} roughness={0.35} />
        </mesh>
        {/* Bats marks so the spin reads */}
        {[0.7, 1.6, 2.45].map((r) => (
          <mesh key={r} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.015, r, 96]} />
            <meshStandardMaterial color="#22262b" roughness={0.6} />
          </mesh>
        ))}

        {/* The vessel */}
        <mesh
          ref={meshRef}
          geometry={vesselGeometry(profile.current)}
          castShadow
          receiveShadow
          onPointerDown={(e) => {
            if (useStore.getState().stage !== 'throwing') return
            e.stopPropagation()
            e.target.setPointerCapture(e.pointerId)
            dragging.current = true
            if (controls) controls.enabled = false
            sculptFromRay(e.ray)
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return
            sculptFromRay(e.ray)
          }}
          onPointerUp={(e) => {
            dragging.current = false
            e.target.releasePointerCapture?.(e.pointerId)
            if (controls) controls.enabled = true
          }}
          onPointerOver={() => stage === 'throwing' && (document.body.style.cursor = 'grab')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <meshPhysicalMaterial
            color={surface.color}
            roughness={surface.roughness}
            metalness={surface.metalness}
            clearcoat={surface.clearcoat}
            clearcoatRoughness={0.25}
          />
        </mesh>
      </group>

      {/* Pedestal under the wheel */}
      <mesh position={[0, -0.66, 0]} receiveShadow>
        <cylinderGeometry args={[0.9, 1.15, 0.76, 48]} />
        <meshStandardMaterial color="#26221d" roughness={0.8} />
      </mesh>
    </group>
  )
}
