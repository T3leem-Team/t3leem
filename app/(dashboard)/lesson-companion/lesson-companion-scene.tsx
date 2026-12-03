
'use client'

import { useRef } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

type SceneAction = {
  type:
    | 'walk'
    | 'stop'
    | 'turn'
    | 'reach'
    | 'lower_head'
    | 'idle'
  start: number
  duration: number
  target?: string
}

type SceneCharacter = {
  id: 'child' | 'pony'
  position: [number, number, number]
  actions: SceneAction[]
}

type ScenePlan = {
  title: string
  environment: 'garden'
  characters: SceneCharacter[]
}

type AnimationState = {
  elapsed: number
  playing: boolean
  wasPlaying: boolean
  plan: ScenePlan | null
}

type AnimationRef = MutableRefObject<AnimationState>

function smoothStep(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function getCharacter(
  animation: AnimationState,
  id: 'child' | 'pony'
) {
  return animation.plan?.characters.find(
    (character) => character.id === id
  )
}

function getActionProgress(
  animation: AnimationState,
  id: 'child' | 'pony',
  type: SceneAction['type']
) {
  const character = getCharacter(animation, id)

  if (!character) return 0

  let progress = 0

  for (const action of character.actions) {
    if (action.type !== type) continue

    const duration = Math.max(action.duration, 0.001)

    const current = smoothStep(
      (animation.elapsed - action.start) / duration
    )

    progress = Math.max(progress, current)
  }

  return progress
}

function isActionActive(
  animation: AnimationState,
  id: 'child' | 'pony',
  type: SceneAction['type']
) {
  const character = getCharacter(animation, id)

  if (!character) return false

  return character.actions.some(
    (action) =>
      action.type === type &&
      animation.elapsed >= action.start &&
      animation.elapsed < action.start + Math.max(action.duration, 0.1)
  )
}

function getWalkOffset(
  animation: AnimationState,
  id: 'child' | 'pony'
) {
  const character = getCharacter(animation, id)

  if (!character) return 0

  const direction = id === 'child' ? 1.5 : -0.8

  return character.actions
    .filter((action) => action.type === 'walk')
    .reduce((total, action) => {
      const progress = smoothStep(
        (animation.elapsed - action.start) /
          Math.max(action.duration, 0.001)
      )

      return total + direction * progress
    }, 0)
}

function getInitialPosition(
  animation: AnimationState,
  id: 'child' | 'pony',
  fallback: [number, number, number]
): [number, number, number] {
  const character = getCharacter(animation, id)
  return character?.position ?? fallback
}

function Tree({
  position,
  scale = 1,
}: {
  position: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 2, 10]} />
        <meshStandardMaterial color="#805333" />
      </mesh>

      <mesh position={[0, 2.2, 0]} castShadow>
        <sphereGeometry args={[0.85, 16, 16]} />
        <meshStandardMaterial color="#398451" roughness={1} />
      </mesh>

      <mesh position={[-0.42, 2.05, 0.2]} castShadow>
        <sphereGeometry args={[0.48, 12, 12]} />
        <meshStandardMaterial color="#4d9b5e" />
      </mesh>

      <mesh position={[0.42, 2.05, -0.15]} castShadow>
        <sphereGeometry args={[0.48, 12, 12]} />
        <meshStandardMaterial color="#347747" />
      </mesh>
    </group>
  )
}

function Flower({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  return (
    <group position={position}>
      {Array.from({ length: 5 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 5

        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * 0.12,
              0.32,
              Math.sin(angle) * 0.12,
            ]}
          >
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        )
      })}

      <mesh position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>

      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.3, 6]} />
        <meshStandardMaterial color="#39834c" />
      </mesh>
    </group>
  )
}

