'use client'

import { useState } from 'react'
import { Bot, Save } from 'lucide-react'

export function LessonCompanionView() {
  const [instructions, setInstructions] = useState('اكتب هنا تعليمات المساعد التي تحدد طريقة الشرح، أسلوب التفاعل، ومستوى اللغة المناسب للطلاب.')
  const [saved, setSaved] = useState(false)

  return (
    <main dir="rtl" className="w-full space-y-6 p-4 md:p-6">
      <header className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700"><Bot size={25}/></div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">المعلم المساعد</h1>
          <p className="mt-1 text-sm text-slate-500">تعليمات المساعد</p>
        </div>
      </header>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-3 flex items-center gap-2">
          <Bot size={20} className="text-blue-600"/>
          <h2 className="text-lg font-bold text-slate-900">تعليمات المساعد</h2>
        </div>
        <p className="mb-4 text-sm leading-7 text-slate-500">حدد طريقة شرح المساعد وتفاعله مع الطلاب.</p>
        <textarea value={instructions} onChange={(event) => { setInstructions(event.target.value); setSaved(false) }} rows={8} maxLength={5000} className="w-full resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-sm leading-8 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="اكتب تعليمات المساعد..."/>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">{instructions.length} / 5000</span>
          <button type="button" onClick={() => setSaved(true)} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"><Save size={17}/>{saved ? 'تم الحفظ مؤقتاً' : 'حفظ التعليمات'}</button>
        </div>
      </section>
    </main>
  )
}
