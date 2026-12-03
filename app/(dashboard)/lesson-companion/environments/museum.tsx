'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المتحف */
export default function MuseumEnvironment() {
  return (
    <group name="museum-environment">
      <Room floor="#b6a58d" wall="#eee5d8" />
      <Box position={[-3,0.9,-3]} size={[1.5,1.8,1.2]} color="#8d9aa0" />
      <Cylinder position={[-3,2.1,-3]} radius={0.45} height={0.35} color="#c9a45e" />
      <Box position={[0,0.8,-3]} size={[1.6,1.6,1.1]} color="#c9b58d" />
      <Ball position={[0,1.9,-3]} radius={0.45} color="#9b7957" />
      <Box position={[3,1.4,-4.6]} size={[2,2.4,0.12]} color="#765b47" />
    </group>
  )
}
