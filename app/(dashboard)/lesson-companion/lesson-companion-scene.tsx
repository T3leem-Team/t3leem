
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

  // نقطة وصول المعلم داخل الصف
  position: [0, 0, -1.5] as [number, number, number],

  rotation: [0, Math.PI, 0] as [number, number, number],
}

// نقطة بداية المعلم قبل الدخول
const TEACHER_ENTRY_POSITION = [0, 0, 4.5] as [
  number,
  number,
  number,
]

const STUDENT_MODEL = {
  scale: 1,
  position: [0, 0, 1.5] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
}

function smooth(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function findTeacherBones(scene: THREE.Object3D) {
  let leftArm: THREE.Bone | null = null
  let rightArm: THREE.Bone | null = null
  let leftLeg: THREE.Bone | null = null
  let rightLeg: THREE.Bone | null = null
  let head: THREE.Bone | null = null

  const boneNames: string[] = []

  scene.traverse((object) => {
    if (!(object instanceof THREE.Bone)) return

    const name = object.name.toLowerCase().replace(/[\s_.-]/g, '')
    boneNames.push(object.name)

    if (
      !leftArm &&
      /leftarm|armleft|arm_l|larm/.test(name) &&
      !/forearm|lowerarm|hand/.test(name)
    ) {
      leftArm = object
    }

    if (
      !rightArm &&
      /rightarm|armright|arm_r|rarm/.test(name) &&
      !/forearm|lowerarm|hand/.test(name)
    ) {
      rightArm = object
    }

    if (
      !leftLeg &&
      /leftupleg|leftleg|legleft|leg_l|lleg/.test(name) &&
      !/foot|toe|lowerleg/.test(name)
    ) {
      leftLeg = object
    }

    if (
      !rightLeg &&
      /rightupleg|rightleg|legright|leg_r|rleg/.test(name) &&
      !/foot|toe|lowerleg/.test(name)
    ) {
      rightLeg = object
    }

    if (!head && name.includes('head')) {
      head = object
    }
  })

  console.log('Teacher GLB bone names:', boneNames)

  console.log('Teacher animation bones:', {
    leftArm: leftArm?.name ?? 'Not found',
    rightArm: rightArm?.name ?? 'Not found',
    leftLeg: leftLeg?.name ?? 'Not found',
    rightLeg: rightLeg?.name ?? 'Not found',
    head: head?.name ?? 'Not found',
  })

  return {
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    head,
  }
}

function ClassroomGLB() {
  const classroom = useGLTF('/classroom.glb')
  const teacher = useGLTF('/teacher_joe.glb')
  const student = useGLTF(
    '/stylized_anime_japanese_high_school_boy_10.glb'
  )

  const teacherRoot = useRef<THREE.Group>(null)

  const bones = useRef<ReturnType<typeof findTeacherBones> | null>(
    null
  )

  const baseRotations = useRef<{
    leftArm: THREE.Euler
    rightArm: THREE.Euler
    leftLeg: THREE.Euler
    rightLeg: THREE.Euler
    head: THREE.Euler
  }>({
    leftArm: new THREE.Euler(),
    rightArm: new THREE.Euler(),
    leftLeg: new THREE.Euler(),
    rightLeg: new THREE.Euler(),
    head: new THREE.Euler(),
  })

  useEffect(() => {
    const found = findTeacherBones(teacher.scene)

    bones.current = found

    if (found.leftArm) {
      baseRotations.current.leftArm.copy(found.leftArm.rotation)
    }

    if (found.rightArm) {
      baseRotations.current.rightArm.copy(found.rightArm.rotation)
    }

    if (found.leftLeg) {
      baseRotations.current.leftLeg.copy(found.leftLeg.rotation)
    }

    if (found.rightLeg) {
      baseRotations.current.rightLeg.copy(found.rightLeg.rotation)
    }

    if (found.head) {
      baseRotations.current.head.copy(found.head.rotation)
    }
  }, [teacher.scene])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    const root = teacherRoot.current
    const found = bones.current

    if (!root) return

    // =====================================
    // 1. دخول المعلم إلى الصف
    // =====================================

    const entryDuration = 4.5
    const entryProgress = smooth(time / entryDuration)

    const startZ = TEACHER_ENTRY_POSITION[2]
    const endZ = TEACHER_MODEL.position[2]

    root.position.x = THREE.MathUtils.lerp(
      TEACHER_ENTRY_POSITION[0],
      TEACHER_MODEL.position[0],
      entryProgress
    )

    root.position.z = THREE.MathUtils.lerp(
      startZ,
      endZ,
      entryProgress
    )

    const isWalking = time < entryDuration

    // حركة خفيفة للجسم أثناء المشي
    root.position.y =
      TEACHER_MODEL.position[1] +
      (isWalking ? Math.abs(Math.sin(time * 7)) * 0.045 : Math.sin(time * 1.5) * 0.018)

    // اتجاه المعلم أثناء دخوله ثم استقراره
    const entryRotation = TEACHER_MODEL.rotation[1]

    const greetingTurn =
      time > 4.5 && time < 5.3
        ? Math.sin(smooth((time - 4.5) / 0.8) * Math.PI) * 0.25
        : 0

    root.rotation.y = entryRotation + greetingTurn

    // =====================================
    // 2. تحريك الذراعين والرجلين والرأس
    // =====================================

    if (!found) return

    const base = baseRotations.current

    // حركة المشي
    const walkCycle = time * 7

    if (found.leftLeg) {
      found.leftLeg.rotation.x =
        base.leftLeg.x +
        (isWalking ? Math.sin(walkCycle) * 0.45 : 0)
    }

    if (found.rightLeg) {
      found.rightLeg.rotation.x =
        base.rightLeg.x +
        (isWalking ? -Math.sin(walkCycle) * 0.45 : 0)
    }

    // حركة الذراعين أثناء المشي
    if (found.leftArm) {
      found.leftArm.rotation.x =
        base.leftArm.x +
        (isWalking ? Math.sin(walkCycle + Math.PI) * 0.25 : 0)
    }

    if (found.rightArm) {
      found.rightArm.rotation.x =
        base.rightArm.x +
        (isWalking ? Math.sin(walkCycle) * 0.25 : 0)
    }

    // =====================================
    // 3. السلام على الطلاب
    // يبدأ بعد الوصول
    // =====================================

    const greetingStart = 4.6
    const greetingEnd = 7.2

    const greetingActive =
      time >= greetingStart && time <= greetingEnd

    if (found.rightArm) {
      if (greetingActive) {
        const waveTime = time - greetingStart

        found.rightArm.rotation.x =
          base.rightArm.x - 0.65

        found.rightArm.rotation.z =
          base.rightArm.z -
          0.9 +
          Math.sin(waveTime * 8) * 0.38
      } else if (time > greetingEnd) {
        // يعود الذراع تدريجياً إلى وضع الشرح
        const teachingMotion = Math.sin(time * 2.2) * 0.16

        found.rightArm.rotation.x =
          THREE.MathUtils.damp(
            found.rightArm.rotation.x,
            base.rightArm.x - 0.2 + teachingMotion,
            4,
            1 / 60
          )

        found.rightArm.rotation.z =
          THREE.MathUtils.damp(
            found.rightArm.rotation.z,
            base.rightArm.z - 0.25,
            4,
            1 / 60
          )
      }
    }

    if (found.leftArm && time > greetingEnd) {
      found.leftArm.rotation.x =
        base.leftArm.x +
        Math.sin(time * 2) * 0.12

      found.leftArm.rotation.z =
        base.leftArm.z + 0.12
    }

    // =====================================
    // 4. حركة الرأس أثناء السلام والشرح
    // =====================================

    if (found.head) {
      const headGreeting =
        greetingActive
          ? Math.sin((time - greetingStart) * 3) * 0.08
          : 0

      found.head.rotation.x =
        base.head.x +
        headGreeting +
        (time > greetingEnd ? Math.sin(time * 1.2) * 0.035 : 0)

      found.head.rotation.y =
        base.head.y +
        Math.sin(time * 0.8) * 0.09
    }
  })

  return (
    <group>
      <Clone
        object={classroom.scene}
        position={CLASSROOM_MODEL.position}
        rotation={CLASSROOM_MODEL.rotation}
        scale={CLASSROOM_MODEL.scale}
      />

      <group
        ref={teacherRoot}
        position={TEACHER_ENTRY_POSITION}
        rotation={TEACHER_MODEL.rotation}
        scale={TEACHER_MODEL.scale}
      >
        <primitive object={teacher.scene} />
      </group>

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
