import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import {
  FaYoutube, FaLink, FaPlug, FaPlay, FaSpinner,
  FaVideo, FaDownload, FaCut, FaExternalLinkAlt,
  FaCheckCircle, FaExclamationCircle, FaRedo
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function VideosPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const fetchVideos = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/videos`, authHeaders())
      setVideos(response.data?.videos || [])
    } catch (error) {
      // Fallback if needed
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVideos()
  }, [])

  const handleProcess = async () => {
    if (!youtubeUrl.trim()) return
    setSubmitting(true)
    setMessage(null)
    try {
      const response = await axios.post(`${API_BASE}/api/process-video`, {
        youtube_url: youtubeUrl,
        processing_type: 'clips'
      }, authHeaders())
      setMessage({ type: 'success', text: `Processing started! Job ID: ${response.data.job_id}` })
      setYoutubeUrl('')
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (error) {
      setMessage({ type: 'error', text: error?.response?.data?.error || 'Unable to start processing' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout title="Source Videos Hub" subtitle="Manage your downloaded full videos and generate new clips">
      <div className="space-y-8">
        {/* Top Action / Fetch Bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-6 sm:p-8 border border-white/10 shadow-2xl backdrop-blur-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300">
                <FaYoutube className="text-red-500" /> YouTube Direct Importer
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-bold font-display text-white">Import & Repurpose Videos</h2>
              <p className="mt-1 text-sm text-white/60 max-w-xl">
                Enter any YouTube video link or connect your channel to automatically extract HD footage, transcribe speech, and produce viral shorts.
              </p>
            </div>

            <button
              onClick={() => navigate('/integrations')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-all shadow-md"
            >
              <FaPlug className="text-cyan-400" /> Connect YouTube Channel
            </button>
          </div>

          <div className="relative z-10 grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="relative">
              <FaLink className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm" />
              <input
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Paste YouTube URL here: https://www.youtube.com/watch?v=..."
                className="w-full rounded-2xl bg-dark-950/60 border border-white/15 py-3.5 pl-11 pr-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner"
              />
            </div>
            <button
              disabled={submitting || !youtubeUrl.trim()}
              onClick={handleProcess}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? <FaSpinner className="animate-spin text-base" /> : <FaCut className="text-base" />}
              <span>{submitting ? 'Importing...' : 'Fetch & Generate Clips'}</span>
            </button>
          </div>

          {message && (
            <div className={`mt-4 p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              message.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            }`}>
              {message.type === 'error' ? <FaExclamationCircle /> : <FaCheckCircle />}
              <span>{message.text}</span>
            </div>
          )}
        </motion.div>

        {/* Video Library Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold font-display text-white">Processed Source Videos</h3>
            <button onClick={fetchVideos} className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-medium">
              <FaRedo className={`text-xs ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center rounded-3xl bg-dark-900/50 border border-white/10 text-white/50 flex flex-col items-center justify-center gap-3">
              <FaSpinner className="animate-spin text-3xl text-cyan-400" />
              <p className="text-sm font-medium">Loading video library...</p>
            </div>
          ) : videos.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-dark-900/40 border border-white/10 text-white/50 flex flex-col items-center justify-center">
              <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center text-3xl mb-4 text-cyan-400/50">
                <FaVideo />
              </div>
              <h4 className="text-base font-bold text-white mb-1">No source videos found</h4>
              <p className="text-xs text-white/50 max-w-sm">Import your first video using the YouTube URL bar above to start generating clips.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <motion.div
                  key={video.id || video.video_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group rounded-2xl bg-dark-900/80 border border-white/10 overflow-hidden shadow-xl hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video bg-black/60 overflow-hidden">
                      <img loading="lazy" decoding="async"
                        src={video.thumbnail_url || `https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`}
                        alt={video.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = `https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent opacity-80" />
                      <div className="absolute top-3 right-3 rounded-full bg-dark-950/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-cyan-300 border border-white/10">
                        {video.status || 'Ready'}
                      </div>
                    </div>

                    <div className="p-5">
                      <h4 className="font-bold text-sm text-white line-clamp-2 leading-snug group-hover:text-cyan-300 transition-colors">
                        {video.title || `Video ${video.video_id}`}
                      </h4>
                      <div className="mt-3 flex items-center gap-4 text-xs text-white/50">
                        <span>Clips: <strong className="text-white">{video.clips_generated || 0}</strong></span>
                        <span>Published: <strong className="text-emerald-400">{video.clips_published || 0}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex gap-2">
                    <button
                      onClick={() => navigate('/clips-preview')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-all"
                    >
                      <FaPlay className="text-[10px]" /> View Clips
                    </button>
                    <button
                      onClick={() => navigate('/create')}
                      className="inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-all"
                      title="Generate new clips"
                    >
                      <FaCut className="text-xs" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
