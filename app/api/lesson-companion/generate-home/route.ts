import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
const MODEL = 'gemini-3.1-flash-lite'
type Vec3 = [number, number, number]
const actions = ['sleep','wake','walk','brush_teeth','wash_face','eat','idle'] as const
type Action = { type: typeof actions[number]; start: number; duration: number; targetPosition?: Vec3 }
type Plan = { title: string; duration: number; environment: 'home'; character: { id: 'boy'; position: Vec3; actions: Action[] }; objects: { type: string; position: Vec3 }[] }
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))
function isRecord(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null&&!Array.isArray(v)}
function position(v:unknown,fallback:Vec3):Vec3{if(!Array.isArray(v)||v.length!==3)return fallback;const x=typeof v[0]==='number'&&Number.isFinite(v[0])?clamp(v[0],-11,11):fallback[0];const z=typeof v[2]==='number'&&Number.isFinite(v[2])?clamp(v[2],-4,4):fallback[2];return [x,0,z]}
function normalize(v:unknown):Plan|null{
 if(!isRecord(v))return null
 const duration=clamp(typeof v.duration==='number'?v.duration:35,12,90)
 const raw=isRecord(v.character)?v.character:{}
 const start=position(raw.position,[-9.3,0,-1.4])
 const list=Array.isArray(raw.actions)?raw.actions:[]
 const normalized:Action[]=list.filter(isRecord).filter(a=>typeof a.type==='string'&&(actions as readonly string[]).includes(a.type)&&(a.type!=='walk'||Array.isArray(a.targetPosition))).slice(0,24).map(a=>{
  const s=clamp(typeof a.start==='number'?a.start:0,0,duration)
  const item:Action={type:a.type as Action['type'],start:s,duration:clamp(typeof a.duration==='number'?a.duration:3,.3,Math.min(25,duration-s||.3))}
  if(item.type==='walk')item.targetPosition=position(a.targetPosition,start)
  return item
 }).sort((a,b)=>a.start-b.start)
 if(!normalized.length)normalized.push({type:'idle',start:0,duration})
 const objects=Array.isArray(v.objects)?v.objects.filter(isRecord).slice(0,16).map(o=>({type:typeof o.type==='string'?o.type.slice(0,40):'home-object',position:position(o.position,[0,.5,0])})):[]
 return {title:typeof v.title==='string'?v.title.slice(0,100):'يومي في المنزل',duration,environment:'home',character:{id:'boy',position:start,actions:normalized},objects}
}
export async function POST(request:NextRequest){
 try{
  const apiKey=process.env.GEMINI_API_KEY
  if(!apiKey)return NextResponse.json({error:'مفتاح Gemini غير موجود في إعدادات الخادم'},{status:500})
  const body=await request.json(), prompt=typeof body.prompt==='string'?body.prompt.trim():''
  if(!prompt)return NextResponse.json({error:'اكتب وصف الفيديو أولاً'},{status:400})
  if(prompt.length>3000)return NextResponse.json({error:'الوصف طويل جداً، اختصره قليلاً'},{status:400})
  const ai=new GoogleGenAI({apiKey})
  const response=await ai.models.generateContent({model:MODEL,contents:`أنت مخرج رسوم متحركة تعليمية للأطفال من الصف الأول إلى الرابع. حوّل طلب المعلم إلى خطة حركة لشخصية ولد كرتوني واحدة فقط داخل منزل ثلاثي الأبعاد مكوّن من غرفة نوم في اليسار والحمام في الوسط والمطبخ في اليمين.
طلب المعلم: ${prompt}
أعد JSON فقط بهذه البنية: {"title":"عنوان عربي","duration":45,"environment":"home","character":{"id":"boy","position":[-8.2,0,1.2],"actions":[{"type":"sleep","start":0,"duration":5},{"type":"wake","start":5,"duration":3},{"type":"walk","start":8,"duration":5,"targetPosition":[0,0,1]},{"type":"brush_teeth","start":13,"duration":8},{"type":"wash_face","start":21,"duration":5},{"type":"walk","start":26,"duration":5,"targetPosition":[8,0,1]},{"type":"eat","start":31,"duration":10}]},"objects":[]}
الأفعال المسموحة فقط: sleep,wake,walk,brush_teeth,wash_face,eat,idle.
المواضع: غرفة النوم x=-8، الحمام x=0، المطبخ x=8، الأرض y=0، z بين -3 و3. يجب أن تكون الأفعال متتابعة منطقياً، وأي walk يحتوي targetPosition. المدة 12 إلى 90 ثانية. شخصية واحدة فقط id=boy. لا تضف شخصيات أخرى. لا تضع أفعالاً غير مطلوبة. اجعل الوصف والحركة مناسبة للأطفال وآمنة. JSON فقط بلا Markdown.`,config:{responseMimeType:'application/json',temperature:.25,maxOutputTokens:2500}})
  if(!response.text)throw new Error('لم يرجع Gemini خطة للفيديو')
  let parsed:unknown
  try{parsed=JSON.parse(response.text)}catch{return NextResponse.json({error:'تعذر قراءة خطة الحركة من Gemini. حاول مرة أخرى.'},{status:502})}
  const plan=normalize(parsed)
  if(!plan)return NextResponse.json({error:'تعذر تجهيز خطة الفيديو'},{status:502})
  return NextResponse.json({success:true,plan})
 }catch(error){
  console.error('Home video generation error:',error)
  return NextResponse.json({error:'تعذر إنشاء الفيديو. تحقق من إعدادات Gemini وحاول مرة أخرى.'},{status:500})
 }
}
