import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaVideo,
  FaUpload,
  FaYoutube,
  FaMagic,
  FaArrowRight,
  FaArrowLeft,
  FaUndo,
  FaCheck,
  FaLanguage,
  FaSpinner,
  FaPlay,
  FaImage,
  FaCloudUploadAlt,
  FaFire,
  FaBolt,
  FaSlidersH,
  FaClosedCaptioning,
  FaMusic,
  FaLayerGroup,
  FaCheckCircle,
  FaTrophy
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function CreateJob() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const fileInputRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  // Form State
  const [inputMethod, setInputMethod] = useState('youtube') // 'youtube' or 'upload'
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  const [extractedMeta, setExtractedMeta] = useState(null)

  // Pipeline Recipe Preset
  const [selectedRecipe, setSelectedRecipe] = useState('podcast') // 'podcast' | 'gaming' | 'dubbing' | 'custom'

  // Advanced Controls
  const [processingType, setProcessingType] = useState('clips') // 'clips' | 'full_video'
  const [numClips, setNumClips] = useState(5)
  const [clipDuration, setClipDuration] = useState('30s')
  const [targetLanguage, setTargetLanguage] = useState('english')
  const [captionStyle, setCaptionStyle] = useState('hormozi')
  const [autoBgm, setAutoBgm] = useState(true)
  const [logoFile, setLogoFile] = useState(null)
  const [publishPlatforms, setPublishPlatforms] = useState(['youtube'])

  const steps = [
    { id: 1, title: 'Video Source', desc: 'YouTube or MP4' },
    { id: 2, title: 'AI Pipeline', desc: 'Hooks & Dubbing' },
    { id: 3, title: 'Branding & Subtitles', desc: 'Style & Logo' },
    { id: 4, title: 'Confirm & Launch', desc: 'Start Cloud Engine' }
  ]

  // Detect YouTube Video ID & live preview
  useEffect(() => {
    if (youtubeUrl) {
      const match = youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/)
      if (match && match[1]) {
        setExtractedMeta({
          videoId: match[1],
          thumbnail: `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg`,
          valid: true
        })
      } else {
        setExtractedMeta(null)
      }
    } else {
      setExtractedMeta(null)
    }
  }, [youtubeUrl])

  const recipes = [
    {
      id: 'podcast',
      title: 'Podcast & Interview to Viral Shorts',
      badge: 'Most Popular',
      desc: 'Auto-detects high-retention quotes, applies Alex Hormozi captions & active speaker zoom cuts.',
      icon: '🎙️',
      config: { type: 'clips', clips: 5, style: 'hormozi', duration: '30s' }
    },
    {
      id: 'gaming',
      title: 'Gaming & Stream High-Energy VODs',
      badge: 'Action Paced',
      desc: 'Extracts scream moments, funny reactions, fast kinetic captions & sound effects.',
      icon: '🎮',
      config: { type: 'clips', clips: 8, style: 'beast', duration: '15s' }
    },
    {
      id: 'dubbing',
      title: 'Multilingual Global Voice Dubbing',
      badge: '50+ Languages',
      desc: 'Translates spoken video into Hindi, Spanish, Japanese, German while preserving background music.',
      icon: '🌐',
      config: { type: 'full_video', clips: 1, style: 'clean', duration: '60s' }
    },
    {
      id: 'custom',
      title: 'Custom Pro Workflow',
      badge: 'Manual Control',
      desc: 'Full granular control over clip counts, custom languages, subtitle fonts, and branding.',
      icon: '⚡',
      config: { type: 'clips', clips: 10, style: 'neon', duration: '45s' }
    }
  ]

  const languages = [
    { code: 'original', name: 'Original Language (No Dubbing)' },
    { code: 'english', name: 'English (US / UK)' },
    { code: 'hindi', name: 'Hindi (हिंदी)' },
    { code: 'spanish', name: 'Spanish (Español)' },
    { code: 'french', name: 'French (Français)' },
    { code: 'german', name: 'German (Deutsch)' },
    { code: 'japanese', name: 'Japanese (日本語)' },
    { code: 'portuguese', name: 'Portuguese (Português)' },
    { code: 'arabic', name: 'Arabic (العربية)' }
  ]

  const captionStyles = [
    { id: 'hormozi', name: 'Alex Hormozi Gold', desc: 'Yellow highlight + punchy animation' },
    { id: 'beast', name: 'MrBeast Red', desc: 'White text + deep drop shadow' },
    { id: 'neon', name: 'Cyberpunk Neon', desc: 'Vibrant cyan & magenta glow' },
    { id: 'clean', name: 'Minimalist Clean', desc: 'Subtle clean typography' }
  ]

  const handleSelectRecipe = (recipe) => {
    setSelectedRecipe(recipe.id)
    setProcessingType(recipe.config.type)
    setNumClips(recipe.config.clips)
    setCaptionStyle(recipe.config.style)
    setClipDuration(recipe.config.duration)
  }

  const handleNext = () => {
    if (step === 1) {
      if (inputMethod === 'youtube' && !youtubeUrl) {
        setMessage({ type: 'error', text: 'Please paste a valid YouTube video URL.' })
        return
      }
      if (inputMethod === 'upload' && !videoFile) {
        setMessage({ type: 'error', text: 'Please upload an MP4 or MOV video file.' })
        return
      }
    }
    setMessage(null)
    setStep((s) => Math.min(s + 1, steps.length))
  }

  const handleBack = () => {
    setMessage(null)
    setStep((s) => Math.max(s - 1, 1))
  }

  const togglePlatform = (p) => {
    setPublishPlatforms(prev => prev.includes(p) ? prev.filter(item => item !== p) : [...prev, p])
  }

  const handleSubmit = async () => {
    setLoading(true)
    setMessage(null)

    try {
      const formData = new FormData()

      if (inputMethod === 'upload' && videoFile) {
        formData.append('video_file', videoFile)
      } else {
        formData.append('youtube_url', youtubeUrl)
      }

      formData.append('processing_type', processingType)
      formData.append('target_language', targetLanguage)
      formData.append('num_clips', numClips.toString())
      formData.append('caption_style', captionStyle)
      formData.append('auto_bgm', autoBgm ? 'true' : 'false')
      formData.append('publish_platforms', JSON.stringify(publishPlatforms))

      if (logoFile) {
        formData.append('logo_file', logoFile)
      }

      const response = await axios.post(`${API_BASE}/api/process-video`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token || localStorage.getItem('access_token')}`
        }
      })

      if (response.data?.job_id) {
        navigate(`/dashboard?job_created=${response.data.job_id}`)
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.error || 'Failed to start video processing job. Check backend status.'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout
      title="AI Video Studio & Generator"
      subtitle="Transform long YouTube videos and podcasts into high-retention viral 9:16 shorts"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Step Indicator Progress Bar */}
        <div className="p-4 sm:p-6 rounded-3xl bg-[#090E1A] border border-white/10 shadow-xl">
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {steps.map((s) => {
              const isCurrent = step === s.id
              const isDone = step > s.id
              return (
                <div key={s.id} className="flex flex-col items-center text-center space-y-1">
                  <div className={`h-9 w-9 rounded-2xl flex items-center justify-center text-xs font-bold transition-all ${
                    isDone
                      ? 'bg-emerald-500 text-dark-950 font-black shadow-md shadow-emerald-500/20'
                      : isCurrent
                        ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 font-black shadow-md shadow-cyan-500/25 ring-2 ring-cyan-400/40'
                        : 'bg-dark-950 border border-white/10 text-white/40'
                  }`}>
                    {isDone ? <FaCheck /> : s.id}
                  </div>
                  <span className={`text-[11px] font-bold ${isCurrent ? 'text-cyan-300' : 'text-white/60'}`}>
                    {s.title}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Error / Status Notice */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2.5 ${
                message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              }`}
            >
              <span>{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= STEP 1: VIDEO SOURCE & PRESET RECIPES ================= */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Step 1 of 4</span>
              <h3 className="text-xl font-bold font-display text-white mt-1">Select Source Video</h3>
              <p className="text-xs text-white/50">Provide any public YouTube video link or upload a raw MP4 file</p>
            </div>

            {/* Input Method Toggle */}
            <div className="flex rounded-2xl bg-dark-950 p-1.5 border border-white/10">
              <button
                type="button"
                onClick={() => setInputMethod('youtube')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  inputMethod === 'youtube'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <FaYoutube className="text-base text-red-500" />
                <span>YouTube URL Importer</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMethod('upload')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  inputMethod === 'upload'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <FaCloudUploadAlt className="text-base text-cyan-400" />
                <span>Upload Local MP4</span>
              </button>
            </div>

            {/* YouTube Input Box */}
            {inputMethod === 'youtube' ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/70 block">
                    YouTube Video URL
                  </label>
                  <div className="relative">
                    <FaYoutube className="absolute top-1/2 left-4 -translate-y-1/2 text-red-500 text-lg" />
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full rounded-2xl border border-white/15 bg-[#0B1220] pl-12 pr-4 py-3.5 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 shadow-inner"
                    />
                  </div>
                </div>

                {/* Live YouTube Metadata Preview Card */}
                {extractedMeta && (
                  <div className="p-3.5 rounded-2xl bg-dark-950 border border-cyan-500/30 flex items-center gap-4 animate-fade-in shadow-lg">
                    <img loading="lazy" decoding="async"
                      src={extractedMeta.thumbnail}
                      alt="YouTube Thumbnail"
                      className="h-16 w-24 rounded-xl object-cover border border-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                        <FaCheckCircle /> Video Stream Ready
                      </div>
                      <p className="text-xs text-white font-medium truncate mt-0.5">YouTube ID: {extractedMeta.videoId}</p>
                      <p className="text-[10px] text-white/40">Ready for automated transcription & viral clipping</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Local File Dropzone */
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-8 rounded-3xl border-2 border-dashed border-white/20 bg-dark-950/60 hover:border-cyan-400/50 hover:bg-cyan-500/5 transition-all text-center cursor-pointer space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/mkv"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <FaCloudUploadAlt className="text-4xl text-cyan-400 mx-auto" />
                {videoFile ? (
                  <div>
                    <p className="text-sm font-bold text-white">{videoFile.name}</p>
                    <p className="text-xs text-cyan-300 font-semibold">{(videoFile.size / (1024 * 1024)).toFixed(1)} MB • Click to change</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-bold text-white">Click or drag & drop video here</p>
                    <p className="text-xs text-white/40">Supports MP4, MOV up to 2GB</p>
                  </div>
                )}
              </div>
            )}

            {/* Preset Content Recipes */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                <FaFire className="text-amber-400" /> Select Repurposing Template Recipe
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recipes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRecipe(r)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      selectedRecipe === r.id
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                        : 'bg-dark-950/60 border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>{r.icon}</span> {r.title}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-black uppercase">
                        {r.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-relaxed">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ================= STEP 2: AI HOOK CONFIGURATION ================= */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Step 2 of 4</span>
              <h3 className="text-xl font-bold font-display text-white mt-1">AI Pipeline & Language Engine</h3>
              <p className="text-xs text-white/50">Configure viral hook detection count and multilingual voice dubbing</p>
            </div>

            {/* Mode Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProcessingType('clips')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  processingType === 'clips'
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                    : 'bg-dark-950/60 border-white/10 text-white/60'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FaMagic className="text-cyan-400" />
                  <span className="text-xs font-bold text-white">Extract Multiple Viral Clips</span>
                </div>
                <p className="text-[11px] text-white/50">Generates 3 to 15 vertical shorts from high-retention moments.</p>
              </button>

              <button
                type="button"
                onClick={() => setProcessingType('full_video')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  processingType === 'full_video'
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                    : 'bg-dark-950/60 border-white/10 text-white/60'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FaVideo className="text-purple-400" />
                  <span className="text-xs font-bold text-white">Full Video AI Dubbing</span>
                </div>
                <p className="text-[11px] text-white/50">Translates full length video into target language voiceover.</p>
              </button>
            </div>

            {/* Clip Count Slider (if clips mode) */}
            {processingType === 'clips' && (
              <div className="space-y-2 p-4 rounded-2xl bg-dark-950 border border-white/10">
                <div className="flex justify-between text-xs font-bold text-white">
                  <span>Number of Viral Clips to Generate</span>
                  <span className="text-cyan-400 font-black">{numClips} Clips</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  value={numClips}
                  onChange={(e) => setNumClips(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-white/40">
                  <span>2 Clips (Fastest)</span>
                  <span>6 Clips (Recommended)</span>
                  <span>12 Clips (Deep Scan)</span>
                </div>
              </div>
            )}

            {/* Target Language Dubbing */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                <FaLanguage className="text-cyan-400 text-sm" /> AI Neural Voice Dubbing Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-[#0B1220] px-4 py-3.5 text-xs text-white focus:border-cyan-400 focus:outline-none cursor-pointer"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
            </div>
          </motion.div>
        )}

        {/* ================= STEP 3: BRANDING & CAPTIONS ================= */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Step 3 of 4</span>
              <h3 className="text-xl font-bold font-display text-white mt-1">Subtitles & Creator Branding</h3>
              <p className="text-xs text-white/50">Pick dynamic subtitle animations and watermark overlay</p>
            </div>

            {/* Subtitle Presets */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-white/70 block">
                Animated Subtitle Style
              </label>
              <div className="grid grid-cols-2 gap-3">
                {captionStyles.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCaptionStyle(s.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      captionStyle === s.id
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                        : 'bg-dark-950/60 border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{s.name}</p>
                    <p className="text-[10px] text-white/50 mt-0.5">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Background Music Auto-Ducking Toggle */}
            <div className="p-4 rounded-2xl bg-dark-950 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">AI Background Music & Sound FX</span>
                <span className="text-[11px] text-white/50">Adds subtle mood music with automatic voice-ducking</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoBgm(!autoBgm)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  autoBgm ? 'bg-cyan-500 text-dark-950 border-cyan-400' : 'bg-white/5 border-white/10 text-white/40'
                }`}
              >
                {autoBgm ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </motion.div>
        )}

        {/* ================= STEP 4: REVIEW & LAUNCH ================= */}
        {step === 4 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#090E1A] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Step 4 of 4</span>
              <h3 className="text-xl font-bold font-display text-white mt-1">Review & Start Processing</h3>
              <p className="text-xs text-white/50">Verify your pipeline configuration before launching background tasks</p>
            </div>

            {/* Summary Cards */}
            <div className="p-5 rounded-2xl bg-dark-950 border border-white/10 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/50">Video Input:</span>
                <span className="font-bold text-white truncate max-w-[280px]">
                  {inputMethod === 'youtube' ? youtubeUrl : (videoFile?.name || 'Local File')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/50">Output Mode:</span>
                <span className="font-bold text-cyan-300">
                  {processingType === 'clips' ? `${numClips} AI Viral 9:16 Shorts` : 'Full Video Dubbing'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-white/50">Dubbing Language:</span>
                <span className="font-bold text-white capitalize">{targetLanguage}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-white/50">Caption Styling:</span>
                <span className="font-bold text-amber-300 capitalize">{captionStyle} Animated Captions</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Navigation Buttons Footer */}
        <div className="flex items-center justify-between pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition-all cursor-pointer"
            >
              <FaArrowLeft /> Back
            </button>
          ) : (
            <div />
          )}

          {step < steps.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 text-xs font-black shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span>Next Step</span>
              <FaArrowRight />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 text-xs font-black shadow-xl shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-sm" />
                  <span>Launching AI Cloud Engine...</span>
                </>
              ) : (
                <>
                  <FaBolt />
                  <span>Start AI Video Generation</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
