'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: مختبر الحاسوب */
export default function ComputerLabEnvironment() {
  return (
    <group name="computer-lab-environment">
      <Room floor="#9baebc" wall="#e5edf2" />
      <Table position={[-2,0,-2.5]} /><Table position={[2,0,-2.5]} />
      <Box position={[-2,1.65,-2.5]} size={[1.2,0.9,0.12]} color="#26313c" />
      <Box position={[2,1.65,-2.5]} size={[1.2,0.9,0.12]} color="#26313c" />
      <Cylinder position={[-2,1.1,-2.5]} radius={0.08} height={0.5} color="#aeb8c0" />
      <Cylinder position={[2,1.1,-2.5]} radius={0.08} height={0.5} color="#aeb8c0" />
    </group>
  )
}
