import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60

// Gemini 3.1 Flash Lite understands the teacher's scenario and prepares
// a consistent visual brief. The dedicated image model renders the artwork.
const PLANNING_MODEL = 'gemini-3.1-flash-lite'
const IMAGE_MODEL = 'gemini-2.5-flash-image'

function getImageData(response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>) {
  for (const candidate of response.candidates ?? []) {
    for (const part of candidate.content?.parts ?? []) {
      if (part.inlineData?.data && part.inlineData.mimeType?.startsWith('image/')) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
      }
    }
  }
  return null
}

async function prepareVisualBrief(ai: GoogleGenAI, scenario: string, grade: string) {
  const response = await ai.models.generateContent({
    model: PLANNING_MODEL,
    contents: `
أنت مساعد تربوي ومخطط للمشاهد المصوّرة. حلّل الموقف التالي واكتب وصفاً بصرياً واضحاً ومختصراً يصلح لتوليد رسمين تعليميين ثنائيي الأبعاد للمشهد نفسه.

الموقف: ${scenario}
الفئة العمرية: ${grade}

المطلوب:
- حدّد الشخصيات وعمرها التقريبي وملابسها وملامحها المميزة.
- حدّد المكان والأشياء المهمة وتوزيعها في المشهد.
- اجعل الرسم مناسباً للأطفال والمدرسة، بأسلوب رسوم قصص الأطفال ثنائية الأبعاد.
- اجعل المشهد بسيطاً وواضحاً وسهل الفهم بصرياً.
- لا تكتب أي نص أو حروف داخل الصورة.
- لا تضف تفاصيل غير لازمة أو تغيّر معنى الموقف.
- لا تصف التصرف الصحيح أو الخاطئ هنا؛ صف العناصر الثابتة المشتركة فقط.

أعد الوصف البصري فقط باللغة العربية، دون مقدمة أو عناوين.`,
    config: {
      responseModalities: ['TEXT'],
      temperature: 0.3,
    },
  })

  const brief = response.text?.trim()
  if (!brief) throw new Error('لم يتمكن نموذج التحليل من إعداد وصف بصري للموقف')
  return brief
}

async function draw(
  ai: GoogleGenAI,
  visualBrief: string,
  behavior: 'wrong' | 'correct',
) {
  const isCorrect = behavior === 'correct'
  const response = await ai.models.generateContent({
    model: IMAGE_MODEL,
    contents: `
أنشئ رسماً تعليمياً توضيحياً أصلياً ثنائي الأبعاد بأسلوب رسوم قصص الأطفال، بألوان واضحة ومبهجة وتعبيرات وجه مفهومة وتكوين مرتب.

الوصف الثابت للمشهد والشخصيات:
${visualBrief}

المطلوب في هذه النسخة تحديداً:
${isCorrect
  ? 'أظهر التصرف الصحيح والإيجابي المناسب للموقف بوضوح، مع تعبيرات ودودة وحل آمن ومحترم.'
  : 'أظهر مثالاً واضحاً على التصرف غير الصحيح في الموقف، دون عنف أو إصابة أو إذلال أو تخويف. اجعل الخطأ قابلاً للنقاش والتعلم، وليس مشهداً مؤذياً.'}

حافظ على الشخصيات نفسها وملابسها والمكان والأشياء وزاوية المشهد في النسختين. غيّر التصرف وتعبيرات الوجه اللازمة فقط لإظهار الفرق بين السلوك الخاطئ والصحيح.
ممنوع وجود أي كتابة أو حروف أو أرقام أو شعارات داخل الصورة. اجعل الصورة مناسبة للعرض في مدرسة، وغير فوتوغرافية.`,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
      temperature: 0.7,
    },
  })
  return getImageData(response)
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'مفتاح Gemini غير موجود في إعدادات الخادم' }, { status: 500 })
    }

    const body = await request.json()
    const scenario = typeof body.scenario === 'string' ? body.scenario.trim() : ''
    const grade = typeof body.grade === 'string' ? body.grade.slice(0, 80) : 'المرحلة الابتدائية'

    if (!scenario) {
      return NextResponse.json({ error: 'اكتب وصف الموقف أولاً' }, { status: 400 })
    }
    if (scenario.length > 1200) {
      return NextResponse.json({ error: 'وصف الموقف طويل جداً' }, { status: 400 })
    }

    const ai = new GoogleGenAI({ apiKey })

    console.info('[SCENARIO IMAGES] preparing visual brief', { planningModel: PLANNING_MODEL })
    const visualBrief = await prepareVisualBrief(ai, scenario, grade)

    console.info('[SCENARIO IMAGES] generating illustrations', { imageModel: IMAGE_MODEL })
    const [wrong, correct] = await Promise.all([
      draw(ai, visualBrief, 'wrong'),
      draw(ai, visualBrief, 'correct'),
    ])

    if (!wrong || !correct) {
      return NextResponse.json({ error: 'لم يتمكن نموذج الصور من إرجاع الصورتين. تحقق من تفعيل نموذج Gemini للصور.' }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      models: { planning: PLANNING_MODEL, image: IMAGE_MODEL },
      images: {
        wrong,
        correct,
        wrongCaption: 'مثال على التصرف الخاطئ',
        correctCaption: 'التصرف الصحيح الذي نتعلمه',
      },
    })
  } catch (error) {
    console.error('[SCENARIO IMAGES] generation error:', error)
    return NextResponse.json({ error: 'تعذر رسم صور الموقف. تحقق من إعدادات Gemini وحاول مرة أخرى.' }, { status: 500 })
  }
}
