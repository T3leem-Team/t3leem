'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الفضاء */
export default function SpaceEnvironment() {
  return (
    <group name="space-environment">
      <Ground color="#111a3b" />
      <Ball position={[-3,2,-3]} radius={1.4} color="#d5a64f" />
      <Ball position={[2,1.7,-4]} radius={1.1} color="#4c91bd" />
      <Ball position={[2.35,2.1,-3.2]} radius={0.35} color="#d7e4ed" />
      <Cylinder position={[0,1.2,0]} radius={0.35} height={2.4} color="#e5e9ed" />
      <Cylinder position={[0,2.5,0]} radius={0.35} height={0.55} color="#d84f4a" />
      <Ball position={[0,2,0.36]} radius={0.18} color="#75b7d0" />
      {Array.from({length:18},(_,i)=><Ball key={i} position={[(i%6-3)*1.5,1+(i%4)*0.7,-5+(i%3)]} radius={0.055} color="#fff0a6" />)}
    </group>
  )
}
