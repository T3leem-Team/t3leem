'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المسرح */
export default function TheaterEnvironment() {
  return (
    <group name="theater-environment">
      <Ground color="#3d3545" />
      <Box position={[0,1.8,-4]} size={[10,3.6,0.2]} color="#8e354a" />
      <Box position={[0,0.5,-2.8]} size={[8,1,2.5]} color="#8a684c" />
      <Cylinder position={[-4.2,2,-3.5]} radius={0.12} height={4} color="#d8b45c" />
      <Cylinder position={[4.2,2,-3.5]} radius={0.12} height={4} color="#d8b45c" />
      <Ball position={[0,3.1,-3.7]} radius={0.35} color="#f2d477" />
    </group>
  )
}
