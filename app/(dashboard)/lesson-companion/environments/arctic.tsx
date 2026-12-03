'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: القطب المتجمد */
export default function ArcticEnvironment() {
  return (
    <group name="arctic-environment">
      <Ground color="#dcecf2" />
      <Ball position={[-3,0.5,-3]} radius={1.8} color="#f5fbff" />
      <Ball position={[2,0.3,-3]} radius={2.2} color="#b8d8e7" />
      <Ball position={[0,0.4,1]} radius={1.2} color="#f7fcff" />
      <Cylinder position={[4,1,0]} radius={0.35} height={2} color="#8ac4d9" />
      <Ball position={[4,2,0]} radius={0.35} color="#8ac4d9" />
    </group>
  )
}
