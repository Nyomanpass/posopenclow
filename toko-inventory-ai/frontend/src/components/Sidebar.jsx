import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const items = [
  { to: '/', label: 'Dashboard', hint: 'Ringkasan toko' },
  { to: '/products', label: 'Produk', hint: 'Katalog & stok' },
  { to: '/categories', label: 'Kategori', hint: 'Kelompok barang' },
  { to: '/stock-in', label: 'Stok Masuk', hint: 'Barang masuk' },
  { to: '/sales', label: 'Penjualan', hint: 'Kasir & invoice' },
  { to: '/reports', label: 'Laporan', hint: 'Analitik harian' },
  { to: '/ai', label: 'AI Assistant', hint: 'Chat data toko' },
]

export default function Sidebar() {
  const { email, logout } = useAuth()

  return (
    <aside className="pt-3 lg:w-[320px] lg:flex-none lg:pt-0">
      <div className="overflow-hidden border-b border-stone-200/70 bg-[linear-gradient(180deg,_rgba(24,24,27,0.98)_0%,_rgba(41,37,36,0.96)_55%,_rgba(68,64,60,0.96)_100%)] p-4 text-stone-100 shadow-[0_28px_70px_-30px_rgba(41,37,36,0.8)] lg:sticky lg:top-0 lg:min-h-screen lg:rounded-none lg:border-b-0 lg:border-r lg:border-white/10 lg:p-5">
        <div className="rounded-[26px] border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-orange-300 to-emerald-300 text-lg font-black text-stone-900">
              TI
            </div>
            <div>
              <p className="font-['Trebuchet_MS'] text-xl font-semibold tracking-tight">Toko Inventory AI</p>
              <p className="text-sm text-stone-300">Control center untuk operasional harian</p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-black/15 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90">Snapshot</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-lg font-semibold text-white">128</p>
                <p className="text-xs text-stone-400">SKU</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-white">24</p>
                <p className="text-xs text-stone-400">Transaksi</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-white">6</p>
                <p className="text-xs text-stone-400">Alert</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="mt-5 grid gap-2">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'group rounded-2xl border px-4 py-3 transition duration-200',
                  isActive
                    ? 'border-amber-300/40 bg-amber-300/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'border-white/8 bg-white/4 text-stone-300 hover:border-white/18 hover:bg-white/8 hover:text-white',
                ].join(' ')
              }
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className="text-xs text-stone-400 transition group-hover:text-stone-300">{item.hint}</p>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-amber-300 to-emerald-300" />
              </div>
            </NavLink>
          ))}
        </nav>

        <div className="mt-5 rounded-[26px] border border-emerald-300/20 bg-emerald-300/10 p-4">
          <p className="text-sm font-semibold text-emerald-100">Login aktif</p>
          <p className="mt-1 break-all text-sm text-emerald-50/80">{email || 'admin@toko.com'}</p>
          <button
            onClick={logout}
            className="mt-4 w-full rounded-full border border-white/15 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/14"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  )
}
