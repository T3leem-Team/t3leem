'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Text } from '@react-three/drei'
import { BlenderClassroom, BlenderAssetBoundary } from './blender-classroom'
import * as THREE from 'three'

type Position = [number, number, number]
type ActionType = 'walk' | 'turn' | 'jump' | 'wave' | 'reach' | 'lower_head' | 'idle' | 'sit' | 'stand' | 'speak' | 'write' | 'point' | 'raise_hand'
type Character = {
  id: 'teacher' | 'student' | `student-${number}`
  position: Position
  actions: { type: ActionType; start: number; duration: number; targetPosition?: Position; direction?: number }[]
}
type SceneObject = { type: string; position: Position; scale?: number; color?: string }
export type ScenePlan = {
  title: string; duration: number; environment: 'classroom'; characters: Character[]
  objects: SceneObject[]; boardContent?: string; instructions?: string
}

const STUDENT_SEATS: Position[] = [
  [-2.5, 0, 1.55], [0, 0, 1.55], [2.5, 0, 1.55],
  [-2.5, 0, 3.65], [0, 0, 3.65], [2.5, 0, 3.65],
]
const TEACHER_HOME: Position = [0, 0, -2.4]
const BOARD_POSITION: Position = [0, 2.45, -5.25]
const clamp01 = (n: number) => THREE.MathUtils.clamp(n, 0, 1)
const smooth = (n: number) => { const t = clamp01(n); return t * t * (3 - 2 * t) }

function poseAt(character: Character | undefined, fallback: Position, time: number, teacher = false) {
  const base = character?.position ?? fallback
  const position = new THREE.Vector3(...base)
  let standing = teacher
  let rotation = teacher ? Math.PI : 0
  let walk = 0
  let wave = 0
  let reach = 0
  let point = 0
  let hand = 0
  let speaking = 0
  let writing = 0
  let bow = 0
  let jump = 0
  const actions = [...(character?.actions ?? [])].sort((a, b) => a.start - b.start)
  for (const a of actions) {
    const p = smooth((time - a.start) / Math.max(a.duration, 0.01))
    const active = time >= a.start && time <= a.start + a.duration
    const done = time > a.start + a.duration
    if (a.type === 'walk' && a.targetPosition && time >= a.start) {
      const from = new THREE.Vector3(...base)
      for (const prev of actions) {
        if (prev === a || prev.start >= a.start) break
        if (prev.type === 'walk' && prev.targetPosition && time >= prev.start + prev.duration) from.set(...prev.targetPosition)
      }
      const target = new THREE.Vector3(...a.targetPosition)
      position.copy(from.lerp(target, p))
      standing = true
      walk = active ? Math.sin(p * Math.PI * 8) : 0
      rotation = Math.atan2(target.x - from.x, target.z - from.z)
      if (done) position.copy(target)
    }
    if (a.type === 'sit' && time >= a.start) standing = done ? false : !active ? standing : false
    if (a.type === 'stand' && time >= a.start) standing = true
    if (a.type === 'turn' && time >= a.start) rotation = THREE.MathUtils.lerp(rotation, a.direction ?? rotation, p)
    if (active) {
      if (a.type === 'wave') wave = Math.sin(p * Math.PI * 5) * (1 - p * 0.25)
      if (a.type === 'reach') reach = Math.sin(p * Math.PI)
      if (a.type === 'point') point = 1
      if (a.type === 'raise_hand') hand = 1
      if (a.type === 'speak') speaking = 1
      if (a.type === 'write') writing = 1
      if (a.type === 'lower_head') bow = Math.sin(p * Math.PI)
      if (a.type === 'jump') jump = Math.sin(p * Math.PI)
      if (a.type === 'idle') speaking = 0
    }
  }
  return { position, standing, rotation, walk, wave, reach, point, hand, speaking, writing, bow, jump }
}

function RoundedBox({ size, color, radius = 0.08 }: { size: [number, number, number]; color: string; radius?: number }) {
  return <mesh castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.72} /></mesh>
}

