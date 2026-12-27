
'use client'

import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Clone,
  ContactShadows,
  Text,
  OrbitControls,
  useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'

type Position = [number, number, number]

type ActionType =
  | 'walk'
  | 'turn'
  | 'jump'
  | 'wave'
  | 'reach'
  | 'lower_head'
  | 'idle'

type Character = {
  id: 'teacher' | 'student' | `student-${number}`
  position: Position
  actions: {
    type: ActionType
    start: number
    duration: number
    targetPosition?: Position
    direction?: number
  }[]
}

type SceneObject = {
  type: string
  position: Position
  scale?: number
  color?: string
}

export type ScenePlan = {
  title: string
  duration: number
  environment: 'classroom'
  characters: Character[]
  objects: SceneObject[]
  boardContent?: string
  instructions?: string
}

const TEACHER_DEFAULT: Position = [0, 0, -1.5]
const STUDENT_DEFAULT: Position = [0, 0, 1.5]

const TEACHER_ROTATION = Math.PI

function clamp01(value: number) {
  return THREE.MathUtils.clamp(value, 0, 1)
}

function smooth(value: number) {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

function getCharacterPose(
  character: Character | undefined,
  defaultPosition: Position,
  time: number,
  baseRotation: number
) {
  const position = new THREE.Vector3(
    ...(character?.position ?? defaultPosition)
  )

  let rotationY = baseRotation
  let rotationX = 0
  let rotationZ = 0
  let extraY = 0

  if (!character) {
    return {
      position,
      rotationY,
      rotationX,
      rotationZ,
      extraY,
    }
  }

  const actions = [...character.actions].sort(
    (a, b) => a.start - b.start
  )

  for (const action of actions) {
    const start = action.start
    const end = start + action.duration
    const progress = clamp01((time - start) / action.duration)
    const active = time >= start && time <= end
    const completed = time > end

    if (action.type === 'walk' && action.targetPosition) {
      const target = new THREE.Vector3(
        ...action.targetPosition
      )

      const walkStart = new THREE.Vector3(
        ...(character.position ?? defaultPosition)
      )

      for (const previous of actions) {
        if (
          previous === action ||
          previous.start >= action.start
        ) {
          break
        }

        if (
          previous.type === 'walk' &&
          previous.targetPosition &&
          time >= previous.start + previous.duration
        ) {
          walkStart.set(...previous.targetPosition)
        }
      }

      if (time >= start) {
        position.copy(
          walkStart.clone().lerp(target, smooth(progress))
        )
      }

      if (active) {
        const dx = target.x - walkStart.x
        const dz = target.z - walkStart.z

        if (Math.abs(dx) + Math.abs(dz) > 0.001) {
          rotationY = Math.atan2(dx, dz)
        }

        extraY += Math.abs(Math.sin(progress * Math.PI * 4)) * 0.035
      } else if (completed) {
        position.copy(target)
      }
    }

    if (action.type === 'turn' && action.direction !== undefined) {
      if (time >= start) {
        const turnProgress = smooth(progress)

        rotationY = THREE.MathUtils.lerp(
          baseRotation,
          action.direction,
          turnProgress
        )

        if (completed) {
          rotationY = action.direction
        }
      }
    }

    if (active) {
      if (action.type === 'jump') {
        extraY += Math.sin(progress * Math.PI) * 0.65
      }

      if (action.type === 'wave') {
        // حركة ترحيب تقريبية بالجسم إلى أن تتم إضافة Rig.
        rotationZ += Math.sin(progress * Math.PI * 4) * 0.09
        rotationY += Math.sin(progress * Math.PI * 2) * 0.12
      }

      if (action.type === 'reach') {
        rotationX += Math.sin(progress * Math.PI) * 0.16
        position.z -= Math.sin(progress * Math.PI) * 0.12
      }

      if (action.type === 'lower_head') {
        rotationX += Math.sin(progress * Math.PI) * 0.12
      }

      if (action.type === 'idle') {
        extraY += Math.sin(time * 2) * 0.015
        rotationZ += Math.sin(time * 1.5) * 0.012
      }
    }
  }

  return {
    position,
    rotationY,
    rotationX,
    rotationZ,
    extraY,
  }
}

// ============================================
// CLASSROOM
// ============================================

function ClassroomAsset() {
  const classroom = useGLTF('/classroom.glb')

  return <Clone object={classroom.scene} />
}

// ============================================
// TEACHER
// ============================================

function TeacherCharacter({
  plan,
  time,
}: {
  plan: ScenePlan | null
  time: number
}) {
  const teacher = useGLTF('/teacher_joe.glb')
  const root = useRef<THREE.Group>(null)

  useFrame(() => {
    if (!root.current) return

    const character = plan?.characters.find(
      (item) => item.id === 'teacher'
    )

    const pose = getCharacterPose(
      character,
      TEACHER_DEFAULT,
      time,
      TEACHER_ROTATION
    )

    root.current.position.set(
      pose.position.x,
      pose.position.y + pose.extraY,
      pose.position.z
    )

    root.current.rotation.set(
      pose.rotationX,
      pose.rotationY,
      pose.rotationZ
    )
  })

  return (
    <group
      ref={root}
      position={TEACHER_DEFAULT}
      rotation={[0, TEACHER_ROTATION, 0]}
    >
      <Clone object={teacher.scene} />
    </group>
  )
}

// ============================================
// STUDENT
// ============================================

function StudentCharacter({
  plan,
  time,
  characterId,
  defaultPosition,
}: {
  plan: ScenePlan | null
  time: number
  characterId: string
  defaultPosition: Position
}) {
  const student = useGLTF(
    '/stylized_anime_japanese_high_school_boy_10.glb'
  )

  const root = useRef<THREE.Group>(null)

  useFrame(() => {
    if (!root.current) return

    const character = plan?.characters.find(
      (item) => item.id === characterId
    )

    const pose = getCharacterPose(
      character,
      defaultPosition,
      time,
      0
    )

    root.current.position.set(
      pose.position.x,
      pose.position.y + pose.extraY,
      pose.position.z
    )

    root.current.rotation.set(
      pose.rotationX,
      pose.rotationY,
      pose.rotationZ
    )
  })

  return (
    <group ref={root} position={defaultPosition}>
      <Clone object={student.scene} />
    </group>
  )
}

// ============================================
// EDUCATIONAL OBJECTS
// ============================================

function EducationalObject({
  item,
}: {
  item: SceneObject
}) {
  const group = useRef<THREE.Group>(null)

  const color = item.color ?? '#60a5fa'
  const scale = item.scale ?? 1

  useFrame((state) => {
    if (!group.current) return

    group.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.7) * 0.035

    group.current.position.y =
      item.position[1] +
      Math.sin(state.clock.elapsedTime * 1.2) * 0.025
  })

  const material = (
    <meshStandardMaterial
      color={color}
      roughness={0.65}
      metalness={0.05}
    />
  )

  let model = null

  switch (item.type) {
    case 'ball':
      model = (
        <mesh>
          <sphereGeometry args={[0.45, 24, 24]} />
          {material}
        </mesh>
      )
      break

    case 'planet':
      model = (
        <group>
          <mesh>
            <sphereGeometry args={[0.55, 32, 32]} />
            {material}
          </mesh>
          <mesh rotation={[Math.PI / 2.5, 0, 0]}>
            <torusGeometry args={[0.8, 0.07, 8, 48]} />
            <meshStandardMaterial color="#eab308" />
          </mesh>
        </group>
      )
      break

    case 'star':
      model = (
        <mesh>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial
            color={item.color ?? '#facc15'}
            emissive={item.color ?? '#facc15'}
            emissiveIntensity={0.25}
          />
        </mesh>
      )
      break

    case 'rock':
      model = (
        <mesh rotation={[0.2, 0.3, 0.1]}>
          <dodecahedronGeometry args={[0.45, 0]} />
          {material}
        </mesh>
      )
      break

    case 'plant':
      model = (
        <group>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.2, 0.28, 0.5, 12]} />
            <meshStandardMaterial color="#a16207" />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        </group>
      )
      break

    case 'book':
      model = (
        <group>
          <mesh>
            <boxGeometry args={[0.65, 0.12, 0.85]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[0.6, 0.015, 0.78]} />
            <meshStandardMaterial color="#fff7ed" />
          </mesh>
        </group>
      )
      break

    case 'microscope':
      model = (
        <group>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.7, 12]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[0.15, 0.65, 0]}>
            <boxGeometry args={[0.35, 0.12, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.55, 0.12, 0.45]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      )
      break

    case 'rocket':
      model = (
        <group rotation={[0, 0, -Math.PI / 2]}>
          <mesh>
            <coneGeometry args={[0.25, 0.9, 16]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.25, 16]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>
      )
      break

    case 'atom':
    case 'molecule':
      model = (
        <group>
          <mesh>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          {[0, 1, 2].map((index) => (
            <mesh
              key={index}
              rotation={[
                index * 0.8,
                index * 1.1,
                index * 0.5,
              ]}
            >
              <torusGeometry args={[0.55, 0.025, 8, 32]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          ))}
        </group>
      )
      break

    case 'cloud':
      model = (
        <group>
          {[
            [-0.25, 0, 0],
            [0, 0.15, 0],
            [0.25, 0, 0],
          ].map((position, index) => (
            <mesh
              key={index}
              position={position as Position}
            >
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
          ))}
        </group>
      )
      break

    case 'chair':
      model = (
        <group>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.7, 0.12, 0.7]} />
            {material}
          </mesh>
          <mesh position={[0, 0.85, -0.28]}>
            <boxGeometry args={[0.7, 0.75, 0.12]} />
            {material}
          </mesh>
        </group>
      )
      break

    case 'table':
    case 'board':
      model = (
        <mesh>
          <boxGeometry
            args={
              item.type === 'board'
                ? [1.8, 1.1, 0.08]
                : [1.3, 0.12, 0.9]
            }
          />
          <meshStandardMaterial
            color={
              item.type === 'board'
                ? '#166534'
                : '#a16207'
            }
          />
        </mesh>
      )
      break

    case 'number':
    case 'shape':
      model = (
        <mesh>
          <torusGeometry args={[0.4, 0.12, 8, 24]} />
          {material}
        </mesh>
      )
      break

    default:
      model = (
        <mesh>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          {material}
        </mesh>
      )
  }

  return (
    <group
      ref={group}
      position={item.position}
      scale={scale}
    >
      {model}
    </group>
  )
}

