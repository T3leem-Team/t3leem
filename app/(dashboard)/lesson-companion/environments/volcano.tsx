'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: البركان */
export default function VolcanoEnvironment() {
  return (
    <group name="volcano-environment">
      <Ground color="#62534b" />
      <Cylinder position={[0,1.3,-2]} radius={2.6} height={2.6} color="#765447" />
      <Cylinder position={[0,2.65,-2]} radius={0.9} height={0.15} color="#322d2b" />
      <Ball position={[0,2.9,-2]} radius={0.55} color="#f15b2a" />
      <Ball position={[-2.5,0.3,1]} radius={0.5} color="#b74b2c" />
      <Ball position={[2.5,0.3,0]} radius={0.6} color="#a94c2e" />
    </group>
  )
}
