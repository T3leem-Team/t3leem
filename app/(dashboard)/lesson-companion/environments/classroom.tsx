'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الفصل الدراسي */
export default function ClassroomEnvironment() {
  return (
    <group name="classroom-environment">
      <Room floor="#c6b28f" wall="#e9e1d0" />
      <Box position={[0,1.9,-4.65]} size={[4.5,2.1,0.15]} color="#27765c" />
      <Table position={[-2.5,0,-1.5]} /><Table position={[0,0,-1.5]} /><Table position={[2.5,0,-1.5]} />
      <Chair position={[-2.5,0,-0.3]} /><Chair position={[0,0,-0.3]} /><Chair position={[2.5,0,-0.3]} />
      <Box position={[4.7,1.1,-3.8]} size={[0.8,2.2,0.8]} color="#b58a5a" />
    </group>
  )
}
