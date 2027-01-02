import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaMagic,
  FaImages,
  FaVideo,
  FaDownload,
  FaHistory,
  FaSpinner,
  FaCheck,
  FaTimes,
  FaTrash,
  FaCopy,
  FaLightbulb,
  FaHashtag,
  FaFire,
  FaPlay,
  FaArrowRight
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function AIGenerator() {
  const navigate = useNavigate()
  const { user, token } = useAuth()

  // Active Tab: 'scripts', 'image', 'video', 'history'
  const [activeTab, setActiveTab] = useState('scripts')

  // Script & Hooks Generator State
  const [scriptTopic, setScriptTopic] = useState('')
  const [scriptStyle, setScriptStyle] = useState('hormozi')
  const [scriptDuration, setScriptDuration] = useState(45)
  const [scriptPlatform, setScriptPlatform] = useState('youtube_shorts')
  const [scriptLoading, setScriptLoading] = useState(false)
  const [scriptResult, setScriptResult] = useState(null)

  // Image generation state
  const [imagePrompt, setImagePrompt] = useState('')
  const [imageSize, setImageSize] = useState('1024x1024')
  const [imageQuality, setImageQuality] = useState('auto')
  const [imageLoading, setImageLoading] = useState(false)
  const [generatedImage, setGeneratedImage] = useState(null)

  // Video generation state
  const [videoPrompt, setVideoPrompt] = useState('')
  const [videoDuration, setVideoDuration] = useState(4)
  const [videoLoading, setVideoLoading] = useState(false)
  const [generatedVideo, setGeneratedVideo] = useState(null)

  // History state
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all')

  // UI notifications
  const [copiedKey, setCopiedKey] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  // Fetch generation history
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true)
      const accessToken = token || localStorage.getItem('access_token')
      const typeParam = historyFilter !== 'all' ? `?type=${historyFilter}` : ''

      const response = await axios.get(`${API_BASE}/api/ai/history${typeParam}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })

      setHistory(response.data.generations || [])
    } catch (err) {
      console.error('Failed to fetch history:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory()
    }
  }, [activeTab, historyFilter])

  // Handle Script Generation
  const handleGenerateScript = async (e) => {
    e.preventDefault()
    if (!scriptTopic.trim()) {
      setErrorMessage('Please enter a topic or video niche')
      setTimeout(() => setErrorMessage(''), 4000)
      return
    }

    setScriptLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.post(
        `${API_BASE}/api/ai/generate-script-hooks`,
        {
          topic: scriptTopic,
          style: scriptStyle,
          duration: scriptDuration,
          platform: scriptPlatform
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      )

      if (response.data.success) {
        setScriptResult(response.data)
        setSuccessMessage('Viral script & hooks generated successfully! 🔥')
        setTimeout(() => setSuccessMessage(''), 4000)
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to generate script'
      setErrorMessage(errorMsg)
    } finally {
      setScriptLoading(false)
    }
  }

  // Handle Image Generation
  const handleGenerateImage = async (e) => {
    e.preventDefault()
    if (!imagePrompt.trim()) {
      setErrorMessage('Please enter an image prompt')
      setTimeout(() => setErrorMessage(''), 4000)
      return
    }

    setImageLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.post(
        `${API_BASE}/api/ai/generate-image`,
        {
          prompt: imagePrompt,
          size: imageSize,
          quality: imageQuality
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      )

      if (response.data.success) {
        setGeneratedImage(response.data.generation)
        setSuccessMessage('Image generated successfully! 🎉')
        setTimeout(() => setSuccessMessage(''), 4000)
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to generate image'
      setErrorMessage(errorMsg)
    } finally {
      setImageLoading(false)
    }
  }

  // Handle Video Generation
  const handleGenerateVideo = async (e) => {
    e.preventDefault()
    if (!videoPrompt.trim()) {
      setErrorMessage('Please enter a video prompt')
      setTimeout(() => setErrorMessage(''), 4000)
      return
    }

    setVideoLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.post(
        `${API_BASE}/api/ai/generate-video`,
        {
          prompt: videoPrompt,
          duration: parseInt(videoDuration)
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      )

      if (response.data.success) {
        setGeneratedVideo(response.data.generation)
        setSuccessMessage('Video generated successfully! 🎉')
        setTimeout(() => setSuccessMessage(''), 4000)
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to generate video'
      setErrorMessage(errorMsg)
    } finally {
      setVideoLoading(false)
    }
  }

  // Download Handler
  const handleDownload = (url, name) => {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.download = name || 'generated-asset'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Delete Handler
  const handleDelete = async (generationId) => {
    if (!window.confirm('Delete this generated asset?')) return

    try {
      const accessToken = token || localStorage.getItem('access_token')
      await axios.delete(`${API_BASE}/api/ai/${generationId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })

      setHistory(history.filter((h) => h.id !== generationId))
      setSuccessMessage('Generation deleted')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setErrorMessage('Failed to delete generation')
    }
  }

  const sampleTopics = [
    'How to make $10k/month with AI in 2026',
    '3 productivity habits of Elon Musk',
    'Why your gym routine is failing you',
    'Top 5 hidden iPhone features you never knew',
    'How dopamine detox completely rewires your brain'
  ]

  return (
    <AppLayout
      title="AI Generator Studio"
      subtitle="Generate viral hooks, high-converting scripts, AI images, and synthetic video scenes"
    >
      <div className="space-y-8 pb-12">
        {/* Messages */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5 text-sm font-medium text-emerald-400 backdrop-blur-xl"
            >
              <FaCheck className="text-emerald-400" />
              <span>{successMessage}</span>
            </motion.div>
          )}

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-3.5 text-sm font-medium text-red-400 backdrop-blur-xl"
            >
              <FaTimes className="text-red-400" />
              <span>{errorMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Studio Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('scripts')}
            className={`flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'scripts'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/20 font-bold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FaMagic />
            <span>AI Script & Viral Hooks</span>
          </button>

          <button
            onClick={() => setActiveTab('image')}
            className={`flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'image'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/20 font-bold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FaImages />
            <span>AI Image Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/20 font-bold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FaVideo />
            <span>AI Video Generator</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/20 font-bold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FaHistory />
            <span>Generation History</span>
          </button>
        </div>

        {/* TAB 1: AI SCRIPT & HOOKS GENERATOR */}
        {activeTab === 'scripts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Config Panel */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-5">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <FaLightbulb />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Video Topic & Framework</h3>
                    <p className="text-xs text-white/50">Craft retention-optimised scripts for Shorts & Reels</p>
                  </div>
                </div>

                <form onSubmit={handleGenerateScript} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                      Topic, Hook Idea or Keyword
                    </label>
                    <textarea
                      value={scriptTopic}
                      onChange={(e) => setScriptTopic(e.target.value)}
                      placeholder="e.g., 3 productivity habits that will make you a millionaire..."
                      rows={3}
                      className="w-full rounded-2xl border border-white/10 bg-dark-950/70 p-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 resize-none"
                    />
                  </div>

                  {/* Sample Chips */}
                  <div>
                    <span className="text-[11px] font-semibold text-white/40 block mb-2">Quick Inspiration Presets:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {sampleTopics.map((topic, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setScriptTopic(topic)}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/70 hover:border-cyan-500/40 hover:text-cyan-300 transition-all text-left"
                        >
                          + {topic.slice(0, 28)}...
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Creator Style */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                      Viral Delivery Style
                    </label>
                    <select
                      value={scriptStyle}
                      onChange={(e) => setScriptStyle(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-dark-950/70 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="hormozi">Alex Hormozi (Punchy, Value-Dense, $10k Frameworks)</option>
                      <option value="mrbeast">MrBeast (High Stakes, Extreme Curiosity, Rapid Loops)</option>
                      <option value="storytelling">Story Transformation (Emotional Arc & Transformation)</option>
                      <option value="mystery">Pattern Interrupt & Mystery ("The Secret Algorithm")</option>
                    </select>
                  </div>

                  {/* Target Platform & Duration */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                        Target Duration
                      </label>
                      <select
                        value={scriptDuration}
                        onChange={(e) => setScriptDuration(Number(e.target.value))}
                        className="w-full rounded-xl border border-white/10 bg-dark-950/70 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option value={30}>30 Seconds (Fast)</option>
                        <option value={45}>45 Seconds (Balanced)</option>
                        <option value={60}>60 Seconds (Deep Dive)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                        Platform
                      </label>
                      <select
                        value={scriptPlatform}
                        onChange={(e) => setScriptPlatform(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-dark-950/70 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option value="youtube_shorts">YouTube Shorts</option>
                        <option value="tiktok">TikTok FYP</option>
                        <option value="instagram_reels">Instagram Reels</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={scriptLoading}
                    className="w-full mt-2 flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  >
                    {scriptLoading ? (
                      <>
                        <FaSpinner className="animate-spin text-base" />
                        <span>Synthesizing Viral Script...</span>
                      </>
                    ) : (
                      <>
                        <FaMagic />
                        <span>Generate Viral Script & Hooks</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Script Results Panel */}
            <div className="lg:col-span-7 space-y-6">
              {scriptResult ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Top Viral Titles */}
                  <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                        <FaFire /> High CTR Viral Titles
                      </div>
                      <span className="text-[11px] text-white/40">Click to copy</span>
                    </div>

                    <div className="space-y-2">
                      {scriptResult.titles.map((title, idx) => (
                        <div
                          key={idx}
                          onClick={() => copyToClipboard(title, `title-${idx}`)}
                          className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/5 transition-all cursor-pointer group"
                        >
                          <span className="text-sm font-semibold text-white group-hover:text-cyan-300">
                            {title}
                          </span>
                          <span className="text-xs text-white/40 group-hover:text-cyan-400 shrink-0 ml-3">
                            {copiedKey === `title-${idx}` ? (
                              <span className="text-emerald-400 flex items-center gap-1"><FaCheck /> Copied</span>
                            ) : (
                              <FaCopy />
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3-Second Hooks */}
                  <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                        <FaLightbulb /> 3-Second Pattern Interrupt Hooks
                      </div>
                      <span className="text-[11px] text-white/40">Guaranteed 70%+ Retention</span>
                    </div>

                    <div className="space-y-2">
                      {scriptResult.hooks.map((hook, idx) => (
                        <div
                          key={idx}
                          onClick={() => copyToClipboard(hook, `hook-${idx}`)}
                          className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/50 hover:bg-cyan-500/5 transition-all cursor-pointer group"
                        >
                          <span className="text-sm text-white/90 group-hover:text-cyan-200">
                            "{hook}"
                          </span>
                          <span className="text-xs text-white/40 group-hover:text-cyan-400 shrink-0 ml-3">
                            {copiedKey === `hook-${idx}` ? (
                              <span className="text-emerald-400 flex items-center gap-1"><FaCheck /> Copied</span>
                            ) : (
                              <FaCopy />
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Timed Script Breakdown */}
                  <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                        <FaPlay /> Timed Timeline Script & Visual Cues
                      </div>
                      <button
                        onClick={() => copyToClipboard(scriptResult.full_script, 'full_script')}
                        className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        {copiedKey === 'full_script' ? (
                          <span className="text-emerald-400 flex items-center gap-1"><FaCheck /> Copied Script</span>
                        ) : (
                          <>
                            <FaCopy /> Copy Full Script
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-3">
                      {scriptResult.script_breakdown.map((sec, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-dark-950/60 border border-white/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-cyan-400">{sec.label}</span>
                            <span className="font-mono text-[11px] text-white/50 bg-white/5 px-2 py-0.5 rounded-md">
                              {sec.time}
                            </span>
                          </div>
                          <p className="text-sm text-white leading-relaxed">{sec.content}</p>
                          <div className="text-xs text-amber-300/80 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl flex items-start gap-2">
                            <span className="font-bold shrink-0">🎬 Visual B-Roll:</span>
                            <span>{sec.b_roll}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hashtags & Direct Action */}
                  <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-cyan-950/50 to-dark-900/70 p-6 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 w-full">
                      <span className="text-xs font-bold text-white/60 uppercase flex items-center gap-1.5">
                        <FaHashtag /> Trending Hashtags:
                      </span>
                      <p className="text-xs text-cyan-300 font-mono select-all">
                        {scriptResult.hashtags.join(' ')}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate('/create')}
                      className="shrink-0 flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/25 hover:scale-105 transition-all"
                    >
                      <span>Create Video Now</span>
                      <FaArrowRight />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full min-h-[350px] flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 text-2xl mb-4 border border-cyan-500/20">
                    <FaMagic />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">Ready to generate viral content</h4>
                  <p className="text-xs text-white/50 max-w-sm">
                    Enter any topic on the left to instantly generate high-converting 3-second hooks, full 45s scripts, and trending hashtags.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AI IMAGE GENERATOR */}
        {activeTab === 'image' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Form */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-5">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <FaImages />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Stability AI Image Generation</h3>
                  <p className="text-xs text-white/50">High-resolution thumbnails, B-roll backdrops, and avatars</p>
                </div>
              </div>

              <form onSubmit={handleGenerateImage} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                    Visual Prompt
                  </label>
                  <textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Describe the image you want to generate in detail... (e.g., 'Futuristic holographic podcast studio in neon cyan and dark obsidian, cinematic 8k lighting')"
                    rows={4}
                    className="w-full rounded-2xl border border-white/10 bg-dark-950/70 p-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 resize-none"
                  />
                  <p className="text-[11px] text-white/40 mt-1">{imagePrompt.length}/4000 characters</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                      Aspect Ratio / Size
                    </label>
                    <select
                      value={imageSize}
                      onChange={(e) => setImageSize(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-dark-950/70 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="1024x1024">1024x1024 (1:1 Square)</option>
                      <option value="1024x1792">1024x1792 (9:16 Shorts/Reels)</option>
                      <option value="1792x1024">1792x1024 (16:9 Landscape)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                      Quality Mode
                    </label>
                    <select
                      value={imageQuality}
                      onChange={(e) => setImageQuality(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-dark-950/70 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="auto">Auto (Balanced)</option>
                      <option value="high">Ultra High (Detailed)</option>
                      <option value="medium">Standard</option>
                      <option value="low">Fast Draft</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={imageLoading}
                  className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {imageLoading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Synthesizing Image...</span>
                    </>
                  ) : (
                    <>
                      <FaImages />
                      <span>Generate Image</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Generated Image Result */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
              {generatedImage ? (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-dark-950 shadow-2xl">
                    <img loading="lazy" decoding="async"
                      src={generatedImage.url}
                      alt="AI Generated"
                      className="w-full max-h-[380px] object-contain rounded-2xl"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span>Generated in {generatedImage.generation_time_ms}ms</span>
                    <span className="font-mono">{generatedImage.model_used || 'Stable Diffusion'}</span>
                  </div>
                  <button
                    onClick={() => handleDownload(generatedImage.url, `locaa-image-${generatedImage.id}.png`)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold py-3 transition-all"
                  >
                    <FaDownload /> Download High-Res Image
                  </button>
                </div>
              ) : (
                <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-6">
                  <FaImages className="text-4xl text-white/20 mb-3" />
                  <p className="text-sm font-semibold text-white/70">Generated image will appear here</p>
                  <p className="text-xs text-white/40 mt-1">Ready for 1024x1024 or 9:16 Shorts backdrops</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: AI VIDEO GENERATOR */}
        {activeTab === 'video' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Video Form */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-5">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  <FaVideo />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Replicate AI Text-to-Video</h3>
                  <p className="text-xs text-white/50">Synthesize dynamic video clips and cinematic B-rolls</p>
                </div>
              </div>

              <form onSubmit={handleGenerateVideo} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-2">
                    Video Scene Prompt
                  </label>
                  <textarea
                    value={videoPrompt}
                    onChange={(e) => setVideoPrompt(e.target.value)}
                    placeholder="Describe the animated scene... (e.g., 'Cinematic camera pan over a futuristic glowing cybernetic city with flying cars in rainy night')"
                    rows={4}
                    className="w-full rounded-2xl border border-white/10 bg-dark-950/70 p-4 text-sm text-white placeholder-white/30 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400 resize-none"
                  />
                  <p className="text-[11px] text-white/40 mt-1">{videoPrompt.length}/500 characters</p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-white/70">
                      Duration: {videoDuration} seconds
                    </label>
                    <span className="text-xs text-purple-400 font-semibold">{videoDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="15"
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(Number(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-white/40 mt-1">
                    <span>4s (Fast)</span>
                    <span>15s (Max)</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={videoLoading}
                  className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {videoLoading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Generating Video (~30-60s)...</span>
                    </>
                  ) : (
                    <>
                      <FaVideo />
                      <span>Generate AI Video Clip</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Generated Video Result */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
              {generatedVideo ? (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-dark-950 shadow-2xl">
                    <video
                      src={generatedVideo.url}
                      controls
                      autoPlay
                      loop
                      className="w-full max-h-[380px] object-contain rounded-2xl"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span>Generated in {generatedVideo.generation_time_ms}ms</span>
                    <span className="font-mono">{generatedVideo.model_used || 'Zeroscope / Kling'}</span>
                  </div>
                  <button
                    onClick={() => handleDownload(generatedVideo.url, `locaa-video-${generatedVideo.id}.mp4`)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-300 font-semibold py-3 transition-all"
                  >
                    <FaDownload /> Download MP4 Video
                  </button>
                </div>
              ) : (
                <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-6">
                  <FaVideo className="text-4xl text-white/20 mb-3" />
                  <p className="text-sm font-semibold text-white/70">Generated video will appear here</p>
                  <p className="text-xs text-white/40 mt-1">Rendered with AI diffusion video models</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            {/* Filter Chips */}
            <div className="flex gap-2">
              {['all', 'image', 'video'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setHistoryFilter(filter)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                    historyFilter === filter
                      ? 'bg-cyan-500 text-dark-950 font-bold'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {filter === 'all' ? 'All Assets' : filter === 'image' ? 'Images' : 'Videos'}
                </button>
              ))}
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-20">
                <FaSpinner className="animate-spin text-4xl text-cyan-400" />
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
                <p className="text-white/60 text-sm">No generation history found. Create your first asset above!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.map((gen) => (
                  <div
                    key={gen.id}
                    className="rounded-3xl border border-white/10 bg-dark-900/70 p-4 backdrop-blur-xl shadow-2xl flex flex-col justify-between hover:border-cyan-500/40 transition-all group"
                  >
                    <div className="space-y-3">
                      <div className="relative overflow-hidden rounded-2xl bg-dark-950 aspect-video flex items-center justify-center">
                        {gen.type === 'image' ? (
                          <img loading="lazy" decoding="async" src={gen.url} alt={gen.prompt} className="w-full h-full object-cover" />
                        ) : (
                          <video src={gen.url} className="w-full h-full object-cover" />
                        )}
                        <span className="absolute top-2 left-2 rounded-md bg-dark-950/80 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-300 backdrop-blur-md">
                          {gen.type}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs text-white line-clamp-2 leading-relaxed">{gen.prompt}</p>
                        <p className="text-[10px] text-white/40 mt-1">
                          {new Date(gen.created_at).toLocaleDateString()} • {gen.model_used || 'AI Engine'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/10">
                      <button
                        onClick={() => handleDownload(gen.url, `${gen.type}-${gen.id}`)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-xs text-white py-2 font-semibold transition-all"
                      >
                        <FaDownload /> Download
                      </button>
                      <button
                        onClick={() => handleDelete(gen.id)}
                        className="rounded-xl p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
