'use client'

import type { ReactNode } from 'react'

type Vec3 = [number, number, number]

export function Ground({ color = '#83b96b', size = 22 }: { color?: string; size?: number }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial color={color} />
  </mesh>
}

export function Wall({ position, size, color = '#f1e5cf' }: { position: Vec3; size: Vec3; color?: string }) {
  return <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} />
  </mesh>
}

export function Box({ position, size, color, rotation = [0, 0, 0] }: { position: Vec3; size: Vec3; color: string; rotation?: Vec3 }) {
  return <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.78} />
  </mesh>
}

export function Ball({ position, radius = 0.5, color }: { position: Vec3; radius?: number; color: string }) {
  return <mesh position={position} castShadow>
    <sphereGeometry args={[radius, 24, 16]} />
    <meshStandardMaterial color={color} roughness={0.72} />
  </mesh>
}

export function Cylinder({ position, radius = 0.5, height = 1, color }: { position: Vec3; radius?: number; height?: number; color: string }) {
  return <mesh position={position} castShadow receiveShadow>
    <cylinderGeometry args={[radius, radius, height, 20]} />
    <meshStandardMaterial color={color} />
  </mesh>
}

export function Tree({ position, scale = 1, leaf = '#3d9650' }: { position: Vec3; scale?: number; leaf?: string }) {
  return <group position={position} scale={scale}>
    <Cylinder position={[0, 0.8, 0]} radius={0.18} height={1.6} color="#805333" />
    <Ball position={[0, 2, 0]} radius={0.9} color={leaf} />
    <Ball position={[-0.48, 1.75, 0.12]} radius={0.55} color={leaf} />
    <Ball position={[0.48, 1.78, -0.1]} radius={0.58} color={leaf} />
  </group>
}

export function Table({ position, color = '#a96d3d' }: { position: Vec3; color?: string }) {
  return <group position={position}>
    <Box position={[0, 0.85, 0]} size={[2.1, 0.18, 1.2]} color={color} />
    {[-0.85, 0.85].flatMap(x => [-0.42, 0.42].map(z =>
      <Box key={`${x}-${z}`} position={[x, 0.4, z]} size={[0.13, 0.8, 0.13]} color="#68472f" />
    ))}
  </group>
}

export function Chair({ position, color = '#3978a8' }: { position: Vec3; color?: string }) {
  return <group position={position}>
    <Box position={[0, 0.52, 0]} size={[0.85, 0.14, 0.8]} color={color} />
    <Box position={[0, 1.05, -0.32]} size={[0.85, 1, 0.14]} color={color} />
    {[-0.3, 0.3].flatMap(x => [-0.28, 0.28].map(z =>
      <Box key={`${x}-${z}`} position={[x, 0.25, z]} size={[0.1, 0.5, 0.1]} color="#654b37" />
    ))}
  </group>
}

export function Room({ floor = '#d9c7a8', wall = '#f1e8d9' }: { floor?: string; wall?: string }) {
  return <group>
    <Ground color={floor} />
    <Wall position={[0, 2.5, -5]} size={[12, 5, 0.25]} color={wall} />
    <Wall position={[-5.9, 2.5, 0]} size={[0.25, 5, 10]} color={wall} />
    <Wall position={[5.9, 2.5, 0]} size={[0.25, 5, 10]} color={wall} />
  </group>
}

export function LabelProp({ children }: { children?: ReactNode }) {
  return <group>{children}</group>
}
