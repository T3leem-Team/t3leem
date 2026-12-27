'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Text } from '@react-three/drei'
import * as THREE from 'three'

type Vec3 = [number, number, number]
type HomeAction = { type: 'sleep' | 'wake' | 'walk' | 'brush_teeth' | 'wash_face' | 'eat' | 'idle'; start: number; duration: number; targetPosition?: Vec3 }
export type HomeScenePlan = { title: string; duration: number; environment: 'home'; character: { id: 'boy'; position: Vec3; actions: HomeAction[] }; objects: { type: string; position: Vec3 }[] }

function Furniture({ position, size, color, radius = 0.05 }: { position: Vec3; size: Vec3; color: string; radius?: number }) {
  return <mesh position={position} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.78} /></mesh>
}
function RoomShell() {
  return <group>
    <Furniture position={[0,-0.12,0]} size={[25,0.2,10]} color="#d9c6a6" />
    <Furniture position={[0,2.5,-5]} size={[25,5,0.18]} color="#f7ead8" />
    <Furniture position={[-12.5,2.5,0]} size={[0.18,5,10]} color="#f1e3d1" />
    <Furniture position={[12.5,2.5,0]} size={[0.18,5,10]} color="#f1e3d1" />
    {[-4.2,4.2].map((x)=><group key={x}><Furniture position={[x,2.5,-2.9]} size={[0.14,5,4.2]} color="#d6b995" /><Furniture position={[x,2.5,3.2]} size={[0.14,5,3.6]} color="#d6b995" /><Furniture position={[x,4.75,0.4]} size={[0.14,0.5,1.8]} color="#d6b995" /></group>)}
    <Furniture position={[-8.3,0.025,0]} size={[8.2,0.06,9.8]} color="#d7b88e" />
    <Furniture position={[0,0.025,0]} size={[8.2,0.06,9.8]} color="#dce8e5" />
    <Furniture position={[8.3,0.025,0]} size={[8.2,0.06,9.8]} color="#c9a77e" />
    <Text position={[-8.3,4.55,-4.85]} fontSize={0.42} color="#805b43" anchorX="center">غرفة النوم</Text>
    <Text position={[0,4.55,-4.85]} fontSize={0.42} color="#477b83" anchorX="center">الحمام</Text>
    <Text position={[8.3,4.55,-4.85]} fontSize={0.42} color="#805b43" anchorX="center">المطبخ</Text>
    {/* Bedroom */}
    <Furniture position={[-9.3,0.65,-1.4]} size={[4.2,0.55,2.8]} color="#8a5b43" />
    <Furniture position={[-9.3,1.05,-1.4]} size={[4.05,0.28,2.65]} color="#8fb5d8" />
    <Furniture position={[-10.6,1.32,-2.1]} size={[1.15,0.22,0.85]} color="#fff4e5" />
    <Furniture position={[-6.4,0.55,-3.2]} size={[1.1,1.1,0.9]} color="#b78b62" />
    <Furniture position={[-6.4,1.15,-3.2]} size={[0.72,0.08,0.55]} color="#f4d16c" />
    {/* Bathroom */}
    <Furniture position={[-1.2,0.55,-3.1]} size={[1.8,1.05,0.8]} color="#f8fbfa" />
    <Furniture position={[-1.2,1.15,-3.1]} size={[1.9,0.12,0.9]} color="#8dcbd0" />
    <Furniture position={[2.4,0.55,-3.3]} size={[1.1,1.1,1.1]} color="#e8f2f1" />
    <Furniture position={[2.4,1.2,-3.3]} size={[1.2,0.12,1.2]} color="#a5d7d8" />
    <Furniture position={[0,2.1,-4.7]} size={[2.8,1.5,0.08]} color="#b8d8d6" />
    {/* Kitchen */}
    <Furniture position={[7.2,0.65,-3.5]} size={[5.4,1.25,1.05]} color="#f5f0e7" />
    <Furniture position={[7.2,1.35,-3.5]} size={[5.5,0.12,1.12]} color="#6b8790" />
    <Furniture position={[10.3,1.25,-3.5]} size={[1.1,0.16,0.9]} color="#343f48" />
    <Furniture position={[5.7,1.5,-4.2]} size={[1.1,1.4,0.75]} color="#e4a45e" />
    <Furniture position={[8.2,0.55,2.2]} size={[2.8,0.18,1.5]} color="#8c5d3f" />
    {[-0.9,0.9].flatMap(x=>[-0.45,0.45].map(z=><Furniture key={x+':'+z} position={[8.2+x,0.28,2.2+z]} size={[0.12,0.55,0.12]} color="#79543c"/>))}
    <ContactShadows position={[0,-0.08,0]} opacity={0.28} scale={26} blur={2.5} far={10}/>
  </group>
}
function Boy({ plan, time }: { plan: HomeScenePlan | null; time: number }) {
  const root=useRef<THREE.Group>(null), head=useRef<THREE.Group>(null), armL=useRef<THREE.Group>(null), armR=useRef<THREE.Group>(null), legL=useRef<THREE.Group>(null), legR=useRef<THREE.Group>(null), jaw=useRef<THREE.Group>(null)
  const skin='#e8b18a', hair='#493126', shirt='#2878b8', shirtDark='#185b91', trousers='#294d7d', shoe='#f7f3e9'
  useFrame(({clock})=>{
    if(!root.current) return
    const actions=[...(plan?.character.actions??[])].sort((a,b)=>a.start-b.start)
    let pos=new THREE.Vector3(...(plan?.character.position??[-9.3,0,-1.4] as Vec3)), walk=0, facing=0, sleeping=false, brushing=false, washing=false, eating=false, waking=0
    for(const a of actions){
      const p=THREE.MathUtils.clamp((time-a.start)/Math.max(a.duration,.01),0,1)
      if(a.type==='walk' && a.targetPosition && time>=a.start){
        const from=new THREE.Vector3(...(plan?.character.position??[-9.3,0,-1.4] as Vec3))
        for(const prev of actions){if(prev===a||prev.start>=a.start)break;if(prev.type==='walk'&&prev.targetPosition&&time>=prev.start+prev.duration)from.set(...prev.targetPosition)}
        const to=new THREE.Vector3(...a.targetPosition), dx=to.x-from.x, dz=to.z-from.z
        if(Math.hypot(dx,dz)>.05)facing=Math.atan2(dx,dz)
        pos.copy(from.lerp(to,p)); walk=time<a.start+a.duration?Math.sin(p*Math.PI*8):0
      }
      if(a.type==='sleep'&&time>=a.start&&time<a.start+a.duration)sleeping=true
      if(a.type==='wake'&&time>=a.start&&time<a.start+a.duration)waking=Math.sin(p*Math.PI)
      if(a.type==='brush_teeth'&&time>=a.start&&time<a.start+a.duration)brushing=true
      if(a.type==='wash_face'&&time>=a.start&&time<a.start+a.duration)washing=true
      if(a.type==='eat'&&time>=a.start&&time<a.start+a.duration)eating=true
    }
    root.current.position.set(pos.x,sleeping?1.12:pos.y,pos.z)
    root.current.rotation.set(0,sleeping?0:facing,sleeping?Math.PI/2:0)
    const t=clock.elapsedTime
    if(head.current){head.current.rotation.x=sleeping?-.62:washing?-.42:waking*.13+Math.sin(t*1.5)*.018;head.current.rotation.z=sleeping?-.1:0}
    if(armL.current)armL.current.rotation.x=brushing?-1.65:washing?-1.2:eating?-1.05:walk?Math.sin(t*8)*.42:.02
    if(armR.current)armR.current.rotation.x=brushing?-1.55:washing?-1.25:eating?-1.2:walk?Math.sin(t*8+Math.PI)*.42:.02
    if(armL.current)armL.current.rotation.z=brushing?-.3:washing?-.18:0.08
    if(armR.current)armR.current.rotation.z=brushing?.3:washing?.18:-.08
    if(legL.current)legL.current.rotation.x=sleeping?-.78:walk?Math.sin(t*8)*.58:0
    if(legR.current)legR.current.rotation.x=sleeping?-.78:walk?Math.sin(t*8+Math.PI)*.58:0
    if(jaw.current)jaw.current.scale.y=eating?.7+Math.abs(Math.sin(t*5))*.8:1
  })
  const orb=(position:Vec3,scale:Vec3,color:string)=> <mesh position={position} scale={scale} castShadow><sphereGeometry args={[1,24,18]}/><meshStandardMaterial color={color} roughness={.72}/></mesh>
  return <group ref={root} position={[-9.3,0,-1.4]}>
    {/* Rounded trainers and articulated legs */}
    <group ref={legL} position={[-.19,.78,0]}>
      <mesh position={[0,-.31,0]}><capsuleGeometry args={[.145,.53,7,14]}/><meshStandardMaterial color={trousers}/></mesh>
      {orb([0,-.63,.13],[.18,.105,.29],shoe)}
      <mesh position={[0,-.69,.2]}><boxGeometry args={[.22,.035,.22]}/><meshStandardMaterial color='#d8e1e7'/></mesh>
    </group>
    <group ref={legR} position={[.19,.78,0]}>
      <mesh position={[0,-.31,0]}><capsuleGeometry args={[.145,.53,7,14]}/><meshStandardMaterial color={trousers}/></mesh>
      {orb([0,-.63,.13],[.18,.105,.29],shoe)}
      <mesh position={[0,-.69,.2]}><boxGeometry args={[.22,.035,.22]}/><meshStandardMaterial color='#d8e1e7'/></mesh>
    </group>
    {/* Child-sized hoodie torso */}
    <mesh position={[0,1.18,0]} castShadow><capsuleGeometry args={[.39,.66,8,18]}/><meshStandardMaterial color={shirt} roughness={.82}/></mesh>
    <mesh position={[0,1.52,.025]}><torusGeometry args={[.19,.035,10,24]}/><meshStandardMaterial color={shirtDark}/></mesh>
    <mesh position={[0,1.12,.355]}><boxGeometry args={[.075,.3,.025]}/><meshStandardMaterial color='#d7e9f4'/></mesh>
    <mesh position={[-.13,.96,.33]}><sphereGeometry args={[.045,12,10]}/><meshStandardMaterial color='#f3cf68'/></mesh>
    <mesh position={[.13,.96,.33]}><sphereGeometry args={[.045,12,10]}/><meshStandardMaterial color='#f3cf68'/></mesh>
    {/* Neck */}
    <mesh position={[0,1.67,0]}><cylinderGeometry args={[.13,.15,.22,20]}/><meshStandardMaterial color={skin}/></mesh>
    {/* Face, hair and expressions */}
    <group ref={head} position={[0,2.04,.015]}>
      {orb([0,0,0],[.43,.48,.39],skin)}
      {orb([-.43,-.035,0],[.09,.13,.1],skin)}
      {orb([.43,-.035,0],[.09,.13,.1],skin)}
      {/* swept hair cap and separate soft locks */}
      {orb([0,.29,-.045],[.43,.25,.39],hair)}
      {orb([-.27,.18,.22],[.18,.18,.2],hair)}
      {orb([-.08,.31,.29],[.19,.17,.15],hair)}
      {orb([.13,.28,.28],[.17,.15,.14],hair)}
      {orb([.31,.18,.2],[.14,.16,.16],hair)}
      {/* ears */}
      {orb([-.425,-.04,.005],[.07,.105,.075],'#d99776')}
      {orb([.425,-.04,.005],[.07,.105,.075],'#d99776')}
      {/* eyes with irises and highlights */}
      {orb([-.16,.035,.345],[.092,.112,.045],'#fffdf8')}
      {orb([.16,.035,.345],[.092,.112,.045],'#fffdf8')}
      {orb([-.145,.025,.385],[.047,.065,.025],'#65422e')}
      {orb([.175,.025,.385],[.047,.065,.025],'#65422e')}
      {orb([-.132,.045,.405],[.018,.025,.012],'#20252b')}
      {orb([.188,.045,.405],[.018,.025,.012],'#20252b')}
      {orb([-.16,.085,.408],[.022,.022,.012],'#ffffff')}
      {orb([.16,.085,.408],[.022,.022,.012],'#ffffff')}
      {/* eyebrows, nose and smile */}
      <mesh position={[-.16,.17,.35]} rotation={[0,0,-.12]}><capsuleGeometry args={[.022,.11,4,8]}/><meshStandardMaterial color={hair}/></mesh>
      <mesh position={[.16,.17,.35]} rotation={[0,0,.12]}><capsuleGeometry args={[.022,.11,4,8]}/><meshStandardMaterial color={hair}/></mesh>
      {orb([0,-.07,.405],[.055,.045,.05],'#d99575')}
      <group ref={jaw} position={[0,-.205,.355]}>
        <mesh><sphereGeometry args={[.085,16,12]}/><meshStandardMaterial color='#963f48'/></mesh>
      </group>
      {orb([-.27,-.13,.3],[.075,.04,.018],'#e99583')}
      {orb([.27,-.13,.3],[.075,.04,.018],'#e99583')}
    </group>
    {/* Sleeves, elbows and hands */}
    <group ref={armL} position={[-.39,1.43,0]}>
      <mesh position={[0,-.25,0]}><capsuleGeometry args={[.12,.42,7,12]}/><meshStandardMaterial color={shirt}/></mesh>
      <mesh position={[0,-.49,.015]}><sphereGeometry args={[.105,16,12]}/><meshStandardMaterial color={skin}/></mesh>
      {orb([-.035,-.53,.09],[.035,.065,.035],skin)}
    </group>
    <group ref={armR} position={[.39,1.43,0]}>
      <mesh position={[0,-.25,0]}><capsuleGeometry args={[.12,.42,7,12]}/><meshStandardMaterial color={shirt}/></mesh>
      <mesh position={[0,-.49,.015]}><sphereGeometry args={[.105,16,12]}/><meshStandardMaterial color={skin}/></mesh>
      {orb([.035,-.53,.09],[.035,.065,.035],skin)}
    </group>
  </group>
}
function Timeline({ plan, playing, currentTime, onTimeUpdate }: {plan:HomeScenePlan|null;playing:boolean;currentTime:number;onTimeUpdate:(t:number)=>void}) {
  const elapsed=useRef(currentTime), reported=useRef(currentTime)
  const [renderTime,setRenderTime]=useState(currentTime)
  useEffect(()=>{elapsed.current=currentTime;reported.current=currentTime;setRenderTime(currentTime)},[currentTime,plan])
  useFrame((_,delta)=>{
    if(!playing||!plan)return
    elapsed.current=Math.min(plan.duration,elapsed.current+delta)
    if(elapsed.current-reported.current>.08||elapsed.current>=plan.duration){
      reported.current=elapsed.current
      setRenderTime(elapsed.current)
      onTimeUpdate(elapsed.current)
    }
  })
  return <Boy plan={plan} time={renderTime}/>
}
export default function HomeScene({playing,plan,currentTime,onTimeUpdate}:{playing:boolean;plan:HomeScenePlan|null;currentTime:number;onTimeUpdate:(t:number)=>void}) {
  const canvasRef=useRef<HTMLCanvasElement|null>(null)
  const recorderRef=useRef<MediaRecorder|null>(null)
  const chunksRef=useRef<Blob[]>([])
  const [recording,setRecording]=useState(false)
  const [recordError,setRecordError]=useState('')
  const startRecording=()=>{
    const canvas=canvasRef.current
    if(!canvas||!plan||typeof MediaRecorder==='undefined'||!canvas.captureStream){setRecordError('تسجيل الفيديو غير مدعوم في هذا المتصفح.');return}
    try{
      const stream=canvas.captureStream(30)
      const mimeType=['video/mp4;codecs=h264','video/mp4','video/webm;codecs=vp9','video/webm'].find(type=>MediaRecorder.isTypeSupported(type))
      const recorder=new MediaRecorder(stream,mimeType?{mimeType}:undefined)
      chunksRef.current=[]
      recorder.ondataavailable=(event)=>{if(event.data.size>0)chunksRef.current.push(event.data)}
      recorder.onerror=()=>{setRecordError('تعذر تسجيل الفيديو. حاول استخدام متصفح آخر.');setRecording(false)}
      recorder.onstop=()=>{
        const type=recorder.mimeType||'video/webm'
        const blob=new Blob(chunksRef.current,{type})
        const url=URL.createObjectURL(blob)
        const link=document.createElement('a')
        link.href=url
        link.download=`t3leem-home-video.${type.includes('mp4')?'mp4':'webm'}`
        link.click()
        window.setTimeout(()=>URL.revokeObjectURL(url),1500)
        stream.getTracks().forEach(track=>track.stop())
        setRecording(false)
      }
      recorderRef.current=recorder
      recorder.start(250)
      setRecordError('')
      setRecording(true)
    }catch{setRecordError('لم نتمكن من بدء التسجيل على هذا الجهاز.')}
  }
  const stopRecording=()=>{if(recorderRef.current?.state==='recording')recorderRef.current.stop()}
  useEffect(()=>()=>{if(recorderRef.current?.state==='recording')recorderRef.current.stop()},[])
  return <div className="relative h-full w-full overflow-hidden rounded-2xl">
    <Canvas shadows dpr={[1,1.5]} camera={{position:[0,12,19],fov:43}} onCreated={({gl})=>{canvasRef.current=gl.domElement}}>
      <Suspense fallback={null}><color attach="background" args={['#dcecf4']}/><hemisphereLight args={['#fff8eb','#89989b',1.4]}/><ambientLight intensity={.55}/><directionalLight position={[-7,12,8]} intensity={2.1} castShadow/><RoomShell/><Timeline plan={plan} playing={playing} currentTime={currentTime} onTimeUpdate={onTimeUpdate}/><OrbitControls makeDefault target={[0,1,0]} minDistance={9} maxDistance={29} maxPolarAngle={Math.PI/2.05}/></Suspense>
    </Canvas>
    <div className="absolute left-3 top-3 flex flex-col items-start gap-2">
      <button type="button" onClick={recording?stopRecording:startRecording} disabled={!plan} className={`rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-lg ${recording?'bg-red-600':'bg-slate-900/85'} disabled:opacity-40`}>{recording?'إيقاف وحفظ الفيديو':'● تسجيل الفيديو'}</button>
      {recordError&&<span className="max-w-64 rounded-lg bg-white/95 px-3 py-2 text-xs text-red-700 shadow">{recordError}</span>}
    </div>
    {recording&&<div className="absolute bottom-3 left-3 rounded-lg bg-red-600/90 px-3 py-1.5 text-xs font-bold text-white">جارٍ التسجيل · شغّل المشهد الآن</div>}
  </div>
}
