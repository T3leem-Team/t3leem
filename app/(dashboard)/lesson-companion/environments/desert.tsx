'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الصحراء */
export default function DesertEnvironment() {
  return (
    <group name="desert-environment">
      <Ground color="#d9b36f" />
      <Ball position={[-3,0.3,-2]} radius={2} color="#e6c27f" />
      <Ball position={[3,0.2,-3]} radius={2.4} color="#c99b58" />
      <Cylinder position={[-3,0.9,1]} radius={0.22} height={1.8} color="#43864d" />
      <Cylinder position={[-3.4,1.5,1]} radius={0.55} height={0.16} color="#43864d" />
      <Cylinder position={[-2.6,1.2,1]} radius={0.45} height={0.16} color="#43864d" />
      <Ball position={[4,0.25,2]} radius={0.35} color="#9a8060" />
    </group>
  )
}
