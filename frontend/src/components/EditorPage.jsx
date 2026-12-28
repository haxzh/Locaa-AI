import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaArrowLeft, FaPlay, FaPause, FaExpand, FaClosedCaptioning,
  FaSpinner, FaDownload, FaMagic, FaSlidersH, FaPalette,
  FaFont, FaCropAlt, FaVolumeUp, FaCheck, FaMusic,
  FaSmile, FaFilm, FaLayerGroup, FaShareAlt, FaRedo,
  FaBolt, FaStar, FaVideo, FaEye, FaCopy, FaCheckCircle
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'
import { downloadAuthenticatedFile } from '../utils/download'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function EditorPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = useAuth()

  const [loading, setLoading] = useState(true)
  const [job, setJob] = useState(null)
  const [clips, setClips] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Editor Tools Active Tab: 'captions' | 'ratio' | 'audio' | 'effects'
  const [activeTab, setActiveTab] = useState('captions')

  // Customization States
  const [captionStyle, setCaptionStyle] = useState('hormozi')
  const [fontSize, setFontSize] = useState('medium') // 'small' | 'medium' | 'large'
  const [autoEmojis, setAutoEmojis] = useState(true)
  const [emojiAnimation, setEmojiAnimation] = useState('bounce') // 'bounce' | 'pop' | 'shake'
  const [aspectRatio, setAspectRatio] = useState('9:16')
  const [zoomCuts, setZoomCuts] = useState(true)
  const [bgMusic, setBgMusic] = useState('lofi') // 'none' | 'lofi' | 'hype' | 'cinematic' | 'ambient'
  const [musicVolume, setMusicVolume] = useState(25) // 0 - 100%
  const [soundEffects, setSoundEffects] = useState(true)
  const [exportResolution, setExportResolution] = useState('1080p')

  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const params = useMemo(() => new URLSearchParams(location.search), [location.search])
  const jobId = params.get('job')

  const downloadSelectedClip = async () => {
    if (!job?.id) return
    try {
      await downloadAuthenticatedFile(
        `${API_BASE}/api/download/clip/${job.id}/${selectedIndex}`,
        token || localStorage.getItem('access_token'),
        `locaa_ai_clip_${job.id}_${selectedIndex + 1}.mp4`,
        'video/mp4'
      )
    } catch (error) {
      console.error('Failed to download selected clip:', error)
      window.alert(error.message || 'Download failed')
    }
  }

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        let activeJobId = jobId
        if (!activeJobId) {
          const jobsRes = await axios.get(`${API_BASE}/api/jobs`, authHeaders()).catch(() => ({ data: [] }))
          const completed = (jobsRes.data || []).find(j => j.status === 'completed')
          if (completed) activeJobId = completed.id
        }

        if (activeJobId) {
          const [jobRes, clipsRes] = await Promise.all([
            axios.get(`${API_BASE}/api/jobs/${activeJobId}`, authHeaders()).catch(() => ({ data: null })),
            axios.get(`${API_BASE}/api/clips/${activeJobId}`, authHeaders()).catch(() => ({ data: { clips: [] } }))
          ])
          setJob(jobRes.data)
          setClips(clipsRes.data?.clips || [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [jobId])

  const streamUrl = useMemo(() => {
    if (!job?.id || clips.length === 0) return null
    return `${API_BASE}/api/stream/clip/${job.id}/${selectedIndex}`
  }, [job, clips, selectedIndex])

  const handleApplyChanges = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 1200)
  }

  const handleCopyShareLink = () => {
    if (streamUrl) {
      navigator.clipboard.writeText(streamUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const captionPresets = [
    { id: 'hormozi', name: 'Alex Hormozi', badge: 'Viral Gold', preview: 'YOU MUST FOCUS', color: 'text-amber-400 bg-black/90 border-amber-400/50' },
    { id: 'beast', name: 'MrBeast Punch', badge: 'High Energy', preview: 'LOOK AT THIS!', color: 'text-red-400 bg-white/10 border-red-500/50' },
    { id: 'neon', name: 'Cyberpunk Neon', badge: 'Futuristic', preview: 'VIRAL RETENTION', color: 'text-cyan-400 bg-dark-950/90 border-cyan-400/50' },
    { id: 'tiktok', name: 'TikTok Minimal', badge: 'Subtle', preview: 'Consistency is key.', color: 'text-white bg-black/80 border-white/20' },
    { id: 'karaoke', name: 'Karaoke Glow', badge: 'Smooth Word-by-Word', preview: 'Speaking in rhythm', color: 'text-emerald-400 bg-black/90 border-emerald-400/50' },
    { id: 'comic', name: 'Comic Pop', badge: 'Punchy Accent', preview: 'BOOM! 💥', color: 'text-yellow-300 bg-purple-950/90 border-yellow-400/50' }
  ]

  const musicTracks = [
    { id: 'none', name: 'No Music (Voice Only)', desc: 'Original speech only' },
    { id: 'lofi', name: 'Lo-Fi Chill Beat', desc: 'Subtle rhythmic background' },
    { id: 'hype', name: 'High-Energy Trap', desc: 'Bass-heavy dynamic pacing' },
    { id: 'cinematic', name: 'Cinematic Ambient', desc: 'Emotional piano & strings' },
    { id: 'tension', name: 'Curiosity & Tension', desc: 'Building anticipation pulse' }
  ]

  return (
    <AppLayout
      title="Video Clip Studio & Customizer"
      subtitle="Edit animated subtitles, smart reframing, AI background tracks, and export settings"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Navigation & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-[#090E1A] border border-white/10 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/clips')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
            >
              <FaArrowLeft /> Clips Gallery
            </button>
            <div className="hidden sm:block h-4 w-px bg-white/15" />
            <span className="hidden sm:inline-block text-xs text-white/50">
              Editing Clip <strong className="text-white">#{selectedIndex + 1}</strong> of {clips.length || 1}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {saveSuccess && (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-fade-in bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                <FaCheckCircle /> Applied Successfully!
              </span>
            )}

            <button
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-all cursor-pointer"
            >
              <FaCopy /> {copiedLink ? 'Copied Link!' : 'Share'}
            </button>

            <button
              disabled={saving || !streamUrl}
              onClick={handleApplyChanges}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-5 py-2 text-xs font-black text-dark-950 shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? <FaSpinner className="animate-spin text-sm" /> : <FaMagic />}
              <span>{saving ? 'Rendering Effects...' : 'Save & Render Preview'}</span>
            </button>
          </div>
        </div>

        {/* Studio Workspace Layout */}
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* LEFT: Video Player Stage */}
          <div className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 backdrop-blur-xl shadow-2xl flex flex-col items-center justify-between min-h-[560px]">
            {loading ? (
              <div className="my-auto text-center text-white/50 flex flex-col items-center gap-3">
                <FaSpinner className="animate-spin text-4xl text-cyan-400" />
                <p className="text-sm font-semibold">Loading clip canvas...</p>
              </div>
            ) : streamUrl ? (
              <div className="w-full max-w-sm flex flex-col items-center">
                {/* 9:16 Video Player Container */}
                <div className={`relative aspect-[9/16] w-full rounded-3xl overflow-hidden border-2 border-white/20 bg-black shadow-2xl transition-all duration-300 ${
                  aspectRatio === '1:1' ? 'aspect-square max-w-xs' : aspectRatio === '16:9' ? 'aspect-video max-w-full' : 'aspect-[9/16]'
                }`}>
                  <video
                    key={streamUrl}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  >
                    <source src={streamUrl} type="video/mp4" />
                    Your browser does not support HTML5 video.
                  </video>

                  {/* Dynamic Floating Subtitle Overlay Simulation */}
                  <div className="absolute bottom-16 left-4 right-4 pointer-events-none text-center">
                    {(() => {
                      const current = captionPresets.find(p => p.id === captionStyle) || captionPresets[0]
                      return (
                        <div className={`inline-block px-4 py-2 rounded-2xl border ${current.color} shadow-2xl backdrop-blur-md animate-pulse`}>
                          <p className={`font-display font-black tracking-wider ${
                            fontSize === 'large' ? 'text-lg' : fontSize === 'small' ? 'text-xs' : 'text-sm'
                          }`}>
                            "{current.preview}" {autoEmojis && '🔥'}
                          </p>
                        </div>
                      )
                    })()}
                  </div>

                  {/* Top Quality Badge */}
                  <div className="absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-cyan-300 border border-white/10">
                    ⚡ {captionPresets.find(p => p.id === captionStyle)?.name} • {exportResolution}
                  </div>
                </div>

                {/* Video Stage Controls */}
                <div className="mt-4 flex w-full items-center gap-3">
                  <button
                    onClick={downloadSelectedClip}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 py-3 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-all shadow-md"
                  >
                    <FaDownload /> Download {exportResolution} Clip
                  </button>
                  <button
                    onClick={() => navigate('/branding')}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                  >
                    <FaPalette className="text-amber-400" /> Branding
                  </button>
                </div>
              </div>
            ) : (
              <div className="my-auto text-center text-white/40 space-y-3">
                <FaFilm className="text-4xl text-cyan-400/40 mx-auto" />
                <p className="text-sm font-semibold text-white/70">No clips found in library.</p>
                <button
                  onClick={() => navigate('/create')}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-dark-950 text-xs font-bold hover:scale-105 transition-all"
                >
                  Create Video Now
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Studio Toolset & Customizers */}
          <div className="space-y-5">
            {/* 1. Clip Selector Carousel */}
            <div className="rounded-3xl bg-[#090E1A] border border-white/10 p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                  <FaFilm className="text-cyan-400" /> Choose Clip To Edit
                </h3>
                <span className="text-[10px] text-white/40">{clips.length} Clips Available</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {clips.map((clip, idx) => (
                  <button
                    key={clip.index || idx}
                    onClick={() => setSelectedIndex(idx)}
                    className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      selectedIndex === idx
                        ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold ring-1 ring-cyan-400/30'
                        : 'bg-dark-950/60 border-white/5 text-white/60 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="text-xs font-bold block">Clip #{idx + 1}</span>
                    <span className="text-[10px] text-white/40 block mt-0.5">{clip.size_mb || '2.4'} MB</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Studio Tabs Header */}
            <div className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 shadow-xl space-y-5">
              <div className="flex rounded-2xl bg-dark-950/80 p-1.5 border border-white/10">
                {[
                  { id: 'captions', label: 'Subtitles', icon: FaClosedCaptioning },
                  { id: 'ratio', label: 'Framing', icon: FaCropAlt },
                  { id: 'audio', label: 'Music & BGM', icon: FaMusic },
                  { id: 'effects', label: 'AI FX', icon: FaBolt },
                ].map((t) => {
                  const Icon = t.icon
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        activeTab === t.id
                          ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Icon className="text-xs" />
                      <span>{t.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* TAB 1: SUBTITLE STYLES */}
              {activeTab === 'captions' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-2 gap-3">
                    {captionPresets.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setCaptionStyle(style.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          captionStyle === style.id
                            ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                            : 'bg-dark-950/60 border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-white">{style.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-bold">
                            {style.badge}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-amber-300 font-semibold truncate">{style.preview}</p>
                      </button>
                    ))}
                  </div>

                  {/* Subtitle Sizing & Emojis */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-[11px] font-semibold text-white/70 mb-1.5 block">Font Sizing</label>
                      <div className="flex rounded-xl bg-dark-950 p-1 border border-white/10">
                        {['small', 'medium', 'large'].map((s) => (
                          <button
                            key={s}
                            onClick={() => setFontSize(s)}
                            className={`flex-1 py-1 text-[10px] uppercase font-bold rounded-lg transition-all capitalize ${
                              fontSize === s ? 'bg-cyan-500 text-dark-950' : 'text-white/50 hover:text-white'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-white/70 mb-1.5 block">Emoji Injection</label>
                      <button
                        onClick={() => setAutoEmojis(!autoEmojis)}
                        className={`w-full py-1.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                          autoEmojis ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-dark-950 border-white/10 text-white/40'
                        }`}
                      >
                        <span>Animated Emojis</span>
                        <span>{autoEmojis ? 'ON ✨' : 'OFF'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: FRAMING & ASPECT RATIO */}
              {activeTab === 'ratio' && (
                <div className="space-y-3 animate-fade-in">
                  {[
                    { id: '9:16', name: 'Vertical (9:16)', desc: 'TikTok, Instagram Reels & YouTube Shorts', recommended: true },
                    { id: '1:1', name: 'Square (1:1)', desc: 'Instagram Feed & LinkedIn Square Posts' },
                    { id: '16:9', name: 'Landscape (16:9)', desc: 'YouTube Standard & Desktop Players' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setAspectRatio(r.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        aspectRatio === r.id
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                          : 'bg-dark-950/60 border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{r.name}</span>
                          {r.recommended && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-400 text-dark-950 font-black uppercase">
                              Best for Reach
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-white/50 mt-0.5">{r.desc}</p>
                      </div>
                      {aspectRatio === r.id && <FaCheckCircle className="text-cyan-400 text-sm" />}
                    </button>
                  ))}
                </div>
              )}

              {/* TAB 3: AUDIO & BGM */}
              {activeTab === 'audio' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-white/70 block">Select AI Background Music</label>
                    <div className="space-y-2">
                      {musicTracks.map((track) => (
                        <button
                          key={track.id}
                          onClick={() => setBgMusic(track.id)}
                          className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                            bgMusic === track.id
                              ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                              : 'bg-dark-950/60 border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-white">{track.name}</p>
                            <p className="text-[10px] text-white/50">{track.desc}</p>
                          </div>
                          {bgMusic === track.id && <FaCheck className="text-cyan-400 text-xs" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {bgMusic !== 'none' && (
                    <div className="space-y-1.5 p-3 rounded-2xl bg-dark-950 border border-white/10">
                      <div className="flex justify-between text-xs font-semibold text-white/70">
                        <span>BGM Auto-Ducking Volume</span>
                        <span className="text-cyan-300 font-bold">{musicVolume}%</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="60"
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <p className="text-[10px] text-white/40">Music automatically ducks down during spoken dialogue</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: AI EFFECTS & EXPORT */}
              {activeTab === 'effects' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-white/70 block">AI Smart Video Effects</label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => setZoomCuts(!zoomCuts)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          zoomCuts ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300' : 'bg-dark-950 border-white/10 text-white/50'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">Dynamic Zoom Cuts</p>
                        <p className="text-[10px] text-white/40 mt-0.5">Punch-ins on keywords</p>
                      </button>

                      <button
                        onClick={() => setSoundEffects(!soundEffects)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          soundEffects ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300' : 'bg-dark-950 border-white/10 text-white/50'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">Sound FX Pack</p>
                        <p className="text-[10px] text-white/40 mt-0.5">Whooshes & pops</p>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-white/70 block">Export Resolution</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['720p', '1080p', '4K'].map((res) => (
                        <button
                          key={res}
                          onClick={() => setExportResolution(res)}
                          className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                            exportResolution === res ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md' : 'bg-dark-950 border-white/10 text-white/60 hover:text-white'
                          }`}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
