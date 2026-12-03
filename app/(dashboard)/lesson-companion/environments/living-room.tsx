'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: غرفة المعيشة */
export default function LivingRoomEnvironment() {
  return (
    <group name="living-room-environment">
      <Room floor="#b9a58c" wall="#e8d9c6" />
      <Box position={[0,0.65,-3.7]} size={[3.8,1.1,1.2]} color="#6688a5" />
      <Box position={[0,1.35,-4.1]} size={[3.8,0.35,0.45]} color="#54748f" />
      <Box position={[-2.2,1.8,-4.75]} size={[1.4,0.9,0.12]} color="#282e35" />
      <Table position={[0,0,-0.4]} color="#9b6844" />
      <Ball position={[2.5,0.35,-1]} radius={0.35} color="#e7b65b" />
      <Box position={[3.8,1.1,-3.8]} size={[0.8,2.2,0.8]} color="#a8754e" />
    </group>
  )
}
