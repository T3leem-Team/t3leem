'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: البيت الريفي */
export default function FarmhouseEnvironment() {
  return (
    <group name="farmhouse-environment">
      <Ground color="#8da96d" />
      <Box position={[0,1.3,-3]} size={[4.5,2.6,3]} color="#d8bd8e" />
      <Cylinder position={[0,3,-3]} radius={2.5} height={0.25} color="#9b5945" />
      <Box position={[-1.2,1,-1.45]} size={[0.8,1.5,0.12]} color="#78533d" />
      <Box position={[1.2,1.3,-1.45]} size={[0.9,0.9,0.12]} color="#7da9b7" />
      <Tree position={[-4,0,-2]} /><Tree position={[4,0,-2]} />
    </group>
  )
}
