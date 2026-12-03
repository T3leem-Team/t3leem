'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: منصة إطلاق الصواريخ */
export default function RocketLaunchEnvironment() {
  return (
    <group name="rocket-launch-environment">
      <Ground color="#66747c" />
      <Cylinder position={[0,2.2,-2]} radius={0.45} height={4.4} color="#e6e9e9" />
      <Cylinder position={[0,4.5,-2]} radius={0.45} height={0.7} color="#d74d42" />
      <Cylinder position={[-0.7,0.7,-2]} radius={0.12} height={1.4} color="#d74d42" />
      <Cylinder position={[0.7,0.7,-2]} radius={0.12} height={1.4} color="#d74d42" />
      <Box position={[-3,1,-3]} size={[1.5,2,1.5]} color="#9aa5aa" />
      <Box position={[3,1,-3]} size={[1.5,2,1.5]} color="#9aa5aa" />
    </group>
  )
}
