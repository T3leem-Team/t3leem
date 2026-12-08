
'use client'

import { Suspense, useEffect, useRef } from 'react'
import type { ComponentType, MutableRefObject } from 'react'
import * as EnvironmentLibrary from './environments'

import { Canvas, useFrame } from '@react-three/fiber'
import {
  Clone,
  ContactShadows,
  OrbitControls,
  useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'

type ActionType =
  | 'walk'
  | 'turn'
  | 'jump'
  | 'wave'
  | 'reach'
  | 'lower_head'
  | 'idle'

type Character = {
  id: string
  position: [number, number, number]
  color?: string
  actions: {
    type: ActionType
    start: number
    duration: number
  }[]
}

type SceneObject = {
  type: string
  position: [number, number, number]
  scale?: number
  color?: string
}

export type ScenePlan = {
  title: string
  duration: number
  environment: string
  characters: Character[]
  objects: SceneObject[]
}

type AnimationState = {
  elapsed: number
  playing: boolean
  plan: ScenePlan | null
}

type AnimationRef = MutableRefObject<AnimationState>

const environmentStyles: Record<
  string,
  { ground: string; sky: string; fog: string }
> = {
  garden: { ground: '#78ae69', sky: '#c7e7fa', fog: '#c7e7fa' },
  classroom: { ground: '#c6b49a', sky: '#dceaf5', fog: '#dceaf5' },
  space: { ground: '#171b38', sky: '#080d24', fog: '#080d24' },
  underwater: { ground: '#187b9c', sky: '#65c8dc', fog: '#65c8dc' },
  farm: { ground: '#a1b96c', sky: '#c7e7fa', fog: '#c7e7fa' },
  playground: { ground: '#79a85d', sky: '#c7e7fa', fog: '#c7e7fa' },
  laboratory: { ground: '#b8c6d3', sky: '#e1edf5', fog: '#e1edf5' },
}

const environmentComponents: Record<string, ComponentType> = {
  kitchen: EnvironmentLibrary.KitchenEnvironment,
  'living-room': EnvironmentLibrary.LivingRoomEnvironment,
  bedroom: EnvironmentLibrary.BedroomEnvironment,
  bathroom: EnvironmentLibrary.BathroomEnvironment,
  'dining-room': EnvironmentLibrary.DiningRoomEnvironment,
  classroom: EnvironmentLibrary.ClassroomEnvironment,
  'science-lab': EnvironmentLibrary.ScienceLabEnvironment,
  library: EnvironmentLibrary.LibraryEnvironment,
  'computer-lab': EnvironmentLibrary.ComputerLabEnvironment,
  'art-room': EnvironmentLibrary.ArtRoomEnvironment,
  planetarium: EnvironmentLibrary.PlanetariumEnvironment,
  forest: EnvironmentLibrary.ForestEnvironment,
  desert: EnvironmentLibrary.DesertEnvironment,
  beach: EnvironmentLibrary.BeachEnvironment,
  arctic: EnvironmentLibrary.ArcticEnvironment,
  underwater: EnvironmentLibrary.UnderwaterEnvironment,
  volcano: EnvironmentLibrary.VolcanoEnvironment,
  mountains: EnvironmentLibrary.MountainsEnvironment,
  farm: EnvironmentLibrary.FarmEnvironment,
  playground: EnvironmentLibrary.PlaygroundEnvironment,
  city: EnvironmentLibrary.CityEnvironment,
  airport: EnvironmentLibrary.AirportEnvironment,
  'train-station': EnvironmentLibrary.TrainStationEnvironment,
  supermarket: EnvironmentLibrary.SupermarketEnvironment,
  restaurant: EnvironmentLibrary.RestaurantEnvironment,
  bakery: EnvironmentLibrary.BakeryEnvironment,
  hospital: EnvironmentLibrary.HospitalEnvironment,
  clinic: EnvironmentLibrary.ClinicEnvironment,
  'police-station': EnvironmentLibrary.PoliceStationEnvironment,
  'fire-station': EnvironmentLibrary.FireStationEnvironment,
  zoo: EnvironmentLibrary.ZooEnvironment,
  museum: EnvironmentLibrary.MuseumEnvironment,
  castle: EnvironmentLibrary.CastleEnvironment,
  theater: EnvironmentLibrary.TheaterEnvironment,
  space: EnvironmentLibrary.SpaceEnvironment,
  'rocket-launch': EnvironmentLibrary.RocketLaunchEnvironment,
  'restaurant-kitchen': EnvironmentLibrary.RestaurantKitchenEnvironment,
  workshop: EnvironmentLibrary.WorkshopEnvironment,
  'fuel-station': EnvironmentLibrary.FuelStationEnvironment,
  'museum-egypt': EnvironmentLibrary.MuseumEgyptEnvironment,
  greenhouse: EnvironmentLibrary.GreenhouseEnvironment,
  farmhouse: EnvironmentLibrary.FarmhouseEnvironment,
  'sports-stadium': EnvironmentLibrary.SportsStadiumEnvironment,
  cafe: EnvironmentLibrary.CafeEnvironment,
  laboratory: EnvironmentLibrary.ScienceLabEnvironment,
}

const defaultColors: Record<string, string> = {
  child: '#2876c7',
  pony: '#b97949',
  robot: '#8b9baa',
  astronaut: '#e5e7eb',
  scientist: '#f2f5f7',
  player: '#e34c4c',
  fish: '#f49a35',
}

/**
 * GLB classroom setup.
 *
 * These values are initial positioning values.
 * The exact scale and rotation may need adjustment after viewing
 * the actual GLB models in the browser.
 */
const CLASSROOM_MODEL = {
  scale: 1,
  position: [0, 0, 0] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
}

const TEACHER_MODEL = {
  scale: 1,
  position: [0, 0, -1.5] as [number, number, number],
  rotation: [0, Math.PI, 0] as [number, number, number],
}

const STUDENT_MODEL = {
  scale: 1,
  position: [0, 0, 1.5] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
}

function smooth(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function getActionProgress(
  animation: AnimationState,
  character: Character,
  type: ActionType
) {
  return Math.max(
    0,
    ...character.actions
      .filter((action) => action.type === type)
      .filter(
        (action) =>
          animation.elapsed >= action.start &&
          animation.elapsed <= action.start + action.duration
      )
      .map((action) =>
        smooth(
          (animation.elapsed - action.start) /
            Math.max(action.duration, 0.001)
        )
      )
  )
}

function getWalkProgress(animation: AnimationState, character: Character) {
  return character.actions
    .filter((action) => action.type === 'walk')
    .reduce((total, action) => {
      if (animation.elapsed >= action.start + action.duration) {
        return total + 1
      }

      if (animation.elapsed < action.start) return total

      return (
        total +
        smooth(
          (animation.elapsed - action.start) /
            Math.max(action.duration, 0.001)
        )
      )
    }, 0)
}

function isWalking(animation: AnimationState, character: Character) {
  return character.actions.some(
    (action) =>
      action.type === 'walk' &&
      animation.elapsed >= action.start &&
      animation.elapsed < action.start + action.duration
  )
}

function Ground({ color }: { color: string }) {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.06, 0]}
      receiveShadow
    >
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  )
}