function Garden() {
  const flowerColors = ['#f4a6c1', '#f8d45b', '#ffffff', '#b9a0ed']

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial color="#78ae69" roughness={1} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
        <planeGeometry args={[8, 2.1]} />
        <meshStandardMaterial color="#d5b78d" roughness={1} />
      </mesh>

      <Tree position={[-5, 0, -2]} scale={1.15} />
      <Tree position={[-3.5, 0, -5]} scale={0.85} />
      <Tree position={[4.7, 0, -3]} scale={1.1} />
      <Tree position={[5.2, 0, 2]} scale={0.9} />
      <Tree position={[-5.2, 0, 3]} scale={0.9} />

      {Array.from({ length: 18 }).map((_, i) => (
        <Flower
          key={i}
          position={[
            (i % 6) * 1.7 - 4.5,
            0,
            Math.floor(i / 6) * 1.6 - 2.5,
          ]}
          color={flowerColors[i % flowerColors.length]}
        />
      ))}

      <mesh position={[-5, 7, -5]}>
        <sphereGeometry args={[0.65, 20, 20]} />
        <meshBasicMaterial color="#ffdc75" />
      </mesh>
    </>
  )
}

function Child({ animation }: { animation: AnimationRef }) {
  const character = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)
  const leftArm = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const data = animation.current
    const { elapsed, playing, plan } = data
    const time = state.clock.elapsedTime

    const customCharacter = getCharacter(data, 'child')

    const walkProgress = customCharacter
      ? getActionProgress(data, 'child', 'walk')
      : playing
        ? smoothStep(elapsed / 3.8)
        : 0

    const turnProgress = customCharacter
      ? getActionProgress(data, 'child', 'turn')
      : playing
        ? smoothStep((elapsed - 3.7) / 0.8)
        : 0

    const basePosition = getInitialPosition(
      data,
      'child',
      [-2.5, 0, 0]
    )

    if (character.current) {
      const targetX = customCharacter
        ? basePosition[0] + getWalkOffset(data, 'child')
        : THREE.MathUtils.lerp(-2.5, 0.72, walkProgress)

      const targetZ = basePosition[2]

      character.current.position.x = THREE.MathUtils.damp(
        character.current.position.x,
        targetX,
        5,
        delta
      )

      character.current.position.z = THREE.MathUtils.damp(
        character.current.position.z,
        targetZ,
        5,
        delta
      )

      const walking = customCharacter
        ? playing && isActionActive(data, 'child', 'walk')
        : playing && elapsed < 3.8

      const bounce = walking
        ? Math.abs(Math.sin(time * 7)) * 0.045
        : 0

      character.current.position.y = THREE.MathUtils.damp(
        character.current.position.y,
        basePosition[1] + bounce,
        7,
        delta
      )

      const targetRotation = customCharacter
        ? turnProgress * (Math.PI / 2)
        : THREE.MathUtils.lerp(0, Math.PI / 2, turnProgress)

      character.current.rotation.y = THREE.MathUtils.damp(
        character.current.rotation.y,
        targetRotation,
        5,
        delta
      )
    }

    const walking = customCharacter
      ? playing && isActionActive(data, 'child', 'walk')
      : playing && elapsed < 3.8

    const legSwing = walking ? Math.sin(time * 7) * 0.48 : 0

    if (leftLeg.current) leftLeg.current.rotation.x = legSwing
    if (rightLeg.current) rightLeg.current.rotation.x = -legSwing

    if (leftArm.current) {
      leftArm.current.rotation.x = THREE.MathUtils.damp(
        leftArm.current.rotation.x,
        walking ? -legSwing * 0.65 : 0,
        7,
        delta
      )
    }

    if (rightArm.current) {
      const reach = customCharacter
        ? getActionProgress(data, 'child', 'reach')
        : playing
          ? smoothStep((elapsed - 4.1) / 0.8)
          : 0

      rightArm.current.rotation.x = THREE.MathUtils.damp(
        rightArm.current.rotation.x,
        THREE.MathUtils.lerp(0, -1.15, reach),
        5,
        delta
      )

      rightArm.current.rotation.z = THREE.MathUtils.damp(
        rightArm.current.rotation.z,
        THREE.MathUtils.lerp(0, -0.12, reach),
        5,
        delta
      )
    }

    if (head.current) {
      const interaction = customCharacter
        ? getActionProgress(data, 'child', 'reach')
        : playing
          ? smoothStep((elapsed - 4.3) / 0.7)
          : 0

      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        -0.08 * interaction,
        4,
        delta
      )
    }
  })

  return (
    <group
      ref={character}
      position={getInitialPosition(
        animation.current,
        'child',
        [-2.5, 0, 0]
      )}
    >
      <group ref={head} position={[0, 1.75, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.29, 24, 24]} />
          <meshStandardMaterial color="#d99a70" roughness={0.8} />
        </mesh>

        <mesh position={[0, 0.21, -0.035]} scale={[1, 0.55, 0.9]}>
          <sphereGeometry args={[0.29, 16, 16]} />
          <meshStandardMaterial color="#38251e" />
        </mesh>

        {[-0.105, 0.105].map((x) => (
          <mesh key={x} position={[x, 0.03, 0.255]}>
            <sphereGeometry args={[0.027, 10, 10]} />
            <meshStandardMaterial color="#202020" />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 1.12, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.48, 5, 12]} />
        <meshStandardMaterial color="#2876c7" roughness={0.8} />
      </mesh>

      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.11, 12, 12]} />
        <meshStandardMaterial color="#f5f0e8" />
      </mesh>

      <group ref={leftArm} position={[-0.25, 1.35, 0]}>
        <mesh position={[0, -0.23, 0]} rotation={[0, 0, -0.15]} castShadow>
          <capsuleGeometry args={[0.075, 0.35, 4, 8]} />
          <meshStandardMaterial color="#2876c7" />
        </mesh>
        <mesh position={[-0.03, -0.45, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#d99a70" />
        </mesh>
      </group>

      <group ref={rightArm} position={[0.25, 1.35, 0]}>
        <mesh position={[0, -0.23, 0]} rotation={[0, 0, 0.15]} castShadow>
          <capsuleGeometry args={[0.075, 0.35, 4, 8]} />
          <meshStandardMaterial color="#2876c7" />
        </mesh>
        <mesh position={[0.03, -0.45, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#d99a70" />
        </mesh>
      </group>

      <group ref={leftLeg} position={[-0.12, 0.72, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 4, 8]} />
          <meshStandardMaterial color="#34465c" />
        </mesh>
        <mesh position={[0, -0.48, 0.07]}>
          <boxGeometry args={[0.16, 0.1, 0.28]} />
          <meshStandardMaterial color="#30343b" />
        </mesh>
      </group>

      <group ref={rightLeg} position={[0.12, 0.72, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 4, 8]} />
          <meshStandardMaterial color="#34465c" />
        </mesh>
        <mesh position={[0, -0.48, 0.07]}>
          <boxGeometry args={[0.16, 0.1, 0.28]} />
          <meshStandardMaterial color="#30343b" />
        </mesh>
      </group>
    </group>
  )
}

function Pony({ animation }: { animation: AnimationRef }) {
  const pony = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const ears = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    const data = animation.current
    const { playing } = data

    const customCharacter = getCharacter(data, 'pony')

    const basePosition = getInitialPosition(
      data,
      'pony',
      [1.65, 0, 0]
    )

    const greeting = customCharacter
      ? getActionProgress(data, 'pony', 'lower_head')
      : playing
        ? smoothStep((data.elapsed - 4.2) / 1.1)
        : 0

    if (pony.current) {
      const breathing = Math.sin(time * 2) * 0.018

      pony.current.position.x = THREE.MathUtils.damp(
        pony.current.position.x,
        basePosition[0] + getWalkOffset(data, 'pony'),
        5,
        delta
      )

      pony.current.position.z = THREE.MathUtils.damp(
        pony.current.position.z,
        basePosition[2],
        5,
        delta
      )

      pony.current.position.y = THREE.MathUtils.damp(
        pony.current.position.y,
        basePosition[1] + breathing,
        4,
        delta
      )
    }

    if (tail.current) {
      tail.current.rotation.x = Math.sin(time * 3) * 0.25
      tail.current.rotation.z = Math.sin(time * 2.2) * 0.12
    }

    if (head.current) {
      const loweredHead = -0.34 * greeting
      const idleMovement = Math.sin(time * 1.4) * 0.025

      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        loweredHead + idleMovement,
        3,
        delta
      )
    }

    if (ears.current) {
      ears.current.rotation.z = Math.sin(time * 3.2) * 0.08
    }
  })

  const legs: [number, number, number][] = [
    [-0.42, 0.43, 0.25],
    [0.38, 0.43, 0.25],
    [-0.42, 0.43, -0.25],
    [0.38, 0.43, -0.25],
  ]

  return (
    <group
      ref={pony}
      position={getInitialPosition(
        animation.current,
        'pony',
        [1.65, 0, 0]
      )}
    >
      <mesh position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.38, 0.72, 6, 14]} />
        <meshStandardMaterial color="#b97949" roughness={0.9} />
      </mesh>

      <group ref={head} position={[0.45, 1.5, 0]}>
        <mesh position={[0.03, -0.15, 0]} rotation={[0, 0, -0.38]} castShadow>
          <capsuleGeometry args={[0.19, 0.62, 5, 12]} />
          <meshStandardMaterial color="#bd8051" />
        </mesh>

        <mesh position={[0.27, 0.28, 0]} castShadow>
          <sphereGeometry args={[0.27, 20, 20]} />
          <meshStandardMaterial color="#c58a5b" />
        </mesh>

        <mesh position={[0.43, 0.15, 0.12]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#e6b58b" />
        </mesh>

        <mesh position={[0.39, 0.33, 0.24]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color="#21170f" />
        </mesh>

        <group ref={ears}>
          {[-0.12, 0.12].map((z) => (
            <mesh
              key={z}
              position={[0.18, 0.57, z]}
              rotation={[0, 0, -0.2]}
            >
              <coneGeometry args={[0.09, 0.28, 10]} />
              <meshStandardMaterial color="#9a5c3c" />
            </mesh>
          ))}
        </group>

        <mesh position={[0.12, 0.49, -0.02]} rotation={[0, 0, -0.45]}>
          <capsuleGeometry args={[0.09, 0.42, 4, 8]} />
          <meshStandardMaterial color="#493026" />
        </mesh>
      </group>

      <group ref={tail} position={[-0.57, 1.13, 0]}>
        <mesh rotation={[0, 0, 0.6]} position={[-0.15, -0.1, 0]}>
          <capsuleGeometry args={[0.075, 0.35, 4, 8]} />
          <meshStandardMaterial color="#493026" />
        </mesh>
      </group>

      {legs.map((position, i) => (
        <group key={i} position={position}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.065, 0.48, 10]} />
            <meshStandardMaterial color="#a66d43" />
          </mesh>
          <mesh position={[0, -0.4, 0.035]}>
            <boxGeometry args={[0.15, 0.12, 0.2]} />
            <meshStandardMaterial color="#49352b" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Scene({
  playing,
  plan,
}: {
  playing: boolean
  plan: ScenePlan | null
}) {
  const animation = useRef<AnimationState>({
    elapsed: 0,
    playing: false,
    wasPlaying: false,
    plan,
  })

  animation.current.plan = plan

  useFrame((_, delta) => {
    const state = animation.current

    if (playing && !state.wasPlaying) {
      state.elapsed = 0
    }

    if (playing) {
      state.elapsed += delta
    } else {
      state.elapsed = 0
    }

    state.wasPlaying = playing
    state.playing = playing
  })

  return (
    <>
      <color attach="background" args={['#c7e7fa']} />
      <fog attach="fog" args={['#c7e7fa', 12, 25]} />

      <ambientLight intensity={1.1} />

      <directionalLight
        position={[-4, 8, 5]}
        intensity={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <Garden />

      <Child animation={animation} />
      <Pony animation={animation} />

      <ContactShadows
        position={[0, -0.025, 0]}
        opacity={0.3}
        scale={15}
        blur={2}
      />

      <OrbitControls
        makeDefault
        target={[0, 1, 0]}
        minDistance={5}
        maxDistance={13}
        maxPolarAngle={Math.PI / 2.05}
      />
    </>
  )
}

export default function LessonCompanionScene({
  playing,
  plan = null,
}: {
  playing: boolean
  plan?: ScenePlan | null
}) {
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 4.5, 9], fov: 42 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Scene playing={playing} plan={plan} />
      </Canvas>
    </div>
  )
}
