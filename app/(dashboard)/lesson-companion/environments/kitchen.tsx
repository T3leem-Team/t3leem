'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المطبخ */
export default function KitchenEnvironment() {
  return (
    <group name="kitchen-environment">
      <Room floor="#d8c7a8" wall="#f4ead8" />
      <Box position={[-3.8,1.2,-3.8]} size={[1.6,2.4,1.2]} color="#dce5e8" />
      <Box position={[-1.8,1.25,-3.8]} size={[2.1,2.5,1.1]} color="#f5f1e8" />
      <Box position={[-1.8,0.9,-3.18]} size={[2.1,0.12,0.15]} color="#343b43" />
      <Box position={[1.1,1.1,-3.8]} size={[2.1,2.2,1.2]} color="#b77b4d" />
      <Box position={[1.1,2.25,-3.8]} size={[2.1,0.18,1.2]} color="#e9e3d8" />
      <Table position={[0,0,0]} color="#c18b55" />
      <Cylinder position={[-1.8,1.55,-3.1]} radius={0.32} height={0.08} color="#292f36" />
      <Ball position={[2.2,1.9,-3.1]} radius={0.28} color="#b9d8e8" />
    </group>
  )
}
