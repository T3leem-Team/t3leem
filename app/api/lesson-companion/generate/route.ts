
import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MODEL = 'gemini-3.1-flash-lite'
const MAX_PROMPT_LENGTH = 3000

const characterIds = ['teacher', 'student-1', 'student-2', 'student-3', 'student-4', 'student-5', 'student-6'] as const

const actionTypes = [
  'walk',
  'turn',
  'jump',
  'wave',
  'reach',
  'lower_head',
  'idle',
  'sit',
  'stand',
  'speak',
  'write',
  'point',
  'raise_hand',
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
  boardContent?: string
  instructions?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function normalizePosition(
  value: unknown,
  fallback: Position
): Position {
  if (!Array.isArray(value) || value.length !== 3) {
    return fallback
  }

  const result = value.map((item) =>
    typeof item === 'number' && Number.isFinite(item)
      ? clamp(item, -8, 8)
      : null
  )

  if (result.some((item) => item === null)) {
    return fallback
  }

  return result as Position
}

function normalizeScenePlan(data: unknown): ScenePlan | null {
  if (!isRecord(data)) return null

  const rawDuration =
    typeof data.duration === 'number' && Number.isFinite(data.duration)
      ? data.duration
      : 30

  const duration = clamp(rawDuration, 10, 60)

  const rawCharacters = Array.isArray(data.characters)
    ? data.characters
    : []

  const characters: ScenePlan['characters'] = []
  const usedIds = new Set<string>()

  for (const rawCharacter of rawCharacters) {
    if (!isRecord(rawCharacter)) continue

    const id = rawCharacter.id

    if (
      typeof id !== 'string' ||
      !characterIds.includes(id as (typeof characterIds)[number]) ||
      usedIds.has(id)
    ) {
      continue
    }

    usedIds.add(id)

    const studentIndex = id.startsWith('student-') ? Number(id.split('-')[1]) - 1 : 0
    const fallbackPosition: Position =
      id === 'teacher'
        ? [0, 0, -1.5]
        : [((studentIndex % 3) - 1) * 2.1, 0, 1.5 + Math.floor(studentIndex / 3) * 1.35]

    const position = normalizePosition(
      rawCharacter.position,
      fallbackPosition
    )

    const rawActions = Array.isArray(rawCharacter.actions)
      ? rawCharacter.actions
      : []

    const actions: ScenePlan['characters'][number]['actions'] = []

    for (const rawAction of rawActions) {
      if (!isRecord(rawAction)) continue

      if (
        typeof rawAction.type !== 'string' ||
        !actionTypes.includes(
          rawAction.type as (typeof actionTypes)[number]
        )
      ) {
        continue
      }

      const startValue =
        typeof rawAction.start === 'number' &&
        Number.isFinite(rawAction.start)
          ? rawAction.start
          : 0

      const start = clamp(startValue, 0, duration)

      const durationValue =
        typeof rawAction.duration === 'number' &&
        Number.isFinite(rawAction.duration)
          ? rawAction.duration
          : 2

      const actionDuration = clamp(
        durationValue,
        0.2,
        Math.min(30, duration - start || 0.2)
      )

      const action: ScenePlan['characters'][number]['actions'][number] = {
        type: rawAction.type as (typeof actionTypes)[number],
        start,
        duration: actionDuration,
      }

      if (rawAction.type === 'walk' || rawAction.type === 'reach') {
        action.targetPosition = normalizePosition(
          rawAction.targetPosition,
          position
        )
      }

      if (rawAction.type === 'turn') {
        const direction =
          typeof rawAction.direction === 'number' &&
          Number.isFinite(rawAction.direction)
            ? rawAction.direction
            : 0

        action.direction = clamp(
          direction,
          -Math.PI * 2,
          Math.PI * 2
        )
      }

      actions.push(action)

      if (actions.length >= 20) break
    }

    actions.sort((a, b) => a.start - b.start)

    characters.push({
      id: id as (typeof characterIds)[number],
      position,
      actions,
    })

    if (characters.length >= 7) break
  }

  // Ensure the teacher and six individually-addressable students are present.
  if (!usedIds.has('teacher')) {
    characters.unshift({
      id: 'teacher',
      position: [0, 0, -1.5],
      actions: [
        {
          type: 'idle',
          start: 0,
          duration,
        },
      ],
    })
  }

  for (let index = 1; index <= 6; index++) {
    const id = `student-${index}` as (typeof characterIds)[number]
    if (usedIds.has(id)) continue
    characters.push({
      id,
      position: [((index - 1) % 3 - 1) * 2.1, 0, 1.5 + Math.floor((index - 1) / 3) * 1.35],
      actions: [{ type: 'idle', start: 0, duration }],
    })
  }

  const rawObjects = Array.isArray(data.objects)
    ? data.objects
    : []

  const objects: ScenePlan['objects'] = []

  for (const rawObject of rawObjects) {
    if (!isRecord(rawObject)) continue

    if (
      typeof rawObject.type !== 'string' ||
      !objectTypes.includes(
        rawObject.type as (typeof objectTypes)[number]
      )
    ) {
      continue
    }

    const item: ScenePlan['objects'][number] = {
      type: rawObject.type as (typeof objectTypes)[number],
      position: normalizePosition(rawObject.position, [0, 0.5, -1]),
    }

    if (
      typeof rawObject.scale === 'number' &&
      Number.isFinite(rawObject.scale)
    ) {
      item.scale = clamp(rawObject.scale, 0.2, 3)
    }

    if (
      typeof rawObject.color === 'string' &&
      /^#[0-9a-fA-F]{6}$/.test(rawObject.color)
    ) {
      item.color = rawObject.color
    }

    objects.push(item)

    if (objects.length >= 20) break
  }

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim().slice(0, 100)
      : 'مشهد تعليمي'

  return {
    title,
    duration,
    environment: 'classroom',
    characters,
    objects,
    boardContent: typeof data.boardContent === 'string' ? data.boardContent.trim().slice(0, 260) : '',
    instructions: typeof data.instructions === 'string' ? data.instructions.trim().slice(0, 1000) : '',
  }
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
    const boardContent =
      typeof body.boardContent === 'string' ? body.boardContent.trim().slice(0, 500) : ''
    const instructions =
      typeof body.instructions === 'string' ? body.instructions.trim().slice(0, 1000) : ''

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

حوّل شرح المعلم التالي إلى خطة مشهد قابلة للتنفيذ داخل فصل دراسي.

<teacher_explanation>
${prompt}
</teacher_explanation>

محتوى السبورة المطلوب:
<board_content>
${boardContent || 'اكتب نقاطاً مختصرة مناسبة للدرس'}
</board_content>

تعليمات المعلم والطلاب:
<classroom_instructions>
${instructions || 'اجعل الطلاب يستمعون ويتفاعلون ويرفع أحدهم يده للإجابة'}
</classroom_instructions>

الأصول المتاحة فقط:

الشخصيات:
- teacher: المعلم teacher_joe.glb
- student-1 إلى student-6: ستة طلاب مستقلين يستخدمون نموذج stylized_anime_japanese_high_school_boy_10.glb نفسه

البيئة:
- classroom: الفصل classroom.glb

ممنوع إنشاء شخصيات أو بيئات أخرى. الشخصيات في المشهد الجديد مرسومة داخل المحرك، ولا تعتمد على ملفات نماذج خارجية.

الشخصيات المسموحة في JSON:
teacher, student-1, student-2, student-3, student-4, student-5, student-6

الحركات المسموحة:
walk, turn, jump, wave, reach, lower_head, idle, sit, stand, speak, write, point, raise_hand

العناصر المسموحة فقط:
book, ball, planet, star, microscope, rock, plant,
table, chair, cloud, rocket, atom, molecule, number,
shape, board

قواعد إنشاء المشهد:

1. اجعل المعلم الشخصية الأساسية في الشرح.
2. أنشئ ستة طلاب مستقلين دائماً، واستخدم معرفات student-1 إلى student-6. اجعل لكل طالب أفعالاً مستقلة مناسبة للتعليمات.
3. اربط كل حركة بمحتوى شرح المعلم، ولا تضف أحداثاً لا علاقة لها بالدرس.
4. اجعل الحركات متتابعة زمنياً ومنطقية.
5. walk يجب أن يحتوي targetPosition.
6. reach يمكن أن يحتوي targetPosition.
7. turn يجب أن يحتوي direction بوحدة radians.
8. لا تستخدم أي حركة غير موجودة في القائمة.
9. لا تستخدم أي شخصية غير teacher وstudent-1 إلى student-6.
10. لا تستخدم أي بيئة غير classroom.
11. مواقع الشخصيات والعناصر ضمن المجال من -8 إلى 8.
12. مدة المشهد بين 10 و60 ثانية.
13. أعد المعلم وستة طلاب بالضبط، ولكل شخصية actions مستقلة حتى لو كانت فارغة.
14. لا تكرر العناصر دون حاجة.
15. لا تضع الشخصيات أو العناصر في مواقع بعيدة عن الفصل.
16. استخدم أوقاتاً متدرجة ومناسبة للشرح، ولا تضع جميع الحركات عند الثانية صفر.
17. اجعل العنوان باللغة العربية.
18. ضع نص السبورة في boardContent والتعليمات في instructions داخل JSON. أعد JSON فقط دون Markdown أو تعليقات.

شكل JSON المطلوب:

{
  "title": "عنوان الدرس",
  "duration": 30,
  "environment": "classroom",
  "boardContent": "نقاط الدرس على السبورة",
  "instructions": "تعليمات التنفيذ",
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
        }
      ]
    },
    {
      "id": "student-1",
      "position": [0, 0, 1.5],
      "actions": [
        {
          "type": "turn",
          "start": 5,
          "duration": 2,
          "direction": 3.14
        }
      ]
    },
    {
      "id": "student-2",
      "position": [-2.5, 0, 1.55],
      "actions": [
        {
          "type": "raise_hand",
          "start": 5,
          "duration": 2
        }
      ]
    },
    {
      "id": "student-2",
      "position": [0, 0, 1.5],
      "actions": [
        {
          "type": "turn",
          "start": 7,
          "duration": 2,
          "direction": 3.14
        }
      ]
    },
    {
      "id": "student-3",
      "position": [2.1, 0, 1.5],
      "actions": [
        {
          "type": "lower_head",
          "start": 9,
          "duration": 2
        }
      ]
    },
    {
      "id": "student-4",
      "position": [-2.1, 0, 2.85],
      "actions": [
        {
          "type": "idle",
          "start": 11,
          "duration": 2
        }
      ]
    },
    {
      "id": "student-5",
      "position": [0, 0, 2.85],
      "actions": [
        {
          "type": "reach",
          "start": 13,
          "duration": 2
        }
      ]
    },
    {
      "id": "student-6",
      "position": [2.1, 0, 2.85],
      "actions": [
        {
          "type": "jump",
          "start": 15,
          "duration": 2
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
      `,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
        maxOutputTokens: 4000,
      },
    })

    if (!response.text) {
      throw new Error('لم يرجع Gemini خطة للمشهد')
    }

    let parsed: unknown

    try {
      parsed = JSON.parse(response.text)
    } catch {
      console.error('Invalid Gemini JSON:', response.text)

      return NextResponse.json(
        { error: 'Gemini أعاد بيانات غير صالحة. حاول مرة أخرى.' },
        { status: 502 }
      )
    }

    const plan = normalizeScenePlan(parsed)

    if (!plan) {
      console.error('Could not normalize Gemini scene plan:', parsed)

      return NextResponse.json(
        { error: 'تعذر تجهيز خطة المشهد التي أعادها Gemini.' },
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
