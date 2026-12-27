
'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import type { ScenePlan } from '@/app/(dashboard)/lesson-companion/lesson-companion-scene'
import type { HomeScenePlan } from '@/app/(dashboard)/lesson-companion/home-scene'
import {
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sparkles,
  MousePointer2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  SkipBack,
} from 'lucide-react'

const HomeScene = dynamic(() => import('@/app/(dashboard)/lesson-companion/home-scene'), { ssr: false })

const LessonCompanionScene = dynamic(
  () => import('@/app/(dashboard)/lesson-companion/lesson-companion-scene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center bg-sky-100 text-slate-600">
        جارٍ تجهيز المشهد ثلاثي الأبعاد...
      </div>
    ),
  }
)

function formatTime(value: number) {
  const seconds = Math.max(0, Math.floor(value))
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds % 60

  return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export function LessonCompanionView() {
  const [mode, setMode] = useState<'home' | 'classroom'>('home')
  const [summary, setSummary] = useState('')
  const [boardContent, setBoardContent] = useState('')
  const [instructions, setInstructions] = useState('')
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sceneKey, setSceneKey] = useState(0)
  const [scenePlan, setScenePlan] = useState<ScenePlan | HomeScenePlan | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [generated, setGenerated] = useState(false)

  const duration = scenePlan?.duration ?? 0
  const homePlan = scenePlan?.environment === 'home' ? scenePlan as HomeScenePlan : null
  const classroomPlan = scenePlan?.environment === 'classroom' ? scenePlan as ScenePlan : null

  useEffect(() => {
    if (duration > 0 && currentTime >= duration) {
      setPlaying(false)
    }
  }, [currentTime, duration])

  const startScene = () => {
    if (!scenePlan) return

    if (currentTime >= duration) {
      setCurrentTime(0)
    }

    setPlaying(true)
  }

  const pauseScene = () => {
    setPlaying(false)
  }

  const restartScene = () => {
    setPlaying(false)
    setCurrentTime(0)
    setSceneKey((value) => value + 1)

    requestAnimationFrame(() => {
      setPlaying(true)
    })
  }

  const handleTimeUpdate = (time: number) => {
    setCurrentTime((previous) =>
      Math.abs(previous - time) >= 0.1 ? time : previous
    )
  }

  const seekScene = (value: number) => {
    setCurrentTime(value)

    if (value >= duration) {
      setPlaying(false)
    }
  }

  const generateScene = async () => {
    if (!summary.trim() || generating) return

    setGenerating(true)
    setError('')
    setGenerated(false)
    setPlaying(false)

    try {
      const response = await fetch(mode === 'home' ? '/api/lesson-companion/generate-home' : '/api/lesson-companion/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: summary.trim(),
          boardContent: boardContent.trim(),
          instructions: instructions.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success || !data.plan) {
        throw new Error(
          data.error || 'تعذر إنشاء المشهد بالذكاء الاصطناعي'
        )
      }

      setScenePlan(data.plan as ScenePlan)
      setCurrentTime(0)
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
              {scenePlan?.title || 'المشهد التعليمي'}
            </h2>

            <p className="text-xs text-slate-500">
              {scenePlan
                ? homePlan ? 'المنزل · ولد واحد · غرفة نوم وحمام ومطبخ' : `الفصل · ${classroomPlan?.characters.length ?? 0} شخصيات · ${classroomPlan?.objects.length ?? 0} عنصر`
                : 'اكتب فكرة الفيديو لإنشاء مشهد ثلاثي الأبعاد'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {expanded ? (
              <Minimize2 size={17} />
            ) : (
              <Maximize2 size={17} />
            )}
            {expanded ? 'تصغير' : 'توسيع المشهد'}
          </button>
        </div>

        <div
          className={`relative ${
            expanded
              ? 'h-[calc(100dvh-65px)]'
              : 'h-[480px] md:h-[600px]'
          }`}
        >
          {homePlan ? <HomeScene key={sceneKey} playing={playing} plan={homePlan} currentTime={currentTime} onTimeUpdate={handleTimeUpdate} /> : <LessonCompanionScene key={sceneKey} playing={playing} plan={classroomPlan} currentTime={currentTime} onTimeUpdate={handleTimeUpdate} />}

          <div className="pointer-events-none absolute bottom-4 right-4 left-4 flex flex-wrap items-center justify-between gap-3">
            <div className="rounded-xl border border-white/60 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur">
              <MousePointer2 size={14} className="ml-1 inline" />
              اسحب لتدوير الكاميرا واستخدم عجلة الفأرة للتقريب
            </div>

            <div className="rounded-xl bg-slate-900/75 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
              {playing ? 'المشهد قيد التشغيل' : 'المشهد متوقف'}
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="w-12 text-center text-xs font-semibold tabular-nums text-slate-600">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) =>
                seekScene(Number(event.target.value))
              }
              disabled={!scenePlan}
              className="h-2 min-w-0 flex-1 cursor-pointer accent-blue-600 disabled:cursor-not-allowed"
              aria-label="موضع المشهد"
            />

            <span className="w-12 text-center text-xs font-semibold tabular-nums text-slate-600">
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={restartScene}
              disabled={!scenePlan || generating}
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <RotateCcw size={17} />
              إعادة
            </button>

            {playing ? (
              <button
                type="button"
                onClick={pauseScene}
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white transition hover:bg-amber-600"
              >
                <Pause size={18} />
                إيقاف مؤقت
              </button>
            ) : (
              <button
                type="button"
                onClick={startScene}
                disabled={!scenePlan || generating}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play size={18} />
                تشغيل
              </button>
            )}

            <button
              type="button"
              onClick={() => seekScene(0)}
              disabled={!scenePlan}
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <SkipBack size={17} />
              البداية
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setMode('home'); setScenePlan(null); setPlaying(false); setCurrentTime(0); setError('') }} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${mode === 'home' ? 'bg-amber-500 text-white' : 'border border-slate-300 text-slate-600'}`}>🏠 بيئة المنزل</button>
          <button type="button" onClick={() => { setMode('classroom'); setScenePlan(null); setPlaying(false); setCurrentTime(0); setError('') }} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${mode === 'classroom' ? 'bg-blue-600 text-white' : 'border border-slate-300 text-slate-600'}`}>🏫 بيئة الفصل</button>
        </div>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={20} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">
            {mode === 'home' ? 'إنشاء فيديو داخل المنزل' : 'إنشاء مشهد داخل الفصل'}
          </h2>
        </div>

        <p className="mb-4 text-sm leading-7 text-slate-500">
          {mode === 'home' ? 'اكتب ما تريد أن يفعله الولد داخل المنزل. سيحركه الذكاء الاصطناعي بين غرفة النوم والحمام والمطبخ.' : 'اكتب فكرة الدرس وسيحوّلها Gemini إلى مشهد تفاعلي داخل الفصل.'}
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
          placeholder={mode === "home" ? "مثال: الولد ينام، يرن المنبه، يستيقظ، يذهب للحمام ويغسل أسنانه ووجهه، ثم يتناول الإفطار." : "مثال: أنشئ مشهداً في الفصل يشرح فيه المعلم دورة الماء..."}
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
        />

        <div className="mt-2 text-left text-xs text-slate-400">
          {summary.length} / 3000
        </div>

        {mode === 'classroom' && <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">محتوى السبورة</label>
            <textarea
              value={boardContent}
              onChange={(event) => setBoardContent(event.target.value)}
              rows={4}
              maxLength={500}
              disabled={generating}
              placeholder="اكتب العنوان والنقاط التي تريد ظهورها على السبورة..."
              className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">تعليمات المعلم والطلاب</label>
            <textarea
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              rows={4}
              maxLength={1000}
              disabled={generating}
              placeholder="مثال: يشرح المعلم، يستمع الطلاب، يرفع أحدهم يده ثم يجيب..."
              className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            />
          </div>
        </div>}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {generated && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={19} />
            تم إنشاء المشهد. اضغط تشغيل لمشاهدته.
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            {mode === 'home' ? 'شخصية ولد واحدة ثابتة داخل منزل بثلاث غرف.' : 'الشخصيات والعناصر يحددها Gemini وفق وصف الدرس.'}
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
                Gemini ينشئ الفيديو...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                {mode === 'home' ? 'إنشاء الفيديو' : 'إنشاء المشهد'}
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  )
}
