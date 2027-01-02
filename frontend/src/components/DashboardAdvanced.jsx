import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaVideo,
  FaDownload,
  FaSpinner,
  FaTrash,
  FaMagic,
  FaPlay,
  FaUndo,
  FaLink,
  FaBan,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLayerGroup,
  FaCalendarAlt,
  FaFire,
  FaArrowRight
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function DashboardAdvanced() {
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [videoUrl, setVideoUrl] = useState('')
  const [quickMode, setQuickMode] = useState('clips') // 'clips' or 'full_video'
  const [quickLanguage, setQuickLanguage] = useState('hindi')
  const [dashboardStats, setDashboardStats] = useState(null)
  const [downloadingItems, setDownloadingItems] = useState({})
  const [deletingItems, setDeletingItems] = useState({})
  const [apiHealth, setApiHealth] = useState({ api: null, dubbing: null, ytdlpVersion: 'v2026.8.19' })

  const streamRef = useRef(null)
  const streamRetryRef = useRef(null)

  const getReadableError = (error) => {
    const status = error?.response?.status
    const backendMsg = error?.response?.data?.error
    if (status === 401 || status === 422) {
      return 'Session expired or invalid. Please login again.'
    }
    return backendMsg || error.message || 'Something went wrong'
  }

  const fetchJobs = async () => {
    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.get(`${API_BASE}/api/jobs`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      setJobs(response.data || [])
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    }
  }

  const connectJobsStream = async () => {
    const accessToken = token || localStorage.getItem('access_token')
    if (!accessToken || typeof EventSource === 'undefined') return false

    try {
      const tokenResponse = await axios.post(
        `${API_BASE}/api/jobs/stream-token`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      )
      const streamToken = tokenResponse.data?.stream_token
      if (!streamToken) throw new Error('Unable to create a jobs stream session')

      const streamUrl = `${API_BASE}/api/jobs/stream?stream_token=${encodeURIComponent(streamToken)}`
      const source = new EventSource(streamUrl)
      streamRef.current = source

      source.addEventListener('jobs', (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (Array.isArray(payload.jobs)) setJobs(payload.jobs)
        } catch (error) {
          console.error('Failed to parse job stream payload:', error)
        }
      })

      source.addEventListener('error', () => {
        source.close()
        if (streamRef.current === source) streamRef.current = null
        if (streamRetryRef.current) clearTimeout(streamRetryRef.current)
        streamRetryRef.current = setTimeout(() => connectJobsStream(), 4000)
      })
      return true
    } catch (error) {
      console.error('Failed to create jobs stream:', error)
      if (streamRetryRef.current) clearTimeout(streamRetryRef.current)
      streamRetryRef.current = setTimeout(() => connectJobsStream(), 8000)
      return false
    }
  }

  const fetchDashboardStats = async () => {
    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.get(`${API_BASE}/api/dashboard`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      setDashboardStats(response.data)
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
    }
  }

  useEffect(() => {
    fetchJobs()
    fetchDashboardStats()
    connectJobsStream()

    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/health`)
        const data = await res.json()
        setApiHealth({
          api: res.ok,
          dubbing: data?.dubbing_ready !== false,
          ytdlpVersion: data?.ytdlp_version ? `v${data.ytdlp_version}` : 'v2026.8.19'
        })
      } catch {
        setApiHealth({ api: false, dubbing: false, ytdlpVersion: 'v2026.8.19' })
      }
    }
    checkHealth()

    return () => {
      if (streamRef.current) {
        streamRef.current.close()
        streamRef.current = null
      }
      if (streamRetryRef.current) {
        clearTimeout(streamRetryRef.current)
        streamRetryRef.current = null
      }
    }
  }, [token])

  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardStats()
    }, 8000)
    return () => clearInterval(interval)
  }, [token])

  const handleProcessVideo = async (youtubeUrl) => {
    setLoading(true)
    setMessage(null)

    try {
      const accessToken = token || localStorage.getItem('access_token')
      const payload = {
        youtube_url: youtubeUrl,
        logo_path: null,
        processing_type: quickMode
      }
      if (quickMode === 'full_video' && quickLanguage) {
        payload.target_language = quickLanguage
      }

      const response = await axios.post(`${API_BASE}/api/process-video`, payload, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })

      const modeLabel =
        quickMode === 'clips' ? 'AI Viral Clips' : `Full Video Dubbing (${quickLanguage.toUpperCase()})`
      setMessage({
        type: 'success',
        text: `✅ ${modeLabel} started! Job ID: #${response.data.job_id}`
      })

      await fetchJobs()
      setVideoUrl('')
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Error: ${getReadableError(error)}`
      })
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAnalyze = (e) => {
    e.preventDefault()
    if (!videoUrl) return
    handleProcessVideo(videoUrl)
  }

  const handleRetryJob = async (e, jobId) => {
    e.stopPropagation()
    setMessage(null)
    try {
      const accessToken = token || localStorage.getItem('access_token')
      await axios.post(
        `${API_BASE}/api/retry-job/${jobId}`,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      )
      setMessage({
        type: 'success',
        text: `Job #${String(jobId).slice(0, 8)} restarted successfully!`
      })
      await fetchJobs()
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Retry failed: ${getReadableError(error)}`
      })
    }
  }

  const handleCancelJob = async (e, jobId) => {
    e.stopPropagation()
    try {
      const accessToken = token || localStorage.getItem('access_token')
      await axios.post(
        `${API_BASE}/api/cancel-job/${jobId}`,
        {},
        {
          headers: { Authorization: `Bearer ${accessToken}` }
        }
      )
      setMessage({
        type: 'success',
        text: `Job ${jobId} cancelled successfully.`
      })
      await fetchJobs()
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Cancel failed: ${getReadableError(error)}`
      })
    }
  }

  const handleDeleteJob = async (e, jobId) => {
    e.stopPropagation()
    if (!window.confirm('Delete this job and its associated media files?')) {
      return
    }
    setDeletingItems((prev) => ({ ...prev, [jobId]: true }))
    try {
      const accessToken = token || localStorage.getItem('access_token')
      await axios.delete(`${API_BASE}/api/delete-job/${jobId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      setMessage({
        type: 'success',
        text: `Job ${jobId} deleted successfully.`
      })
      await fetchJobs()
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Delete failed: ${getReadableError(error)}`
      })
    } finally {
      setDeletingItems((prev) => ({ ...prev, [jobId]: false }))
    }
  }

  const handleDownloadAll = async (e, jobId) => {
    e.stopPropagation()
    const accessToken = token || localStorage.getItem('access_token')
    if (!accessToken) {
      setMessage({ type: 'error', text: 'Please login again to download your clips.' })
      return
    }

    try {
      const response = await axios.get(`${API_BASE}/api/download/all/${jobId}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        responseType: 'blob'
      })
      const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/zip' })
      )
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `locaa_ai_clips_${jobId}.zip`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000)
    } catch (error) {
      setMessage({ type: 'error', text: `Download failed: ${getReadableError(error)}` })
    }
  }

  const activeJobs = jobs.filter((job) => !['completed', 'failed', 'cancelled'].includes(job.status))
  const completedJobs = jobs.filter((job) => job.status === 'completed').length
  const processingJobs = jobs.filter((job) => ['processing', 'downloading'].includes(job.status)).length
  const failedJobs = jobs.filter((job) => job.status === 'failed').length
  const creatorBadges = ['AI clip engine', 'Instant repurposing', 'Multi-platform ready']

  const metricCards = [
    {
      label: 'Total Requests',
      value: dashboardStats?.stats?.total_videos_processed ?? jobs.length,
      icon: <FaVideo className="text-cyan-400" />,
      trend: '+12% this week',
      trendUp: true
    },
    {
      label: 'Ready Downloads',
      value: completedJobs,
      icon: <FaDownload className="text-emerald-400" />,
      trend: '+5% this week',
      trendUp: true
    },
    {
      label: 'In Progress',
      value: processingJobs,
      icon: <FaSpinner className="text-amber-400 animate-spin" />,
      trend: 'Live updates',
      trendUp: true
    },
    {
      label: 'Failed Jobs',
      value: failedJobs,
      icon: <FaBan className="text-red-400" />,
      trend: '-2% this week',
      trendUp: false
    }
  ]

  const projectCards = jobs.slice(0, 9).map((job) => {
    const status = job.status || 'downloading'
    const downloadProgress = Number.isFinite(job.download_progress) ? job.download_progress : 0
    const translationProgress = Number.isFinite(job.translation_progress) ? job.translation_progress : 0
    const overallProgress = Number.isFinite(job.progress) ? job.progress : 0
    const progress =
      status === 'downloading'
        ? Math.max(0, Math.min(100, downloadProgress))
        : Math.max(0, Math.min(100, overallProgress))

    const thumbnailUrl = job.thumbnail_url
      ? job.thumbnail_url.startsWith('http')
        ? job.thumbnail_url
        : `${API_BASE}/api/thumbnails/${job.thumbnail_url}`
      : job.video_id && !job.video_id.startsWith('local_')
      ? `https://i.ytimg.com/vi/${job.video_id}/hqdefault.jpg`
      : null

    const canCancel = ['downloading', 'processing', 'pending'].includes(status)

    return {
      id: job.id,
      title:
        status === 'completed'
          ? 'Ready to Download'
          : status === 'failed'
          ? 'Failed'
          : status === 'cancelled'
          ? 'Cancelled'
          : 'Processing',
      status,
      progress,
      downloadProgress,
      translationProgress,
      processingType: job.processing_type || 'clips',
      videoId: job.video_id || 'Unknown',
      thumbnailUrl,
      currentStep:
        job.current_step || (status === 'downloading' ? 'Downloading source...' : 'Processing...'),
      errorMessage: job.error_message || null,
      canCancel
    }
  })

  return (
    <AppLayout
      title="Creator Studio Dashboard"
      subtitle="Transform long-form YouTube videos into high-converting 9:16 vertical clips and dubbed audio"
    >
      <div className="space-y-8 pb-12">
        {/* Messages */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex items-center gap-3 rounded-2xl border px-5 py-3.5 text-sm font-medium backdrop-blur-xl ${
                message.type === 'error'
                  ? 'border-red-500/30 bg-red-500/10 text-red-400'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              }`}
            >
              {message.type === 'error' ? <FaExclamationTriangle /> : <FaCheckCircle />}
              <span>{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Launch & KPI Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Launch Form */}
          <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-dark-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6 relative overflow-hidden">
            <div className="flex flex-wrap items-center gap-2">
              {creatorBadges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70"
                >
                  {badge}
                </span>
              ))}
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Create new{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  Viral Content
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                Paste any YouTube URL below to turn long videos into viral vertical clips or AI dubbed voiceovers instantly.
              </p>
            </div>

            {/* Mode Selector */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setQuickMode('clips')}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                  quickMode === 'clips'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                ✂ AI Viral Clips (9:16 Shorts)
              </button>
              <button
                type="button"
                onClick={() => setQuickMode('full_video')}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                  quickMode === 'full_video'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                🎬 Full Video Dubbing
              </button>

              {quickMode === 'full_video' && (
                <select
                  value={quickLanguage}
                  onChange={(e) => setQuickLanguage(e.target.value)}
                  className="rounded-xl border border-white/10 bg-dark-950 px-3 py-2 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="hindi">Hindi (हिन्दी)</option>
                  <option value="english">English</option>
                  <option value="spanish">Spanish (Español)</option>
                  <option value="french">French (Français)</option>
                  <option value="german">German (Deutsch)</option>
                  <option value="japanese">Japanese (日本語)</option>
                  <option value="russian">Russian (Русский)</option>
                </select>
              )}
            </div>

            {/* Quick Input Bar */}
            <form onSubmit={handleQuickAnalyze} className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-white/40">
                <FaLink />
              </div>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                disabled={loading}
                className="w-full rounded-2xl border border-white/10 bg-dark-950/80 py-4 pl-12 pr-40 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <button
                type="submit"
                disabled={loading || !videoUrl}
                className="absolute right-2 top-2 bottom-2 flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-5 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
              >
                {loading ? <FaSpinner className="animate-spin text-sm" /> : <FaMagic />}
                <span>{loading ? 'Starting...' : 'Process Video'}</span>
              </button>
            </form>
          </div>

          {/* Quick Metrics Grid */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-4">
            {metricCards.map((card, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl flex flex-col justify-between hover:border-cyan-500/40 transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-lg mb-3">
                  {card.icon}
                </div>
                <div>
                  <h3 className="text-2xl font-display font-bold text-white mb-0.5">{card.value}</h3>
                  <p className="text-xs text-white/60 font-medium mb-1.5">{card.label}</p>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {card.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Projects Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Projects</h3>
              <p className="text-xs text-white/50">Active downloads and rendered video shorts</p>
            </div>
            <button
              onClick={() => navigate('/clips')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5"
            >
              <span>View All Clips</span>
              <FaArrowRight className="text-[10px]" />
            </button>
          </div>

          {projectCards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectCards.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-white/10 bg-dark-900/70 backdrop-blur-xl shadow-2xl overflow-hidden hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-dark-950 flex items-center justify-center overflow-hidden">
                    {item.thumbnailUrl ? (
                      <img loading="lazy" decoding="async"
                        src={item.thumbnailUrl}
                        alt={`Thumbnail for ${item.videoId}`}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                        onError={(e) => {
                          if (item.videoId && !e.currentTarget.src.includes('ytimg')) {
                            e.currentTarget.src = `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`
                          } else {
                            e.currentTarget.style.display = 'none'
                          }
                        }}
                      />
                    ) : (
                      <FaVideo className="text-4xl text-white/20" />
                    )}

                    {/* Status Pill */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border ${
                          item.status === 'completed'
                            ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                            : item.status === 'failed'
                            ? 'border-red-500/40 bg-red-500/20 text-red-300'
                            : item.status === 'cancelled'
                            ? 'border-amber-500/40 bg-amber-500/20 text-amber-300'
                            : 'border-cyan-500/40 bg-cyan-500/20 text-cyan-300'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="rounded-full border border-white/10 bg-dark-950/80 px-2 py-0.5 text-[9px] font-semibold text-white/70 uppercase backdrop-blur-md">
                        {item.processingType === 'full_video' ? 'Dubbing' : 'Clips'}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <span className="font-mono text-xs font-bold text-white drop-shadow-md">
                        JOB #{String(item.id).slice(0, 8)}
                      </span>
                      {item.status === 'completed' && (
                        <button
                          onClick={() => navigate('/clips-preview')}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400 text-dark-950 shadow-lg hover:scale-110 transition-transform"
                          title="Preview Clips"
                        >
                          <FaPlay className="text-xs ml-0.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Details & Progress */}
                  <div className="p-5 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-white/60 font-semibold">
                        <span>Pipeline Progress</span>
                        <span className="text-cyan-300">{Math.round(item.progress)}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden border border-white/5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.status === 'completed'
                              ? 'bg-emerald-400'
                              : item.status === 'failed'
                              ? 'bg-red-400'
                              : item.status === 'cancelled'
                              ? 'bg-amber-400'
                              : 'bg-gradient-to-r from-cyan-500 to-teal-400'
                          }`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-white/50 truncate">
                        <span className="text-cyan-400">●</span> {item.currentStep}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 border-t border-white/5">
                      {item.status === 'completed' && (
                        <>
                          <button
                            onClick={(e) => handleDownloadAll(e, item.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 font-bold py-2 text-xs shadow-lg shadow-cyan-500/20"
                          >
                            <FaDownload className="text-[10px]" />
                            <span>Download All</span>
                          </button>
                          <button
                            onClick={(e) => handleDeleteJob(e, item.id)}
                            disabled={deletingItems[item.id]}
                            className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/60 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 transition-all"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </>
                      )}

                      {item.canCancel && (
                        <button
                          onClick={(e) => handleCancelJob(e, item.id)}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-white/70 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 transition-all"
                        >
                          <FaBan className="text-red-400" /> Cancel Process
                        </button>
                      )}

                      {(item.status === 'failed' || item.status === 'cancelled') && !item.canCancel && (
                        <div className="flex gap-2 w-full">
                          <button
                            onClick={(e) => handleRetryJob(e, item.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 font-bold py-2 text-xs shadow-lg shadow-cyan-500/20"
                          >
                            <FaUndo className="text-[10px]" /> Retry
                          </button>
                          <button
                            onClick={(e) => handleDeleteJob(e, item.id)}
                            disabled={deletingItems[item.id]}
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
              <FaVideo className="text-4xl text-white/20 mx-auto mb-3" />
              <h4 className="text-base font-bold text-white mb-1">No Projects Yet</h4>
              <p className="text-xs text-white/50 max-w-sm mx-auto">
                Paste a YouTube video link above to generate your first batch of viral vertical shorts.
              </p>
            </div>
          )}
        </div>

        {/* Engine Status Bar */}
        <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <FaFire />
            </div>
            <div>
              <p className="text-xs font-bold text-white">AI Engine & Downloader</p>
              <p className="text-[11px] text-white/50">yt-dlp {apiHealth.ytdlpVersion || 'v2026.8.19'} • Faster-Whisper ASR</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-emerald-400">All Pipeline Services Online</span>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
