import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { api, readApiError } from '../lib/api'

const initialForm = {
  name: '',
  barcode: '',
  category_id: '',
  purchase_price: '',
  selling_price: '',
  stock: '',
  min_stock: '',
  unit: 'pcs',
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ])
      setProducts(productsResponse.data?.data || [])
      setCategories(categoriesResponse.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat data produk.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        purchase_price: Number(form.purchase_price || 0),
        selling_price: Number(form.selling_price || 0),
        stock: Number(form.stock || 0),
        min_stock: Number(form.min_stock || 0),
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, payload)
        setMessage('Produk berhasil diperbarui.')
      } else {
        await api.post('/products', payload)
        setMessage('Produk berhasil ditambahkan.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(readApiError(err, 'Produk gagal disimpan.'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name || '',
      barcode: product.barcode || '',
      category_id: String(product.category_id || ''),
      purchase_price: String(product.purchase_price || 0),
      selling_price: String(product.selling_price || 0),
      stock: String(product.stock || 0),
      min_stock: String(product.min_stock || 0),
      unit: product.unit || 'pcs',
    })
    setError('')
    setMessage('')
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return

    setError('')
    setMessage('')
    try {
      await api.delete(`/products/${product.id}`)
      setMessage('Produk berhasil dihapus.')
      if (editingId === product.id) resetForm()
      await loadData()
    } catch (err) {
      setError(readApiError(err, 'Produk gagal dihapus.'))
    }
  }

  const lowStockCount = products.filter((product) => Number(product.stock) <= Number(product.min_stock)).length

  return (
    <div>
      <PageHeader
        eyebrow="Katalog"
        title="Produk live langsung dari backend"
        description="Sekarang form dan tabel produk sudah terhubung ke API, jadi tambah, edit, dan hapus data bisa langsung tersimpan ke database."
      />

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Panel>
          <h3 className="text-xl font-semibold tracking-tight text-stone-900">
            {editingId ? 'Edit produk' : 'Tambah produk'}
          </h3>
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Nama produk</span>
              <input className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.name} onChange={(event) => handleChange('name', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Barcode</span>
              <input className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.barcode} onChange={(event) => handleChange('barcode', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Kategori</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.category_id} onChange={(event) => handleChange('category_id', event.target.value)}>
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Harga beli</span>
              <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.purchase_price} onChange={(event) => handleChange('purchase_price', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Harga jual</span>
              <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.selling_price} onChange={(event) => handleChange('selling_price', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Stok awal</span>
              <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.stock} onChange={(event) => handleChange('stock', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Minimum stok</span>
              <input type="number" className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.min_stock} onChange={(event) => handleChange('min_stock', event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Satuan</span>
              <input className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100" value={form.unit} onChange={(event) => handleChange('unit', event.target.value)} />
            </label>
            <div className="sm:col-span-2">
              {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
              {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" disabled={saving} className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60">
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah produk'}
              </button>
              {editingId ? (
                <button type="button" onClick={resetForm} className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100">
                  Batal edit
                </button>
              ) : null}
            </div>
          </form>
        </Panel>

        <Panel>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              {products.length} SKU aktif
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              {lowStockCount} stok rendah
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              {categories.length} kategori tersedia
            </div>
          </div>

          <div className="mt-6 overflow-x-auto rounded-[28px] border border-stone-200">
            <table className="min-w-full divide-y divide-stone-200 text-left">
              <thead className="bg-stone-900 text-xs uppercase tracking-[0.26em] text-stone-300">
                <tr>
                  <th className="px-5 py-4 font-medium">Produk</th>
                  <th className="px-5 py-4 font-medium">Kategori</th>
                  <th className="px-5 py-4 font-medium">Stok</th>
                  <th className="px-5 py-4 font-medium">Harga jual</th>
                  <th className="px-5 py-4 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 bg-white">
                {loading ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-stone-500" colSpan={5}>
                      Memuat produk...
                    </td>
                  </tr>
                ) : null}
                {!loading && products.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-stone-500" colSpan={5}>
                      Belum ada produk. Tambahkan produk pertama dari form di kiri.
                    </td>
                  </tr>
                ) : null}
                {products.map((product) => {
                  const lowStock = Number(product.stock) <= Number(product.min_stock)
                  return (
                    <tr key={product.id} className="transition hover:bg-stone-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-stone-900">{product.name}</p>
                        <p className="mt-1 text-xs text-stone-500">{product.barcode || 'Tanpa barcode'}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-stone-600">{product.category_name || '-'}</td>
                      <td className="px-5 py-4">
                        <span className={['rounded-full px-3 py-1 text-xs font-semibold', lowStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'].join(' ')}>
                          {product.stock} {product.unit}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-stone-600">{formatCurrency(product.selling_price)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => handleEdit(product)} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(product)} className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500">
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
