'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: مطبخ المطعم */
export default function RestaurantKitchenEnvironment() {
  return (
    <group name="restaurant-kitchen-environment">
      <Room floor="#aaa49a" wall="#e5e2db" />
      <Box position={[-3.5,1.1,-3.8]} size={[1.8,2.2,1.4]} color="#7d878d" />
      <Box position={[-3.5,1.1,-3.05]} size={[1.2,1.2,0.08]} color="#333a40" />
      <Box position={[0,1,-3.8]} size={[2.4,2,1.2]} color="#b7bec1" />
      <Cylinder position={[0,2.1,-3.1]} radius={0.35} height={0.12} color="#343a40" />
      <Table position={[2.5,0,0]} color="#9d7654" />
    </group>
  )
}
