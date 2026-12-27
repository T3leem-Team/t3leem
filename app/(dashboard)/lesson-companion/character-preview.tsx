'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function RiggedBoy() {
  const { scene } = useGLTF('/models/taleem-boy.glb')
  const model = useMemo(() => scene.clone(true), [scene])
  const bones = useRef<Record<string, THREE.Bone>>({})
  useEffect(() => {
    const found: Record<string, THREE.Bone> = {}
    model.traverse((node) => { if ((node as THREE.Bone).isBone) found[node.name] = node as THREE.Bone })
    bones.current = found
  }, [model])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const b = bones.current
    if (b.spine) b.spine.rotation.z = Math.sin(t * 1.5) * 0.018
    if (b.head) { b.head.rotation.x = Math.sin(t * 1.1) * 0.025; b.head.rotation.y = Math.sin(t * 0.7) * 0.045 }
    for (const side of ['L','R']) {
      const upper = b['upper_arm.' + side]
      if (upper) upper.rotation.x = Math.sin(t * 0.8 + (side === 'L' ? 0 : Math.PI)) * 0.025
    }
  })
  return <primitive object={model} />
}
export default function CharacterPreview() {
  return <Canvas shadows camera={{ position: [0, 1.65, 5.4], fov: 34 }} gl={{ antialias: true }}>
    <color attach="background" args={['#111827']}/>
    <ambientLight intensity={0.65}/>
    <directionalLight position={[4,7,5]} intensity={2.1} castShadow/>
    <Suspense fallback={null}>
      <RiggedBoy/>
      <Environment preset="studio"/>
      <OrbitControls target={[0,1.35,0]} minDistance={2.6} maxDistance={8} maxPolarAngle={Math.PI/1.8}/>
    </Suspense>
  </Canvas>
}
useGLTF.preload('/models/taleem-boy.glb')
