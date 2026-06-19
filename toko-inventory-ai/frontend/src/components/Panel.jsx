import React from 'react'

export default function Panel({ children, className = '' }) {
  return (
    <section
      className={[
        'rounded-[28px] border border-white/80 bg-white/75 p-5 shadow-[0_24px_80px_-36px_rgba(41,37,36,0.35)] backdrop-blur',
        className,
      ].join(' ')}
    >
      {children}
    </section>
  )
}
