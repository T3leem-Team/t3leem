'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: مختبر العلوم */
export default function ScienceLabEnvironment() {
  return (
    <group name="science-lab-environment">
      <Room floor="#9eb8c2" wall="#e4edf0" />
      <Table position={[-2,0,-2.8]} color="#d4d9dc" /><Table position={[2,0,-2.8]} color="#d4d9dc" />
      <Cylinder position={[-2,1.25,-2.8]} radius={0.18} height={0.65} color="#5aa9c7" />
      <Cylinder position={[2,1.25,-2.8]} radius={0.18} height={0.65} color="#b65b75" />
      <Ball position={[0,1.3,-3.2]} radius={0.35} color="#65b7a1" />
      <Box position={[0,1.8,-4.7]} size={[3.5,1.2,0.12]} color="#477d91" />
    </group>
  )
}
