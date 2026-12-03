'use client'

import { Ground, Room, Box, Ball, Cylinder, Tree, Table, Chair } from '../environment-kit'

/** البيئة: البيت الزجاجي */
export default function GreenhouseEnvironment() {
  return (
    <group name="greenhouse-environment">
      <Ground color="#91b77c" />
      <Box position={[0,1.6,-3]} size={[8,3.2,0.15]} color="#a9d5dc" />
      <Box position={[0,3.3,-3]} size={[8,0.12,3]} color="#a9d5dc" />
      {[-3,-1,1,3].map((x,i)=><group key={i}><Cylinder position={[x,0.6,-1]} radius={0.14} height={1.2} color="#5e9a4e" /><Ball position={[x,1.35,-1]} radius={0.45} color="#4f9a50" /></group>)}
      <Table position={[0,0,1]} color="#8d6945" />
    </group>
  )
}
