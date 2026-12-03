'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: حديقة الحيوانات */
export default function ZooEnvironment() {
  return (
    <group name="zoo-environment">
      <Ground color="#79a96c" />
      <Tree position={[-4,0,-3]} /><Tree position={[4,0,-3]} />
      <Box position={[0,0.7,-3]} size={[5,1.4,0.25]} color="#b18b61" />
      {[-2,-1,0,1,2].map((x,i)=><Cylinder key={i} position={[x,1.1,-2.8]} radius={0.06} height={2.2} color="#6d604f" />)}
      <Ball position={[-1,0.7,-1]} radius={0.55} color="#d7a45e" />
      <Ball position={[2,0.5,1]} radius={0.4} color="#d1c6a7" />
    </group>
  )
}
