import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaCloudUploadAlt, FaSave, FaCheck,
  FaLayerGroup, FaImage, FaSpinner,
  FaCheckCircle, FaExclamationTriangle, FaTrashAlt
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

const defaultSettings = {
  aspect_ratio: '9:16',
  summary_length: 'detailed',
  text_style_primary: 'Hormozi',
  logo_placement: 'top-left',
  logo_opacity: 85,
  ai_clip_sensitivity: 80,
  logo_path: '',
  brand_label: 'Locaa AI',
}

export default function BrandingStudio() {
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const fileInputRef = useRef(null)

  const [settings, setSettings] = useState(defaultSettings)
  const [jobs, setJobs] = useState([])
  const [activeProjectId, setActiveProjectId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [message, setMessage] = useState(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const loadData = async () => {
    try {
      setLoading(true)
      const [jobsRes, configRes] = await Promise.all([
        axios.get(`${API_BASE}/api/jobs`, authHeaders()).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/api/branding-config?project_type=clips`, authHeaders()).catch(() => ({ data: { config: {} } }))
      ])
      const jobList = Array.isArray(jobsRes.data) ? jobsRes.data : []
      setJobs(jobList)
      if (jobList.length > 0) setActiveProjectId(jobList[0].id)
      setSettings(prev => ({ ...prev, ...(configRes.data?.config || {}) }))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [token])

  const onLogoFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    setMessage(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post(`${API_BASE}/api/upload-logo`, formData, {
        headers: {
          Authorization: `Bearer ${token || localStorage.getItem('access_token')}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      if (res.data?.logo_path) {
        setSettings(prev => ({ ...prev, logo_path: res.data.logo_path }))
        setMessage({ type: 'success', text: 'Brand logo uploaded successfully!' })
        setTimeout(() => setMessage(null), 3500)
      }
    } catch (err) {
      setMessage({ type: 'error', text: err?.response?.data?.error || 'Failed to upload logo.' })
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleSaveBranding = async (e) => {
    if (e) e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      await axios.post(`${API_BASE}/api/branding-config`, {
        project_type: 'clips',
        ...settings,
      }, authHeaders())

      setMessage({ type: 'success', text: 'Branding presets and overlay rules saved!' })
      setTimeout(() => setMessage(null), 3500)
    } catch (err) {
      setMessage({ type: 'error', text: err?.response?.data?.error || 'Failed to save branding config.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppLayout title="Brand Identity & Overlay Studio" subtitle="Configure logo watermarks, caption themes, and visual branding for all exports">
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Top Header Controls */}
        <div className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-6 sm:p-8 border border-white/10 shadow-2xl backdrop-blur-xl flex flex-wrap items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          <div className="space-y-2 relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <FaLayerGroup /> Visual Styling Studio
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">Consistent Watermarks & Typography</h2>
            <p className="text-xs sm:text-sm text-white/60 max-w-xl">
              Lock in your custom logo position, font styles, and caption themes across all generated TikTok, Reels, and YouTube Shorts.
            </p>
          </div>

          <button
            onClick={handleSaveBranding}
            disabled={saving}
            className="relative z-10 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-6 py-3 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            <span>{saving ? 'Saving...' : 'Save Branding Studio'}</span>
          </button>
        </div>

        {message && (
          <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
            message.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            {message.type === 'error' ? <FaExclamationTriangle /> : <FaCheckCircle />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Studio Canvas + Controls Grid */}
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Visual Controls */}
          <div className="space-y-6">
            {/* Logo Upload Box */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
              <h3 className="font-bold text-sm text-white">Brand Logo Watermark</h3>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="rounded-2xl border-2 border-dashed border-white/15 bg-dark-950/50 hover:bg-white/5 p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
              >
                <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-2xl text-cyan-400 group-hover:scale-110 transition-transform">
                  {uploadingLogo ? <FaSpinner className="animate-spin" /> : <FaCloudUploadAlt />}
                </div>
                <p className="text-xs font-bold text-white">
                  {settings.logo_path ? 'Logo Attached ✅ (Click to change)' : 'Click to Upload PNG / SVG Logo'}
                </p>
                <p className="text-[10px] text-white/40">Transparent PNG recommended (Max 5MB)</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onLogoFileChange}
              />

              {/* Logo Position Selector */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
                  Logo Placement on Video
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'top-left', name: 'Top-Left' },
                    { id: 'top-right', name: 'Top-Right' },
                    { id: 'bottom-left', name: 'Bottom-Left' },
                    { id: 'bottom-right', name: 'Bottom-Right' },
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setSettings({ ...settings, logo_placement: pos.id })}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        settings.logo_placement === pos.id
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 ring-1 ring-cyan-500/30'
                          : 'bg-dark-950/50 border-white/10 text-white/60 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {pos.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Logo Opacity Slider */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/60">
                  <span>Logo Opacity</span>
                  <span className="text-cyan-400 font-mono">{settings.logo_opacity}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={settings.logo_opacity}
                  onChange={(e) => setSettings({ ...settings, logo_opacity: Number(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Subtitle Caption Preset */}
            <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
              <h3 className="font-bold text-sm text-white">Alex Hormozi / TikTok Subtitle Style</h3>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'Hormozi', name: '⚡ Alex Hormozi', desc: 'Punchy Yellow & Cyan high-contrast' },
                  { id: 'MrBeast', name: '🔥 MrBeast Style', desc: 'Huge bold white font with drop shadow' },
                  { id: 'Minimal', name: '✨ Clean Minimalist', desc: 'Elegant subtle rounded box' },
                  { id: 'NeonGlow', name: '🌈 Cyberpunk Neon', desc: 'Glowing magenta/cyan text' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, text_style_primary: s.id })}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      settings.text_style_primary === s.id
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 ring-1 ring-cyan-500/30'
                        : 'bg-dark-950/50 border-white/10 text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{s.name}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Mobile Frame Preview */}
          <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl flex flex-col items-center justify-center space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Live Phone Canvas Simulator</span>
              <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">9:16 Shorts</span>
            </h3>

            <div className="relative aspect-[9/16] w-full max-w-[280px] rounded-[2.5rem] bg-black border-4 border-white/15 overflow-hidden shadow-2xl flex flex-col justify-between p-4">
              {/* Top Watermark Simulator */}
              <div className="flex items-center justify-between z-10">
                <div className={`p-1.5 rounded-lg bg-black/50 border border-white/10 backdrop-blur-sm ${
                  settings.logo_placement.includes('top-right') ? 'ml-auto' : ''
                }`}>
                  <span className="text-[11px] font-bold text-cyan-300" style={{ opacity: settings.logo_opacity / 100 }}>
                    {settings.brand_label || 'Locaa AI'}
                  </span>
                </div>
              </div>

              {/* Subtitle Text in Center / Lower Third */}
              <div className="z-10 text-center space-y-1 mb-12">
                <div className="inline-block rounded-xl bg-black/60 px-3 py-1.5 backdrop-blur-sm border border-white/10 shadow-lg">
                  <span className="font-extrabold text-sm text-yellow-300 tracking-wide uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    VIRAL HOOKS
                  </span>
                  <span className="font-extrabold text-sm text-cyan-300 ml-1.5 uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    EVERY 3 SECONDS
                  </span>
                </div>
              </div>

              {/* Bottom Simulated UI Bar */}
              <div className="z-10 flex items-center justify-between text-[10px] text-white/50 border-t border-white/10 pt-2">
                <span>@locaa_ai</span>
                <span>🎵 Trending Sound</span>
              </div>
            </div>

            <p className="text-[11px] text-white/40 text-center max-w-xs">
              Preview updates automatically when adjusting placement and caption styles.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
