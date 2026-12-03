'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: محطة القطار */
export default function TrainStationEnvironment() {
  return (
    <group name="train-station-environment">
      <Ground color="#a9a7a0" />
      <Box position={[0,2,-3]} size={[10,0.3,3]} color="#657f91" />
      {[-4,-2,0,2,4].map((x,i)=><Cylinder key={i} position={[x,1,-3]} radius={0.12} height={2} color="#6c7072" />)}
      <Box position={[0,0.65,1]} size={[7,1.3,1.6]} color="#497fa3" />
      <Box position={[0,1.1,1.82]} size={[5.5,0.5,0.05]} color="#b9e0ed" />
      <Cylinder position={[-2.5,0.2,2]} radius={0.35} height={0.15} color="#30343a" />
      <Cylinder position={[2.5,0.2,2]} radius={0.35} height={0.15} color="#30343a" />
    </group>
  )
}
