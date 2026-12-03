'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المستشفى */
export default function HospitalEnvironment() {
  return (
    <group name="hospital-environment">
      <Room floor="#b7d4d8" wall="#edf5f4" />
      <Box position={[-2,0.55,-2.8]} size={[3.2,0.8,1.5]} color="#f8faf8" />
      <Box position={[-2,1.05,-3.3]} size={[3,0.18,0.6]} color="#a8c9d8" />
      <Cylinder position={[-3.2,0.35,-2.1]} radius={0.12} height={0.7} color="#9baeb5" />
      <Box position={[2.8,1.4,-4]} size={[1.6,1.8,0.15]} color="#f7f9f7" />
      <Box position={[2.8,1.4,-3.88]} size={[0.35,1.2,0.05]} color="#d64d4d" />
      <Box position={[2.8,1.4,-3.84]} size={[1.2,0.35,0.05]} color="#d64d4d" />
    </group>
  )
}
