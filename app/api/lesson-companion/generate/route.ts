import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MODEL = 'gemini-3.5-flash-lite'
const MAX_PROMPT_LENGTH = 3000

// أسماء البيئات مطابقة تماماً لأسماء ملفات مكتبة البيئات.
const environments = [
  'kitchen', 'living-room', 'bedroom', 'bathroom', 'dining-room',
  'classroom', 'science-lab', 'library', 'computer-lab', 'art-room',
  'planetarium', 'forest', 'desert', 'beach', 'arctic', 'underwater',
  'volcano', 'mountains', 'farm', 'playground', 'city', 'airport',
  'train-station', 'supermarket', 'restaurant', 'bakery', 'hospital',
  'clinic', 'police-station', 'fire-station', 'zoo', 'museum', 'castle',
  'theater', 'space', 'rocket-launch', 'restaurant-kitchen', 'workshop',
  'fuel-station', 'museum-egypt', 'greenhouse', 'farmhouse',
  'sports-stadium', 'cafe',
  // توافق مع الخطط القديمة
  'garden', 'laboratory',
] as const

const characterIds = [
  'child', 'pony', 'robot', 'astronaut', 'scientist', 'player', 'fish',
] as const

const objectTypes = [
  'tree', 'flower', 'ball', 'table', 'chair', 'rocket', 'planet', 'house',
  'plant', 'rock', 'coral', 'star', 'cloud', 'goal', 'book', 'microscope',
] as const

const actionTypes = [
  'walk', 'turn', 'jump', 'wave', 'reach', 'lower_head', 'idle',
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
    value.every((item) =>
      typeof item === 'number' && Number.isFinite(item) && Math.abs(item) <= 12
    )
  )
}

