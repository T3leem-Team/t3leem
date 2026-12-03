'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المقهى */
export default function CafeEnvironment() {
  return (
    <group name="cafe-environment">
      <Room floor="#a98b70" wall="#eadbc8" />
      <Table position={[-2,0,-1]} color="#80573e" /><Table position={[2,0,-1]} color="#80573e" />
      <Box position={[0,1.1,-4]} size={[2.8,2.2,0.8]} color="#72503e" />
      <Cylinder position={[0,1.9,-3.5]} radius={0.22} height={0.4} color="#d4b16a" />
      <Ball position={[-2,1.2,-1]} radius={0.15} color="#eee4d5" />
      <Ball position={[2,1.2,-1]} radius={0.15} color="#eee4d5" />
    </group>
  )
}
