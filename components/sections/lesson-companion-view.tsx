
'use client'

import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Eraser,
  Volume2,
  Square,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Play,
} from 'lucide-react'

function paginateText(text: string, maxChars = 210) {
  const words = text.trim().split(/\s+/)
  const pages: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word

    if (candidate.length > maxChars && current) {
      pages.push(current)
      current = word
    } else {
      current = candidate
    }
  }

  if (current) pages.push(current)

  return pages
}

function TeacherCharacter({ speaking }: { speaking: boolean }) {
  return (
    <svg
      viewBox="0 0 300 390"
      role="img"
      aria-label="المعلم المساعد"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="thobe" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dce5ee" />
        </linearGradient>
        <linearGradient id="ghutra" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e3e8ed" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="148" cy="371" rx="94" ry="12" fill="#0f172a" opacity=".12" />

      {/* Legs and shoes */}
      <path d="M105 302 L103 352 Q102 363 90 366 L78 369 Q73 375 85 378 L135 378 Q143 374 139 364 L143 307Z" fill="#263548" />
      <path d="M160 306 L164 353 Q164 364 177 367 L192 370 Q199 376 188 379 L143 379 Q134 374 139 364 L133 308Z" fill="#263548" />
      <path d="M78 369 Q99 362 137 369 L140 378 L84 378 Q72 376 78 369Z" fill="#111827" />
      <path d="M143 369 Q164 362 192 370 Q203 377 188 379 L143 379Z" fill="#111827" />

      {/* Body */}
      <path
        d="M104 166 Q119 150 145 150 Q173 150 192 168 L210 316 Q153 334 91 316Z"
        fill="url(#thobe)"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <path d="M145 159 L145 320" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M139 163 L151 163 L148 177 L142 177Z" fill="#e2e8f0" />
      <circle cx="146" cy="191" r="2.5" fill="#94a3b8" />
      <circle cx="146" cy="210" r="2.5" fill="#94a3b8" />
      <circle cx="146" cy="229" r="2.5" fill="#94a3b8" />

      {/* Neck */}
      <path d="M130 135 L132 160 Q146 173 161 159 L160 134Z" fill="#b97851" />

      {/* Left arm */}
      <g className={speaking ? 'teacher-arm-left' : ''}>
        <path
          d="M105 174 Q88 174 82 196 L67 252 Q62 267 76 271 Q89 273 94 258 L118 207Z"
          fill="url(#thobe)"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <path d="M68 250 Q61 265 75 274 Q87 277 94 261 L89 248Z" fill="#b97851" />
      </g>

      {/* Right arm */}
      <g className={speaking ? 'teacher-arm-right' : ''}>
        <path
          d="M188 174 Q211 177 216 197 L231 232 Q237 246 224 253 Q211 258 205 243 L181 209Z"
          fill="url(#thobe)"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <path d="M224 238 Q237 244 234 256 Q230 269 217 263 L207 249Z" fill="#b97851" />
        <path d="M222 253 Q231 245 235 253 Q237 261 228 266 L219 263Z" fill="#b97851" />
      </g>

      {/* Head */}
      <ellipse cx="146" cy="99" rx="48" ry="55" fill="#b97851" />

      {/* Ghutra */}
      <path
        d="M97 91 Q91 35 143 24 Q195 29 196 88 L185 143 Q173 131 164 117 L159 73 Q144 91 125 75 L112 139 Q100 127 97 91Z"
        fill="url(#ghutra)"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <path d="M102 66 Q146 42 190 68" fill="none" stroke="#d6dee6" strokeWidth="3" />
      <path d="M103 83 Q116 73 127 75" fill="none" stroke="#d6dee6" strokeWidth="2" />

      {/* Agal */}
      <path
        d="M105 58 Q145 42 187 59"
        fill="none"
        stroke="#171717"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M108 64 Q146 49 184 65"
        fill="none"
        stroke="#292524"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Face */}
      <ellipse cx="127" cy="101" rx="4" ry="5" fill="#33251e" />
      <ellipse cx="166" cy="101" rx="4" ry="5" fill="#33251e" />
      <path d="M140 109 Q145 113 150 109" fill="none" stroke="#925b3e" strokeWidth="2" />

      {/* Smile / talking mouth */}
      {speaking ? (
        <ellipse
          cx="146"
          cy="128"
          rx="7"
          ry="9"
          fill="#5c2525"
          className="teacher-mouth"
        />
      ) : (
        <path
          d="M134 125 Q146 137 158 125"
          fill="none"
          stroke="#713c32"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Beard */}
      <path
        d="M119 132 Q123 155 146 158 Q170 155 175 132 Q165 145 146 145 Q130 145 119 132Z"
        fill="#51392e"
        opacity=".92"
      />
    </svg>
  )
}

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')
  const [pages, setPages] = useState<string[]>([])
  const [pageIndex, setPageIndex] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null)
  const runId = useRef(0)

  const stopSpeaking = () => {
    runId.current += 1
    window.speechSynthesis?.cancel()
    currentUtterance.current = null
    setIsSpeaking(false)
  }

  const speakPages = (textPages: string[], index: number, currentRun: number) => {
    if (currentRun !== runId.current) return

    if (index >= textPages.length) {
      currentUtterance.current = null
      setIsSpeaking(false)
      setIsFinished(true)
      return
    }

    setPageIndex(index)

    const utterance = new SpeechSynthesisUtterance(textPages[index])
    utterance.lang = 'ar-BH'
    utterance.rate = 0.88
    utterance.pitch = 1
    utterance.volume = 1

    const voices = window.speechSynthesis.getVoices()
    const arabicVoice =
      voices.find((voice) => voice.lang.toLowerCase() === 'ar-bh') ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith('ar'))

    if (arabicVoice) utterance.voice = arabicVoice

    utterance.onstart = () => {
      if (currentRun === runId.current) setIsSpeaking(true)
    }

    utterance.onend = () => {
      if (currentRun !== runId.current) return

      // Move to the next board page only after this page finishes speaking.
      speakPages(textPages, index + 1, currentRun)
    }

    utterance.onerror = (event) => {
      if (currentRun !== runId.current || event.error === 'canceled') return

      currentUtterance.current = null
      setIsSpeaking(false)
    }

    currentUtterance.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const startSpeaking = () => {
    if (!summary.trim()) return

    if (!('speechSynthesis' in window)) {
      alert('المتصفح لا يدعم القراءة الصوتية')
      return
    }

    stopSpeaking()

    const newPages = paginateText(summary)
    const currentRun = runId.current

    setPages(newPages)
    setPageIndex(0)
    setIsFinished(false)
    setIsSpeaking(true)

    speakPages(newPages, 0, currentRun)
  }

  const clearSummary = () => {
    stopSpeaking()
    setSummary('')
    setPages([])
    setPageIndex(0)
    setIsFinished(false)
  }

  const showPreviousPage = () => {
    if (pageIndex > 0) setPageIndex((value) => value - 1)
  }

  const showNextPage = () => {
    if (pageIndex < pages.length - 1) {
      setPageIndex((value) => value + 1)
    }
  }

  useEffect(() => {
    return () => {
      runId.current += 1
      window.speechSynthesis?.cancel()
    }
  }, [])

  const visiblePages = pages.length > 0
    ? pages
    : summary.trim()
      ? paginateText(summary)
      : []

  const currentPage = visiblePages[pageIndex] || ''

  return (
    <div dir="rtl" className="w-full space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @keyframes teacherTalk {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.72); }
        }

        @keyframes teacherGesture {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-9deg); }
          50% { transform: rotate(8deg); }
          75% { transform: rotate(-5deg); }
        }

        @keyframes teacherWave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-13deg); }
        }

        .teacher-mouth {
          transform-origin: center;
          animation: teacherTalk 0.22s infinite;
        }

        .teacher-arm-left {
          transform-box: fill-box;
          transform-origin: 80% 15%;
          animation: teacherGesture 1.3s infinite ease-in-out;
        }

        .teacher-arm-right {
          transform-box: fill-box;
          transform-origin: 15% 15%;
          animation: teacherWave 1.5s infinite ease-in-out;
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <BookOpen size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            المعلم المساعد
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            معلمك يشرح ملخص الدرس صفحة بصفحة
          </p>
        </div>
      </div>

      {/* Classroom scene */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-sky-100 to-slate-100 p-4 shadow-sm md:p-8">
        <div className="mx-auto flex min-h-[360px] max-w-5xl flex-col-reverse items-center justify-center gap-5 md:min-h-[440px] md:flex-row md:gap-8">

          {/* Teacher */}
          <div className="flex w-full max-w-[230px] shrink-0 items-end justify-center md:w-[30%]">
            <div className="h-[300px] w-full md:h-[380px]">
              <TeacherCharacter speaking={isSpeaking} />
            </div>
          </div>

          {/* Board */}
          <div className="w-full min-w-0 flex-1">
            <div className="rounded-xl border-[10px] border-[#85552f] bg-[#174b3b] p-3 shadow-xl md:border-[14px] md:p-5">
              <div className="flex min-h-[230px] flex-col rounded-sm border border-white/15 bg-[#174b3b] p-4 md:min-h-[290px] md:p-6">

                <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/20 pb-3">
                  <span className="text-sm font-bold text-white md:text-base">
                    ملخص الدرس
                  </span>

                  {visiblePages.length > 0 && (
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                      الصفحة {pageIndex + 1} من {visiblePages.length}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 items-center">
                  {currentPage ? (
                    <p
                      key={pageIndex}
                      className="w-full whitespace-pre-wrap break-words text-right text-lg font-semibold leading-[2.1] text-white md:text-xl"
                    >
                      {currentPage}
                    </p>
                  ) : (
                    <p className="w-full text-center text-sm text-emerald-100/70 md:text-base">
                      اكتب ملخص الدرس ليظهر هنا
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3">
                  <button
                    type="button"
                    onClick={showPreviousPage}
                    disabled={pageIndex === 0}
                    aria-label="الصفحة السابقة"
                    className="rounded-lg p-2 text-white transition hover:bg-white/10 disabled:opacity-25"
                  >
                    <ChevronRight size={22} />
                  </button>

                  <span className="text-xs text-emerald-100">
                    {isSpeaking
                      ? 'المعلم يشرح الآن...'
                      : isFinished
                        ? 'انتهى شرح الملخص'
                        : 'جاهز للشرح'}
                  </span>

                  <button
                    type="button"
                    onClick={showNextPage}
                    disabled={pageIndex >= visiblePages.length - 1}
                    aria-label="الصفحة التالية"
                    className="rounded-lg p-2 text-white transition hover:bg-white/10 disabled:opacity-25"
                  >
                    <ChevronLeft size={22} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary controls */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="mb-2 text-lg font-bold text-slate-800">
          إعداد ملخص الدرس
        </h2>

        <p className="mb-4 text-sm text-slate-500">
          اكتب الملخص وسيقسمه المعلم تلقائياً إلى صفحات، ويقرأ كل صفحة قبل الانتقال إلى التالية.
        </p>

        <textarea
          value={summary}
          onChange={(event) => {
            stopSpeaking()
            setSummary(event.target.value)
            setPages([])
            setPageIndex(0)
            setIsFinished(false)
          }}
          placeholder="اكتب ملخص الدرس هنا..."
          rows={6}
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startSpeaking}
            disabled={!summary.trim() || isSpeaking}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Volume2 size={18} />
            استمع إلى المعلم
          </button>

          <button
            type="button"
            onClick={stopSpeaking}
            disabled={!isSpeaking}
            className="flex items-center gap-2 rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Square size={18} />
            إيقاف
          </button>

          <button
            type="button"
            onClick={startSpeaking}
            disabled={!summary.trim()}
            className="flex items-center gap-2 rounded-xl border border-blue-300 px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={18} />
            إعادة القراءة
          </button>

          <button
            type="button"
            onClick={clearSummary}
            disabled={!summary}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Eraser size={18} />
            مسح الملخص
          </button>
        </div>

        {isSpeaking && (
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600">
            <Volume2 size={17} />
            المعلم يقرأ الصفحة {pageIndex + 1} من {visiblePages.length}
          </p>
        )}

        {isFinished && (
          <p className="mt-4 text-sm font-semibold text-emerald-600">
            أحسنتم! انتهى المعلم من شرح جميع صفحات الملخص.
          </p>
        )}
      </div>
    </div>
  )
}