function Classroom() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} /><meshStandardMaterial color="#d8c7a8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.3, -6.1]} receiveShadow><boxGeometry args={[13, 6.8, 0.22]} /><meshStandardMaterial color="#f1e8d8" /></mesh>
      <mesh position={[-6.35, 3.2, 0]}><boxGeometry args={[0.22, 6.5, 12]} /><meshStandardMaterial color="#e8dfd1" /></mesh>
      <mesh position={[6.35, 3.2, 0]}><boxGeometry args={[0.22, 6.5, 12]} /><meshStandardMaterial color="#e8dfd1" /></mesh>
      <mesh position={[0, 6.65, 0]}><boxGeometry args={[13, 0.18, 12]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      {[-4.4, -1.5, 1.5, 4.4].map((x) => <group key={x} position={[x, 3.8, -5.94]}>
        <mesh><boxGeometry args={[2.1, 1.8, 0.12]} /><meshStandardMaterial color="#9bc9df" emissive="#4b91b8" emissiveIntensity={0.12} /></mesh>
        <mesh position={[0, 0, 0.08]}><boxGeometry args={[2.22, 0.09, 0.16]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        <mesh position={[0, 0.94, 0.08]}><boxGeometry args={[2.22, 0.09, 0.16]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      </group>)}
      <group position={[0, 2.45, -5.45]}>
        <RoundedBox size={[5.5, 2.15, 0.18]} color="#24594b" radius={0.05} />
        <mesh position={[0, -1.12, 0.03]}><boxGeometry args={[5.7, 0.12, 0.3]} /><meshStandardMaterial color="#bd8c53" /></mesh>
        <mesh position={[0, 0, 0.105]}><planeGeometry args={[5.15, 1.82]} /><meshStandardMaterial color="#1d5144" roughness={1} /></mesh>
      </group>
      {[-2.5, 0, 2.5].map((x, i) => [1.55, 3.65].map((z, j) => <Desk key={i + '-' + j} position={[x, 0, z]} />))}
      <mesh position={[0, 0.08, -3.65]}><boxGeometry args={[2.5, 0.16, 0.9]} /><meshStandardMaterial color="#b9834d" /></mesh>
      <mesh position={[0, 0.55, -3.65]}><boxGeometry args={[0.08, 0.85, 0.08]} /><meshStandardMaterial color="#765033" /></mesh>
      <ContactShadows position={[0, -0.105, 0]} opacity={0.3} scale={17} blur={2.5} far={7} />
    </group>
  )
}

function Desk({ position }: { position: Position }) {
  return <group position={position}>
    <mesh position={[0, 0.92, 0]} castShadow><boxGeometry args={[1.65, 0.13, 0.92]} /><meshStandardMaterial color="#c58d56" roughness={0.7} /></mesh>
    {[-0.68, 0.68].map(x => [-0.34, 0.34].map(z => <mesh key={x + ':' + z} position={[x, 0.44, z]}><boxGeometry args={[0.09, 0.88, 0.09]} /><meshStandardMaterial color="#805a3b" /></mesh>))}
    <mesh position={[0, 0.48, 0.88]}><boxGeometry args={[1.1, 0.08, 0.08]} /><meshStandardMaterial color="#805a3b" /></mesh>
    <mesh position={[0, 0.48, 1.08]}><boxGeometry args={[1.1, 0.08, 0.08]} /><meshStandardMaterial color="#805a3b" /></mesh>
  </group>
}

const skinTones = ['#f0c5a2', '#d9a47d', '#f4d0ad', '#b97955', '#e6b18c', '#c98e6c', '#f1c9a4']
const shirtColors = ['#3976a8', '#c65d4b', '#55946f', '#8b6bb0', '#d49a43', '#4c8e9d', '#b85c83']

function CartoonPerson({ id, plan, time, position, teacher = false }: {
  id: string; plan: ScenePlan | null; time: number; position: Position; teacher?: boolean
}) {
  const root = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const leftArm = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Group>(null)
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)
  const jaw = useRef<THREE.Group>(null)
  const character = plan?.characters.find(c => c.id === id)
  const palette = teacher ? 0 : Math.max(0, Number(id.split('-')[1] ?? 1) - 1) % 6 + 1
  const skin = skinTones[palette]
  const shirt = teacher ? '#315b83' : shirtColors[palette]
  useFrame((state) => {
    if (!root.current) return
    const t = state.clock.elapsedTime
    const p = poseAt(character, position, time, teacher)
    root.current.position.set(p.position.x, p.position.y + p.jump * 0.35 + (p.walk ? Math.abs(p.walk) * 0.035 : 0), p.position.z)
    root.current.rotation.y = p.rotation
    const seated = !p.standing
    if (head.current) {
      head.current.rotation.x = p.bow * 0.22 + Math.sin(t * 1.7 + palette) * 0.018
      head.current.rotation.y = Math.sin(t * 0.8 + palette) * 0.035
    }
    if (leftArm.current) {
      leftArm.current.rotation.x = p.walk ? Math.sin(t * 8 + 1) * 0.42 : p.writing ? -1.12 : p.reach ? -1.2 : 0.04
      leftArm.current.rotation.z = p.hand ? 0.15 : p.point ? 0.2 : 0.08
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = p.wave ? -1.8 : p.walk ? Math.sin(t * 8) * 0.42 : p.writing ? -1.3 : p.reach ? -1.35 : p.point ? -1.55 : p.hand ? -1.85 : 0.04
      rightArm.current.rotation.z = p.wave ? Math.sin(t * 13) * 0.5 : p.point ? -0.35 : p.hand ? -0.12 : -0.08
    }
    if (leftLeg.current) leftLeg.current.rotation.x = seated ? -1.15 : p.walk ? Math.sin(t * 8) * 0.55 : 0
    if (rightLeg.current) rightLeg.current.rotation.x = seated ? -1.15 : p.walk ? Math.sin(t * 8 + Math.PI) * 0.55 : 0
    if (jaw.current) jaw.current.rotation.x = p.speaking ? 0.16 + Math.abs(Math.sin(t * 12 + palette)) * 0.34 : 0
  })
  return <group ref={root} position={position}>
    {/* articulated torso and neck */}
    <mesh position={[0, 1.12, 0]} castShadow><capsuleGeometry args={[teacher ? 0.39 : 0.34, 0.68, 6, 12]} /><meshStandardMaterial color={shirt} roughness={0.8} /></mesh>
    <mesh position={[0, 1.52, 0]}><cylinderGeometry args={[0.12, 0.13, 0.2, 12]} /><meshStandardMaterial color={skin} /></mesh>
    <group ref={head} position={[0, 1.91, 0]}>
      <mesh castShadow><sphereGeometry args={[teacher ? 0.38 : 0.34, 24, 24]} /><meshStandardMaterial color={skin} roughness={0.72} /></mesh>
      <mesh position={[0, 0.2, -0.02]}><sphereGeometry args={[0.35, 20, 16]} /><meshStandardMaterial color={teacher ? '#514033' : palette % 2 ? '#26364b' : '#3a2925'} /></mesh>
      <mesh position={[0, 0.02, 0.292]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.02, 0.33]}><sphereGeometry args={[0.022, 12, 12]} /><meshStandardMaterial color="#263238" /></mesh>
      <mesh position={[0.13, 0.02, 0.292]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0.13, 0.02, 0.33]}><sphereGeometry args={[0.022, 12, 12]} /><meshStandardMaterial color="#263238" /></mesh>
      <group ref={jaw} position={[0.065, -0.14, 0.29]}>
        <mesh><sphereGeometry args={[0.105, 16, 12]} /><meshStandardMaterial color="#7d3437" /></mesh>
      </group>
      <mesh position={[-0.36, -0.02, 0]}><sphereGeometry args={[0.075, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0.36, -0.02, 0]}><sphereGeometry args={[0.075, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
    </group>
    {/* shoulder pivots, upper/lower arm segments */}
    <group ref={leftArm} position={[-0.39, 1.38, 0]}>
      <mesh position={[0, -0.27, 0]} rotation={[0, 0, -0.12]}><capsuleGeometry args={[0.105, 0.43, 5, 10]} /><meshStandardMaterial color={shirt} /></mesh>
      <mesh position={[-0.02, -0.55, 0.02]}><sphereGeometry args={[0.11, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
    </group>
    <group ref={rightArm} position={[0.39, 1.38, 0]}>
      <mesh position={[0, -0.27, 0]} rotation={[0, 0, 0.12]}><capsuleGeometry args={[0.105, 0.43, 5, 10]} /><meshStandardMaterial color={shirt} /></mesh>
      <mesh position={[0.02, -0.55, 0.02]}><sphereGeometry args={[0.11, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
    </group>
    <group ref={leftLeg} position={[-0.19, 0.78, 0]}>
      <mesh position={[0, -0.34, 0]}><capsuleGeometry args={[0.13, 0.5, 5, 10]} /><meshStandardMaterial color={teacher ? '#26384d' : '#334155'} /></mesh>
      <mesh position={[0, -0.68, 0.11]}><boxGeometry args={[0.25, 0.14, 0.42]} /><meshStandardMaterial color="#30343b" /></mesh>
    </group>
    <group ref={rightLeg} position={[0.19, 0.78, 0]}>
      <mesh position={[0, -0.34, 0]}><capsuleGeometry args={[0.13, 0.5, 5, 10]} /><meshStandardMaterial color={teacher ? '#26384d' : '#334155'} /></mesh>
      <mesh position={[0, -0.68, 0.11]}><boxGeometry args={[0.25, 0.14, 0.42]} /><meshStandardMaterial color="#30343b" /></mesh>
    </group>
  </group>
}

function Board({ content }: { content?: string }) {
  return <group position={BOARD_POSITION}>
    <mesh><planeGeometry args={[5.35, 1.85]} /><meshStandardMaterial color="#174b3c" roughness={0.95} /></mesh>
    <mesh position={[0, -0.98, 0]}><boxGeometry args={[5.55, 0.12, 0.12]} /><meshStandardMaterial color="#bd8c53" /></mesh>
    {content ? <Text position={[0, 0, 0.035]} color="#fffdf0" fontSize={0.19} maxWidth={4.95} lineHeight={1.35} textAlign="center" anchorX="center" anchorY="middle">{content.slice(0, 260)}</Text> : <Text position={[0, 0, 0.035]} color="#b9d8c8" fontSize={0.23} anchorX="center" anchorY="middle">SMART CLASSROOM</Text>}
  </group>
}

function Scene({ plan, playing, currentTime, onTimeUpdate }: {
  plan: ScenePlan | null; playing: boolean; currentTime: number; onTimeUpdate: (time: number) => void
}) {
  const elapsed = useRef(currentTime)
  const lastReported = useRef(currentTime)
  const controls = useRef<any>(null)
  useEffect(() => { elapsed.current = currentTime; lastReported.current = currentTime }, [currentTime, plan])
  useFrame((_, delta) => {
    if (!playing || !plan) return
    elapsed.current = Math.min(elapsed.current + delta, plan.duration)
    if (elapsed.current - lastReported.current >= 0.08 || elapsed.current >= plan.duration) {
      lastReported.current = elapsed.current
      onTimeUpdate(elapsed.current)
    }
  })
  const time = elapsed.current
  const students = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    id: `student-${i + 1}`, position: STUDENT_SEATS[i],
  })), [])
  return <>
    <color attach="background" args={['#dcecf3']} />
    <fog attach="fog" args={['#dcecf3', 18, 34]} />
    <hemisphereLight args={['#fff8eb', '#8b9a9d', 1.45]} />
    <ambientLight intensity={0.55} />
    <directionalLight position={[-5, 9, 5]} intensity={2.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <pointLight position={[0, 4.8, -2]} intensity={0.55} color="#fff1d2" />
    <Classroom />
    <Board content={plan?.boardContent} />
    <CartoonPerson id="teacher" teacher plan={plan} time={time} position={TEACHER_HOME} />
    {students.map(s => <CartoonPerson key={s.id} id={s.id} plan={plan} time={time} position={s.position} />)}
    {plan?.objects.map((o, i) => <mesh key={o.type + i} position={o.position} scale={o.scale ?? 1} castShadow>
      <icosahedronGeometry args={[0.35, 1]} /><meshStandardMaterial color={o.color ?? '#f5b942'} roughness={0.5} />
    </mesh>)}
    <OrbitControls ref={controls} makeDefault target={[0, 1.25, 0]} minDistance={7} maxDistance={18} maxPolarAngle={Math.PI / 2.05} enableDamping dampingFactor={0.08} />
  </>
}

export default function LessonCompanionScene({ playing, plan = null, currentTime = 0, onTimeUpdate }: {
  playing: boolean; plan?: ScenePlan | null; currentTime?: number; onTimeUpdate: (time: number) => void
}) {
  return <div className="h-full w-full overflow-hidden rounded-2xl">
    <Canvas shadows dpr={[1, 1.6]} camera={{ position: [0, 7.5, 12], fov: 42 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}>
      <BlenderAssetBoundary fallback={<Scene plan={plan} playing={playing} currentTime={currentTime} onTimeUpdate={onTimeUpdate} />}>
        <Suspense fallback={<Scene plan={plan} playing={playing} currentTime={currentTime} onTimeUpdate={onTimeUpdate} />}>
          <BlenderClassroom plan={plan} playing={playing} currentTime={currentTime} onTimeUpdate={onTimeUpdate} />
        </Suspense>
      </BlenderAssetBoundary>
    </Canvas>
  </div>
}
