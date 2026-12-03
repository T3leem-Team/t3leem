'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: أعماق البحار */
export default function UnderwaterEnvironment() {
  return (
    <group name="underwater-environment">
      <Ground color="#247da4" />
      <Ball position={[-4,0.8,-2]} radius={1.2} color="#df8c58" />
      <Cylinder position={[-4,1.5,-2]} radius={0.18} height={1.8} color="#e88b60" />
      <Ball position={[2,0.8,-3]} radius={1.1} color="#e9a5b2" />
      <Cylinder position={[2,1.5,-3]} radius={0.16} height={1.6} color="#e9a5b2" />
      {Array.from({length:12},(_,i)=><Ball key={i} position={[-4+(i%6)*1.5,0.4+(i%4)*0.45,1+(i%3)*0.5]} radius={0.08} color="#d6f4f6" />)}
      <Box position={[0,0.15,-4]} size={[10,0.2,0.5]} color="#d8c28b" />
    </group>
  )
}
