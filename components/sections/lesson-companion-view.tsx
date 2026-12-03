
'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import {
  BookOpen,
  Play,
  Square,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sparkles,
  MousePointer2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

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

const LessonCompanionScene = dynamic(
  () =>
    import('@/app/(dashboard)/lesson-companion/lesson-companion-scene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center bg-sky-100 text-slate-600">
        جارٍ تجهيز المشهد ثلاثي الأبعاد...
      </div>
    ),
  }
)

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sceneKey, setSceneKey] = useState(0)

  const [scenePlan, setScenePlan] = useState<ScenePlan | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [generated, setGenerated] = useState(false)

  const startScene = () => setPlaying(true)

  const stopScene = () => setPlaying(false)

  const restartScene = () => {
    setPlaying(false)
    setSceneKey((value) => value + 1)
    setPlaying(true)
  }

  const generateScene = async () => {
    if (!summary.trim() || generating) return

    setGenerating(true)
    setError('')
    setGenerated(false)
    setPlaying(false)

    try {
      const response = await fetch('/api/lesson-companion/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: summary.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success || !data.plan) {
        throw new Error(
          data.error || 'تعذر إنشاء المشهد بالذكاء الاصطناعي'
        )
      }

      setScenePlan(data.plan as ScenePlan)
      setSceneKey((value) => value + 1)
      setGenerated(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي'
      )
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div dir="rtl" className="w-full space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <BookOpen size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            المعلم المساعد
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            مشاهد تعليمية تفاعلية ثلاثية الأبعاد بالذكاء الاصطناعي
          </p>
        </div>
      </div>

      <section
        className={`overflow-hidden border border-slate-200 bg-slate-100 shadow-sm ${
          expanded
            ? 'fixed inset-0 z-[9999] h-[100dvh] w-screen rounded-none'
            : 'rounded-3xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="font-bold text-slate-800">
              {scenePlan?.title || 'مشهد الحديقة'}
            </h2>

            <p className="text-xs text-slate-500">
              {scenePlan
                ? 'مشهد تم إنشاؤه بناءً على وصف المعلم'
                : 'طفل يقترب من مهر صغير ويتفاعل معه'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {expanded ? (
              <>
                <Minimize2 size={17} />
                تصغير
              </>
            ) : (
              <>
                <Maximize2 size={17} />
                توسيع المشهد
              </>
            )}
          </button>
        </div>

        <div
          className={`relative ${
            expanded
              ? 'h-[calc(100dvh-65px)]'
              : 'h-[480px] md:h-[600px]'
          }`}
        >
          <LessonCompanionScene
            key={sceneKey}
            playing={playing}
            plan={scenePlan}
          />

          <div className="pointer-events-none absolute bottom-4 right-4 left-4 flex flex-wrap items-center justify-between gap-3">
            <div className="rounded-xl border border-white/60 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur">
              <MousePointer2 size={14} className="ml-1 inline" />
              اسحب لتدوير الكاميرا واستخدم عجلة الفأرة للتقريب
            </div>

            <div className="rounded-xl bg-slate-900/75 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
              {playing ? 'المشهد قيد التشغيل' : 'المشهد جاهز'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-200 bg-white p-4">
          <button
            type="button"
            onClick={startScene}
            disabled={playing || generating}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play size={18} />
            تشغيل المشهد
          </button>

          <button
            type="button"
            onClick={stopScene}
            disabled={!playing}
            className="flex items-center gap-2 rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Square size={17} />
            إيقاف
          </button>

          <button
            type="button"
            onClick={restartScene}
            disabled={generating}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <RotateCcw size={17} />
            إعادة المشهد
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={20} className="text-blue-600" />

          <h2 className="text-lg font-bold text-slate-800">
            إنشاء مشهد بالذكاء الاصطناعي
          </h2>
        </div>

        <p className="mb-4 text-sm leading-7 text-slate-500">
          اكتب وصف المشهد الذي تريد إنشاءه. سيقوم Gemini بفهم طلبك
          وتحويله إلى تسلسل حركات تنفذه الشخصيات ثلاثية الأبعاد.
        </p>

        <textarea
          value={summary}
          onChange={(event) => {
            setSummary(event.target.value)
            setGenerated(false)
            setError('')
          }}
          rows={5}
          maxLength={3000}
          disabled={generating}
          placeholder="مثال: أريد طفلاً يمشي في الحديقة باتجاه مهر صغير، ثم يتوقف ويمد يده ليلعب معه، وبعدها يخفض المهر رأسه باتجاه الطفل..."
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
        />

        <div className="mt-2 text-left text-xs text-slate-400">
          {summary.length} / 3000
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {generated && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={19} />
            تم إنشاء المشهد بنجاح. اضغط تشغيل لمشاهدة النتيجة.
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            حالياً الشخصيات المتاحة: الطفل والمهر، والبيئة: الحديقة.
          </p>

          <button
            type="button"
            onClick={generateScene}
            disabled={!summary.trim() || generating}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {generating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Gemini ينشئ المشهد...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                إنشاء المشهد بالذكاء الاصطناعي
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  )
}
