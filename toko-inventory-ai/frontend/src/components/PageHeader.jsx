import React from 'react'

export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-700">{eyebrow}</p>
        ) : null}
        <h2 className="mt-2 font-['Trebuchet_MS'] text-3xl font-semibold tracking-tight text-stone-900">
          {title}
        </h2>
        {description ? <p className="mt-2 text-sm leading-7 text-stone-600">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
