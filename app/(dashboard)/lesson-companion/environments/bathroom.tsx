'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الحمام */
export default function BathroomEnvironment() {
  return (
    <group name="bathroom-environment">
      <Room floor="#b8d5d8" wall="#dcebed" />
      <Box position={[-3.3,0.5,-3.5]} size={[2.2,0.9,1.3]} color="#f6f6f0" />
      <Box position={[0,0.6,-3.8]} size={[1.5,1.1,1]} color="#f8faf8" />
      <Cylinder position={[0,1.35,-3.8]} radius={0.12} height={0.8} color="#9aaeb3" />
      <Box position={[3.5,1.1,-3.8]} size={[1.2,2.2,0.15]} color="#9dc4d0" />
      <Ball position={[3.5,2.4,-3.65]} radius={0.3} color="#f5f7f4" />
    </group>
  )
}
