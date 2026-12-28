import React, { useState, useEffect, useRef } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaBars, FaBell, FaPlus, FaSearch, FaUser, FaCog,
  FaSignOutAlt, FaCrown, FaCheckCircle, FaExclamationTriangle,
  FaInfoCircle, FaTimes, FaExternalLinkAlt, FaTrashAlt
} from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function AppHeader({ onOpenMobileMenu, title, subtitle }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, token, logout } = useAuth()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const notifRef = useRef(null)
  const userMenuRef = useRef(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  // Fetch real notifications from backend
  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/notifications`, authHeaders())
      const data = res.data?.notifications || res.data || []
      setNotifications(Array.isArray(data) ? data : [])
      setUnreadCount(Array.isArray(data) ? data.filter(n => !n.is_read).length : 0)
    } catch (err) {
      // Graceful fallback
    }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 12000)
    return () => clearInterval(interval)
  }, [token])

  // Close popups on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_BASE}/api/notifications/read-all`, {}, authHeaders())
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    } catch (e) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getPageTitle = () => {
    if (title) return title
    const path = location.pathname
    switch (path) {
      case '/dashboard': return 'Dashboard Overview'
      case '/create': return 'Create & Dub Video'
      case '/clips-preview': return 'My Clips Library'
      case '/branding': return 'Branding & Subtitle Studio'
      case '/ai-generator': return 'AI Script & Hook Generator'
      case '/analytics': return 'Viral Analytics'
      case '/integrations': return 'Social Media Integrations'
      case '/team-collaboration': return 'Team Workspaces'
      case '/pricing': return 'Pricing & Subscriptions'
      case '/settings': return 'Project Settings'
      case '/profile': return 'User Profile'
      case '/support-docs': return 'Documentation & Tutorials'
      case '/videos': return 'Source Videos Hub'
      case '/clips': return 'Clips Explorer'
      case '/editor': return 'Clip Timeline Editor'
      default: return 'Locaa AI Studio'
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-20 w-full items-center justify-between border-b border-white/10 bg-dark-900/80 px-4 sm:px-8 backdrop-blur-xl">
      {/* Left: Hamburger & Title */}
      <div className="flex items-center gap-4 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-xl p-2.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Open menu"
        >
          <FaBars className="text-lg" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-lg sm:text-2xl font-bold tracking-tight text-white">
            {getPageTitle()}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-white/50 hidden sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: Quick Action, Notifications, User Menu */}
      <div className="flex items-center gap-3">
        {/* Quick New Video Action */}
        <NavLink
          to="/create"
          className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-3.5 py-2 text-xs font-semibold text-dark-950 shadow-md shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <FaPlus className="text-xs" />
          <span>New Video</span>
        </NavLink>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className={`relative rounded-xl p-2.5 transition-colors ${
              showNotifs ? 'bg-cyan-500/20 text-cyan-300' : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
            aria-label="Notifications"
          >
            <FaBell className="text-base" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-[10px] font-bold text-white ring-2 ring-dark-900 animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-dark-900/95 p-4 shadow-2xl border border-white/15 backdrop-blur-2xl z-50"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-white">Notifications</h4>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="mt-2 max-h-72 overflow-y-auto custom-scrollbar space-y-2">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-white/40">
                      No notifications right now
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id || Math.random()}
                        className={`p-3 rounded-xl border transition-all text-xs ${
                          n.is_read
                            ? 'bg-white/5 border-white/5 text-white/70'
                            : 'bg-cyan-500/10 border-cyan-500/20 text-white font-medium'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {n.type === 'error' ? (
                            <FaExclamationTriangle className="text-red-400 text-sm mt-0.5 shrink-0" />
                          ) : n.type === 'warning' ? (
                            <FaInfoCircle className="text-amber-400 text-sm mt-0.5 shrink-0" />
                          ) : (
                            <FaCheckCircle className="text-emerald-400 text-sm mt-0.5 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-white truncate">{n.title || 'System Alert'}</p>
                            <p className="text-[11px] text-white/60 line-clamp-2 mt-0.5">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-white/10 transition-colors"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-blue-600 text-sm font-bold text-dark-950 shadow-md">
              {(user?.first_name?.[0] || user?.username?.[0] || user?.name?.[0] || 'U').toUpperCase()}
            </div>
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-56 rounded-2xl bg-dark-900/95 p-2 shadow-2xl border border-white/15 backdrop-blur-2xl z-50 text-xs"
              >
                <div className="p-3 border-b border-white/10 mb-1">
                  <p className="font-bold text-white text-sm truncate">{user?.name || user?.username || 'Creator'}</p>
                  <p className="text-[11px] text-white/50 truncate mt-0.5">{user?.email}</p>
                  <span className="inline-block mt-2 rounded bg-amber-400/20 border border-amber-400/30 px-2 py-0.5 text-[10px] font-bold text-amber-300 uppercase">
                    Plan: {user?.subscription_tier || 'PRO'}
                  </span>
                </div>

                <NavLink
                  to="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <FaUser className="text-cyan-400" />
                  <span>My Profile</span>
                </NavLink>

                <NavLink
                  to="/pricing"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-amber-300 hover:bg-amber-400/10 transition-colors"
                >
                  <FaCrown className="text-amber-400" />
                  <span>Upgrade Subscription</span>
                </NavLink>

                <NavLink
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <FaCog className="text-white/50" />
                  <span>Project Settings</span>
                </NavLink>

                <div className="my-1 border-t border-white/10" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors text-left"
                >
                  <FaSignOutAlt />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
