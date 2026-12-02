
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
  Maximize2,
  Minimize2,
  X,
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
      className="h-full w-full drop-shadow-xl"
    >
      <defs>
        <linearGradient id="teacherSuit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#344b68" />
          <stop offset="100%" stopColor="#172a43" />
        </linearGradient>
        <linearGradient id="teacherShirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dce8f3" />
        </linearGradient>
        <linearGradient id="teacherSkin" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#e7b58e" />
          <stop offset="100%" stopColor="#c88761" />
        </linearGradient>
        <linearGradient id="teacherHair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#29313b" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>

      <ellipse cx="150" cy="372" rx="91" ry="11" fill="#1e293b" opacity=".15" />

      <path d="M111 296 L108 350 Q108 360 99 365 L87 370 Q81 376 94 379 L137 379 Q146 375 140 365 L147 302Z" fill="#26374e" />
      <path d="M158 301 L163 351 Q164 361 175 366 L190 370 Q198 376 187 379 L145 379 Q136 375 142 365 L136 300Z" fill="#26374e" />

      <path d="M88 366 Q108 361 138 367 L143 377 Q139 382 92 380 Q77 378 88 366Z" fill="#17212e" />
      <path d="M145 367 Q169 361 190 367 Q204 376 189 380 L146 380 Q137 377 145 367Z" fill="#17212e" />
      <path d="M92 374 Q115 378 139 375" stroke="#64748b" strokeWidth="2" fill="none" />
      <path d="M147 375 Q169 378 190 374" stroke="#64748b" strokeWidth="2" fill="none" />

      <path d="M128 132 L130 164 Q148 178 169 162 L166 132Z" fill="url(#teacherSkin)" />

      <path
        d="M108 158 Q124 146 145 148 L169 148 Q191 151 205 169 L218 310 Q151 330 83 310 L96 178Z"
        fill="url(#teacherSuit)"
        stroke="#172a43"
        strokeWidth="2"
      />

      <path d="M132 151 L148 169 L165 150 L179 164 L165 211 L148 225 L131 210 L117 164Z" fill="url(#teacherShirt)" />
      <path d="M143 164 L153 164 L158 177 L151 188 L159 248 L149 260 L139 248 L147 188 L139 177Z" fill="#b4534b" />
      <path d="M143 164 L153 164 L151 174 L145 174Z" fill="#8f3837" />

      <path d="M109 158 L132 151 L148 174 L128 211 L103 181Z" fill="#405976" stroke="#1c314a" strokeWidth="1.5" />
      <path d="M169 151 L191 159 L205 181 L178 211 L153 174Z" fill="#405976" stroke="#1c314a" strokeWidth="1.5" />

      <path d="M99 214 L112 226 L105 296" stroke="#647b96" strokeWidth="2" fill="none" opacity=".7" />
      <path d="M197 214 L184 226 L192 296" stroke="#647b96" strokeWidth="2" fill="none" opacity=".7" />
      <path d="M174 238 L192 242" stroke="#91a4b8" strokeWidth="2" />
      <circle cx="178" cy="254" r="2" fill="#cbd5e1" />
      <circle cx="178" cy="267" r="2" fill="#cbd5e1" />

      <g className={speaking ? 'teacher-arm-left' : ''}>
        <path d="M104 168 Q87 168 80 189 L61 246 Q55 263 70 270 Q84 275 92 258 L120 201Z" fill="url(#teacherSuit)" stroke="#1d3048" strokeWidth="2" />
        <path d="M62 246 Q54 263 69 273 Q84 279 93 259 L84 244Z" fill="url(#teacherSkin)" />
        <path d="M69 266 Q78 270 87 261" stroke="#b97755" strokeWidth="2" fill="none" />
      </g>

      <g className={speaking ? 'teacher-arm-right' : ''}>
        <path d="M194 169 Q211 170 218 191 L239 232 Q247 248 233 258 Q219 265 210 248 L181 203Z" fill="url(#teacherSuit)" stroke="#1d3048" strokeWidth="2" />
        <path d="M235 235 Q248 247 237 261 Q226 272 214 254 L210 242Z" fill="url(#teacherSkin)" />
        <path d="M222 257 Q232 263 239 251" stroke="#b97755" strokeWidth="2" fill="none" />
      </g>

      <ellipse cx="105" cy="99" rx="9" ry="15" fill="#c88761" />
      <ellipse cx="195" cy="99" rx="9" ry="15" fill="#c88761" />
      <ellipse cx="150" cy="99" rx="48" ry="58" fill="url(#teacherSkin)" />

      <path d="M102 93 Q96 43 133 34 Q172 22 193 55 Q202 70 198 96 L187 78 Q178 69 170 64 Q147 77 118 68 L109 91Z" fill="url(#teacherHair)" />
      <path d="M111 68 Q143 49 181 62" stroke="#45515f" strokeWidth="3" fill="none" opacity=".6" />

      <path d="M121 91 Q132 85 140 91" stroke="#49342c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M160 91 Q170 85 179 91" stroke="#49342c" strokeWidth="3.5" strokeLinecap="round" fill="none" />

      <ellipse cx="132" cy="102" rx="4.5" ry="5.5" fill="#26313b" />
      <ellipse cx="168" cy="102" rx="4.5" ry="5.5" fill="#26313b" />
      <circle cx="133" cy="100" r="1.5" fill="white" />
      <circle cx="169" cy="100" r="1.5" fill="white" />

      <path d="M149 105 Q143 119 149 121 Q154 123 158 119" stroke="#b97956" strokeWidth="2" fill="none" strokeLinecap="round" />

      {speaking ? (
        <ellipse cx="150" cy="135" rx="8" ry="10" fill="#713b3b" className="teacher-mouth" />
      ) : (
        <path d="M136 132 Q150 144 164 132" fill="none" stroke="#8b4b45" strokeWidth="3" strokeLinecap="round" />
      )}

      <path d="M116 130 Q120 158 150 162 Q180 158 184 130 Q176 145 166 148 Q150 155 134 148 Q123 143 116 130Z" fill="#39404a" opacity=".82" />
      <path d="M132 151 L147 168 L139 179 L125 158Z" fill="#f8fafc" />
      <path d="M168 151 L153 168 L161 179 L176 158Z" fill="#f8fafc" />
    </svg>
  )
}

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')
  const [pages, setPages] = useState<string[]>([])
  const [pageIndex, setPageIndex] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [speechError, setSpeechError] = useState('')
  const [voiceName, setVoiceName] = useState('')

  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null)
  const runId = useRef(0)
  const countdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const getVoices = (): Promise<SpeechSynthesisVoice[]> => {
    return new Promise((resolve) => {
      const synth = window.speechSynthesis
      const existingVoices = synth.getVoices()

      if (existingVoices.length > 0) {
        resolve(existingVoices)
        return
      }

      let completed = false

      const finish = () => {
        if (completed) return
        completed = true
        synth.removeEventListener('voiceschanged', finish)
        resolve(synth.getVoices())
      }

      synth.addEventListener('voiceschanged', finish)
      window.setTimeout(finish, 1200)
    })
  }

  const stopSpeaking = () => {
    runId.current += 1

    if (countdownTimer.current) {
      clearTimeout(countdownTimer.current)
      countdownTimer.current = null
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    currentUtterance.current = null
    setIsSpeaking(false)
    setCountdown(null)
  }

  const speakPages = async (
    textPages: string[],
    index: number,
    currentRun: number
  ) => {
    if (currentRun !== runId.current) return

    if (index >= textPages.length) {
      currentUtterance.current = null
      setIsSpeaking(false)
      setIsFinished(true)
      return
    }

    setPageIndex(index)
    setSpeechError('')

    const synth = window.speechSynthesis
    const voices = await getVoices()

    if (currentRun !== runId.current) return

    const arabicVoice =
      voices.find((voice) => voice.lang.toLowerCase() === 'ar-bh') ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith('ar')) ||
      null

    const utterance = new SpeechSynthesisUtterance(textPages[index])

    utterance.lang = arabicVoice?.lang || 'ar'
    utterance.rate = 0.88
    utterance.pitch = 1
    utterance.volume = 1

    if (arabicVoice) {
      utterance.voice = arabicVoice
      setVoiceName(arabicVoice.name)
    } else {
      setVoiceName('الصوت العربي الافتراضي')
    }

    utterance.onstart = () => {
      if (currentRun === runId.current) {
        setIsSpeaking(true)
        setSpeechError('')
      }
    }

    utterance.onend = () => {
      if (currentRun !== runId.current) return
      currentUtterance.current = null
      speakPages(textPages, index + 1, currentRun)
    }

    utterance.onerror = (event) => {
      if (currentRun !== runId.current) return
      if (event.error === 'canceled' || event.error === 'interrupted') return

      currentUtterance.current = null
      setIsSpeaking(false)
      setSpeechError(
        `تعذّرت القراءة الصوتية (${event.error}). جرّب مرة أخرى أو تأكد من إعدادات الصوت في الجهاز.`
      )
    }

    currentUtterance.current = utterance

    try {
      synth.resume()
      synth.speak(utterance)
    } catch {
      setIsSpeaking(false)
      setSpeechError('لم يتمكن المتصفح من تشغيل الصوت. حاول مرة أخرى.')
    }
  }

  const startSpeaking = () => {
    if (!summary.trim() || countdown !== null) return

    if (!('speechSynthesis' in window)) {
      setSpeechError('المتصفح لا يدعم القراءة الصوتية.')
      return
    }

    stopSpeaking()

    const synth = window.speechSynthesis
    const currentRun = runId.current
    const newPages = paginateText(summary)

    setPages(newPages)
    setPageIndex(0)
    setIsFinished(false)
    setSpeechError('')
    setVoiceName('')

    // تهيئة محرك الصوت مباشرة من ضغطة المستخدم
    // للمساعدة في تجاوز قيود تشغيل الصوت في متصفحات الهاتف
    try {
      synth.cancel()

      const unlockUtterance = new SpeechSynthesisUtterance('.')
      unlockUtterance.lang = 'ar'
      unlockUtterance.volume = 0
      unlockUtterance.rate = 10

      synth.speak(unlockUtterance)
    } catch {
      // نكمل العد التنازلي حتى لو لم تنجح التهيئة
    }

    const runCountdown = (number: number) => {
      if (currentRun !== runId.current) return

      if (number === 0) {
        setCountdown(null)
        speakPages(newPages, 0, currentRun)
        return
      }

      setCountdown(number)

      countdownTimer.current = setTimeout(() => {
        runCountdown(number - 1)
      }, 1000)
    }

    runCountdown(3)
  }

  const clearSummary = () => {
    stopSpeaking()
    setSummary('')
    setPages([])
    setPageIndex(0)
    setIsFinished(false)
    setSpeechError('')
    setVoiceName('')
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

      if (countdownTimer.current) {
        clearTimeout(countdownTimer.current)
      }

      window.speechSynthesis?.cancel()
    }
  }, [])

  useEffect(() => {
    if (!isExpanded) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsExpanded(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isExpanded])

  const visiblePages =
    pages.length > 0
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
          50% { transform: scaleY(0.65); }
        }

        @keyframes teacherGesture {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-7deg); }
          50% { transform: rotate(7deg); }
          75% { transform: rotate(-4deg); }
        }

        @keyframes teacherWave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-10deg); }
        }

        @keyframes countdownPop {
          0% { transform: scale(.55); opacity: 0; }
          25% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }

        .teacher-mouth {
          transform-origin: center;
          animation: teacherTalk .22s infinite;
        }

        .teacher-arm-left {
          transform-box: fill-box;
          transform-origin: 80% 15%;
          animation: teacherGesture 1.5s infinite ease-in-out;
        }

        .teacher-arm-right {
          transform-box: fill-box;
          transform-origin: 15% 15%;
          animation: teacherWave 1.8s infinite ease-in-out;
        }

        .countdown-number {
          animation: countdownPop .45s ease-out both;
        }

        .lesson-expanded {
          position: fixed !important;
          inset: 0 !important;
          z-index: 9999 !important;
          width: 100vw !important;
          height: 100vh !important;
          height: 100dvh !important;
          max-width: none !important;
          min-height: 0 !important;
          margin: 0 !important;
          padding: clamp(12px, 2vw, 30px) !important;
          border: 0 !important;
          border-radius: 0 !important;
          overflow-y: auto !important;
          overscroll-behavior: contain;
          background: linear-gradient(145deg, #dceefa, #f1f5f9) !important;
        }

        .lesson-expanded .classroom-inner {
          width: 100%;
          max-width: 1600px;
          min-height: calc(100dvh - 60px);
          margin: auto;
        }

        @media (max-width: 767px) {
          .lesson-expanded {
            padding: 10px !important;
          }

          .lesson-expanded .classroom-inner {
            min-height: calc(100dvh - 20px);
            justify-content: center;
            gap: 12px;
          }

          .lesson-expanded .teacher-container {
            max-width: 150px;
          }

          .lesson-expanded .teacher-figure {
            height: 210px;
          }

          .lesson-expanded .board-content {
            min-height: 230px;
          }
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

      {/* Classroom */}
      <div
        className={`relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-sky-100 to-slate-100 p-4 shadow-sm md:p-8 ${
          isExpanded ? 'lesson-expanded' : ''
        }`}
      >
        <div className="absolute left-3 top-3 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded((value) => !value)}
            className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-700 shadow-md transition hover:bg-white"
            aria-label={isExpanded ? 'تصغير العرض' : 'ملء مساحة العرض'}
          >
            {isExpanded ? (
              <>
                <Minimize2 size={18} />
                <span>تصغير العرض</span>
              </>
            ) : (
              <>
                <Maximize2 size={18} />
                <span>ملء الشاشة</span>
              </>
            )}
          </button>

          {isExpanded && (
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label="إغلاق العرض الموسع"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white/95 text-slate-700 shadow-md transition hover:bg-white"
            >
              <X size={19} />
            </button>
          )}
        </div>

        <div className="classroom-inner mx-auto flex min-h-[360px] max-w-5xl flex-col-reverse items-center justify-center gap-5 pt-12 md:min-h-[440px] md:flex-row md:gap-8 md:pt-8">
          <div className="teacher-container flex w-full max-w-[230px] shrink-0 items-end justify-center md:w-[30%]">
            <div className="teacher-figure h-[300px] w-full md:h-[400px]">
              <TeacherCharacter speaking={isSpeaking} />
            </div>
          </div>

          <div className="w-full min-w-0 flex-1">
            <div className="rounded-xl border-[10px] border-[#85552f] bg-[#174b3b] p-3 shadow-xl md:border-[14px] md:p-5">
              <div className="board-content flex min-h-[230px] flex-col rounded-sm border border-white/15 bg-[#174b3b] p-4 md:min-h-[320px] md:p-6">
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
                    {countdown !== null
                      ? 'استعد للشرح...'
                      : isSpeaking
                        ? 'المعلم يشرح الآن...'
                        : isFinished
                          ? 'انتهى شرح الملخص'
                          : speechError
                            ? 'تعذّر تشغيل الصوت'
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

        {countdown !== null && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/75 text-white backdrop-blur-sm">
            <p className="mb-5 text-center text-lg font-semibold md:text-2xl">
              استعدوا.. سيبدأ المعلم الشرح
            </p>

            <div
              key={countdown}
              className="countdown-number flex h-36 w-36 items-center justify-center rounded-full border-4 border-white/40 bg-blue-600 text-7xl font-black shadow-2xl md:h-48 md:w-48 md:text-8xl"
            >
              {countdown}
            </div>

            <p className="mt-6 text-sm text-white/80">
              يبدأ العرض بعد لحظات
            </p>
          </div>
        )}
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
            setSpeechError('')
          }}
          placeholder="اكتب ملخص الدرس هنا..."
          rows={6}
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startSpeaking}
            disabled={!summary.trim() || isSpeaking || countdown !== null}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Volume2 size={18} />
            استمع إلى المعلم
          </button>

          <button
            type="button"
            onClick={stopSpeaking}
            disabled={!isSpeaking && countdown === null}
            className="flex items-center gap-2 rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Square size={18} />
            إيقاف
          </button>

          <button
            type="button"
            onClick={startSpeaking}
            disabled={!summary.trim() || countdown !== null}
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

        {countdown !== null && (
          <p className="mt-4 text-sm font-medium text-blue-600">
            يبدأ الشرح بعد {countdown}...
          </p>
        )}

        {isSpeaking && (
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600">
            <Volume2 size={17} />
            المعلم يقرأ الصفحة {pageIndex + 1} من {visiblePages.length}
          </p>
        )}

        {voiceName && (
          <p className="mt-2 text-xs text-slate-500">
            الصوت المستخدم: {voiceName}
          </p>
        )}

        {speechError && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
            {speechError}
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
