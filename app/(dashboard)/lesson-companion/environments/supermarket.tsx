'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: السوبرماركت */
export default function SupermarketEnvironment() {
  return (
    <group name="supermarket-environment">
      <Room floor="#c7c1ae" wall="#f1eee5" />
      {[-3,0,3].map((x,i)=><group key={i}><Box position={[x,1.3,-2.8]} size={[1.6,2.6,0.7]} color="#8b6549" />{[0.7,1.35,2].map((y,j)=><Box key={j} position={[x,y,-2.35]} size={[1.5,0.08,0.08]} color="#d9c5a5" />)}</group>)}
      <Box position={[3.8,0.7,0]} size={[1.4,1.4,0.9]} color="#4d9b7b" />
      <Ball position={[-3,1.1,-2.2]} radius={0.18} color="#d94b43" />
      <Ball position={[0,1.75,-2.2]} radius={0.18} color="#e6c04b" />
    </group>
  )
}
