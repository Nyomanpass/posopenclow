import React from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'

export default function AiAssistant() {
  return (
    <div>
      <PageHeader
        eyebrow="AI Assistant"
        title="Asisten kini hadir sebagai chat widget"
        description="Gunakan tombol AI di pojok kanan bawah untuk membuka chat lokal berbasis Ollama dan query data toko."
      />
      <Panel>
        <p className="text-sm leading-7 text-stone-600">
          Mode AI sekarang difokuskan sebagai asisten data toko di seluruh aplikasi. Kamu bisa menanyakan:
        </p>
        <div className="mt-4 space-y-3">
          {[
            'Berapa jumlah transaksi hari ini?',
            'Berapa omset hari ini?',
            'Berapa stok masuk hari ini?',
            'Tampilkan transaksi dari 2026-06-01 sampai 2026-06-19',
            'Produk mana yang stoknya rendah?',
          ].map((item) => (
            <div key={item} className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              {item}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
