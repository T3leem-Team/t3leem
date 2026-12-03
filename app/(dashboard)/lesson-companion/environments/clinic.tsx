'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: العيادة الطبية */
export default function ClinicEnvironment() {
  return (
    <group name="clinic-environment">
      <Room floor="#c4dadd" wall="#f0f5f4" />
      <Table position={[-2,0,-2.8]} color="#e6e9e7" />
      <Box position={[2.5,1.2,-3.8]} size={[1.4,2.4,0.15]} color="#f8faf8" />
      <Cylinder position={[-2,1.4,-2.8]} radius={0.22} height={0.5} color="#d84e4e" />
      <Ball position={[0,1.1,-3]} radius={0.28} color="#79b3bd" />
    </group>
  )
}
