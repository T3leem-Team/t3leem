'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المكتبة */
export default function LibraryEnvironment() {
  return (
    <group name="library-environment">
      <Room floor="#9b795b" wall="#e8dccb" />
      <Box position={[-3.8,1.5,-3.8]} size={[1.8,3,0.65]} color="#805334" />
      <Box position={[0,1.5,-3.8]} size={[1.8,3,0.65]} color="#805334" />
      <Box position={[3.8,1.5,-3.8]} size={[1.8,3,0.65]} color="#805334" />
      {[-2.2,-1.8,-1.4, -0.4,0,0.4, 3.2,3.6,4].map((x,i)=><Box key={i} position={[x,1.2,-3.4]} size={[0.22,0.7,0.3]} color={['#bd514b','#e0b34f','#477da0'][i%3]} />)}
      <Table position={[0,0,0]} />
    </group>
  )
}
