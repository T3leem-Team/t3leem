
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
  'tree', 'flower', 'ball', 'table', 'chair',
  'rocket', 'planet', 'house', 'plant', 'rock',
  'coral', 'star', 'cloud', 'goal', 'book',
  'microscope',
] as const

const actionTypes = [
  'walk', 'turn', 'jump', 'wave',
  'reach', 'lower_head', 'idle',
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
  ) return false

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
        (typeof item.color !== 'string' ||
          !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) return false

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
      ) return false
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
        (typeof item.color !== 'string' ||
          !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) return false
  }

  return true
}

// تحقق مبدئي من عدم إعادة المشهد الافتراضي لموضوع مختلف
function isDefaultSceneForUnrelatedPrompt(
  prompt: string,
  plan: ScenePlan
) {
  const text = prompt.toLowerCase()

  const gardenKeywords = [
    'حديقة', 'زراعة', 'نبات', 'زهرة',
    'أشجار', 'مهر', 'حصان', 'garden',
    'plant', 'flower', 'horse',
  ]

  const isGardenTopic = gardenKeywords.some((word) =>
    text.includes(word)
  )

  const isDefaultScene =
    plan.environment === 'garden' &&
    plan.characters.some((c) => c.id === 'child') &&
    plan.characters.some((c) => c.id === 'pony')

  return isDefaultScene && !isGardenTopic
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

    const generatePlan = async (retry: boolean) => {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `
أنت مخرج محترف لمشاهد تعليمية ثلاثية الأبعاد.

مهمتك تحويل طلب المعلم إلى مشهد بصري مناسب للموضوع.

طلب المعلم:
"${prompt}"

${retry ? `
تنبيه مهم: إجابتك السابقة كانت غير مناسبة للموضوع.
لا تكررها. أعد تحليل طلب المعلم من الصفر.
` : ''}

قواعد إلزامية:
1. حدد موضوع الدرس أولاً ثم اختر البيئة المناسبة له.
2. لا تستخدم garden أو child أو pony كاختيار افتراضي.
3. لا تستخدم الحديقة إلا إذا كان الموضوع يتحدث عن حديقة أو زراعة أو نباتات.
4. لا تستخدم الطفل والمهر معاً إلا إذا طلب المعلم ذلك أو كانا مناسبين جداً للموضوع.
5. إذا كان الموضوع عن الفضاء اختر space، واستخدم astronaut مع rocket وplanet وstar.
6. إذا كان عن البحار اختر underwater واستخدم fish وcoral.
7. إذا كان عن العلوم والتجارب اختر laboratory واستخدم scientist وmicroscope.
8. إذا كان عن الرياضة اختر playground واستخدم player وball وgoal.
9. إذا كان عن الزراعة اختر farm أو garden واستخدم plant وtree.
10. يجب أن تحتوي الخطة على 3 عناصر بصرية على الأقل مرتبطة بالموضوع.
11. اجعل كل حركة منطقية ومتتابعة.
12. لا تختر البيئة والشخصيات بناءً على المثال الموجود في صيغة JSON.
13. اختر فقط الأنواع المسموحة أدناه.

البيئات:
${environments.join(', ')}

الشخصيات:
${characterIds.join(', ')}

العناصر:
${objectTypes.join(', ')}

الحركات:
${actionTypes.join(', ')}

الشروط:
- من شخصية إلى 5 شخصيات.
- من 3 إلى 30 عنصراً.
- مدة المشهد من 10 إلى 60 ثانية.
- إحداثيات المواقع [x,y,z] بين -12 و12.
- start وduration بالثواني.
- العنوان باللغة العربية.
- أعد JSON فقط دون Markdown.

هيكل JSON:
{
  "title": "عنوان عربي مناسب للموضوع",
  "duration": 20,
  "environment": "space",
  "characters": [
    {
      "id": "astronaut",
      "position": [-2, 0, 0],
      "actions": [
        { "type": "walk", "start": 0, "duration": 4 },
        { "type": "wave", "start": 5, "duration": 2 }
      ]
    }
  ],
  "objects": [
    { "type": "rocket", "position": [2, 0, 0], "scale": 1 },
    { "type": "planet", "position": [4, 2, -2], "scale": 1 },
    { "type": "star", "position": [-4, 3, -2], "scale": 1 }
  ]
}
        `,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.8,
          maxOutputTokens: 4000,
        },
      })

      if (!response.text) {
        throw new Error('لم يرجع Gemini خطة للمشهد')
      }

      return JSON.parse(response.text)
    }

    let rawPlan = await generatePlan(false)

    if (!validateScenePlan(rawPlan)) {
      return NextResponse.json(
        { error: 'Gemini أعاد خطة غير متوافقة مع محرك المشاهد.' },
        { status: 502 }
      )
    }

    if (isDefaultSceneForUnrelatedPrompt(prompt, rawPlan)) {
      rawPlan = await generatePlan(true)

      if (!validateScenePlan(rawPlan)) {
        return NextResponse.json(
          { error: 'تعذر إنشاء مشهد مناسب للفكرة. حاول وصفاً أوضح.' },
          { status: 502 }
        )
      }

      if (isDefaultSceneForUnrelatedPrompt(prompt, rawPlan)) {
        return NextResponse.json(
          { error: 'النموذج كرر مشهداً غير مناسب. حاول مرة أخرى.' },
          { status: 502 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      plan: rawPlan,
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
