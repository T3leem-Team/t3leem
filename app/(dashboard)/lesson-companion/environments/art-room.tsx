'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: مرسم الفنون */
export default function ArtRoomEnvironment() {
  return (
    <group name="art-room-environment">
      <Room floor="#d8c4a5" wall="#f2e7d6" />
      <Table position={[-2,0,-1.5]} color="#b37b4b" />
      <Box position={[2.5,1.7,-4.6]} size={[2.3,2.4,0.15]} color="#f7f0df" />
      <Ball position={[-2,1.2,-1.5]} radius={0.18} color="#e24f43" />
      <Ball position={[-1.5,1.2,-1.5]} radius={0.18} color="#e9c24b" />
      <Cylinder position={[0,0.8,-2]} radius={0.1} height={1.2} color="#9d6c49" />
    </group>
  )
}
