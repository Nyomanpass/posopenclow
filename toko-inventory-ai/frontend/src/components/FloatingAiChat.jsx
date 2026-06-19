import React, { useMemo, useRef, useState } from 'react'
import { api, readApiError } from '../lib/api'

const starters = [
  'Berapa jumlah transaksi hari ini?',
  'Berapa omset hari ini?',
  'Berapa stok masuk hari ini?',
  'Hallo, berapa jumlah transaksi hari ini dan produk apa yang paling laris hari ini?',
  'Tampilkan transaksi dari 2026-06-01 sampai 2026-06-19',
]

export default function FloatingAiChat() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Halo, saya siap bantu cek data toko. Kamu bisa tanya natural seperti: "hallo, berapa jumlah transaksi hari ini dan produk apa yang paling laris hari ini?"',
    },
  ])
  const scrollRef = useRef(null)

  const canSend = useMemo(() => text.trim() && !loading, [text, loading])

  const pushBotMessage = (message) => {
    setMessages((current) => [...current, { from: 'bot', text: message }])
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }, 50)
  }

  const send = async (prompt = text) => {
    if (!prompt.trim() || loading) return

    setMessages((current) => [...current, { from: 'user', text: prompt }])
    setText('')
    setLoading(true)

    try {
      const response = await api.post('/ai/chat', { text: prompt })
      const answer = response.data?.data?.answer || 'AI belum memberikan jawaban.'
      pushBotMessage(answer)
    } catch (error) {
      pushBotMessage(readApiError(error, 'AI lokal belum bisa dihubungi. Pastikan backend dan Ollama sudah aktif.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="pointer-events-auto flex h-[560px] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-[0_30px_90px_-30px_rgba(28,25,23,0.45)]">
          <div className="flex items-center justify-between gap-3 bg-[linear-gradient(135deg,_#1c1917,_#57534e)] px-5 py-4 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-amber-200">OpenClow Local</p>
              <p className="mt-1 text-sm text-stone-200">Chat data toko via Ollama lokal</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-full border border-white/15 px-3 py-1 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Tutup
            </button>
          </div>

          <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {starters.map((starter) => (
                <button
                  key={starter}
                  onClick={() => send(starter)}
                  className="rounded-full border border-stone-200 bg-white px-3 py-2 text-left text-xs font-medium text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-auto bg-[#fcfbf7] px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.from}-${index}`}
                className={message.from === 'user' ? 'ml-auto max-w-[82%]' : 'mr-auto max-w-[88%]'}
              >
                <div
                  className={[
                    'rounded-[22px] px-4 py-3 text-sm leading-7 shadow-sm',
                    message.from === 'user'
                      ? 'bg-stone-900 text-white'
                      : 'border border-stone-200 bg-white text-stone-700',
                  ].join(' ')}
                >
                  <pre className="whitespace-pre-wrap font-sans">{message.text}</pre>
                </div>
              </div>
            ))}
            {loading ? (
              <div className="mr-auto max-w-[88%]">
                <div className="rounded-[22px] border border-stone-200 bg-white px-4 py-3 text-sm text-stone-500">
                  Memproses pertanyaan...
                </div>
              </div>
            ) : null}
          </div>

          <div className="border-t border-stone-200 bg-white px-4 py-4">
            <div className="flex flex-col gap-3">
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Contoh: hallo, berapa jumlah transaksi hari ini dan produk apa yang paling laris hari ini?"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    send()
                  }
                }}
              />
              <button
                onClick={() => send()}
                disabled={!canSend}
                className="rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Kirim pertanyaan
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <button
        onClick={() => setOpen((current) => !current)}
        className="pointer-events-auto ml-auto flex h-16 w-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,_#f59e0b,_#fb7185)] text-lg font-black text-stone-950 shadow-[0_18px_40px_-18px_rgba(245,158,11,0.9)] transition hover:scale-105"
        title="Buka OpenClow Local"
      >
        AI
      </button>
    </div>
  )
}
