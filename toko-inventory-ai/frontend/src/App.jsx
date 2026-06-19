import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import StockIn from './pages/StockIn'
import Sales from './pages/Sales'
import Reports from './pages/Reports'
import AiAssistant from './pages/AiAssistant'
import Sidebar from './components/Sidebar'
import ProtectedRoute from './components/ProtectedRoute'
import FloatingAiChat from './components/FloatingAiChat'

function AppLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.18),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_#f7f5ef_0%,_#fdfcf8_45%,_#f7f8f4_100%)] text-stone-900">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1 px-3 pb-6 pt-3 sm:px-4 lg:px-5 lg:pb-8 lg:pt-5">
          <div className="mb-5 flex flex-col gap-4 rounded-[28px] border border-white/80 bg-white/60 p-4 shadow-[0_24px_80px_-32px_rgba(68,64,60,0.35)] backdrop-blur xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-700">
                Toko Inventory AI
              </p>
              <h1 className="mt-2 font-['Trebuchet_MS'] text-3xl font-semibold tracking-tight text-stone-900">
                Operasional toko yang lebih rapi, cepat, dan mudah dipantau
              </h1>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-stone-200/80 bg-stone-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Hari ini</p>
                <p className="mt-1 text-sm font-semibold text-stone-900">Jumat, 19 Juni</p>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-stone-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Status API</p>
                <p className="mt-1 text-sm font-semibold text-emerald-700">Backend aktif</p>
              </div>
              <div className="rounded-2xl border border-stone-200/80 bg-stone-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Mode kerja</p>
                <p className="mt-1 text-sm font-semibold text-stone-900">CRUD operasional</p>
              </div>
            </div>
          </div>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/stock-in" element={<StockIn />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/ai" element={<AiAssistant />} />
          </Routes>
          <FloatingAiChat />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
