'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: ورشة السيارات */
export default function WorkshopEnvironment() {
  return (
    <group name="workshop-environment">
      <Ground color="#8f9697" />
      <Box position={[0,1.6,-3]} size={[9,3.2,2.5]} color="#b8bfc0" />
      <Box position={[0,0.9,-1.7]} size={[5,1.8,0.12]} color="#434a4d" />
      <Box position={[-2,0.7,1]} size={[3.8,1.1,1.8]} color="#d34f3f" />
      <Ball position={[-3.1,0.25,1.5]} radius={0.42} color="#262c31" />
      <Ball position={[-0.9,0.25,1.5]} radius={0.42} color="#262c31" />
      <Box position={[3.2,1,-2]} size={[1.4,2,0.8]} color="#e0b94e" />
    </group>
  )
}
