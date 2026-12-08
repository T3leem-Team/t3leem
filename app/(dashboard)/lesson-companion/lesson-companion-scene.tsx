
'use client'

import { Suspense, useEffect, useRef } from 'react'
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

  return (
    <>
      <color attach="background" args={['#dceaf5']} />
      <fog attach="fog" args={['#dceaf5', 25, 60]} />

      <hemisphereLight
        args={['#ffffff', '#8796a5', 1.2]}
      />

      <ambientLight intensity={0.75} />

      <directionalLight
        position={[-4, 9, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={40}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />

      <directionalLight
        position={[5, 5, -4]}
        intensity={0.6}
        color="#c5ddff"
      />

      <Suspense fallback={null}>
        <ClassroomGLB />
      </Suspense>

      <ContactShadows
        position={[0, -0.025, 0]}
        opacity={0.35}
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
        camera={{
          position: [0, 4.5, 9],
          fov: 42,
        }}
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

useGLTF.preload('/classroom.glb')
useGLTF.preload('/teacher_joe.glb')
useGLTF.preload('/stylized_anime_japanese_high_school_boy_10.glb')
