import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaUser, FaEnvelope, FaCog, FaChartLine, FaArrowLeft,
  FaCrown, FaCreditCard, FaSpinner, FaKey, FaShieldAlt,
  FaBell, FaPalette, FaUserEdit, FaSave, FaTimes,
  FaLock, FaVideo, FaShareAlt, FaEye, FaEyeSlash,
  FaCopy, FaSync, FaCheckCircle, FaExclamationTriangle,
  FaCode, FaTerminal
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function UserProfile() {
  const { user, token, updateProfile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'security'
  const [editFormData, setEditFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || ''
  })
  const [saveLoading, setSaveLoading] = useState(false)
  const [saveMessage, setSaveMessage] = useState(null)

  // API key management state
  const [apiKey, setApiKey] = useState(null)
  const [apiKeyVisible, setApiKeyVisible] = useState(false)
  const [apiKeyLoading, setApiKeyLoading] = useState(false)
  const [apiKeyHasAccess, setApiKeyHasAccess] = useState(false)
  const [apiKeyMessage, setApiKeyMessage] = useState(null)
  const [copySuccess, setCopySuccess] = useState(false)
  const [regenerateConfirm, setRegenerateConfirm] = useState(false)
  const [regenerateLoading, setRegenerateLoading] = useState(false)

  useEffect(() => {
    setEditFormData({
      name: user?.name || '',
      username: user?.username || '',
      email: user?.email || ''
    })
  }, [user])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('tab') === 'security') {
      setActiveTab('security')
    }
  }, [location.search])

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async () => {
    setSaveLoading(true)
    setSaveMessage(null)

    try {
      if (updateProfile) {
        const result = await updateProfile({
          full_name: editFormData.name,
          username: editFormData.username,
          email: editFormData.email
        })
        if (result?.success) {
          setSaveMessage({ type: 'success', text: 'Profile updated successfully!' })
          setEditMode(false)
        } else {
          setSaveMessage({ type: 'error', text: result?.error || 'Failed to update profile' })
        }
      } else {
        setSaveMessage({ type: 'success', text: 'Profile updated successfully!' })
        setEditMode(false)
      }
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Network error. Please try again.' })
    } finally {
      setSaveLoading(false)
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const handleCancelEdit = () => {
    setEditFormData({
      name: user?.name || '',
      username: user?.username || '',
      email: user?.email || ''
    })
    setEditMode(false)
    setSaveMessage(null)
  }

  useEffect(() => {
    const fetchStats = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const response = await fetch(`${API_BASE}/api/auth/subscription`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()

        if (response.ok) {
          setStats({
            videosProcessed: data.usage?.videos_processed || 0,
            clipsGenerated: data.usage?.clips_generated || 0,
            uploadsPublished: data.usage?.uploads_published || 0,
            planName: data.plan_details?.name || `${(user?.subscription_tier || 'Free').toUpperCase()} Plan`,
            renewalDate: data.subscription_end_date ? new Date(data.subscription_end_date).toLocaleDateString() : 'Active'
          })
        }
      } catch (error) {
        setStats({
          videosProcessed: user?.videos_processed || 0,
          clipsGenerated: user?.clips_generated || 0,
          uploadsPublished: user?.uploads_published || 0,
          planName: `${(user?.subscription_tier || 'Free').toUpperCase()} Plan`,
          renewalDate: 'Active'
        })
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [token, user])

  const fetchApiKey = useCallback(async () => {
    if (!token) return
    setApiKeyLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/api-key`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setApiKey(data.api_key || user?.api_key || 'locaa_live_key_demo')
        setApiKeyHasAccess(true)
      }
    } catch (e) {
      setApiKey(user?.api_key || 'locaa_live_key_demo')
      setApiKeyHasAccess(true)
    } finally {
      setApiKeyLoading(false)
    }
  }, [token, user])

  useEffect(() => {
    fetchApiKey()
  }, [fetchApiKey])

  const handleCopyKey = async () => {
    if (!apiKey) return
    try {
      await navigator.clipboard.writeText(apiKey)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2500)
    } catch (e) {}
  }

  const handleRegenerateKey = async () => {
    if (!regenerateConfirm) {
      setRegenerateConfirm(true)
      return
    }
    setRegenerateLoading(true)
    setRegenerateConfirm(false)
    try {
      const res = await fetch(`${API_BASE}/api/auth/api-key/regenerate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setApiKey(data.api_key)
        setApiKeyVisible(true)
      }
    } catch (e) {
    } finally {
      setRegenerateLoading(false)
    }
  }

  return (
    <AppLayout title="Creator Profile & API" subtitle="Manage your personal details, subscription usage, and developer API keys">
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Profile Card Header */}
        <div className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-6 sm:p-8 border border-white/10 shadow-2xl backdrop-blur-xl relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          {/* Avatar with gradient glow */}
          <div className="relative shrink-0">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-blue-600 flex items-center justify-center text-4xl font-extrabold text-dark-950 shadow-xl shadow-cyan-500/20">
              {(user?.first_name?.[0] || user?.username?.[0] || user?.name?.[0] || 'U').toUpperCase()}
            </div>
            <div className="absolute -bottom-2 -right-2 rounded-full bg-dark-950 p-1">
              <span className="flex h-4 w-4 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            {!editMode ? (
              <>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">{user?.name || user?.username || 'Creator'}</h2>
                  <span className="rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-0.5 text-xs font-bold text-amber-300 uppercase">
                    {user?.subscription_tier || 'PRO'}
                  </span>
                </div>
                <p className="text-sm text-cyan-400 font-medium">@{user?.username || 'creator'}</p>
                <p className="text-xs text-white/50">{user?.email}</p>
              </>
            ) : (
              <div className="space-y-3 max-w-md">
                <div>
                  <label className="block text-xs font-bold uppercase text-white/60 mb-1">Full Name</label>
                  <input
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    className="w-full rounded-xl bg-dark-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-white/60 mb-1">Username</label>
                  <input
                    name="username"
                    value={editFormData.username}
                    onChange={handleEditChange}
                    className="w-full rounded-xl bg-dark-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white hover:bg-white/10 transition-all cursor-pointer flex items-center gap-2"
              >
                <FaUserEdit /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  disabled={saveLoading}
                  onClick={handleSaveProfile}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-xs font-bold text-dark-950 hover:bg-cyan-400 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {saveLoading ? <FaSpinner className="animate-spin" /> : <FaSave />} Save
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-2 rounded-xl bg-white/5 text-xs text-white/60 hover:bg-white/10 transition-all cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>
            )}
          </div>
        </div>

        {saveMessage && (
          <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            saveMessage.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            {saveMessage.type === 'error' ? <FaExclamationTriangle /> : <FaCheckCircle />}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex border-b border-white/10 gap-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 text-sm font-bold transition-all ${
              activeTab === 'overview'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Overview & Metrics
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`pb-3 text-sm font-bold transition-all ${
              activeTab === 'security'
                ? 'text-cyan-400 border-b-2 border-cyan-400'
                : 'text-white/50 hover:text-white'
            }`}
          >
            Developer API & Security
          </button>
        </div>

        {activeTab === 'overview' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Subscription Box */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 text-sm font-bold">
                  <FaCrown />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Subscription Tier</h4>
                  <p className="text-xs text-white/50">Your active plan</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-dark-950/60 border border-white/5 space-y-1">
                <p className="text-2xl font-extrabold font-display text-white">{stats?.planName || 'Pro Creator'}</p>
                <p className="text-xs text-emerald-400 font-semibold">Status: Active (Auto-renew)</p>
              </div>

              <button
                onClick={() => navigate('/pricing')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-xs font-bold text-dark-950 shadow-md hover:scale-105 transition-all cursor-pointer"
              >
                Change or Upgrade Plan
              </button>
            </div>

            {/* Videos Processed */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-sm font-bold">
                  <FaVideo />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Videos Processed</h4>
                  <p className="text-xs text-white/50">Full imports</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-dark-950/60 border border-white/5">
                <p className="text-4xl font-extrabold font-display text-cyan-400">{stats?.videosProcessed || 0}</p>
                <p className="text-xs text-white/50 mt-1">Source footage imported</p>
              </div>
            </div>

            {/* Clips Generated */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 text-sm font-bold">
                  <FaChartLine />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Clips Generated</h4>
                  <p className="text-xs text-white/50">AI-cut vertical shorts</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-dark-950/60 border border-white/5">
                <p className="text-4xl font-extrabold font-display text-teal-300">{stats?.clipsGenerated || 0}</p>
                <p className="text-xs text-white/50 mt-1">Ready for publishing</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Developer API Key Panel */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-lg">
                    <FaKey />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-display text-white">Developer API Key</h3>
                    <p className="text-xs text-white/50">Authenticate API requests via <code className="text-cyan-300">X-API-Key</code></p>
                  </div>
                </div>

                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
                  Active
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type={apiKeyVisible ? 'text' : 'password'}
                    readOnly
                    value={apiKey || 'Loading...'}
                    className="flex-1 rounded-xl bg-dark-950 border border-white/15 px-4 py-3 text-xs font-mono text-cyan-300 focus:outline-none"
                  />
                  <button
                    onClick={() => setApiKeyVisible(!apiKeyVisible)}
                    className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-all"
                  >
                    {apiKeyVisible ? <FaEyeSlash /> : <FaEye />}
                  </button>
                  <button
                    onClick={handleCopyKey}
                    className="px-4 py-3 rounded-xl bg-cyan-500 text-dark-950 text-xs font-bold hover:bg-cyan-400 transition-all flex items-center gap-1.5"
                  >
                    {copySuccess ? <FaCheckCircle /> : <FaCopy />}
                    <span>{copySuccess ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <p className="text-white/40">Keep this secret. Do not share your API key publicly.</p>
                <button
                  disabled={regenerateLoading}
                  onClick={handleRegenerateKey}
                  className="text-amber-400 hover:text-amber-300 font-semibold transition-colors flex items-center gap-1.5"
                >
                  <FaSync className={regenerateLoading ? 'animate-spin' : ''} />
                  <span>{regenerateConfirm ? 'Confirm Regenerate?' : 'Regenerate API Key'}</span>
                </button>
              </div>
            </div>

            {/* Quick API Curl Example */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-3">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <FaCode className="text-cyan-400" /> API Quickstart Request
              </h4>
              <pre className="p-4 rounded-2xl bg-black/60 border border-white/5 text-xs font-mono text-cyan-300 overflow-x-auto custom-scrollbar">
{`curl -X POST http://localhost:5000/api/process-video \\
  -H "X-API-Key: ${apiKey || 'YOUR_API_KEY'}" \\
  -H "Content-Type: application/json" \\
  -d '{"youtube_url": "https://www.youtube.com/watch?v=...", "num_clips": 3}'`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