function validateScenePlan(data: unknown): data is ScenePlan {
  if (!data || typeof data !== 'object') return false
  const plan = data as Record<string, unknown>

  if (
    typeof plan.title !== 'string' || !plan.title.trim() || plan.title.length > 100 ||
    !environments.includes(plan.environment as ScenePlan['environment']) ||
    typeof plan.duration !== 'number' || !Number.isFinite(plan.duration) ||
    plan.duration < 3 || plan.duration > 120 ||
    !Array.isArray(plan.characters) || plan.characters.length < 1 || plan.characters.length > 5 ||
    !Array.isArray(plan.objects) || plan.objects.length > 30
  ) return false

  const ids = new Set<string>()
  for (const character of plan.characters) {
    if (!character || typeof character !== 'object') return false
    const item = character as Record<string, unknown>
    if (
      !characterIds.includes(item.id as ScenePlan['characters'][number]['id']) ||
      ids.has(item.id as string) || !isPosition(item.position) ||
      !Array.isArray(item.actions) || item.actions.length > 20 ||
      (item.color !== undefined &&
        (typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) return false
    ids.add(item.id as string)

    for (const action of item.actions) {
      if (!action || typeof action !== 'object') return false
      const step = action as Record<string, unknown>
      if (
        !actionTypes.includes(step.type as ScenePlan['characters'][number]['actions'][number]['type']) ||
        typeof step.start !== 'number' || !Number.isFinite(step.start) ||
        step.start < 0 || step.start > plan.duration ||
        typeof step.duration !== 'number' || !Number.isFinite(step.duration) ||
        step.duration < 0 || step.duration > 60 ||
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
        (typeof item.scale !== 'number' || !Number.isFinite(item.scale) || item.scale < 0.2 || item.scale > 4)) ||
      (item.color !== undefined &&
        (typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color)))
    ) return false
  }
  return true
}

function isDefaultSceneForUnrelatedPrompt(prompt: string, plan: ScenePlan) {
  const text = prompt.toLowerCase()
  const gardenKeywords = [
    'حديقة', 'زراعة', 'نبات', 'زهرة', 'أشجار', 'مهر', 'حصان',
    'garden', 'plant', 'flower', 'horse',
  ]
  const isGardenTopic = gardenKeywords.some((word) => text.includes(word))
  const isDefaultScene = plan.environment === 'garden' &&
    plan.characters.some((c) => c.id === 'child') &&
    plan.characters.some((c) => c.id === 'pony')
  return isDefaultScene && !isGardenTopic
}

const environmentGuidance = `
اختيار البيئة حسب الموضوع (هذه إرشادات وليست قائمة مغلقة):
- الطبخ والطعام داخل المنزل: kitchen أو dining-room.
- إعداد الطعام في منشأة تجارية: restaurant-kitchen أو restaurant أو bakery أو cafe.
- المنزل والحياة اليومية: living-room أو bedroom أو bathroom.
- التعليم والقراءة والرسم والحاسوب: classroom أو library أو art-room أو computer-lab.
- التجارب والعلوم: science-lab (ويقبل الاسم القديم laboratory).
- الفضاء والكواكب: space أو planetarium أو rocket-launch.
- الطبيعة: forest أو desert أو beach أو arctic أو mountains أو volcano.
- البحر والكائنات البحرية: underwater.
- الزراعة والحيوانات والنباتات: farm أو farmhouse أو greenhouse أو zoo.
- الرياضة: sports-stadium أو playground.
- المدينة والخدمات: city أو airport أو train-station أو supermarket أو hospital أو clinic أو police-station أو fire-station أو fuel-station أو workshop.
- التاريخ والآثار: museum أو museum-egypt أو castle أو theater.
اختر أدق بيئة من القائمة، ولا تستخدم garden كاختيار افتراضي.
`

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'مفتاح Gemini غير موجود في إعدادات الخادم' }, { status: 500 })
    }

    const body = await request.json()
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
    if (!prompt) return NextResponse.json({ error: 'اكتب وصف المشهد أولاً' }, { status: 400 })
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json({ error: 'الوصف طويل جداً، اختصره قليلاً' }, { status: 400 })
    }

    const ai = new GoogleGenAI({ apiKey })
    const generatePlan = async (retry: boolean): Promise<unknown> => {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `
أنت مخرج ومصمم مشاهد تعليمية ثلاثية الأبعاد.
حوّل طلب المعلم إلى خطة مشهد عملية وواضحة لمحرك Three.js.

طلب المعلم:
"${prompt}"

${retry ? 'المحاولة السابقة لم تكن مناسبة. أعد تحليل الموضوع واختر بيئة مختلفة وأكثر دقة، ولا تكرر garden مع child وpony.' : ''}

قواعد إلزامية:
1. افهم موضوع الدرس قبل اختيار البيئة.
2. اختر environment واحدة من القائمة المطابقة تماماً لأسماء ملفات المكتبة.
3. لا تختَر garden أو child أو pony تلقائياً.
4. لا تستخدم الطفل والمهر معاً إلا إذا طلبهما المعلم وكانا مناسبين.
5. اختر شخصيات وعناصر مرتبطة مباشرة بالموضوع.
6. ضع 3 عناصر objects على الأقل مرتبطة بالموضوع، إذا كانت مناسبة للعرض.
7. اجعل الحركة منطقية ومتتابعة، ولا تجعل كل الشخصيات تؤدي الحركة نفسها.
8. لا تستخدم أنواعاً غير موجودة في القوائم.
9. البيئة المختارة ترسم المكان الأساسي بالفعل؛ استخدم objects لإضافة عناصر تعليمية مرتبطة بالدرس، ولا تكرر عناصر المكان بشكل عشوائي.

${environmentGuidance}

البيئات المتاحة:
${environments.join(', ')}

الشخصيات المتاحة:
${characterIds.join(', ')}

العناصر الإضافية المتاحة:
${objectTypes.join(', ')}

الحركات:
${actionTypes.join(', ')}

الشروط:
- من شخصية واحدة إلى 5 شخصيات.
- من 3 إلى 30 عنصراً.
- مدة المشهد من 10 إلى 60 ثانية.
- المواقع [x,y,z] ضمن -12 إلى 12.
- start وduration بالثواني.
- العنوان باللغة العربية.
- أعد JSON فقط دون Markdown أو شرح.

هيكل JSON:
{
  "title": "عنوان عربي مناسب للموضوع",
  "duration": 20,
  "environment": "science-lab",
  "characters": [
    { "id": "scientist", "position": [-2, 0, 0], "actions": [
      { "type": "walk", "start": 0, "duration": 4 },
      { "type": "reach", "start": 5, "duration": 2 }
    ] }
  ],
  "objects": [
    { "type": "microscope", "position": [2, 0, 0], "scale": 1 },
    { "type": "book", "position": [3, 0, -1], "scale": 1 },
    { "type": "plant", "position": [-3, 0, -2], "scale": 1 }
  ]
}
        `,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.8,
          maxOutputTokens: 4000,
        },
      })
      if (!response.text) throw new Error('لم يرجع Gemini خطة للمشهد')
      return JSON.parse(response.text)
    }

    let rawPlan = await generatePlan(false)
    if (!validateScenePlan(rawPlan)) {
      return NextResponse.json({ error: 'Gemini أعاد خطة غير متوافقة مع محرك المشاهد.' }, { status: 502 })
    }

    if (isDefaultSceneForUnrelatedPrompt(prompt, rawPlan)) {
      rawPlan = await generatePlan(true)
      if (!validateScenePlan(rawPlan)) {
        return NextResponse.json({ error: 'تعذر إنشاء مشهد مناسب للفكرة. حاول وصفاً أوضح.' }, { status: 502 })
      }
      if (isDefaultSceneForUnrelatedPrompt(prompt, rawPlan)) {
        return NextResponse.json({ error: 'النموذج كرر مشهداً غير مناسب. حاول مرة أخرى.' }, { status: 502 })
      }
    }

    return NextResponse.json({ success: true, plan: rawPlan })
  } catch (error) {
    console.error('Lesson Companion Generation Error:', error)
    const message = error instanceof Error ? error.message : ''
    if (message.toLowerCase().includes('not found') || message.toLowerCase().includes('model')) {
      return NextResponse.json({ error: `تعذر الوصول إلى النموذج ${MODEL}. تحقق من Model ID في AI Studio.` }, { status: 502 })
    }
    return NextResponse.json({ error: 'تعذر إنشاء المشهد. تحقق من إعدادات Gemini وحاول مرة أخرى.' }, { status: 500 })
  }
}
