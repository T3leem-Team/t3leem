'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الجبال */
export default function MountainsEnvironment() {
  return (
    <group name="mountains-environment">
      <Ground color="#8da7a0" />
      <Cylinder position={[-3,1.8,-3]} radius={2.1} height={3.6} color="#71827d" />
      <Cylinder position={[1,2.4,-4]} radius={2.5} height={4.8} color="#84928d" />
      <Cylinder position={[4,1.5,-2]} radius={1.8} height={3} color="#647c79" />
      <Ball position={[1,4.85,-4]} radius={0.6} color="#eef5f5" />
      <Ball position={[-3,3.6,-3]} radius={0.5} color="#f5f7f3" />
    </group>
  )
}
