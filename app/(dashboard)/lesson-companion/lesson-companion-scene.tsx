
'use client'

import { useEffect, useRef } from 'react'
import type { ComponentType, MutableRefObject } from 'react'
import * as EnvironmentLibrary from './environments'

import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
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
  'kitchen': EnvironmentLibrary.KitchenEnvironment,
  'living-room': EnvironmentLibrary.LivingRoomEnvironment,
  'bedroom': EnvironmentLibrary.BedroomEnvironment,
  'bathroom': EnvironmentLibrary.BathroomEnvironment,
  'dining-room': EnvironmentLibrary.DiningRoomEnvironment,
  'classroom': EnvironmentLibrary.ClassroomEnvironment,
  'science-lab': EnvironmentLibrary.ScienceLabEnvironment,
  'library': EnvironmentLibrary.LibraryEnvironment,
  'computer-lab': EnvironmentLibrary.ComputerLabEnvironment,
  'art-room': EnvironmentLibrary.ArtRoomEnvironment,
  'planetarium': EnvironmentLibrary.PlanetariumEnvironment,
  'forest': EnvironmentLibrary.ForestEnvironment,
  'desert': EnvironmentLibrary.DesertEnvironment,
  'beach': EnvironmentLibrary.BeachEnvironment,
  'arctic': EnvironmentLibrary.ArcticEnvironment,
  'underwater': EnvironmentLibrary.UnderwaterEnvironment,
  'volcano': EnvironmentLibrary.VolcanoEnvironment,
  'mountains': EnvironmentLibrary.MountainsEnvironment,
  'farm': EnvironmentLibrary.FarmEnvironment,
  'playground': EnvironmentLibrary.PlaygroundEnvironment,
  'city': EnvironmentLibrary.CityEnvironment,
  'airport': EnvironmentLibrary.AirportEnvironment,
  'train-station': EnvironmentLibrary.TrainStationEnvironment,
  'supermarket': EnvironmentLibrary.SupermarketEnvironment,
  'restaurant': EnvironmentLibrary.RestaurantEnvironment,
  'bakery': EnvironmentLibrary.BakeryEnvironment,
  'hospital': EnvironmentLibrary.HospitalEnvironment,
  'clinic': EnvironmentLibrary.ClinicEnvironment,
  'police-station': EnvironmentLibrary.PoliceStationEnvironment,
  'fire-station': EnvironmentLibrary.FireStationEnvironment,
  'zoo': EnvironmentLibrary.ZooEnvironment,
  'museum': EnvironmentLibrary.MuseumEnvironment,
  'castle': EnvironmentLibrary.CastleEnvironment,
  'theater': EnvironmentLibrary.TheaterEnvironment,
  'space': EnvironmentLibrary.SpaceEnvironment,
  'rocket-launch': EnvironmentLibrary.RocketLaunchEnvironment,
  'restaurant-kitchen': EnvironmentLibrary.RestaurantKitchenEnvironment,
  'workshop': EnvironmentLibrary.WorkshopEnvironment,
  'fuel-station': EnvironmentLibrary.FuelStationEnvironment,
  'museum-egypt': EnvironmentLibrary.MuseumEgyptEnvironment,
  'greenhouse': EnvironmentLibrary.GreenhouseEnvironment,
  'farmhouse': EnvironmentLibrary.FarmhouseEnvironment,
  'sports-stadium': EnvironmentLibrary.SportsStadiumEnvironment,
  'cafe': EnvironmentLibrary.CafeEnvironment,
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
      .filter((action) =>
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
      if (animation.elapsed >= action.start + action.duration) return total + 1
      if (animation.elapsed < action.start) return total
      return total + smooth(
        (animation.elapsed - action.start) / Math.max(action.duration, 0.001)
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
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
}

function Tree({ color = '#398451' }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.19, 1.5, 10]} />
        <meshStandardMaterial color="#805333" />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry args={[0.72, 16, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}

function Rocket({ color = '#e5e7eb' }: { color?: string }) {
  return (
    <group rotation={[0, 0, -Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.25, 0.25, 1.3, 16]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <coneGeometry args={[0.25, 0.45, 16]} />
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
              <sphereGeometry args={[0.12, 10, 10]} />
              <meshStandardMaterial color={color || '#ef9bbd'} />
            </mesh>
          ))}
          <mesh position={[0, 0.35, 0]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
            <meshStandardMaterial color="#39834c" />
          </mesh>
        </group>
      )}

      {item.type === 'ball' && (
        <mesh position={[0, 0.35, 0]} castShadow>
          <sphereGeometry args={[0.35, 24, 24]} />
          <meshStandardMaterial color={color || '#e34c4c'} />
        </mesh>
      )}

      {(item.type === 'table' || item.type === 'chair') && (
        <group>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry
              args={item.type === 'table' ? [1.5, 0.14, 0.9] : [0.8, 0.12, 0.8]}
            />
            <meshStandardMaterial color={color || '#a8794d'} />
          </mesh>
          {[-0.55, 0.55].map((x) =>
            [-0.3, 0.3].map((z) => (
              <mesh key={`${x}-${z}`} position={[x, 0.38, z]}>
                <cylinderGeometry args={[0.045, 0.045, 0.75, 8]} />
                <meshStandardMaterial color="#805333" />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.type === 'rocket' && <Rocket color={color} />}

      {(item.type === 'planet' || item.type === 'rock') && (
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[item.type === 'planet' ? 0.8 : 0.55, 24, 20]} />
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
            <cylinderGeometry args={[0.08, 0.12, 1.2, 8]} />
            <meshStandardMaterial color={color || '#398451'} />
          </mesh>
          {[-0.35, 0.35].map((x) => (
            <mesh key={x} position={[x, 0.9, 0]} rotation={[0, 0, x]}>
              <capsuleGeometry args={[0.09, 0.55, 4, 8]} />
              <meshStandardMaterial color={color || '#48a66b'} />
            </mesh>
          ))}
        </group>
      )}

      {(item.type === 'star' || item.type === 'cloud') && (
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.45, 16, 16]} />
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

function CharacterModel({
  character,
  animation,
}: {
  character: Character
  animation: AnimationRef
}) {
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const arm = useRef<THREE.Group>(null)
  const legs = useRef<THREE.Group>(null)

  const isFish = character.id === 'fish'
  const isPony = character.id === 'pony'
  const isRobot = character.id === 'robot'

  const baseColor = character.color || defaultColors[character.id] || '#2876c7'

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

    root.current.position.x = THREE.MathUtils.damp(
      root.current.position.x,
      character.position[0] + walkDistance,
      7,
      delta
    )
    root.current.position.z = character.position[2]
    root.current.position.y =
      character.position[1] +
      Math.abs(Math.sin(time * 7)) * (walking ? 0.055 : 0) +
      Math.sin(jump * Math.PI) * 1.1

    root.current.rotation.y = THREE.MathUtils.damp(
      root.current.rotation.y,
      turn * Math.PI,
      5,
      delta
    )

    if (head.current) {
      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        -lower * 0.35,
        5,
        delta
      )
    }

    if (arm.current) {
      arm.current.rotation.x = THREE.MathUtils.damp(
        arm.current.rotation.x,
        -Math.max(wave, reach) * 1.4,
        6,
        delta
      )
      arm.current.rotation.z = Math.sin(time * 9) * wave * 0.3
    }

    if (legs.current) {
      legs.current.rotation.x = walking ? Math.sin(time * 7) * 0.45 : 0
    }
  })

  return (
    <group ref={root} position={character.position}>
      <group ref={head} position={[0, 1.55, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[isPony ? 0.25 : 0.3, 20, 20]} />
          <meshStandardMaterial color={isPony ? '#bd8051' : baseColor} />
        </mesh>
        {!isPony && (
          <>
            <mesh position={[0, 0.02, 0.27]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshStandardMaterial color="#202020" />
            </mesh>
            <mesh position={[0.13, 0.02, 0.25]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshStandardMaterial color="#202020" />
            </mesh>
          </>
        )}
      </group>

      <mesh position={[0, 0.95, 0]} castShadow>
        {isFish ? (
          <sphereGeometry args={[0.48, 20, 20]} />
        ) : (
          <capsuleGeometry args={[isPony ? 0.34 : 0.25, 0.55, 5, 12]} />
        )}
        <meshStandardMaterial color={baseColor} roughness={0.75} />
      </mesh>

      {isRobot && (
        <mesh position={[0, 1.95, 0]}>
          <boxGeometry args={[0.12, 0.22, 0.12]} />
          <meshStandardMaterial color="#d2d9e0" metalness={0.6} />
        </mesh>
      )}

      <group ref={arm} position={[0.27, 1.3, 0]}>
        <mesh position={[0.04, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.075, 0.38, 4, 8]} />
          <meshStandardMaterial color={baseColor} />
        </mesh>
      </group>

      <group ref={legs} position={[0, 0.55, 0]}>
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} position={[x, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.35, 4, 8]} />
            <meshStandardMaterial color={isPony ? '#49352b' : '#34465c'} />
          </mesh>
        ))}
      </group>

      {isFish && (
        <mesh position={[-0.55, 0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.25, 0.45, 4]} />
          <meshStandardMaterial color={baseColor} />
        </mesh>
      )}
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
  }, [currentTime])

  useEffect(() => {
    animation.current.playing = playing
  }, [playing])

  useFrame((_, delta) => {
    const state = animation.current

    if (playing && plan) {
      state.elapsed = Math.min(
        state.elapsed + delta,
        plan.duration
      )

      if (state.elapsed - lastReported.current >= 0.1) {
        lastReported.current = state.elapsed
        onTimeUpdate(state.elapsed)
      }
    }

    state.playing = playing
  })

  const environment =
    environmentStyles[plan?.environment || 'garden'] || environmentStyles.garden
  const EnvironmentComponent = plan
    ? environmentComponents[plan.environment]
    : undefined

  return (
    <>
      <color attach="background" args={[environment.sky]} />
      <fog attach="fog" args={[environment.fog, 18, 42]} />

      <ambientLight intensity={plan?.environment === 'space' ? 0.55 : 1.15} />
      <directionalLight
        position={[-4, 8, 5]}
        intensity={plan?.environment === 'space' ? 0.9 : 2}
        castShadow
      />

      {EnvironmentComponent ? (
        <EnvironmentComponent />
      ) : (
        <>
          <Ground color={environment.ground} />
          {(!plan || plan.environment === 'garden') && (
            <>
              <Tree />
              <group position={[-4, 0, -3]} scale={0.8}><Tree color="#4d9b5e" /></group>
              <group position={[4, 0, -4]} scale={1.1}><Tree color="#347747" /></group>
            </>
          )}
        </>
      )}

      {plan?.objects.map((item, index) => (
        <SceneProp key={`${item.type}-${index}`} item={item} />
      ))}

      {plan?.characters.map((character) => (
        <CharacterModel
          key={character.id}
          character={character}
          animation={animation}
        />
      ))}

      <ContactShadows
        position={[0, -0.025, 0]}
        opacity={0.3}
        scale={18}
        blur={2}
      />

      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        minDistance={4}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.05}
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
        dpr={[1, 1.75]}
        camera={{ position: [0, 4.5, 9], fov: 42 }}
        gl={{ antialias: true, alpha: false }}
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
