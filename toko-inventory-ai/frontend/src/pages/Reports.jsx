import React, { useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { api, readApiError } from '../lib/api'

const today = new Date().toISOString().slice(0, 10)

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(value || 0)
  )

export default function Reports() {
  const [filters, setFilters] = useState({
    start: today,
    end: today,
  })
  const [summary, setSummary] = useState(null)
  const [rangeSales, setRangeSales] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [topSelling, setTopSelling] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  const loadReports = async (activeFilters = filters) => {
    setLoading(true)
    setError('')
    try {
      const [summaryResponse, rangeResponse, lowStockResponse, topSellingResponse] = await Promise.all([
        api.get('/reports/summary', { params: activeFilters }),
        api.get('/reports/range', { params: activeFilters }),
        api.get('/reports/low-stock'),
        api.get('/reports/top-selling'),
      ])

      setSummary(summaryResponse.data?.data || null)
      setRangeSales(rangeResponse.data?.data || [])
      setLowStock(lowStockResponse.data?.data || [])
      setTopSelling(topSellingResponse.data?.data || [])
    } catch (err) {
      setError(readApiError(err, 'Gagal memuat laporan.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports(filters)
  }, [])

  const handleApplyFilter = (event) => {
    event.preventDefault()
    loadReports(filters)
  }

  const handleExport = async () => {
    setExporting(true)
    setError('')
    try {
      const response = await api.get('/reports/export/sales', {
        params: { date: filters.start === filters.end ? filters.start : undefined },
        responseType: 'blob',
      })

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `sales-${filters.start}${filters.start !== filters.end ? `-to-${filters.end}` : ''}.xlsx`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(readApiError(err, 'Gagal mengunduh laporan Excel.'))
    } finally {
      setExporting(false)
    }
  }

  const cards = useMemo(
    () => [
      {
        label: 'Omset Hari Ini',
        value: formatCurrency(summary?.todayRevenue || 0),
        note: `${summary?.todayTransactions || 0} transaksi tercatat hari ini.`,
      },
      {
        label: 'Omset Rentang Dipilih',
        value: formatCurrency(summary?.rangeRevenue || 0),
        note: `${summary?.rangeTransactions || 0} transaksi pada rentang ini.`,
      },
      {
        label: 'Produk Terlaris',
        value: summary?.topProduct?.name || '-',
        note: summary?.topProduct ? `${summary.topProduct.total_qty} unit terjual.` : 'Belum ada penjualan pada rentang ini.',
      },
      {
        label: 'Stok Rendah',
        value: String(summary?.lowStockCount || 0),
        note: 'Produk yang sudah menyentuh batas minimum stok.',
      },
    ],
    [summary]
  )

  return (
    <div>
      <PageHeader
        eyebrow="Laporan"
        title="Sistem laporan yang benar-benar bisa dipakai"
        description="Halaman ini sekarang membaca ringkasan, transaksi per rentang tanggal, stok rendah, produk terlaris, dan export Excel langsung dari backend."
        action={
          <button
            onClick={handleExport}
            disabled={exporting}
            className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
          >
            {exporting ? 'Mengunduh...' : 'Export Excel'}
          </button>
        }
      />

      <Panel className="mb-6">
        <form className="grid gap-4 lg:grid-cols-[1fr_1fr_auto]" onSubmit={handleApplyFilter}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-stone-700">Tanggal mulai</span>
            <input
              type="date"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
              value={filters.start}
              onChange={(event) => setFilters((current) => ({ ...current, start: event.target.value }))}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-stone-700">Tanggal akhir</span>
            <input
              type="date"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
              value={filters.end}
              onChange={(event) => setFilters((current) => ({ ...current, end: event.target.value }))}
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
            >
              Terapkan filter
            </button>
          </div>
        </form>
        {error ? <p className="mt-4 text-sm font-medium text-rose-600">{error}</p> : null}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <Panel key={card.label}>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{card.label}</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-stone-900">{card.value}</p>
            <p className="mt-3 text-sm text-stone-600">{card.note}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold tracking-tight text-stone-900">Transaksi pada rentang tanggal</h3>
            <button
              onClick={() => loadReports(filters)}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Muat ulang
            </button>
          </div>
          <div className="mt-6 overflow-x-auto rounded-[28px] border border-stone-200">
            <table className="min-w-full divide-y divide-stone-200 text-left">
              <thead className="bg-stone-900 text-xs uppercase tracking-[0.26em] text-stone-300">
                <tr>
                  <th className="px-5 py-4 font-medium">Invoice</th>
                  <th className="px-5 py-4 font-medium">Metode</th>
                  <th className="px-5 py-4 font-medium">Item</th>
                  <th className="px-5 py-4 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 bg-white">
                {loading ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-stone-500" colSpan={4}>
                      Memuat transaksi laporan...
                    </td>
                  </tr>
                ) : null}
                {!loading && rangeSales.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-stone-500" colSpan={4}>
                      Tidak ada transaksi pada rentang tanggal yang dipilih.
                    </td>
                  </tr>
                ) : null}
                {rangeSales.map((sale) => (
                  <tr key={sale.id} className="transition hover:bg-stone-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-stone-900">{sale.invoice_number}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">{sale.payment_method}</td>
                    <td className="px-5 py-4 text-sm text-stone-600">{sale.item_count || 0}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-stone-900">
                      {formatCurrency(sale.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid gap-6">
          <Panel>
            <h3 className="text-xl font-semibold tracking-tight text-stone-900">Produk terlaris</h3>
            <div className="mt-6 space-y-3">
              {topSelling.length === 0 ? (
                <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500">
                  Belum ada data penjualan untuk dihitung.
                </div>
              ) : null}
              {topSelling.map((item, index) => (
                <div key={item.product_id} className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Peringkat {index + 1}</p>
                      <p className="mt-2 font-semibold text-stone-900">{item.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-stone-900">{item.total_qty} unit</p>
                      <p className="mt-1 text-xs text-stone-500">{formatCurrency(item.total_revenue)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h3 className="text-xl font-semibold tracking-tight text-stone-900">Stok rendah</h3>
            <div className="mt-6 space-y-3">
              {lowStock.length === 0 ? (
                <div className="rounded-[24px] border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500">
                  Semua produk masih berada di atas batas minimum stok.
                </div>
              ) : null}
              {lowStock.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-stone-200 bg-stone-50 p-4">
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
      </div>
    </div>
  )
}
