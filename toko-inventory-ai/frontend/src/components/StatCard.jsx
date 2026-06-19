import React from 'react'

export default function StatCard({ label, value, detail, accent = 'from-amber-300 to-orange-300' }) {
  return (
    <div className="rounded-[26px] border border-stone-200/80 bg-stone-50 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">{value}</p>
        </div>
        <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${accent} opacity-90`} />
      </div>
      <p className="mt-4 text-sm text-stone-600">{detail}</p>
    </div>
  )
}
