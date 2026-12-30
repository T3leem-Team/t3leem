'use client'

import { useState } from 'react'
import { Bot, Eye, EyeOff, LoaderCircle, Save, Sparkles } from 'lucide-react'

type ScenarioImages = {
  wrong: string
  correct: string
  wrongCaption: string
  correctCaption: string
  value: string
}

export function LessonCompanionView() {
  const [instructions, setInstructions] = useState('اكتب هنا تعليمات المساعد التي تحدد طريقة الشرح، أسلوب التفاعل، ومستوى اللغة المناسب للطلاب.')
  const [saved, setSaved] = useState(false)
  const [scenario, setScenario] = useState('')
  const [grade, setGrade] = useState('المرحلة الابتدائية')
  const [images, setImages] = useState<ScenarioImages | null>(null)
  const [showCorrect, setShowCorrect] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generateScenario() {
    if (!scenario.trim() || loading) return
    setLoading(true)
    setError('')
    setImages(null)
    setShowCorrect(false)

    try {
      const response = await fetch('/api/lesson-companion/scenario-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: scenario.trim(), grade }),
      })
      const data = await response.json()
      if (!response.ok || !data.images?.wrong || !data.images?.correct) {
        throw new Error(data.error || 'تعذر إنشاء صور الموقفين.')
      }
      setImages(data.images)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الصور.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main dir="rtl" className="w-full space-y-6 p-4 md:p-6">
      <header className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700"><Bot size={25}/></div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">المعلم المساعد</h1>
          <p className="mt-1 text-sm text-slate-500">أنشطة تعليمية مصوّرة بالذكاء الاصطناعي</p>
        </div>
      </header>

      <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="flex items-center gap-2">
          <Sparkles size={21} className="text-blue-600"/>
          <h2 className="text-lg font-bold text-slate-900">موقف صحيح وموقف خاطئ</h2>
        </div>
        <p className="text-sm leading-7 text-slate-600">
          اكتب الموقف الذي تريد تعليمه للطلاب. سينشئ الذكاء الاصطناعي صورتين توضيحيتين للموقف نفسه: صورة للتصرف الخاطئ تظهر أولاً، ثم صورة التصرف الصحيح عند الضغط على زر الكشف.
        </p>

        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <label className="space-y-2">
            <span className="text-sm font-bold text-slate-700">وصف الموقف</span>
            <textarea
              value={scenario}
              onChange={(event) => setScenario(event.target.value)}
              rows={4}
              maxLength={1200}
              placeholder="مثال: طالب يرى زميله يسقط كتبه على الأرض..."
              className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-sm leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <span className="text-xs text-slate-400">{scenario.length} / 1200</span>
          </label>
          <label className="space-y-2">
            <span className="text-sm font-bold text-slate-700">المرحلة الدراسية</span>
            <select value={grade} onChange={(event) => setGrade(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500">
              <option>المرحلة الابتدائية</option>
              <option>المرحلة الإعدادية</option>
              <option>المرحلة الثانوية</option>
            </select>
            <button type="button" onClick={generateScenario} disabled={!scenario.trim() || loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <LoaderCircle size={18} className="animate-spin"/> : <Sparkles size={18}/>}
              {loading ? 'جاري رسم الصورتين...' : 'ارسم الموقفين'}
            </button>
          </label>
        </div>

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl bg-slate-50 text-sm text-slate-500">
            <LoaderCircle size={28} className="animate-spin text-blue-600"/>
            الذكاء الاصطناعي يرسم الموقف الخاطئ والصحيح...
          </div>
        )}

        {images && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 md:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className={showCorrect ? 'text-sm font-bold text-emerald-700' : 'text-sm font-bold text-amber-700'}>{showCorrect ? 'التصرف الصحيح' : 'التصرف الخاطئ'}</span>
                <h3 className="mt-1 font-bold text-slate-900">{showCorrect ? images.correctCaption : images.wrongCaption}</h3>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-500">صورة توضيحية</span>
            </div>
            <img
              src={showCorrect ? images.correct : images.wrong}
              alt={showCorrect ? 'رسم توضيحي للتصرف الصحيح' : 'رسم توضيحي للتصرف الخاطئ'}
              className="mx-auto max-h-[560px] w-full rounded-xl border border-slate-200 bg-white object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {!showCorrect ? (
                <button type="button" onClick={() => setShowCorrect(true)} className="mr-auto flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700">
                  <Eye size={17}/>اعرض التصرف الصحيح
                </button>
              ) : (
                <button type="button" onClick={() => setShowCorrect(false)} className="mr-auto flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white hover:bg-amber-700">
                  <EyeOff size={17}/>ارجع للتصرف الخاطئ
                </button>
              )}
            </div>
            <p className="text-xs leading-6 text-slate-500">اعرض الصورة الخاطئة أولاً وناقش الطلاب فيها، ثم اكشف الصورة الصحيحة. راجع الصور قبل استخدامها في الصف.</p>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-3 flex items-center gap-2">
          <Bot size={20} className="text-blue-600"/>
          <h2 className="text-lg font-bold text-slate-900">تعليمات المساعد</h2>
        </div>
        <p className="mb-4 text-sm leading-7 text-slate-500">حدد طريقة شرح المساعد وتفاعله مع الطلاب.</p>
        <textarea value={instructions} onChange={(event) => { setInstructions(event.target.value); setSaved(false) }} rows={5} maxLength={5000} className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-sm leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="اكتب تعليمات المساعد..."/>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">{instructions.length} / 5000</span>
          <button type="button" onClick={() => setSaved(true)} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"><Save size={17}/>{saved ? 'تم الحفظ مؤقتاً' : 'حفظ التعليمات'}</button>
        </div>
      </section>
    </main>
  )
}
