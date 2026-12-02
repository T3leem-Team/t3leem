
'use client'

import { useState } from 'react'
import { BookOpen, Eraser, Presentation } from 'lucide-react'

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')
  const [displayedSummary, setDisplayedSummary] = useState('')

  const showSummary = () => {
    setDisplayedSummary(summary.trim())
  }

  const clearSummary = () => {
    setSummary('')
    setDisplayedSummary('')
  }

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

      {/* Classroom */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative w-full bg-slate-100">
          <img
            src="/Friendly%20Classroom%20Water%20Cycle%20Lesson%20(1).png"
            alt="المعلم المساعد داخل الفصل"
            className="block h-auto w-full object-contain"
          />
        </div>

        {/* Dynamic summary */}
        <div className="border-t border-slate-200 bg-white p-5 md:p-7">
          <div className="mb-4 flex items-center gap-2">
            <Presentation className="text-blue-600" size={22} />
            <h2 className="text-lg font-bold text-slate-800">
              ملخص الدرس على السبورة
            </h2>
          </div>

          <div className="min-h-32 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5">
            {displayedSummary ? (
              <p className="whitespace-pre-wrap text-lg leading-9 text-slate-800">
                {displayedSummary}
              </p>
            ) : (
              <p className="py-5 text-center text-sm text-slate-400">
                اكتب ملخص الدرس وسيظهر هنا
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
          اكتب ملخص الدرس الذي تريد من المعلم المساعد عرضه للطلاب.
        </p>

        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="اكتب ملخص الدرس هنا..."
          rows={6}
          className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={showSummary}
            disabled={!summary.trim()}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            عرض الملخص على السبورة
          </button>

          <button
            type="button"
            onClick={clearSummary}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <Eraser size={18} />
            مسح
          </button>
        </div>
      </div>
    </div>
  )
}
