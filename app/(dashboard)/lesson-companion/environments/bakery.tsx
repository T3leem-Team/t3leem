'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المخبز */
export default function BakeryEnvironment() {
  return (
    <group name="bakery-environment">
      <Room floor="#d4b58d" wall="#f2e4cf" />
      <Box position={[-3,1.2,-3.8]} size={[2,2.4,1.5]} color="#8a9297" />
      <Box position={[-3,1.2,-2.98]} size={[1.5,1.2,0.08]} color="#373e43" />
      <Table position={[1,0,-1.5]} color="#b47a45" />
      {[-0.3,0.4,1.1].map((x,i)=><Ball key={i} position={[x,1.2,-1.5]} radius={0.28} color="#c98a48" />)}
      <Box position={[3.7,1.1,-3.8]} size={[1.2,2.2,0.7]} color="#b27c50" />
    </group>
  )
}
