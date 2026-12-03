
import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MODEL = 'gemini-3.5-flash-lite'
const MAX_PROMPT_LENGTH = 3000

const environments = [
  'garden',
  'classroom',
  'space',
  'underwater',
  'farm',
  'playground',
  'laboratory',
] as const

const characterIds = [
  'child',
  'pony',
  'robot',
  'astronaut',
  'scientist',
  'player',
  'fish',
] as const

const objectTypes = [
  'tree',
  'flower',
  'ball',
  'table',
  'chair',
  'rocket',
  'planet',
  'house',
  'plant',
  'rock',
  'coral',
  'star',
  'cloud',
  'goal',
  'book',
  'microscope',
] as const

const actionTypes = [
  'walk',
  'turn',
  'jump',
  'wave',
  'reach',
  'lower_head',
  'idle',
] as const

type ScenePlan = {
  title: string
  duration: number
  environment: (typeof environments)[number]
  characters: {
    id: (typeof characterIds)[number]
    position: [number, number, number]
    color?: string
    actions: {
      type: (typeof actionTypes)[number]
      start: number
      duration: number
    }[]
  }[]
  objects: {
    type: (typeof objectTypes)[number]
    position: [number, number, number]
    scale?: number
    color?: string
  }[]
}

function isPosition(value: unknown): value is [number, number, number] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(
      (item) =>
        typeof item === 'number' &&
        Number.isFinite(item) &&
        Math.abs(item) <= 12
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
    !environments.includes(plan.environment as ScenePlan['environment']) ||
    typeof plan.duration !== 'number' ||
    !Number.isFinite(plan.duration) ||
    plan.duration < 3 ||
    plan.duration > 120 ||
    !Array.isArray(plan.characters) ||
    plan.characters.length < 1 ||
    plan.characters.length > 5 ||
    !Array.isArray(plan.objects) ||
    plan.objects.length > 30
  ) {
    return false
  }

  const ids = new Set<string>()

  for (const character of plan.characters) {
    if (!character || typeof character !== 'object') return false

    const item = character as Record<string, unknown>

    if (
      !characterIds.includes(item.id as ScenePlan['characters'][number]['id']) ||
      ids.has(item.id as string) ||
      !isPosition(item.position) ||
      !Array.isArray(item.actions) ||
      item.actions.length > 20 ||
      (item.color !== undefined &&
        (typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) {
      return false
    }

    ids.add(item.id as string)

    for (const action of item.actions) {
      if (!action || typeof action !== 'object') return false

      const step = action as Record<string, unknown>

      if (
        !actionTypes.includes(step.type as ScenePlan['characters'][number]['actions'][number]['type']) ||
        typeof step.start !== 'number' ||
        !Number.isFinite(step.start) ||
        step.start < 0 ||
        step.start > plan.duration ||
        typeof step.duration !== 'number' ||
        !Number.isFinite(step.duration) ||
        step.duration < 0 ||
        step.duration > 60 ||
        step.start + step.duration > plan.duration + 1
      ) {
        return false
      }
    }
  }

  for (const object of plan.objects) {
    if (!object || typeof object !== 'object') return false

    const item = object as Record<string, unknown>

    if (
      !objectTypes.includes(item.type as ScenePlan['objects'][number]['type']) ||
      !isPosition(item.position) ||
      (item.scale !== undefined &&
        (typeof item.scale !== 'number' ||
          !Number.isFinite(item.scale) ||
          item.scale < 0.2 ||
          item.scale > 4)) ||
      (item.color !== undefined &&
        (typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) {
      return false
    }
  }

  return true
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
أنت مخرج ومخطط مشاهد تعليمية ثلاثية الأبعاد.

حوّل وصف المعلم إلى خطة مشهد قابلة للتنفيذ بواسطة محرك Three.js.

يجب أن تختار البيئة والشخصيات والعناصر المناسبة للفكرة نفسها.
لا تستخدم الحديقة والطفل والمهر تلقائياً. اختر ما يناسب الدرس.

البيئات المتاحة:
${environments.join(', ')}

الشخصيات المتاحة:
${characterIds.join(', ')}

العناصر المتاحة:
${objectTypes.join(', ')}

الحركات المتاحة:
${actionTypes.join(', ')}

قواعد:
- أنشئ مشهداً متكاملاً يناسب وصف المعلم.
- اختر من شخصية إلى خمس شخصيات فقط.
- اختر حتى 30 عنصراً بصرياً.
- اجعل كل شخصية مختلفة في موقعها.
- اجعل الحركات متتابعة ومنطقية.
- استخدم إحداثيات [x,y,z] بين -12 و12.
- اجعل مدة المشهد بين 3 و120 ثانية.
- start و duration بالثواني.
- اجعل نهاية الحركات ضمن مدة المشهد.
- يمكن تحديد لون الشخصية أو العنصر بصيغة HEX مثل #ffcc00.
- لا تضف أي نوع شخصية أو عنصر أو حركة غير موجود في القوائم.
- لا تكتب HTML أو JavaScript أو أكواد برمجية.
- أعد JSON صالحاً فقط دون Markdown أو شرح خارجه.
- اجعل العنوان باللغة العربية.

صيغة JSON:
{
  "title": "عنوان المشهد",
  "duration": 20,
  "environment": "classroom",
  "characters": [
    {
      "id": "scientist",
      "position": [-2, 0, 0],
      "color": "#2876c7",
      "actions": [
        { "type": "walk", "start": 0, "duration": 4 },
        { "type": "wave", "start": 5, "duration": 2 }
      ]
    }
  ],
  "objects": [
    {
      "type": "microscope",
      "position": [1, 0, 0],
      "scale": 1
    }
  ]
}

طلب المعلم:
${prompt}
      `,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
        maxOutputTokens: 4000,
      },
    })

    const output = response.text

    if (!output) {
      return NextResponse.json(
        { error: 'لم يرجع Gemini خطة للمشهد' },
        { status: 502 }
      )
    }

    const plan = JSON.parse(output)

    if (!validateScenePlan(plan)) {
      return NextResponse.json(
        { error: 'الخطة الناتجة غير متوافقة مع محرك المشاهد الحالي. حاول وصفاً أبسط.' },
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
        { error: `تعذر الوصول إلى النموذج ${MODEL}. تحقق من Model ID في AI Studio.` },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { error: 'تعذر إنشاء المشهد. تحقق من إعدادات Gemini وحاول مرة أخرى.' },
      { status: 500 }
    )
  }
}
