'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الملعب */
export default function PlaygroundEnvironment() {
  return (
    <group name="playground-environment">
      <Ground color="#78b96c" />
      <Box position={[-3,1.1,-3]} size={[0.18,2.2,0.18]} color="#d94f4a" />
      <Box position={[-1.8,1.1,-3]} size={[0.18,2.2,0.18]} color="#d94f4a" />
      <Box position={[-2.4,2.1,-3]} size={[1.4,0.18,0.18]} color="#e9c44f" />
      <Cylinder position={[2,0.6,-2]} radius={0.12} height={1.2} color="#e4b84c" />
      <Ball position={[2,1.35,-2]} radius={0.5} color="#e84d43" />
      <Ball position={[0,0.35,1]} radius={0.35} color="#f1cf4d" />
    </group>
  )
}
