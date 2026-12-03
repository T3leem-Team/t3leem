'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المتحف المصري */
export default function MuseumEgyptEnvironment() {
  return (
    <group name="museum-egypt-environment">
      <Ground color="#c8aa7c" />
      <Cylinder position={[-2,1.2,-3]} radius={1.2} height={2.4} color="#d2b47f" />
      <Cylinder position={[2,1.2,-3]} radius={1.2} height={2.4} color="#b99a69" />
      <Box position={[0,0.8,-3]} size={[1.8,1.6,1.4]} color="#d5bd8f" />
      <Ball position={[0,2,-3]} radius={0.5} color="#c7a66e" />
      <Box position={[-4,1,-4]} size={[1.2,2,0.8]} color="#a8875b" />
    </group>
  )
}
