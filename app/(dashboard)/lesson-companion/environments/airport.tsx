'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المطار */
export default function AirportEnvironment() {
  return (
    <group name="airport-environment">
      <Ground color="#a9b5bb" />
      <Box position={[0,1.5,-3]} size={[9,3,3]} color="#d9e4e9" />
      <Box position={[0,2.2,-1.45]} size={[8,1.1,0.08]} color="#77a8bf" />
      <Box position={[-3,0.65,1]} size={[2.2,1.3,0.8]} color="#e8e9e6" />
      <Cylinder position={[3,0.3,1]} radius={0.22} height={0.6} color="#4b6576" />
      <Box position={[0,0.04,4]} size={[20,0.04,2]} color="#535b62" />
    </group>
  )
}
