'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: غرفة النوم */
export default function BedroomEnvironment() {
  return (
    <group name="bedroom-environment">
      <Room floor="#c5b8a6" wall="#eee5d9" />
      <Box position={[0,0.45,-2.8]} size={[3.4,0.8,2.8]} color="#8c624b" />
      <Box position={[0,0.95,-3.3]} size={[3.3,0.25,2.2]} color="#e9edf2" />
      <Box position={[-0.9,1.18,-3.7]} size={[0.9,0.25,0.6]} color="#87a9c4" />
      <Box position={[0,1.55,-4.1]} size={[3.5,1.6,0.2]} color="#81583f" />
      <Box position={[3.7,1,-3.7]} size={[1.1,2,0.9]} color="#b78a5d" />
    </group>
  )
}
