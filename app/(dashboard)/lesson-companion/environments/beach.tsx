'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الشاطئ */
export default function BeachEnvironment() {
  return (
    <group name="beach-environment">
      <Ground color="#e7d39b" />
      <Box position={[0,0.01,-5]} size={[22,0.04,7]} color="#3d9fc4" />
      <Ball position={[-4,0.2,1]} radius={0.8} color="#e6c37e" />
      <Cylinder position={[3,1.2,0]} radius={0.08} height={2.4} color="#805332" />
      <Cylinder position={[3,2.4,0]} radius={1.1} height={0.12} color="#e75e4f" />
      <Ball position={[-2,0.3,-3]} radius={0.35} color="#f4f0df" />
    </group>
  )
}