function Tree({ color = '#398451' }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.19, 1.5, 16]} />
        <meshStandardMaterial color="#805333" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry args={[0.72, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
    </group>
  )
}

function Rocket({ color = '#e5e7eb' }: { color?: string }) {
  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.25, 0.25, 1.3, 24]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <coneGeometry args={[0.25, 0.45, 24]} />
        <meshStandardMaterial color="#e34c4c" />
      </mesh>
      <mesh position={[0, -0.65, 0]}>
        <coneGeometry args={[0.32, 0.4, 4]} />
        <meshStandardMaterial color="#e34c4c" />
      </mesh>
    </group>
  )
}

function SceneProp({ item }: { item: SceneObject }) {
  const scale = item.scale ?? 1
  const color = item.color

  return (
    <group position={item.position} scale={scale}>
      {item.type === 'tree' && <Tree color={color} />}

      {item.type === 'flower' && (
        <group>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i * Math.PI * 2) / 5) * 0.15,
                0.35,
                Math.sin((i * Math.PI * 2) / 5) * 0.15,
              ]}
            >
              <sphereGeometry args={[0.12, 16, 16]} />
              <meshStandardMaterial color={color || '#ef9bbd'} />
            </mesh>
          ))}
          <mesh position={[0, 0.35, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 12]} />
            <meshStandardMaterial color="#39834c" />
          </mesh>
        </group>
      )}

      {item.type === 'ball' && (
        <mesh position={[0, 0.35, 0]} castShadow>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshStandardMaterial color={color || '#e34c4c'} roughness={0.35} />
        </mesh>
      )}

      {(item.type === 'table' || item.type === 'chair') && (
        <group>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry
              args={item.type === 'table' ? [1.5, 0.14, 0.9] : [0.8, 0.12, 0.8]}
            />
            <meshStandardMaterial color={color || '#a8794d'} roughness={0.7} />
          </mesh>

          {[-0.55, 0.55].map((x) =>
            [-0.3, 0.3].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.38, z]} castShadow>
                <cylinderGeometry args={[0.045, 0.045, 0.75, 12]} />
                <meshStandardMaterial color="#805333" />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.type === 'rocket' && <Rocket color={color} />}

      {(item.type === 'planet' || item.type === 'rock') && (
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[item.type === 'planet' ? 0.8 : 0.55, 32, 24]} />
          <meshStandardMaterial
            color={color || (item.type === 'planet' ? '#8b78d0' : '#777b83')}
            roughness={0.85}
          />
        </mesh>
      )}

      {item.type === 'house' && (
        <group>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[1.4, 1.3, 1.2]} />
            <meshStandardMaterial color={color || '#e6c69b'} />
          </mesh>
          <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.05, 0.8, 4]} />
            <meshStandardMaterial color="#a64d42" />
          </mesh>
        </group>
      )}

      {(item.type === 'plant' || item.type === 'coral') && (
        <group>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 1.2, 12]} />
            <meshStandardMaterial color={color || '#398451'} />
          </mesh>
          {[-0.35, 0.35].map((x) => (
            <mesh key={x} position={[x, 0.9, 0]} rotation={[0, 0, x]}>
              <capsuleGeometry args={[0.09, 0.55, 6, 12]} />
              <meshStandardMaterial color={color || '#48a66b'} />
            </mesh>
          ))}
        </group>
      )}

      {(item.type === 'star' || item.type === 'cloud') && (
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.45, 24, 24]} />
          <meshStandardMaterial
            color={color || (item.type === 'star' ? '#facc15' : '#ffffff')}
            emissive={item.type === 'star' ? '#eab308' : '#000000'}
          />
        </mesh>
      )}

      {(item.type === 'goal' || item.type === 'book' || item.type === 'microscope') && (
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry
            args={
              item.type === 'goal'
                ? [1.4, 1.3, 0.12]
                : item.type === 'book'
                  ? [0.8, 0.12, 0.6]
                  : [0.35, 1, 0.35]
            }
          />
          <meshStandardMaterial
            color={color || (item.type === 'goal' ? '#ffffff' : '#4b718e')}
          />
        </mesh>
      )}
    </group>
  )
}

