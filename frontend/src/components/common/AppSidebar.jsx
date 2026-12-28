import React, { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaTachometerAlt, FaPlusCircle, FaFilm, FaLayerGroup,
  FaMagic, FaChartLine, FaShareAlt, FaUsers, FaCrown,
  FaCog, FaUser, FaBook, FaSignOutAlt, FaVideo,
  FaChevronRight, FaTimes, FaShieldAlt, FaBolt
} from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

// 1. Core Workspace Navigation - Clean, focused, high-impact
const CORE_NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: FaTachometerAlt },
  { path: '/create', label: 'AI Video Studio', icon: FaMagic, badge: 'AI 2.0', highlight: true },
  { path: '/clips', label: 'Clips & Projects', icon: FaFilm },
  { path: '/analytics', label: 'Viral Analytics', icon: FaChartLine },
  { path: '/integrations', label: 'Social Auto-Post', icon: FaShareAlt },
]

// 2. Creator Studio Tools
const CREATOR_TOOLS = [
  { path: '/branding', label: 'Branding & Presets', icon: FaLayerGroup },
  { path: '/ai-generator', label: 'AI Hooks & Scripts', icon: FaMagic },
]

// 3. Account & Settings
const ACCOUNT_NAV = [
  { path: '/settings', label: 'Project Settings', icon: FaCog },
  { path: '/pricing', label: 'Plans & Credits', icon: FaCrown, highlightText: 'text-amber-400' },
  { path: '/profile', label: 'My Profile', icon: FaUser },
]

export default function AppSidebar({ isMobileOpen, setIsMobileOpen }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [systemInfo, setSystemInfo] = useState({ status: 'healthy', ytdlp_version: '2026.08.19' })
  const [stats, setStats] = useState({ total_clips: 12, clips_limit: 100 })

  useEffect(() => {
    axios.get(`${API_BASE}/api/health`)
      .then(res => setSystemInfo(res.data))
      .catch(() => {})

    axios.get(`${API_BASE}/api/jobs`)
      .then(res => {
        if (Array.isArray(res.data)) {
          setStats(prev => ({ ...prev, total_clips: res.data.length }))
        }
      })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto custom-scrollbar px-3.5 py-5">
      {/* ================= BRAND HEADER ================= */}
      <div>
        <div className="flex items-center justify-between px-2 mb-6">
          <NavLink to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-dark-950 font-bold shadow-lg shadow-cyan-500/30 transition-transform duration-300 group-hover:scale-105">
              <span className="text-xl font-black text-black">L</span>
              <div className="absolute -inset-1 rounded-2xl bg-cyan-400 opacity-40 blur-sm -z-10 group-hover:opacity-70 transition-opacity" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-black tracking-tight text-white">Locaa</span>
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-xl font-black text-transparent">AI</span>
              </div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-cyan-300/70">Creator Studio Pro</p>
            </div>
          </NavLink>

          {setIsMobileOpen && (
            <button
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <FaTimes />
            </button>
          )}
        </div>

        {/* ================= PRIMARY CTA BUTTON ================= */}
        <div className="mb-6 px-1">
          <NavLink
            to="/create"
            onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
            className="group relative flex items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-4 py-3 text-sm font-black text-dark-950 shadow-lg shadow-cyan-500/25 transition-all duration-300 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98]"
          >
            <FaPlusCircle className="text-base transition-transform group-hover:rotate-90 duration-300" />
            <span>+ New Video Project</span>
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:translate-x-full transition-transform duration-1000" />
          </NavLink>
        </div>

        {/* ================= SECTION 1: WORKSPACE ================= */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Workspace</p>
          {CORE_NAV.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/10 text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`text-base transition-colors ${isActive ? 'text-cyan-400' : 'text-white/40 group-hover:text-cyan-300'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 px-2 py-0.5 text-[9px] font-black text-dark-950 shadow-sm">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-cyan-400"
                  />
                )}
              </NavLink>
            )
          })}
        </div>

        {/* ================= SECTION 2: CREATOR TOOLS ================= */}
        <div className="mt-6 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Creator Tools</p>
          {CREATOR_TOOLS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/10 text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`text-base transition-colors ${isActive ? 'text-cyan-400' : 'text-white/40 group-hover:text-cyan-300'}`} />
                  <span>{item.label}</span>
                </div>
              </NavLink>
            )
          })}
        </div>

        {/* ================= SECTION 3: ACCOUNT & SETTINGS ================= */}
        <div className="mt-6 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">Account & Settings</p>
          {ACCOUNT_NAV.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-white border border-white/10'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`text-base transition-colors ${item.highlightText || (isActive ? 'text-white' : 'text-white/40 group-hover:text-white')}`} />
                  <span className={item.highlightText || ''}>{item.label}</span>
                </div>
                <FaChevronRight className="text-[10px] text-white/20 group-hover:text-white/50 transition-colors" />
              </NavLink>
            )
          })}
        </div>
      </div>

      {/* ================= FOOTER USAGE & PROFILE ================= */}
      <div className="mt-6 space-y-3 pt-3 border-t border-white/10">
        {/* Realistic AI Usage / Credits Meter */}
        <div className="p-3 rounded-2xl bg-[#070B14] border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-white/70 flex items-center gap-1.5">
              <FaBolt className="text-amber-400" /> Monthly AI Credits
            </span>
            <span className="font-bold text-cyan-300">
              {stats.total_clips} / {stats.clips_limit}
            </span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(10, (stats.total_clips / stats.clips_limit) * 100))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-white/50">
            <span>{Math.max(0, stats.clips_limit - stats.total_clips)} clips remaining</span>
            <NavLink to="/pricing" className="text-cyan-400 hover:text-cyan-300 font-bold">
              Upgrade ↗
            </NavLink>
          </div>
        </div>

        {/* User Profile Card */}
        <div className="flex items-center justify-between gap-2.5 p-2 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
          <NavLink to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-xs font-black text-dark-950 shadow-md">
              {(user?.first_name?.[0] || user?.username?.[0] || user?.name?.[0] || 'C').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{user?.name || user?.username || 'Creator'}</p>
              <div className="flex items-center gap-1">
                <span className="rounded bg-gradient-to-r from-amber-400 to-amber-500 px-1 py-0.2 text-[8px] font-black text-dark-950 uppercase">
                  {user?.subscription_tier || 'PRO'}
                </span>
                <span className="truncate text-[10px] text-white/40">{user?.email || 'creator@locaa.ai'}</span>
              </div>
            </div>
          </NavLink>

          <button
            onClick={handleLogout}
            title="Log Out"
            className="rounded-xl p-2 text-white/40 hover:bg-red-500/20 hover:text-red-400 transition-colors cursor-pointer"
          >
            <FaSignOutAlt className="text-xs" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-72 flex-col fixed inset-y-0 left-0 z-30 bg-[#060913]/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            {/* Slide-out panel */}
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="relative w-80 max-w-[85vw] h-full bg-[#060913]/98 backdrop-blur-2xl border-r border-white/10 shadow-2xl z-10"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
