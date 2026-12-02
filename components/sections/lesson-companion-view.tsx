
'use client'

import { useState } from 'react'
import { BookOpen, Eraser } from 'lucide-react'

export function LessonCompanionView() {
  const [summary, setSummary] = useState('')

  const clearSummary = () => {
    setSummary('')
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
        <div className="relative w-full">
          <img
            src="/Friendly%20Classroom%20Water%20Cycle%20Lesson%20(1).png"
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

        <div className="mt-4 flex flex-wrap gap-3">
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
      </div>
    </div>
  )
}
