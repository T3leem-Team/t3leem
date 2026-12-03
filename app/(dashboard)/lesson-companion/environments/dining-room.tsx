'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: غرفة الطعام */
export default function DiningRoomEnvironment() {
  return (
    <group name="dining-room-environment">
      <Room floor="#c7ad8e" wall="#f0e3d0" />
      <Table position={[0,0,-0.5]} color="#865735" />
      <Chair position={[-1.6,0,0]} /><Chair position={[1.6,0,0]} />
      <Chair position={[-1.6,0,-1.7]} /><Chair position={[1.6,0,-1.7]} />
      <Ball position={[-0.5,1.25,-0.5]} radius={0.18} color="#d94c42" />
      <Cylinder position={[0.5,1.15,-0.5]} radius={0.12} height={0.25} color="#e9e5dc" />
    </group>
  )
}
