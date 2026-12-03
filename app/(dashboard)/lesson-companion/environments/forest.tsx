'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الغابة */
export default function ForestEnvironment() {
  return (
    <group name="forest-environment">
      <Ground color="#67945a" />
      <Tree position={[-4,0,-3]} scale={1.4} /><Tree position={[-1.5,0,-4]} scale={1.2} />
      <Tree position={[2,0,-3.5]} scale={1.5} /><Tree position={[4,0,0]} scale={1.3} />
      <Tree position={[-3,0,2]} scale={1.2} /><Tree position={[1,0,2]} scale={1.4} />
      <Ball position={[0,0.25,0]} radius={0.35} color="#d8b06b" />
    </group>
  )
}