// ============================================
// CAMERA
// ============================================

function CameraDirector({
  controls,
  plan,
  time,
}: {
  controls: React.RefObject<any>
  plan: ScenePlan | null
  time: number
}) {
  const cameraPosition = useRef(
    new THREE.Vector3(0, 4.5, 9)
  )

  const cameraTarget = useRef(
    new THREE.Vector3(0, 1, 0)
  )

  useFrame((state, delta) => {
    const camera = state.camera

    const teacher = plan?.characters.find(
      (item) => item.id === 'teacher'
    )

    const teacherPose = getCharacterPose(
      teacher,
      TEACHER_DEFAULT,
      time,
      TEACHER_ROTATION
    )

    const activeTeacherAction = teacher?.actions.find(
      (action) =>
        time >= action.start &&
        time <= action.start + action.duration
    )

    const isCloseShot =
      activeTeacherAction?.type === 'reach' ||
      activeTeacherAction?.type === 'wave'

    const desiredPosition = isCloseShot
      ? new THREE.Vector3(
          teacherPose.position.x + 2.8,
          2.8,
          teacherPose.position.z + 4.5
        )
      : new THREE.Vector3(
          teacherPose.position.x + 1.5,
          4.2,
          teacherPose.position.z + 8
        )

    const desiredTarget = new THREE.Vector3(
      teacherPose.position.x,
      1.2,
      teacherPose.position.z
    )

    const alpha = 1 - Math.exp(-2.5 * delta)

    cameraPosition.current.lerp(
      desiredPosition,
      alpha
    )

    cameraTarget.current.lerp(
      desiredTarget,
      alpha
    )

    camera.position.copy(cameraPosition.current)

    if (controls.current) {
      controls.current.target.copy(
        cameraTarget.current
      )
      controls.current.update()
    } else {
      camera.lookAt(cameraTarget.current)
    }
  })

  return null
}

