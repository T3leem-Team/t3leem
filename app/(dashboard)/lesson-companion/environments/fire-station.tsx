'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: محطة الإطفاء */
export default function FireStationEnvironment() {
  return (
    <group name="fire-station-environment">
      <Ground color="#b5b2a9" />
      <Box position={[0,1.5,-3]} size={[8,3,2.5]} color="#d7d5cc" />
      <Box position={[0,1.2,-1.72]} size={[3.2,2.2,0.12]} color="#4d5961" />
      <Box position={[0,0.8,1]} size={[4.8,1.6,2.2]} color="#d94a3e" />
      <Box position={[0,1.7,1]} size={[2.5,0.4,2.1]} color="#d7e8ed" />
      <Cylinder position={[-1.5,0.3,2]} radius={0.38} height={0.18} color="#292f35" />
      <Cylinder position={[1.5,0.3,2]} radius={0.38} height={0.18} color="#292f35" />
    </group>
  )
}
