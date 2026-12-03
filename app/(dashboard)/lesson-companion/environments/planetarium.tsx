'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: القبة الفلكية */
export default function PlanetariumEnvironment() {
  return (
    <group name="planetarium-environment">
      <Ground color="#171b3d" />
      <Ball position={[0,3,-3]} radius={2.8} color="#252d5b" />
      {Array.from({length:24},(_,i)=><Ball key={i} position={[(Math.sin(i*2.4))*4,1.5+(i%4)*0.65,-4+(i%3)*0.4]} radius={0.07+(i%3)*0.035} color="#fff2a6" />)}
      <Ball position={[-2,2,-2]} radius={0.6} color="#d7a64c" />
      <Ball position={[2,1.8,-2.5]} radius={0.4} color="#5f9fcb" />
    </group>
  )
}