/**
 * Loads the three local GLB assets.
 * This component is rendered inside Suspense below.
 */
function ClassroomGLB() {
  const classroom = useGLTF('/classroom.glb')
  const teacher = useGLTF('/teacher_joe.glb')
  const student = useGLTF(
    '/stylized_anime_japanese_high_school_boy_10.glb'
  )

  return (
    <group>
      <Clone
        object={classroom.scene}
        position={CLASSROOM_MODEL.position}
        rotation={CLASSROOM_MODEL.rotation}
        scale={CLASSROOM_MODEL.scale}
      />

      <Clone
        object={teacher.scene}
        position={TEACHER_MODEL.position}
        rotation={TEACHER_MODEL.rotation}
        scale={TEACHER_MODEL.scale}
      />

      <Clone
        object={student.scene}
        position={STUDENT_MODEL.position}
        rotation={STUDENT_MODEL.rotation}
        scale={STUDENT_MODEL.scale}
      />
    </group>
  )
}

function CharacterModel({
  character,
  animation,
}: {
  character: Character
  animation: AnimationRef
}) {
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const leftArm = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Group>(null)
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)

  const id = character.id
  const isFish = id === 'fish'
  const isPony = id === 'pony'
  const isRobot = id === 'robot'
  const isAstronaut = id === 'astronaut'
  const isScientist = id === 'scientist'

  const baseColor = character.color || defaultColors[id] || '#2876c7'
  const skinColor = isRobot ? '#aebbc8' : '#dca77f'
  const shirtColor = isScientist || isAstronaut ? '#e9edf2' : baseColor
  const pantsColor = isAstronaut ? '#d9e1e9' : '#263c57'

  useFrame((state, delta) => {
    if (!root.current) return

    const data = animation.current
    const time = state.clock.elapsedTime

    const walking = isWalking(data, character)
    const walkProgress = getWalkProgress(data, character)
    const jump = getActionProgress(data, character, 'jump')
    const wave = getActionProgress(data, character, 'wave')
    const reach = getActionProgress(data, character, 'reach')
    const turn = getActionProgress(data, character, 'turn')
    const lower = getActionProgress(data, character, 'lower_head')

    const walkDirection = character.position[0] < 0 ? 1 : -1
    const walkDistance = walkProgress * 1.4 * walkDirection
    const walkCycle = time * 8

    root.current.position.x = THREE.MathUtils.damp(
      root.current.position.x,
      character.position[0] + walkDistance,
      7,
      delta
    )

    root.current.position.z = character.position[2]
    root.current.position.y =
      character.position[1] +
      (walking ? Math.abs(Math.sin(walkCycle)) * 0.055 : 0) +
      Math.sin(jump * Math.PI) * 1.1

    root.current.rotation.y = THREE.MathUtils.damp(
      root.current.rotation.y,
      turn * Math.PI,
      5,
      delta
    )

    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.damp(
        head.current.rotation.x,
        lower * 0.2,
        5,
        delta
      )
      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        -lower * 0.25,
        5,
        delta
      )
    }

    if (leftArm.current && rightArm.current) {
      const swing = walking ? Math.sin(walkCycle) * 0.45 : 0

      leftArm.current.rotation.x = THREE.MathUtils.damp(
        leftArm.current.rotation.x,
        swing - reach * 0.7,
        7,
        delta
      )

      rightArm.current.rotation.x = THREE.MathUtils.damp(
        rightArm.current.rotation.x,
        -swing - reach * 0.7,
        7,
        delta
      )

      rightArm.current.rotation.z = THREE.MathUtils.damp(
        rightArm.current.rotation.z,
        -wave * 1.65,
        7,
        delta
      )

      leftArm.current.rotation.z = THREE.MathUtils.damp(
        leftArm.current.rotation.z,
        0.12,
        7,
        delta
      )
    }

    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = THREE.MathUtils.damp(
        leftLeg.current.rotation.x,
        walking ? Math.sin(walkCycle) * 0.55 : 0,
        8,
        delta
      )

      rightLeg.current.rotation.x = THREE.MathUtils.damp(
        rightLeg.current.rotation.x,
        walking ? -Math.sin(walkCycle) * 0.55 : 0,
        8,
        delta
      )
    }
  })

  if (isFish) {
    return (
      <group ref={root} position={character.position}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <sphereGeometry args={[0.55, 32, 24]} />
          <meshStandardMaterial color={baseColor} roughness={0.35} />
        </mesh>

        <mesh position={[-0.57, 0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.32, 0.55, 5]} />
          <meshStandardMaterial color={baseColor} />
        </mesh>

        <mesh position={[0, 1.45, 0]} rotation={[0, 0, -0.5]}>
          <coneGeometry args={[0.2, 0.42, 5]} />
          <meshStandardMaterial color="#f4b942" />
        </mesh>

        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.28, 1.08, 0.39]}>
            <mesh>
              <sphereGeometry args={[0.105, 16, 16]} />
              <meshStandardMaterial color="white" />
            </mesh>
            <mesh position={[0, 0, 0.075]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshStandardMaterial color="#172033" />
            </mesh>
          </group>
        ))}
      </group>
    )
  }

  if (isPony) {
    return (
      <group ref={root} position={character.position}>
        <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.34, 0.8, 8, 16]} />
          <meshStandardMaterial color={baseColor} roughness={0.8} />
        </mesh>

        <group position={[0.48, 1.35, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.29, 24, 24]} />
            <meshStandardMaterial color="#bd8051" />
          </mesh>
          <mesh position={[0, -0.12, 0.23]}>
            <sphereGeometry args={[0.19, 16, 16]} />
            <meshStandardMaterial color="#d49a70" />
          </mesh>

          {[-0.15, 0.15].map((x) => (
            <group key={x} position={[x, 0.22, 0.1]}>
              <mesh rotation={[0, 0, x < 0 ? -0.2 : 0.2]}>
                <coneGeometry args={[0.105, 0.34, 12]} />
                <meshStandardMaterial color="#805033" />
              </mesh>
            </group>
          ))}

          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.17, 0.04, 0.25]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color="#21170f" />
            </mesh>
          ))}
        </group>

        {[-0.24, 0.24].flatMap((x) =>
          [-0.22, 0.22].map((z) => (
            <group key={`${x}-${z}`} position={[x, 0.55, z]}>
              <mesh position={[0, -0.22, 0]}>
                <capsuleGeometry args={[0.075, 0.42, 5, 10]} />
                <meshStandardMaterial color="#49352b" />
              </mesh>
              <mesh position={[0, -0.45, 0.04]}>
                <sphereGeometry args={[0.09, 12, 12]} />
                <meshStandardMaterial color="#30251f" />
              </mesh>
            </group>
          ))
        )}

        <mesh position={[-0.62, 1.1, 0]} rotation={[0, 0, -0.5]}>
          <capsuleGeometry args={[0.075, 0.45, 5, 10]} />
          <meshStandardMaterial color="#49352b" />
        </mesh>
      </group>
    )
  }

  return (
    <group ref={root} position={character.position}>
      <group position={[0, 0.98, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.29, 0.52, 8, 20]} />
          <meshStandardMaterial
            color={shirtColor}
            roughness={isRobot ? 0.35 : 0.72}
            metalness={isRobot ? 0.65 : 0}
          />
        </mesh>

        <mesh position={[0, 0.32, 0.12]}>
          <torusGeometry args={[0.115, 0.035, 10, 24]} />
          <meshStandardMaterial color="#f4f4f4" />
        </mesh>

        {isScientist && (
          <>
            <mesh position={[-0.14, -0.02, 0.19]}>
              <boxGeometry args={[0.11, 0.48, 0.035]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.14, -0.02, 0.19]}>
              <boxGeometry args={[0.11, 0.48, 0.035]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, -0.2, 0.21]}>
              <boxGeometry args={[0.16, 0.12, 0.025]} />
              <meshStandardMaterial color="#6b91ad" />
            </mesh>
          </>
        )}

        {isAstronaut && (
          <mesh position={[0, -0.22, 0.12]}>
            <boxGeometry args={[0.42, 0.12, 0.16]} />
            <meshStandardMaterial color="#9daab7" metalness={0.5} />
          </mesh>
        )}
      </group>

      <mesh position={[0, 1.34, 0]}>
        <cylinderGeometry args={[0.105, 0.12, 0.22, 16]} />
        <meshStandardMaterial color={skinColor} />
      </mesh>

      <group ref={head} position={[0, 1.65, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial
            color={isRobot ? '#aebbc8' : skinColor}
            roughness={0.65}
            metalness={isRobot ? 0.5 : 0}
          />
        </mesh>

        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.29, -0.015, 0]}
            scale={[0.45, 0.7, 0.45]}
          >
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color={skinColor} />
          </mesh>
        ))}

        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.105, 0.035, 0.252]}>
            <mesh>
              <sphereGeometry args={[0.075, 20, 20]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.048]}>
              <sphereGeometry args={[0.044, 16, 16]} />
              <meshStandardMaterial color={isRobot ? '#19b9e8' : '#49372c'} />
            </mesh>
            <mesh position={[0.012, 0.015, 0.084]}>
              <sphereGeometry args={[0.015, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.105, 0.135, 0.275]}
            rotation={[0, 0, side * -0.08]}
          >
            <capsuleGeometry args={[0.018, 0.09, 4, 8]} />
            <meshStandardMaterial color="#51382d" />
          </mesh>
        ))}

        <mesh position={[0, -0.035, 0.305]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={skinColor} />
        </mesh>

        <mesh position={[0, -0.145, 0.277]}>
          <torusGeometry args={[0.065, 0.009, 8, 20, Math.PI]} />
          <meshStandardMaterial color="#743c39" />
        </mesh>

        {!isAstronaut && !isRobot && (
          <>
            <mesh position={[0, 0.205, -0.005]} scale={[1, 0.58, 1]}>
              <sphereGeometry args={[0.31, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#38271f" roughness={0.9} />
            </mesh>

            {[-0.18, -0.06, 0.06, 0.18].map((x) => (
              <mesh
                key={x}
                position={[x, 0.235 + (1 - Math.abs(x)) * 0.025, 0.13]}
                rotation={[0, 0, x * 0.7]}
              >
                <sphereGeometry args={[0.105, 12, 12]} />
                <meshStandardMaterial color="#38271f" />
              </mesh>
            ))}
          </>
        )}

        {isAstronaut && (
          <mesh>
            <sphereGeometry args={[0.37, 32, 32]} />
            <meshPhysicalMaterial
              color="#b7d9e8"
              transparent
              opacity={0.2}
              roughness={0.12}
              metalness={0.25}
              clearcoat={1}
            />
          </mesh>
        )}

        {isRobot && (
          <group position={[0, 0.3, 0]}>
            <mesh position={[0, 0.09, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.18, 10]} />
              <meshStandardMaterial color="#7d8b99" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshStandardMaterial color="#24c5e8" emissive="#0a7292" />
            </mesh>
          </group>
        )}
      </group>

      <group ref={leftArm} position={[-0.34, 1.25, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.28, 6, 12]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
        <group position={[0, -0.37, 0]}>
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.075, 0.25, 6, 12]} />
            <meshStandardMaterial color={shirtColor} />
          </mesh>
          <mesh position={[0, -0.34, 0.025]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color={skinColor} />
          </mesh>
          {[-1, -0.33, 0.33, 1].map((finger) => (
            <mesh
              key={finger}
              position={[finger * 0.043, -0.405, 0.055]}
              rotation={[0.2, 0, finger * 0.1]}
            >
              <capsuleGeometry args={[0.018, 0.075, 4, 8]} />
              <meshStandardMaterial color={skinColor} />
            </mesh>
          ))}
        </group>
      </group>

      <group ref={rightArm} position={[0.34, 1.25, 0]}>
        <mesh position={[0, -0.19, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.28, 6, 12]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
        <group position={[0, -0.37, 0]}>
          <mesh position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.075, 0.25, 6, 12]} />
            <meshStandardMaterial color={shirtColor} />
          </mesh>
          <mesh position={[0, -0.34, 0.025]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color={skinColor} />
          </mesh>
          {[-1, -0.33, 0.33, 1].map((finger) => (
            <mesh
              key={finger}
              position={[finger * 0.043, -0.405, 0.055]}
              rotation={[0.2, 0, finger * 0.1]}
            >
              <capsuleGeometry args={[0.018, 0.075, 4, 8]} />
              <meshStandardMaterial color={skinColor} />
            </mesh>
          ))}
        </group>
      </group>

      <group ref={leftLeg} position={[-0.14, 0.64, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.28, 6, 12]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
        <mesh position={[0, -0.49, 0.025]} castShadow>
          <capsuleGeometry args={[0.085, 0.23, 6, 12]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
        <mesh position={[0, -0.65, 0.09]} castShadow>
          <boxGeometry args={[0.19, 0.12, 0.32]} />
          <meshStandardMaterial color="#303b49" roughness={0.85} />
        </mesh>
      </group>

      <group ref={rightLeg} position={[0.14, 0.64, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.28, 6, 12]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
        <mesh position={[0, -0.49, 0.025]} castShadow>
          <capsuleGeometry args={[0.085, 0.23, 6, 12]} />
          <meshStandardMaterial color={pantsColor} />
        </mesh>
        <mesh position={[0, -0.65, 0.09]} castShadow>
          <boxGeometry args={[0.19, 0.12, 0.32]} />
          <meshStandardMaterial color="#303b49" roughness={0.85} />
        </mesh>
      </group>
    </group>
  )
}

function Scene({
  plan,
  playing,
  currentTime,
  onTimeUpdate,
}: {
  plan: ScenePlan | null
  playing: boolean
  currentTime: number
  onTimeUpdate: (time: number) => void
}) {
  const animation = useRef<AnimationState>({
    elapsed: currentTime,
    playing,
    plan,
  })

  const lastReported = useRef(0)

  animation.current.plan = plan

  useEffect(() => {
    animation.current.elapsed = currentTime
    lastReported.current = currentTime
  }, [currentTime])

  useEffect(() => {
    animation.current.playing = playing
  }, [playing])

  useFrame((_, delta) => {
    const state = animation.current

    if (playing && plan) {
      state.elapsed = Math.min(state.elapsed + delta, plan.duration)

      if (state.elapsed - lastReported.current >= 0.1) {
        lastReported.current = state.elapsed
        onTimeUpdate(state.elapsed)
      }
    }

    state.playing = playing
  })

  // When no plan exists, show the classroom by default.
  const environmentName = plan?.environment || 'classroom'

  const environment =
    environmentStyles[environmentName] || environmentStyles.garden

  const EnvironmentComponent = plan
    ? environmentComponents[plan.environment]
    : undefined

  const useGLBClassroom =
    !plan || plan.environment === 'classroom'

  return (
    <>
      <color attach="background" args={[environment.sky]} />
      <fog attach="fog" args={[environment.fog, 18, 42]} />

      <hemisphereLight args={['#ffffff', '#7d8994', 1.1]} />

      <ambientLight intensity={environmentName === 'space' ? 0.55 : 0.7} />

      <directionalLight
        position={[-4, 9, 6]}
        intensity={environmentName === 'space' ? 1.2 : 2.4}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={30}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />

      <directionalLight
        position={[5, 4, -4]}
        intensity={0.55}
        color="#c5ddff"
      />

      {useGLBClassroom ? (
        <Suspense fallback={null}>
          <ClassroomGLB />
        </Suspense>
      ) : EnvironmentComponent ? (
        <EnvironmentComponent />
      ) : (
        <>
          <Ground color={environment.ground} />
          {environmentName === 'garden' && (
            <>
              <Tree />
              <group position={[-4, 0, -3]} scale={0.8}>
                <Tree color="#4d9b5e" />
              </group>
              <group position={[4, 0, -4]} scale={1.1}>
                <Tree color="#347747" />
              </group>
            </>
          )}
        </>
      )}

      {plan?.objects.map((item, index) => (
        <SceneProp key={`${item.type}-${index}`} item={item} />
      ))}

      {!useGLBClassroom &&
        plan?.characters.map((character, index) => (
          <CharacterModel
            key={`${character.id}-${index}`}
            character={character}
            animation={animation}
          />
        ))}

      <ContactShadows
        position={[0, -0.025, 0]}
        opacity={0.38}
        scale={18}
        blur={2.5}
        far={5}
      />

      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        minDistance={2}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.05}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  )
}

export default function LessonCompanionScene({
  playing,
  plan = null,
  currentTime = 0,
  onTimeUpdate,
}: {
  playing: boolean
  plan?: ScenePlan | null
  currentTime?: number
  onTimeUpdate: (time: number) => void
}) {
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 4.5, 9], fov: 42 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
      >
        <Scene
          playing={playing}
          plan={plan}
          currentTime={currentTime}
          onTimeUpdate={onTimeUpdate}
        />
      </Canvas>
    </div>
  )
}

// Preload the GLB assets to make the first classroom load smoother.
useGLTF.preload('/classroom.glb')
useGLTF.preload('/teacher_joe.glb')
useGLTF.preload('/stylized_anime_japanese_high_school_boy_10.glb')
