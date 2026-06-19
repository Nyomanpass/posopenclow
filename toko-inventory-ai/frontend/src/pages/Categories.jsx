import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { api, readApiError } from '../lib/api'

const initialForm = { name: '' }

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadCategories = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/categories')
      setCategories(response.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat kategori.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form)
        setMessage('Kategori berhasil diperbarui.')
      } else {
        await api.post('/categories', form)
        setMessage('Kategori berhasil ditambahkan.')
      }

      resetForm()
      await loadCategories()
    } catch (err) {
      setError(readApiError(err, 'Gagal menyimpan kategori.'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category) => {
    setEditingId(category.id)
    setForm({ name: category.name })
    setMessage('')
    setError('')
  }

  const handleDelete = async (category) => {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return

    setError('')
    setMessage('')
    try {
      await api.delete(`/categories/${category.id}`)
      setMessage('Kategori berhasil dihapus.')
      if (editingId === category.id) resetForm()
      await loadCategories()
    } catch (err) {
      setError(readApiError(err, 'Kategori gagal dihapus.'))
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Kategori"
        title="Kelola kategori untuk mendukung produk"
        description="Kategori dipakai langsung oleh form produk, jadi kita buat halaman ini praktis untuk tambah, ubah, dan hapus data."
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Panel>
          <h3 className="text-xl font-semibold tracking-tight text-stone-900">
            {editingId ? 'Edit kategori' : 'Tambah kategori'}
          </h3>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-stone-700">Nama kategori</span>
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                value={form.name}
                onChange={(event) => setForm({ name: event.target.value })}
                placeholder="Contoh: Sembako"
              />
            </label>
            {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
            {message ? <p className="text-sm font-medium text-emerald-700">{message}</p> : null}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah kategori'}
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                >
                  Batal edit
                </button>
              ) : null}
            </div>
          </form>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold tracking-tight text-stone-900">Daftar kategori</h3>
            <button
              onClick={loadCategories}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Muat ulang
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {loading ? <p className="text-sm text-stone-500">Memuat kategori...</p> : null}
            {!loading && categories.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-sm text-stone-500">
                Belum ada kategori. Tambahkan minimal satu kategori sebelum membuat produk.
              </p>
            ) : null}
            {categories.map((category, index) => (
              <div key={category.id} className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Kategori {index + 1}</p>
                    <h4 className="mt-2 text-xl font-semibold text-stone-900">{category.name}</h4>
                    <p className="mt-1 text-sm text-stone-600">
                      {category.product_count || 0} produk terhubung
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(category)}
                      className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-white"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(category)}
                      className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
                    >
                      Hapus
                    </button>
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
