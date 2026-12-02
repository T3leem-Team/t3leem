
'use client'

import { useState, useEffect } from 'react'
import {
  BookOpen,
  Eraser,
  Volume2,
  Square,
} from 'lucide-react'

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)

  // قراءة الملخص صوتياً
  const speakSummary = () => {
    if (!summary.trim()) return

    if (!('speechSynthesis' in window)) {
      alert('المتصفح لا يدعم القراءة الصوتية')
      return
    }

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(summary)

    speech.lang = 'ar-BH'
    speech.rate = 0.9
    speech.pitch = 1

    const voices = window.speechSynthesis.getVoices()

    const arabicVoice = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith('ar')
    )

    if (arabicVoice) {
      speech.voice = arabicVoice
    }

    speech.onstart = () => {
      setIsSpeaking(true)
    }

    speech.onend = () => {
      setIsSpeaking(false)
    }

    speech.onerror = () => {
      setIsSpeaking(false)
    }

    window.speechSynthesis.speak(speech)
  }

  // إيقاف القراءة
  const stopSpeaking = () => {
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  // مسح الملخص وإيقاف الصوت
  const clearSummary = () => {
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
    setSummary('')
  }

  // إيقاف الصوت عند مغادرة الصفحة
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel()
    }
  }, [])

  return (
    <div dir="rtl" className="w-full space-y-6 p-4 md:p-6">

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
            شخصية تعليمية تساعد الطلاب على مراجعة الدروس
          </p>
        </div>
      </div>

      {/* Animated Classroom */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative w-full">

          <img
            src="/teacher-animation.gif.gif"
            alt="المعلم المساعد داخل الفصل"
            className="block h-auto w-full"
          />

          {/* Dynamic board text */}
          <div
            className="absolute overflow-y-auto rounded-sm"
            style={{
              left: '16%',
              top: '20%',
              width: '23%',
              height: '23%',
              backgroundColor: '#f5f3fb',
              padding: '1%',
            }}
          >
            {summary.trim() ? (
              <p
                dir="rtl"
                className="whitespace-pre-wrap break-words text-right font-semibold text-slate-800"
                style={{
                  fontSize: 'clamp(10px, 1.45vw, 21px)',
                  lineHeight: 1.65,
                }}
              >
                {summary}
              </p>
            ) : (
              <p
                className="flex h-full items-center justify-center text-center text-slate-400"
                style={{
                  fontSize: 'clamp(10px, 1.2vw, 17px)',
                }}
              >
                اكتب ملخص الدرس هنا
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Teacher controls */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">

        <h2 className="mb-2 text-lg font-bold text-slate-800">
          إعداد ملخص الدرس
        </h2>

        <p className="mb-4 text-sm text-slate-500">
          اكتب ملخص الدرس وسيظهر مباشرة على السبورة.
        </p>

        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="اكتب ملخص الدرس هنا..."
          rows={6}
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap gap-3">

          <button
            type="button"
            onClick={speakSummary}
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
            إيقاف الصوت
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

        {/* Speaking status */}
        {isSpeaking && (
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600">
            <Volume2 size={17} />
            المعلم يقرأ الملخص الآن...
          </p>
        )}

      </div>
    </div>
  )
}
