
import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MODEL = 'gemini-3.1-flash-lite'
const MAX_PROMPT_LENGTH = 3000

const characterIds = ['teacher', 'student'] as const

const actionTypes = [
  'walk',
  'turn',
  'jump',
  'wave',
  'reach',
  'lower_head',
  'idle',
] as const

const objectTypes = [
  'book',
  'ball',
  'planet',
  'star',
  'microscope',
  'rock',
  'plant',
  'table',
  'chair',
  'cloud',
  'rocket',
  'atom',
  'molecule',
  'number',
  'shape',
  'board',
] as const

type Position = [number, number, number]

type ScenePlan = {
  title: string
  duration: number
  environment: 'classroom'
  characters: {
    id: (typeof characterIds)[number]
    position: Position
    actions: {
      type: (typeof actionTypes)[number]
      start: number
      duration: number
      targetPosition?: Position
      direction?: number
    }[]
  }[]
  objects: {
    type: (typeof objectTypes)[number]
    position: Position
    scale?: number
    color?: string
  }[]
}

function isPosition(value: unknown): value is Position {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(
      (item) =>
        typeof item === 'number' &&
        Number.isFinite(item) &&
        Math.abs(item) <= 8
    )
  )
}

function validateScenePlan(data: unknown): data is ScenePlan {
  if (!data || typeof data !== 'object') return false

  const plan = data as Record<string, unknown>

  if (
    typeof plan.title !== 'string' ||
    !plan.title.trim() ||
    plan.title.length > 100 ||
    plan.environment !== 'classroom' ||
    typeof plan.duration !== 'number' ||
    !Number.isFinite(plan.duration) ||
    plan.duration < 10 ||
    plan.duration > 60 ||
    !Array.isArray(plan.characters) ||
    plan.characters.length < 1 ||
    plan.characters.length > 2 ||
    !Array.isArray(plan.objects) ||
    plan.objects.length > 20
  ) {
    return false
  }

  const ids = new Set<string>()

  for (const character of plan.characters) {
    if (!character || typeof character !== 'object') return false

    const item = character as Record<string, unknown>

    if (
      !characterIds.includes(
        item.id as (typeof characterIds)[number]
      ) ||
      ids.has(item.id as string) ||
      !isPosition(item.position) ||
      !Array.isArray(item.actions) ||
      item.actions.length > 20
    ) {
      return false
    }

    ids.add(item.id as string)

    for (const action of item.actions) {
      if (!action || typeof action !== 'object') return false

      const step = action as Record<string, unknown>

      if (
        !actionTypes.includes(
          step.type as (typeof actionTypes)[number]
        ) ||
        typeof step.start !== 'number' ||
        !Number.isFinite(step.start) ||
        step.start < 0 ||
        step.start > plan.duration ||
        typeof step.duration !== 'number' ||
        !Number.isFinite(step.duration) ||
        step.duration <= 0 ||
        step.duration > 30 ||
        step.start + step.duration > plan.duration + 0.1
      ) {
        return false
      }

      if (
        step.targetPosition !== undefined &&
        !isPosition(step.targetPosition)
      ) {
        return false
      }

      if (
        step.direction !== undefined &&
        (typeof step.direction !== 'number' ||
          !Number.isFinite(step.direction) ||
          Math.abs(step.direction) > Math.PI * 2)
      ) {
        return false
      }
    }
  }

  for (const object of plan.objects) {
    if (!object || typeof object !== 'object') return false

    const item = object as Record<string, unknown>

    if (
      !objectTypes.includes(
        item.type as (typeof objectTypes)[number]
      ) ||
      !isPosition(item.position) ||
      (item.scale !== undefined &&
        (typeof item.scale !== 'number' ||
          !Number.isFinite(item.scale) ||
          item.scale < 0.2 ||
          item.scale > 3)) ||
      (item.color !== undefined &&
        (typeof item.color !== 'string' ||
          !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) {
      return false
    }
  }

  return ids.has('teacher') || ids.has('student')
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'مفتاح Gemini غير موجود في إعدادات الخادم' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const prompt =
      typeof body.prompt === 'string' ? body.prompt.trim() : ''

    if (!prompt) {
      return NextResponse.json(
        { error: 'اكتب وصف المشهد أولاً' },
        { status: 400 }
      )
    }

    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json(
        { error: 'الوصف طويل جداً، اختصره قليلاً' },
        { status: 400 }
      )
    }

    const ai = new GoogleGenAI({ apiKey })

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `
أنت مخرج مشاهد تعليمية ثلاثية الأبعاد.
مهمتك تحويل شرح المعلم إلى خطة حركة قابلة للتنفيذ داخل فصل دراسي واحد.

شرح المعلم:
"${prompt}"

الأصول الموجودة فعلياً:
- teacher: نموذج المعلم teacher_joe.glb.
- student: نموذج الطالب stylized_anime_japanese_high_school_boy_10.glb.
- البيئة الوحيدة: classroom.glb.

ممنوع اختراع شخصيات أخرى أو اختيار بيئات أخرى.
لا تستخدم أسماء شخصيات مثل robot أو astronaut أو pony.
لا تفترض وجود نماذج GLB أخرى.

المطلوب:
- حلّل شرح المعلم إلى أحداث متتابعة.
- اجعل المعلم هو الشخصية الأساسية التي تشرح.
- استخدم الطالب للتفاعل والمتابعة عند الحاجة.
- اختر مواقع مناسبة للشخصيتين داخل الفصل.
- أضف عناصر تعليمية بسيطة مرتبطة بالشرح.
- اجعل الحركات متتابعة ومنطقية.
- لا تضع كل الحركات في بداية المشهد.
- لا تجعل الشخصيتين تمشيان في الوقت نفسه دون سبب.
- استخدم targetPosition لتحديد وجهة المشي.
- استخدم direction لتحديد زاوية الالتفات بوحدة radians.
- اجعل مدة كل حركة مناسبة للحدث.
- اترك فترات idle بين الأحداث عند الحاجة.
- مدة المشهد من 10 إلى 60 ثانية.
- المواقع ضمن المجال من -8 إلى 8.
- لا تضع العناصر في أماكن بعيدة عن الشخصيات.
- لا تكرر العناصر بلا داعٍ.
- اجعل العنوان باللغة العربية.
- أعد JSON فقط.

الحركات المتاحة:
walk, turn, jump, wave, reach, lower_head, idle

معنى الحركات:
- walk: انتقال الشخصية من موقعها الحالي إلى targetPosition.
- turn: الالتفات إلى direction.
- jump: قفزة بسيطة في مكان الشخصية.
- wave: حركة ترحيب تقريبية بالجسم، وليست حركة ذراع مفصلية.
- reach: انحناء بسيط باتجاه العنصر أو الهدف.
- lower_head: خفض الرأس بشكل تقريبي عبر ميل الجسم.
- idle: وقوف أو حركة انتظار خفيفة.

العناصر المتاحة:
book, ball, planet, star, microscope, rock, plant, table,
chair, cloud, rocket, atom, molecule, number, shape, board

هيكل JSON المطلوب:
{
  "title": "عنوان الدرس",
  "duration": 30,
  "environment": "classroom",
  "characters": [
    {
      "id": "teacher",
      "position": [0, 0, -1.5],
      "actions": [
        {
          "type": "turn",
          "start": 0,
          "duration": 2,
          "direction": 0
        },
        {
          "type": "walk",
          "start": 3,
          "duration": 4,
          "targetPosition": [1, 0, -1]
        },
        {
          "type": "reach",
          "start": 8,
          "duration": 2,
          "targetPosition": [2, 0, -1]
        }
      ]
    },
    {
      "id": "student",
      "position": [0, 0, 1.5],
      "actions": [
        {
          "type": "turn",
          "start": 5,
          "duration": 2,
          "direction": 3.14
        }
      ]
    }
  ],
  "objects": [
    {
      "type": "book",
      "position": [2, 0.5, -1],
      "scale": 1
    }
  ]
}

لا تستخدم تعليقات أو Markdown. أعد JSON صالحاً فقط.
      `,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
        maxOutputTokens: 4000,
      },
    })

    if (!response.text) {
      throw new Error('لم يرجع Gemini خطة للمشهد')
    }

    const plan: unknown = JSON.parse(response.text)

    if (!validateScenePlan(plan)) {
      return NextResponse.json(
        {
          error:
            'Gemini أعاد خطة غير متوافقة مع الشخصيات والحركات المتاحة.',
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      plan,
    })
  } catch (error) {
    console.error('Lesson Companion Generation Error:', error)

    const message =
      error instanceof Error ? error.message : ''

    if (
      message.toLowerCase().includes('not found') ||
      message.toLowerCase().includes('model')
    ) {
      return NextResponse.json(
        {
          error: `تعذر الوصول إلى النموذج ${MODEL}. تحقق من Model ID في AI Studio.`,
        },
        { status: 502 }
      )
    }

    return NextResponse.json(
      {
        error:
          'تعذر إنشاء المشهد. تحقق من إعدادات Gemini وحاول مرة أخرى.',
      },
      { status: 500 }
    )
  }
}
