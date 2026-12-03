'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المزرعة */
export default function FarmEnvironment() {
  return (
    <group name="farm-environment">
      <Ground color="#8bb76a" />
      <Box position={[0,0.9,-3]} size={[3.5,1.8,2.4]} color="#b94d3f" />
      <Cylinder position={[0,2.1,-3]} radius={1.5} height={0.2} color="#7b3f34" />
      <Box position={[0,1.1,-1.7]} size={[1,1.2,0.12]} color="#e6d5b4" />
      {[-4,-2,2,4].map((x,i)=><group key={i}><Cylinder position={[x,0.35,2]} radius={0.12} height={0.7} color="#4f8d42" /><Ball position={[x,0.8,2]} radius={0.35} color="#58a54b" /></group>)}
    </group>
  )
}
