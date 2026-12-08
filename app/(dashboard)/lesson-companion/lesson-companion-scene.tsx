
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

const TEACHER_ENTRY_POSITION: [number, number, number] = [
  0,
  0,
  4.5,
]

const STUDENT_MODEL = {
  scale: 1,
  position: [0, 0, 1.5] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
}

const ENTRY_DURATION = 4.5
const GREETING_START = 4.6
const GREETING_END = 7.2
const CAMERA_SCRIPT_END = 12

function smooth(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function lerpPosition(
  a: THREE.Vector3,
  b: THREE.Vector3,
  alpha: number
) {
  return a.clone().lerp(b, alpha)
}

// ============================================
// CLASSROOM MODEL
// ============================================

function ClassroomAsset() {
  const classroom = useGLTF('/classroom.glb')

  return (
    <Clone
      object={classroom.scene}
      position={CLASSROOM_MODEL.position}
      rotation={CLASSROOM_MODEL.rotation}
      scale={CLASSROOM_MODEL.scale}
    />
  )
}

// ============================================
// STUDENT MODEL
// ============================================

function StudentAsset() {
  const student = useGLTF(
    '/stylized_anime_japanese_high_school_boy_10.glb'
  )

  return (
    <Clone
      object={student.scene}
      position={STUDENT_MODEL.position}
      rotation={STUDENT_MODEL.rotation}
      scale={STUDENT_MODEL.scale}
    />
  )
}

// ============================================
// TEACHER MOVEMENT
// ============================================

function TeacherCharacter() {
  const teacher = useGLTF('/teacher_joe.glb')

  const teacherRoot = useRef<THREE.Group>(null)

  useFrame((state) => {
    const root = teacherRoot.current

    if (!root) return

    const time = state.clock.elapsedTime

    // ----------------------------------------
    // 1. Teacher enters the classroom
    // ----------------------------------------

    const entryProgress = smooth(
      time / ENTRY_DURATION
    )

    const startX = TEACHER_ENTRY_POSITION[0]
    const startZ = TEACHER_ENTRY_POSITION[2]

    const endX = TEACHER_MODEL.position[0]
    const endZ = TEACHER_MODEL.position[2]

    const isWalking = time < ENTRY_DURATION

    root.position.x = THREE.MathUtils.lerp(
      startX,
      endX,
      entryProgress
    )

    root.position.z = THREE.MathUtils.lerp(
      startZ,
      endZ,
      entryProgress
    )

    // ----------------------------------------
    // 2. Body movement while walking
    // ----------------------------------------

    const walkingBounce = isWalking
      ? Math.abs(Math.sin(time * 7)) * 0.045
      : 0

    const idleBounce = !isWalking
      ? Math.sin(time * 1.5) * 0.018
      : 0

    root.position.y =
      TEACHER_MODEL.position[1] +
      walkingBounce +
      idleBounce

    // ----------------------------------------
    // 3. Body direction
    // ----------------------------------------

    const greetingActive =
      time >= GREETING_START &&
      time <= GREETING_END

    const greetingTurn = greetingActive
      ? Math.sin(
          smooth(
            (time - GREETING_START) /
              (GREETING_END - GREETING_START)
          ) * Math.PI
        ) * 0.16
      : 0

    const teachingTurn =
      time > GREETING_END
        ? Math.sin(time * 0.8) * 0.045
        : 0

    root.rotation.y =
      TEACHER_MODEL.rotation[1] +
      greetingTurn +
      teachingTurn

    // ----------------------------------------
    // 4. Gentle body movement while teaching
    // ----------------------------------------

    root.rotation.z =
      time > GREETING_END
        ? Math.sin(time * 1.8) * 0.018
        : 0

    // Slight movement while walking
    if (isWalking) {
      root.rotation.x =
        Math.sin(time * 7) * 0.015
    } else {
      root.rotation.x = 0
    }
  })

  return (
    <group
      ref={teacherRoot}
      position={TEACHER_ENTRY_POSITION}
      rotation={TEACHER_MODEL.rotation}
      scale={TEACHER_MODEL.scale}
    >
      <primitive object={teacher.scene} />
    </group>
  )
}

// ============================================
// CINEMATIC CAMERA
// ============================================

function CameraDirector({
  controls,
}: {
  controls: React.RefObject<any>
}) {
  const desiredPosition = useRef(
    new THREE.Vector3(0, 4.5, 10)
  )

  const desiredTarget = useRef(
    new THREE.Vector3(0, 1, 0)
  )

  const currentPosition = useRef(
    new THREE.Vector3(0, 4.5, 10)
  )

  const currentTarget = useRef(
    new THREE.Vector3(0, 1, 0)
  )

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    const camera = state.camera

    // ----------------------------------------
    // After the cinematic sequence, leave
    // the camera under the user's control.
    // ----------------------------------------

    if (time >= CAMERA_SCRIPT_END) return

    const teacherProgress = smooth(
      time / ENTRY_DURATION
    )

    const teacherZ = THREE.MathUtils.lerp(
      TEACHER_ENTRY_POSITION[2],
      TEACHER_MODEL.position[2],
      teacherProgress
    )

    const widePosition = new THREE.Vector3(
      0,
      4.5,
      10
    )

    const wideTarget = new THREE.Vector3(
      0,
      1,
      0
    )

    // ----------------------------------------
    // Shot 1: Wide classroom introduction
    // ----------------------------------------

    const trackingPosition = new THREE.Vector3(
      3.8,
      3.3,
      teacherZ + 5.2
    )

    const trackingTarget = new THREE.Vector3(
      0,
      1.25,
      teacherZ - 0.5
    )

    // ----------------------------------------
    // Shot 2: Follow teacher while entering
    // ----------------------------------------

    let position = trackingPosition
    let target = trackingTarget

    const openingBlend = smooth(time / 0.9)

    if (time < 0.9) {
      position = lerpPosition(
        widePosition,
        trackingPosition,
        openingBlend
      )

      target = lerpPosition(
        wideTarget,
        trackingTarget,
        openingBlend
      )
    }

    // ----------------------------------------
    // Shot 3: Greeting close-up
    // ----------------------------------------

    if (
      time >= ENTRY_DURATION &&
      time < GREETING_END
    ) {
      const greetingBlend = smooth(
        (time - ENTRY_DURATION) /
          (GREETING_END - ENTRY_DURATION)
      )

      const greetingPosition = new THREE.Vector3(
        3.1,
        2.7,
        TEACHER_MODEL.position[2] + 4.1
      )

      const greetingTarget = new THREE.Vector3(
        0,
        1.35,
        TEACHER_MODEL.position[2]
      )

      position = lerpPosition(
        trackingPosition,
        greetingPosition,
        greetingBlend
      )

      target = lerpPosition(
        trackingTarget,
        greetingTarget,
        greetingBlend
      )
    }

    // ----------------------------------------
    // Shot 4: Wide teaching view
    // ----------------------------------------

    if (
      time >= GREETING_END &&
      time < 10
    ) {
      const teachingBlend = smooth(
        (time - GREETING_END) /
          (10 - GREETING_END)
      )

      const teachingPosition = new THREE.Vector3(
        0,
        4.2,
        7.5
      )

      const teachingTarget = new THREE.Vector3(
        0,
        1.2,
        -1
      )

      const greetingPosition = new THREE.Vector3(
        3.1,
        2.7,
        TEACHER_MODEL.position[2] + 4.1
      )

      const greetingTarget = new THREE.Vector3(
        0,
        1.35,
        TEACHER_MODEL.position[2]
      )

      position = lerpPosition(
        greetingPosition,
        teachingPosition,
        teachingBlend
      )

      target = lerpPosition(
        greetingTarget,
        teachingTarget,
        teachingBlend
      )
    }

    // ----------------------------------------
    // Shot 5: Slight side angle
    // ----------------------------------------

    if (time >= 10) {
      const sideBlend = smooth(
        (time - 10) / 2
      )

      const teachingPosition = new THREE.Vector3(
        0,
        4.2,
        7.5
      )

      const teachingTarget = new THREE.Vector3(
        0,
        1.2,
        -1
      )

      const sidePosition = new THREE.Vector3(
        3.5,
        3.5,
        4.5
      )

      const sideTarget = new THREE.Vector3(
        0,
        1.25,
        -1.5
      )

      position = lerpPosition(
        teachingPosition,
        sidePosition,
        sideBlend
      )

      target = lerpPosition(
        teachingTarget,
        sideTarget,
        sideBlend
      )
    }

    desiredPosition.current.copy(position)
    desiredTarget.current.copy(target)

    // Smooth camera movement
    const alpha = 1 - Math.exp(-2.8 * delta)

    currentPosition.current.lerp(
      desiredPosition.current,
      alpha
    )

    currentTarget.current.lerp(
      desiredTarget.current,
      alpha
    )

    camera.position.copy(currentPosition.current)

    if (controls.current) {
      controls.current.target.copy(
        currentTarget.current
      )

      controls.current.update()
    } else {
      camera.lookAt(currentTarget.current)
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
  const animation = useRef<AnimationState>({
    elapsed: currentTime,
    playing,
    plan,
  })

  const lastReported = useRef(0)

  const controls = useRef<any>(null)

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

      if (
        state.elapsed - lastReported.current >= 0.1
      ) {
        lastReported.current = state.elapsed
        onTimeUpdate(state.elapsed)
      }
    }

    state.playing = playing
  })

  return (
    <>
      <color
        attach="background"
        args={['#dceaf5']}
      />

      <fog
        attach="fog"
        args={['#dceaf5', 25, 60]}
      />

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

      {/* Classroom */}
      <Suspense fallback={null}>
        <ClassroomAsset />
      </Suspense>

      {/* Teacher */}
      <Suspense fallback={null}>
        <TeacherCharacter />
      </Suspense>

      {/* Student */}
      <Suspense fallback={null}>
        <StudentAsset />
      </Suspense>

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

      <CameraDirector controls={controls} />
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