// ============================================
// MAIN SCENE
// ============================================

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
  const elapsed = useRef(currentTime)
  const lastReported = useRef(currentTime)
  const controls = useRef<any>(null)

  useEffect(() => {
    elapsed.current = currentTime
    lastReported.current = currentTime
  }, [currentTime, plan])

  useFrame((_, delta) => {
    if (!playing || !plan) return

    elapsed.current = Math.min(
      elapsed.current + delta,
      plan.duration
    )

    if (
      elapsed.current - lastReported.current >= 0.08 ||
      elapsed.current >= plan.duration
    ) {
      lastReported.current = elapsed.current
      onTimeUpdate(elapsed.current)
    }
  })

  const time = elapsed.current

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
        <ClassroomAsset />
      </Suspense>

      <Suspense fallback={null}>
        <TeacherCharacter plan={plan} time={time} />
      </Suspense>

      <Suspense fallback={null}>
        {Array.from({ length: 6 }, (_, index) => {
          const x = (index % 3 - 1) * 2.1
          const z = 1.5 + Math.floor(index / 3) * 1.35
          return (
            <StudentCharacter
              key={`student-${index + 1}`}
              plan={plan}
              time={time}
              characterId={`student-${index + 1}`}
              defaultPosition={[x, 0, z]}
            />
          )
        })}
      </Suspense>

      {plan?.boardContent ? (
        <group position={[0, 2.25, -3.2]}>
          <mesh>
            <planeGeometry args={[3.6, 1.35]} />
            <meshStandardMaterial color="#123d32" />
          </mesh>
          <Text
            color="white"
            fontSize={0.16}
            maxWidth={3.2}
            lineHeight={1.35}
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            position={[0, 0, 0.025]}
          >
            {plan.boardContent.slice(0, 260)}
          </Text>
        </group>
      ) : null}

      {plan?.objects.map((item, index) => (
        <EducationalObject
          key={`${item.type}-${index}`}
          item={item}
        />
      ))}

      <ContactShadows
        position={[0, -0.025, 0]}
        opacity={0.35}
        scale={18}
        blur={2.5}
        far={5}
      />

      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 1, 0]}
        minDistance={2}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.05}
        enableDamping
        dampingFactor={0.08}
      />

      <CameraDirector
        controls={controls}
        plan={plan}
        time={time}
      />
    </>
  )
}

// ============================================
// EXPORTED COMPONENT
// ============================================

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

// ============================================
// PRELOAD MODELS
// ============================================

useGLTF.preload('/classroom.glb')
useGLTF.preload('/teacher_joe.glb')
useGLTF.preload(
  '/stylized_anime_japanese_high_school_boy_10.glb'
)
