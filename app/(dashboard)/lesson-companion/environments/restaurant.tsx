'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: المطعم */
export default function RestaurantEnvironment() {
  return (
    <group name="restaurant-environment">
      <Room floor="#b99b78" wall="#f1e0c9" />
      <Table position={[-2,0,-1]} /><Table position={[2,0,-1]} />
      <Chair position={[-3.5,0,0]} /><Chair position={[-0.5,0,0]} />
      <Chair position={[0.5,0,0]} /><Chair position={[3.5,0,0]} />
      <Box position={[0,1.2,-4.6]} size={[4,1.4,0.15]} color="#9d553f" />
      <Cylinder position={[0,2,-4.4]} radius={0.18} height={0.7} color="#d8b45d" />
    </group>
  )
}
