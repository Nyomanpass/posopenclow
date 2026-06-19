import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { api, readApiError } from '../lib/api'

export default function StockIn() {
  const [products, setProducts] = useState([])
  const [history, setHistory] = useState([])
  const [form, setForm] = useState({
    product_id: '',
    quantity: '',
    note: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [productsResponse, historyResponse] = await Promise.all([
        api.get('/products'),
        api.get('/stock/history'),
      ])
      setProducts(productsResponse.data?.data || [])
      setHistory(historyResponse.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat data stok masuk.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/stock/in', {
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        note: form.note,
      })
      setMessage('Stok masuk berhasil dicatat.')
      setForm({ product_id: '', quantity: '', note: '' })
      await loadData()
    } catch (err) {
      setError(readApiError(err, 'Gagal mencatat stok masuk.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Stok Masuk"
        title="Catat barang masuk langsung ke backend"
        description="Form ini langsung memanggil API stok masuk dan histori gerakan stok akan diperbarui setelah data berhasil disimpan."
      />

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel className="bg-[linear-gradient(180deg,_rgba(255,251,235,0.9),_rgba(236,253,245,0.9))]">
          <h3 className="text-xl font-semibold tracking-tight text-stone-900">Input stok masuk</h3>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Produk</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.product_id} onChange={(event) => setForm((current) => ({ ...current, product_id: event.target.value }))}>
                <option value="">Pilih produk</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.stock} {product.unit})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Jumlah masuk</span>
              <input type="number" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.quantity} onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Catatan</span>
              <textarea className="min-h-28 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} placeholder="Contoh: kiriman supplier pagi" />
            </label>
            {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
            {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}
            <button type="submit" disabled={saving} className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60">
              {saving ? 'Menyimpan...' : 'Simpan stok masuk'}
            </button>
          </form>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold tracking-tight text-stone-900">Riwayat pergerakan stok</h3>
            <button onClick={loadData} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100">
              Muat ulang
            </button>
          </div>
          <div className="mt-6 space-y-3">
            {loading ? <p className="text-sm text-stone-500">Memuat histori stok...</p> : null}
            {!loading && history.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-sm text-stone-500">
                Belum ada histori stok. Simpan transaksi stok masuk pertama untuk mulai melihat riwayat.
              </p>
            ) : null}
            {history.map((item) => (
              <div key={item.id} className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-stone-900">{item.product_name || `Produk #${item.product_id}`}</p>
                    <p className="mt-1 text-sm text-stone-600">{item.note || 'Tanpa catatan'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={['rounded-full px-3 py-1 text-xs font-semibold', item.type === 'in' ? 'bg-emerald-100 text-emerald-700' : item.type === 'sale' ? 'bg-amber-100 text-amber-700' : 'bg-stone-200 text-stone-700'].join(' ')}>
                      {item.type}
                    </span>
                    <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white">
                      {item.quantity} unit
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
