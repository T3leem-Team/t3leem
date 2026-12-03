'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: القلعة */
export default function CastleEnvironment() {
  return (
    <group name="castle-environment">
      <Ground color="#8d9a87" />
      <Box position={[0,1.7,-3]} size={[6,3.4,2]} color="#b8a88f" />
      {[-3,3].map((x,i)=><group key={i}><Cylinder position={[x,2.3,-3]} radius={0.8} height={4.6} color="#c7b79d" /><Cylinder position={[x,4.7,-3]} radius={0.9} height={0.3} color="#795e4d" /></group>)}
      <Box position={[0,1,-1.95]} size={[1.5,2,0.12]} color="#5e4639" />
      <Cylinder position={[0,3.8,-3]} radius={0.65} height={1.4} color="#b8a88f" />
    </group>
  )
}
