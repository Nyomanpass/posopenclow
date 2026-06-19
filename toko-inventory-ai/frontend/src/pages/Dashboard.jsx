import React, { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import StatCard from '../components/StatCard'
import { api, readApiError } from '../lib/api'

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [movements, setMovements] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const [productsResponse, salesResponse, movementResponse] = await Promise.all([
        api.get('/products'),
        api.get('/sales'),
        api.get('/stock/history'),
      ])

      setProducts(productsResponse.data?.data || [])
      setSales(salesResponse.data?.data || [])
      setMovements(movementResponse.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat dashboard.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total_amount || 0), 0)
  const lowStockItems = products
    .filter((product) => Number(product.stock) <= Number(product.min_stock))
    .slice(0, 3)
  const recentMovements = movements.slice(0, 4)

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Ringkasan toko langsung dari data backend"
        description="Halaman utama sekarang membaca produk, penjualan, dan histori stok dari API yang sama dengan modul operasional."
        action={
          <button
            onClick={loadDashboard}
            className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
          >
            {loading ? 'Memuat...' : 'Refresh dari backend'}
          </button>
        }
      />

      {error ? <p className="mb-4 text-sm font-medium text-rose-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Omset Tercatat"
          value={formatCurrency(totalRevenue)}
          detail={loading ? 'Mengambil data penjualan...' : 'Akumulasi dari transaksi yang tersimpan.'}
        />
        <StatCard
          label="Jumlah Transaksi"
          value={String(sales.length)}
          detail={loading ? 'Mengambil data transaksi...' : 'Semua invoice yang tersimpan di backend.'}
          accent="from-emerald-300 to-lime-300"
        />
        <StatCard
          label="Produk Aktif"
          value={String(products.length)}
          detail={loading ? 'Mengambil data produk...' : 'Jumlah SKU yang tersedia di database.'}
          accent="from-sky-300 to-cyan-300"
        />
        <StatCard
          label="Stok Rendah"
          value={String(lowStockItems.length)}
          detail={loading ? 'Menghitung stok minimum...' : 'Produk yang stoknya sudah menyentuh batas minimum.'}
          accent="from-rose-300 to-orange-300"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-stone-500">Snapshot Operasional</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">Gerak data hari ini</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
              <p className="text-sm text-stone-500">Produk dengan barcode</p>
              <p className="mt-3 text-3xl font-semibold text-stone-900">
                {products.filter((product) => product.barcode).length}
              </p>
            </div>
            <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
              <p className="text-sm text-stone-500">Pergerakan stok</p>
              <p className="mt-3 text-3xl font-semibold text-stone-900">{movements.length}</p>
            </div>
            <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
              <p className="text-sm text-stone-500">Rata-rata nilai invoice</p>
              <p className="mt-3 text-3xl font-semibold text-stone-900">
                {formatCurrency(sales.length ? totalRevenue / sales.length : 0)}
              </p>
            </div>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-stone-500">Prioritas</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">Produk yang perlu perhatian</h3>
          <div className="mt-6 space-y-3">
            {lowStockItems.length === 0 ? (
              <div className="rounded-3xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500">
                Belum ada produk yang masuk area stok rendah.
              </div>
            ) : null}
            {lowStockItems.map((item) => (
              <div key={item.id} className="rounded-3xl border border-stone-200 bg-stone-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-900">{item.name}</p>
                    <p className="mt-1 text-sm text-stone-500">Minimum {item.min_stock} {item.unit}</p>
                  </div>
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                    {item.stock} {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-stone-500">Mode Sistem</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">Backend CRUD siap dipakai</h3>
          <div className="mt-6 rounded-[28px] bg-[linear-gradient(135deg,_#1c1917,_#44403c)] p-5 text-stone-100">
            <p className="text-lg font-semibold">Login, produk, stok masuk, dan penjualan sudah terhubung.</p>
            <p className="mt-3 text-sm leading-7 text-stone-300">
              Fitur AI belum diaktifkan agar alur utama toko tetap fokus sambil menunggu setup Ollama.
            </p>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-stone-500">Aktivitas Terbaru</p>
          <div className="mt-6 space-y-4">
            {recentMovements.length === 0 ? (
              <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500">
                Belum ada histori stok untuk ditampilkan.
              </div>
            ) : null}
            {recentMovements.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-[24px] border border-stone-200 bg-stone-50 p-4">
                <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-stone-900 text-sm font-semibold uppercase text-white">
                  {item.type}
                </div>
                <div>
                  <p className="font-semibold text-stone-900">{item.product_name || `Produk #${item.product_id}`}</p>
                  <p className="mt-1 text-sm leading-7 text-stone-600">
                    {item.quantity} unit • {item.note || 'Tanpa catatan'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
