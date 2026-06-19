import React, { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { isAuthenticated, login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    email: 'admin@toko.com',
    password: 'admin123',
  })
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const from = location.state?.from || '/'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const result = await login(form)
    if (!result.success) {
      setError(result.message)
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.20),_transparent_24%),linear-gradient(180deg,_#191714_0%,_#292524_50%,_#44403c_100%)] px-4 py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[36px] border border-white/10 bg-white/8 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.7)] backdrop-blur xl:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden p-10 text-stone-100 xl:block">
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">Admin Access</p>
          <h1 className="mt-4 max-w-lg font-['Trebuchet_MS'] text-5xl font-semibold leading-tight">
            Masuk ke dashboard toko yang lebih modern dan nyaman dipakai.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-stone-300">
            Pantau stok, transaksi, laporan, dan insight AI dari satu tempat dengan tampilan yang rapi dan fokus.
          </p>
        </div>

        <div className="bg-[#fcfbf7] p-6 sm:p-8 xl:p-10">
          <div className="mx-auto max-w-md">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-700">Selamat datang</p>
              <h2 className="mt-3 font-['Trebuchet_MS'] text-3xl font-semibold tracking-tight text-stone-900">
                Login Admin
              </h2>
              <p className="mt-2 text-sm leading-7 text-stone-600">
                Gunakan akun admin untuk membuka operasional toko dan panel AI.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">Email</span>
                <input
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                  placeholder="admin@toko.com"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-stone-700">Password</span>
                <input
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                  placeholder="Masukkan password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                />
              </label>
              {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Sedang masuk...' : 'Masuk ke Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
