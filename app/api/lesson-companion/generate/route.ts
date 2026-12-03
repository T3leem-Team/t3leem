
import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MODEL = 'gemini-2.5-flash'
const MAX_PROMPT_LENGTH = 3000

const allowedCharacters = ['child', 'pony'] as const

const allowedActions = [
  'walk',
  'stop',
  'turn',
  'reach',
  'lower_head',
  'idle',
] as const

type ScenePlan = {
  title: string
  environment: 'garden'
  characters: {
    id: 'child' | 'pony'
    position: [number, number, number]
    actions: {
      type:
        | 'walk'
        | 'stop'
        | 'turn'
        | 'reach'
        | 'lower_head'
        | 'idle'
      start: number
      duration: number
      target?: string
    }[]
  }[]
}

function validateScenePlan(data: unknown): data is ScenePlan {
  if (!data || typeof data !== 'object') return false

  const plan = data as Record<string, unknown>

  if (
    typeof plan.title !== 'string' ||
    plan.title.length > 100 ||
    plan.environment !== 'garden' ||
    !Array.isArray(plan.characters) ||
    plan.characters.length < 1 ||
    plan.characters.length > 2
  ) {
    return false
  }

  const ids = new Set<string>()

  for (const character of plan.characters) {
    if (!character || typeof character !== 'object') return false

    const item = character as Record<string, unknown>

    if (
      !allowedCharacters.includes(item.id as 'child' | 'pony') ||
      ids.has(item.id as string) ||
      !Array.isArray(item.position) ||
      item.position.length !== 3 ||
      !item.position.every(
        (value) =>
          typeof value === 'number' &&
          Number.isFinite(value) &&
          Math.abs(value) <= 20
      ) ||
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
        !allowedActions.includes(
          step.type as (typeof allowedActions)[number]
        ) ||
        typeof step.start !== 'number' ||
        !Number.isFinite(step.start) ||
        step.start < 0 ||
        step.start > 300 ||
        typeof step.duration !== 'number' ||
        !Number.isFinite(step.duration) ||
        step.duration < 0 ||
        step.duration > 60 ||
        (step.target !== undefined &&
          (typeof step.target !== 'string' ||
            step.target.length > 50))
      ) {
        return false
      }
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
أنت مخطط مشاهد تعليمية ثلاثية الأبعاد.

مهمتك تحويل طلب المعلم إلى خطة مشهد منظمة بصيغة JSON فقط.

المشهد المتاح حالياً:
- البيئة: garden فقط، حديقة.
- الشخصيات: child (طفل)، pony (مهر).
- الطفل يستطيع: walk, stop, turn, reach, idle.
- المهر يستطيع: walk, stop, turn, lower_head, idle.

قواعد مهمة:
1. افهم طلب المعلم وحوّله إلى تسلسل حركات واضح.
2. لا تضف شخصيات أو بيئات غير متاحة.
3. لا تنشئ أكواد برمجية أو HTML أو JavaScript.
4. اجعل زمن الحركات متتابعاً ومنطقياً.
5. start هو وقت بداية الحركة بالثواني.
6. duration هو مدة الحركة بالثواني.
7. position عبارة عن [x, y, z].
8. اجعل إحداثيات الشخصيات ضمن المجال من -10 إلى 10.
9. لا تتجاوز مدة المشهد 120 ثانية.
10. أعد JSON صالحاً فقط دون Markdown أو شرح خارجه.
11. استخدم لغة عربية مناسبة في title.

شكل JSON المطلوب:
{
  "title": "عنوان المشهد",
  "environment": "garden",
  "characters": [
    {
      "id": "child",
      "position": [0, 0, 0],
      "actions": [
        {
          "type": "walk",
          "start": 0,
          "duration": 5
        }
      ]
    }
  ]
}

طلب المعلم:
${prompt}
      `,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: 3000,
      },
    })

    const text = response.text

    if (!text) {
      return NextResponse.json(
        { error: 'لم يرجع Gemini خطة للمشهد' },
        { status: 502 }
      )
    }

    const plan = JSON.parse(text)

    if (!validateScenePlan(plan)) {
      return NextResponse.json(
        { error: 'الخطة الناتجة غير متوافقة مع محرك المشاهد الحالي' },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      plan,
    })
  } catch (error) {
    console.error('Lesson Companion Generation Error:', error)

    return NextResponse.json(
      { error: 'تعذر إنشاء المشهد. حاول مرة أخرى.' },
      { status: 500 }
    )
  }
}
