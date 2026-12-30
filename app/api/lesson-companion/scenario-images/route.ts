import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60

const MODEL = 'gemini-2.5-flash-image'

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

async function draw(ai: GoogleGenAI, scenario: string, grade: string, behavior: 'wrong' | 'correct') {
  const isCorrect = behavior === 'correct'
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `
ارسم صورة تعليمية توضيحية أصلية لموقف مدرسي للأطفال، بأسلوب رسوم قصص الأطفال ثنائي الأبعاد، ألوان واضحة ومبهجة، تعبيرات وجه مفهومة، تكوين مرتب، دون أي كتابة أو حروف أو شعارات داخل الصورة.

الموقف نفسه: ${scenario}
الفئة العمرية: ${grade}

المطلوب في هذه الصورة تحديداً: ${isCorrect
  ? 'أظهر التصرف الصحيح والإيجابي المناسب للموقف بوضوح، مع تعبيرات ودودة وحل آمن ومحترم.'
  : 'أظهر مثالاً واضحاً على التصرف غير الصحيح في الموقف، دون عنف أو إصابة أو إذلال أو تخويف. اجعل الخطأ قابلاً للنقاش والتعلم، وليس مشهداً مؤذياً.'}

حافظ على نفس الشخصيات والمكان والملابس والتكوين العام الذي يمكن استخدامه في صورة مقارنة للمشهد نفسه. اجعل الصورة مناسبة للعرض في مدرسة، وغير فوتوغرافية.`,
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
    const [wrong, correct] = await Promise.all([
      draw(ai, scenario, grade, 'wrong'),
      draw(ai, scenario, grade, 'correct'),
    ])

    if (!wrong || !correct) {
      return NextResponse.json({ error: 'لم يتمكن نموذج الصور من إرجاع الصورتين. تحقق من تفعيل نموذج Gemini للصور.' }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      images: {
        wrong,
        correct,
        wrongCaption: 'مثال على التصرف الخاطئ',
        correctCaption: 'التصرف الصحيح الذي نتعلمه',
      },
    })
  } catch (error) {
    console.error('Scenario image generation error:', error)
    return NextResponse.json({ error: 'تعذر رسم صور الموقف. تحقق من إعدادات Gemini وحاول مرة أخرى.' }, { status: 500 })
  }
}
