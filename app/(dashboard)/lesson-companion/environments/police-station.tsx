'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: مركز الشرطة */
export default function PoliceStationEnvironment() {
  return (
    <group name="police-station-environment">
      <Room floor="#aab8c5" wall="#e8edf2" />
      <Box position={[0,1.3,-3.8]} size={[5,2.6,1]} color="#54718d" />
      <Box position={[0,2.1,-3.25]} size={[1.2,0.7,0.08]} color="#e4c35c" />
      <Table position={[0,0,0]} color="#795b47" />
      <Box position={[-3.8,1,-3.8]} size={[1.2,2,0.15]} color="#54718d" />
    </group>
  )
}
