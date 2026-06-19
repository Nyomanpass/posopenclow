import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { api, readApiError } from '../lib/api'

const emptyItem = { product_id: '', quantity: '1', price: '' }

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )

export default function Sales() {
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [items, setItems] = useState([emptyItem])
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [paidAmount, setPaidAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [productsResponse, salesResponse] = await Promise.all([
        api.get('/products'),
        api.get('/sales'),
      ])
      setProducts(productsResponse.data?.data || [])
      setSales(salesResponse.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat data penjualan.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const updateItem = (index, key, value) => {
    setItems((current) =>
      current.map((item, itemIndex) => {
        if (itemIndex !== index) return item
        const nextItem = { ...item, [key]: value }
        if (key === 'product_id') {
          const product = products.find((entry) => entry.id === Number(value))
          if (product && !item.price) {
            nextItem.price = String(product.selling_price || 0)
          }
        }
        return nextItem
      })
    )
  }

  const addItem = () => setItems((current) => [...current, emptyItem])
  const removeItem = (index) => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/sales', {
        payment_method: paymentMethod,
        paid_amount: Number(paidAmount || 0),
        items: items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      })
      setMessage('Transaksi penjualan berhasil disimpan.')
      setItems([emptyItem])
      setPaidAmount('')
      setPaymentMethod('cash')
      await loadData()
    } catch (err) {
      setError(readApiError(err, 'Transaksi penjualan gagal disimpan.'))
    } finally {
      setSaving(false)
    }
  }

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total_amount || 0), 0)

  return (
    <div>
      <PageHeader
        eyebrow="Kasir"
        title="Buat transaksi penjualan langsung ke backend"
        description="Halaman ini sekarang langsung menulis transaksi ke API penjualan, lalu stok produk otomatis berkurang sesuai item yang dijual."
      />

      <div className="grid gap-6 xl:grid-cols-[0.98fr_1.02fr]">
        <Panel className="bg-[linear-gradient(135deg,_rgba(245,158,11,0.10),_rgba(255,255,255,0.85))]">
          <h3 className="text-xl font-semibold tracking-tight text-stone-900">Input transaksi</h3>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {items.map((item, index) => (
              <div key={`${index}-${item.product_id}`} className="rounded-[24px] border border-stone-200 bg-white p-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <label className="block md:col-span-3">
                    <span className="mb-2 block text-sm font-semibold text-stone-700">Produk</span>
                    <select className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={item.product_id} onChange={(event) => updateItem(index, 'product_id', event.target.value)}>
                      <option value="">Pilih produk</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.stock} {product.unit})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-stone-700">Qty</span>
                    <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={item.quantity} onChange={(event) => updateItem(index, 'quantity', event.target.value)} />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-stone-700">Harga jual</span>
                    <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={item.price} onChange={(event) => updateItem(index, 'price', event.target.value)} />
                  </label>
                  <div className="flex items-end">
                    <button type="button" onClick={() => removeItem(index)} disabled={items.length === 1} className="w-full rounded-full border border-rose-300 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50">
                      Hapus item
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button type="button" onClick={addItem} className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100">
              Tambah item
            </button>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">Metode pembayaran</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="transfer">Transfer</option>
                  <option value="qris">QRIS</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">Jumlah dibayar</span>
                <input type="number" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)} />
              </label>
            </div>

            <div className="rounded-[24px] border border-stone-200 bg-white px-4 py-4">
              <p className="text-sm text-stone-500">Total transaksi</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">{formatCurrency(totalAmount)}</p>
            </div>

            {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
            {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}

            <button type="submit" disabled={saving} className="rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400 disabled:opacity-60">
              {saving ? 'Menyimpan transaksi...' : 'Simpan transaksi'}
            </button>
          </form>
        </Panel>

        <Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] bg-stone-50 p-4">
              <p className="text-sm text-stone-500">Jumlah transaksi</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">{sales.length}</p>
            </div>
            <div className="rounded-[24px] bg-stone-50 p-4">
              <p className="text-sm text-stone-500">Total omset tercatat</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-semibold tracking-tight text-stone-900">Invoice terbaru</h3>
              <button onClick={loadData} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100">
                Muat ulang
              </button>
            </div>
            {loading ? <p className="text-sm text-stone-500">Memuat penjualan...</p> : null}
            {!loading && sales.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-sm text-stone-500">
                Belum ada penjualan. Buat transaksi pertama dari form di kiri.
              </p>
            ) : null}
            {sales.map((sale) => (
              <div key={sale.id} className="flex flex-col gap-3 rounded-[24px] border border-stone-200 bg-stone-50 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-stone-900">{sale.invoice_number}</p>
                  <p className="mt-1 text-sm text-stone-600">
                    {sale.item_count || 0} item • {sale.payment_method}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-stone-900">{formatCurrency(sale.total_amount)}</p>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Lunas
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
