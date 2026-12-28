import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaCog, FaSave, FaCheck, FaLanguage,
  FaCropAlt, FaPalette, FaImage, FaSpinner,
  FaCheckCircle, FaExclamationTriangle, FaTrashAlt
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

const LANGUAGES = [
  { code: 'hindi', name: 'Hindi (हिंदी)' },
  { code: 'english', name: 'English (US / UK)' },
  { code: 'spanish', name: 'Spanish (Español)' },
  { code: 'french', name: 'French (Français)' },
  { code: 'german', name: 'German (Deutsch)' },
  { code: 'japanese', name: 'Japanese (日本語)' },
  { code: 'portuguese', name: 'Portuguese (Português)' },
  { code: 'arabic', name: 'Arabic (العربية)' },
]

export default function ProjectSettings() {
  const navigate = useNavigate()
  const { user, token } = useAuth()

  const [defaultLanguage, setDefaultLanguage] = useState('hindi')
  const [defaultRatio, setDefaultRatio] = useState('9:16')
  const [defaultStyle, setDefaultStyle] = useState('hormozi')
  const [watermarkEnabled, setWatermarkEnabled] = useState(true)
  const [summaryDepth, setSummaryDepth] = useState('detailed')
  const [saving, setSaving] = useState(false)
  const [saveNotice, setSaveNotice] = useState(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  // Load saved preferences
  useEffect(() => {
    axios.get(`${API_BASE}/api/branding-config?project_type=clips`, authHeaders())
      .then(res => {
        if (res.data) {
          if (res.data.aspect_ratio) setDefaultRatio(res.data.aspect_ratio)
          if (res.data.text_style_primary) setDefaultStyle(res.data.text_style_primary.toLowerCase())
          if (res.data.summary_length) setSummaryDepth(res.data.summary_length)
        }
      })
      .catch(() => {})
  }, [token])

  const handleSavePreferences = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveNotice(null)

    try {
      await axios.post(`${API_BASE}/api/branding-config`, {
        project_type: 'clips',
        aspect_ratio: defaultRatio,
        text_style_primary: defaultStyle,
        summary_length: summaryDepth,
        target_language: defaultLanguage,
      }, authHeaders())

      setSaveNotice({ type: 'success', text: 'Project preferences saved successfully!' })
      setTimeout(() => setSaveNotice(null), 3500)
    } catch (err) {
      setSaveNotice({ type: 'error', text: err?.response?.data?.error || 'Failed to save settings.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppLayout title="Project & AI Engine Settings" subtitle="Configure default video rendering, dubbing, and caption presets">
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-6 sm:p-8 border border-white/10 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-lg">
                <FaCog />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-white">Default Video Pipeline Defaults</h3>
                <p className="text-xs text-white/50">These presets will automatically apply to all new video imports</p>
              </div>
            </div>

            <button
              onClick={handleSavePreferences}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-5 py-2.5 text-xs font-bold text-dark-950 shadow-md hover:scale-105 transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>

          {saveNotice && (
            <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
              saveNotice.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            }`}>
              {saveNotice.type === 'error' ? <FaExclamationTriangle /> : <FaCheckCircle />}
              <span>{saveNotice.text}</span>
            </div>
          )}

          <form onSubmit={handleSavePreferences} className="space-y-6">
            {/* Default Dubbing Language */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                <FaLanguage className="text-cyan-400 text-sm" /> Default AI Dubbing Language
              </label>
              <select
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value)}
                className="w-full rounded-2xl bg-dark-950/70 border border-white/15 px-4 py-3 text-xs text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>

            {/* Default Aspect Ratio */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                <FaCropAlt className="text-cyan-400 text-sm" /> Default Video Framing
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: '9:16', name: 'Vertical 9:16', desc: 'TikTok, Reels, Shorts' },
                  { id: '1:1', name: 'Square 1:1', desc: 'Instagram feed' },
                  { id: '16:9', name: 'Landscape 16:9', desc: 'Standard YouTube' },
                ].map((ratio) => (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() => setDefaultRatio(ratio.id)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      defaultRatio === ratio.id
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 ring-1 ring-cyan-500/30'
                        : 'bg-dark-950/50 border-white/10 text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{ratio.name}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">{ratio.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Subtitle Caption Preset */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                <FaPalette className="text-cyan-400 text-sm" /> Subtitle Caption Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'hormozi', name: 'Alex Hormozi', desc: 'Bold Yellow & Cyan' },
                  { id: 'beast', name: 'MrBeast', desc: 'Huge White + Shadow' },
                  { id: 'clean', name: 'Minimalist', desc: 'Subtle Glass' },
                  { id: 'neon', name: 'Neon Glow', desc: 'Vibrant Magenta' },
                ].map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setDefaultStyle(style.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      defaultStyle === style.id
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 ring-1 ring-cyan-500/30'
                        : 'bg-dark-950/50 border-white/10 text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{style.name}</p>
                    <p className="text-[10px] text-white/40 mt-0.5">{style.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Summary Depth */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70">
                AI Clipping Sensitivity
              </label>
              <select
                value={summaryDepth}
                onChange={(e) => setSummaryDepth(e.target.value)}
                className="w-full rounded-2xl bg-dark-950/70 border border-white/15 px-4 py-3 text-xs text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
              >
                <option value="detailed">High Engagement (Detailed 30s-60s clips)</option>
                <option value="concise">Ultra Fast Hooks (15s-30s punchy snippets)</option>
                <option value="extended">Extended Context (60s-90s detailed segments)</option>
              </select>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
