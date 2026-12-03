'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: الملعب الرياضي */
export default function SportsStadiumEnvironment() {
  return (
    <group name="sports-stadium-environment">
      <Ground color="#62a35c" />
      <Box position={[0,0.05,-4]} size={[12,0.08,0.2]} color="#f4f0df" />
      <Box position={[0,0.05,0]} size={[0.08,0.08,12]} color="#f4f0df" />
      <Box position={[-4,0.8,-4]} size={[0.18,1.6,0.18]} color="#f3f2e9" />
      <Box position={[-2.5,0.8,-4]} size={[0.18,1.6,0.18]} color="#f3f2e9" />
      <Box position={[-3.25,1.6,-4]} size={[1.5,0.15,0.18]} color="#f3f2e9" />
      <Ball position={[1,0.3,1]} radius={0.32} color="#f6f3e9" />
    </group>
  )
}
