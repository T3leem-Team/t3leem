'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: محطة الوقود */
export default function FuelStationEnvironment() {
  return (
    <group name="fuel-station-environment">
      <Ground color="#9eaaa8" />
      <Box position={[0,3,-3]} size={[9,0.3,3]} color="#d84c43" />
      {[-3,3].map((x,i)=><Cylinder key={i} position={[x,1.5,-3]} radius={0.14} height={3} color="#f1eee5" />)}
      <Box position={[-2,0.8,1]} size={[0.8,1.6,0.6]} color="#e4e6e2" />
      <Box position={[2,0.8,1]} size={[0.8,1.6,0.6]} color="#e4e6e2" />
      <Cylinder position={[-2,1.8,1]} radius={0.12} height={0.25} color="#d74b40" />
      <Cylinder position={[2,1.8,1]} radius={0.12} height={0.25} color="#d74b40" />
    </group>
  )
}
