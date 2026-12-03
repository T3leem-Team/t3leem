'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المدينة */
export default function CityEnvironment() {
  return (
    <group name="city-environment">
      <Ground color="#92999b" />
      <Box position={[-4,2,-3]} size={[2.4,4,2.4]} color="#d9a66b" />
      <Box position={[-1,3,-4]} size={[2.2,6,2.2]} color="#6f9fb8" />
      <Box position={[2,2.2,-3]} size={[2.4,4.4,2.4]} color="#c77d65" />
      <Box position={[4.5,1.5,-4]} size={[1.8,3,2]} color="#d6c18b" />
      {[-4,-1,2,4.5].map((x,i)=><Box key={i} position={[x,2,-1.78]} size={[0.25,0.3,0.05]} color="#f7e6a4" />)}
      <Box position={[0,0.03,2]} size={[22,0.04,2]} color="#343a40" />
    </group>
  )
}
