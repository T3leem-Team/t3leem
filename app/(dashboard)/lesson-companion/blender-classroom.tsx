'use client'

import { Component, useEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, useAnimations, useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import * as THREE from 'three'
import type { ScenePlan } from './lesson-companion-scene'

type Position = [number, number, number]

type Props = {
  plan: ScenePlan | null
  playing: boolean
  currentTime: number
  onTimeUpdate: (time: number) => void
}

type BoundaryProps = { children: ReactNode; fallback: ReactNode }
type BoundaryState = { failed: boolean }

export class BlenderAssetBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const SEATS: Position[] = [
  [-2.5, 0, 1.55], [0, 0, 1.55], [2.5, 0, 1.55],
  [-2.5, 0, 3.65], [0, 0, 3.65], [2.5, 0, 3.65],
]
const TEACHER_HOME: Position = [0, 0, -2.4]
const BOARD_POSITION: Position = [0, 3.35, -5.25]

function activeAnimation(plan: ScenePlan | null, id: string, time: number) {
  const character = plan?.characters.find((item) => item.id === id)
  const actions = [...(character?.actions ?? [])].sort((a, b) => a.start - b.start)
  let current = 'idle'
  for (const action of actions) {
    if (time < action.start) continue
    if (action.type === 'sit') current = time <= action.start + action.duration ? 'sit' : 'sit'
    else if (action.type === 'stand') current = 'stand'
    else if (time <= action.start + action.duration) {
      current = action.type === 'speak' ? 'talk' : action.type
    }
  }
  return current
}

function RiggedCharacter({
  id, modelPath, position, plan, time,
}: {
  id: string
  modelPath: string
  position: Position
  plan: ScenePlan | null
  time: number
}) {
  const root = useRef<THREE.Group>(null)
  const gltf = useGLTF(modelPath)
  const model = useMemo(() => SkeletonUtils.clone(gltf.scene) as THREE.Group, [gltf.scene])
  const { actions, names } = useAnimations(gltf.animations, root)
  const character = plan?.characters.find((item) => item.id === id)

  useEffect(() => {
    const selected = activeAnimation(plan, id, time).toLowerCase().replaceAll('-', '_')
    const aliases: Record<string, string[]> = {
      talk: ['talk', 'speaking', 'speak'],
      raise_hand: ['raise_hand', 'raisehand', 'hand_raise'],
      point: ['point', 'pointing'],
      write: ['write', 'writing'],
      sit: ['sit', 'sitting'],
      stand: ['stand', 'standing', 'idle'],
      wave: ['wave', 'waving'],
      walk: ['walk', 'walking'],
      idle: ['idle', 'standing'],
    }
    const candidates = aliases[selected] ?? [selected, 'idle']
    const clipName = candidates.find((candidate) => names.some((name) => name.toLowerCase() === candidate))
    const next = clipName ? actions[clipName] : undefined
    if (!next) return
    Object.values(actions).forEach((action) => action?.fadeOut(0.15))
    next.reset().fadeIn(0.15).play()
    return () => { next.fadeOut(0.12) }
  }, [actions, id, names, plan, time])

  useFrame(() => {
    if (!root.current) return
    const base = character?.position ?? position
    root.current.position.set(...base)
    root.current.rotation.y = character?.actions.reduce((angle, action) => {
      if (action.type === 'turn' && time >= action.start) return action.direction ?? angle
      return angle
    }, id === 'teacher' ? Math.PI : 0) ?? (id === 'teacher' ? Math.PI : 0)

    const walk = character?.actions.find((action) => action.type === 'walk' && action.targetPosition && time >= action.start && time <= action.start + action.duration)
    if (walk?.targetPosition) {
      const progress = THREE.MathUtils.clamp((time - walk.start) / Math.max(walk.duration, 0.01), 0, 1)
      const from = new THREE.Vector3(...base)
      const to = new THREE.Vector3(...walk.targetPosition)
      root.current.position.copy(from.lerp(to, progress))
      root.current.rotation.y = Math.atan2(to.x - from.x, to.z - from.z)
    }
  })

  return <group ref={root}><primitive object={model} /></group>
}

function BlenderRoom() {
  const gltf = useGLTF('/models/lesson-companion/classroom.glb')
  return <primitive object={gltf.scene} />
}

export function BlenderClassroom({ plan, playing, currentTime, onTimeUpdate }: Props) {
  const elapsed = useRef(currentTime)
  const lastReported = useRef(currentTime)

  useEffect(() => {
    elapsed.current = currentTime
    lastReported.current = currentTime
  }, [currentTime, plan])

  useFrame((_, delta) => {
    if (!playing || !plan) return
    elapsed.current = Math.min(elapsed.current + delta, plan.duration)
    if (elapsed.current - lastReported.current >= 0.08 || elapsed.current >= plan.duration) {
      lastReported.current = elapsed.current
      onTimeUpdate(elapsed.current)
    }
  })

  return (
    <>
      <color attach="background" args={['#dcecf3']} />
      <fog attach="fog" args={['#dcecf3', 18, 34]} />
      <hemisphereLight args={['#fff8eb', '#8b9a9d', 1.2]} />
      <directionalLight position={[-5, 9, 5]} intensity={2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <BlenderRoom />
      <RiggedCharacter id="teacher" modelPath="/models/lesson-companion/teacher.glb" position={TEACHER_HOME} plan={plan} time={elapsed.current} />
      {SEATS.map((position, index) => {
        const id = `student-${index + 1}`
        return <RiggedCharacter key={id} id={id} modelPath={`/models/lesson-companion/${id}.glb`} position={position} plan={plan} time={elapsed.current} />
      })}
      {plan?.boardContent && <Text position={BOARD_POSITION} color="#fffdf0" fontSize={0.2} maxWidth={4.8} textAlign="center" anchorX="center" anchorY="middle">{plan.boardContent.slice(0, 260)}</Text>}
      <OrbitControlsPlaceholder />
    </>
  )
}

function OrbitControlsPlaceholder() {
  return null
}
