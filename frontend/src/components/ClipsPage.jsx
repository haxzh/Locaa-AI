import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaDownload, FaEdit, FaCalendarAlt, FaSpinner,
  FaPlay, FaFilm, FaFilter, FaShareAlt, FaRedo
} from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'
import { downloadAuthenticatedFile } from '../utils/download'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function ClipsPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE}/api/jobs`, authHeaders())
      setJobs(response.data || [])
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const downloadAll = async (jobId) => {
    try {
      await downloadAuthenticatedFile(
        `${API_BASE}/api/download/all/${jobId}`,
        token || localStorage.getItem('access_token'),
        `locaa_ai_clips_${jobId}.zip`,
        'application/zip'
      )
    } catch (error) {
      console.error('Failed to download clips:', error)
      window.alert(error.message || 'Download failed')
    }
  }

  const clips = useMemo(() => {
    return jobs.filter((job) => job.status === 'completed' && (job.processing_type || 'clips') === 'clips')
  }, [jobs])

  return (
    <AppLayout title="Generated Clips Gallery" subtitle="Explore, preview, download, and publish your AI-generated shorts">
      <div className="space-y-6">
        {/* Header & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveFilter('all')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeFilter === 'all'
                  ? 'bg-cyan-500 text-dark-950 shadow-md shadow-cyan-500/20'
                  : 'bg-dark-900/60 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              All Clips ({clips.length})
            </button>
            <button
              onClick={() => navigate('/clips-preview')}
              className="rounded-xl bg-dark-900/60 border border-white/10 px-4 py-2 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-all"
            >
              Studio Preview Mode
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchJobs}
              className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all"
            >
              <FaRedo className={`text-xs ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={() => navigate('/editor')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2 text-xs font-bold text-dark-950 shadow-md hover:scale-105 transition-all"
            >
              <FaEdit /> Open Video Editor
            </button>
          </div>
        </div>

        {/* Clips Grid */}
        {loading ? (
          <div className="p-16 text-center rounded-3xl bg-dark-900/50 border border-white/10 text-white/50 flex flex-col items-center justify-center gap-3">
            <FaSpinner className="animate-spin text-3xl text-cyan-400" />
            <p className="text-sm font-medium">Loading clips...</p>
          </div>
        ) : clips.length === 0 ? (
          <div className="p-16 text-center rounded-3xl bg-dark-900/40 border border-white/10 text-white/50 flex flex-col items-center justify-center">
            <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center text-3xl mb-4 text-cyan-400/50">
              <FaFilm />
            </div>
            <h4 className="text-base font-bold text-white mb-1">No clips generated yet</h4>
            <p className="text-xs text-white/50 max-w-sm mb-6">Create your first video job to automatically generate vertical shorts with Alex Hormozi captions.</p>
            <button
              onClick={() => navigate('/create')}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
            >
              Create New Video
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {clips.map((job) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="group rounded-2xl bg-dark-900/80 border border-white/10 overflow-hidden shadow-xl hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[9/16] bg-black/60 overflow-hidden">
                    <img loading="lazy" decoding="async"
                      src={job.thumbnail_url ? (job.thumbnail_url.startsWith('http') ? job.thumbnail_url : `${API_BASE}/api/thumbnails/${job.thumbnail_url}`) : `https://i.ytimg.com/vi/${job.video_id}/hqdefault.jpg`}
                      alt={job.title || 'Clip Preview'}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = `https://i.ytimg.com/vi/${job.video_id}/hqdefault.jpg`
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-black/20 to-transparent" />
                    
                    <div className="absolute top-3 left-3 rounded-full bg-cyan-500/20 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-cyan-300 border border-cyan-500/30">
                      9:16 Shorts
                    </div>
                    
                    <button
                      onClick={() => navigate('/clips-preview')}
                      className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-cyan-500/90 text-dark-950 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 shadow-xl"
                    >
                      <FaPlay className="ml-1 text-sm" />
                    </button>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/80">
                      <span className="font-semibold">{job.clips_generated || 1} Clip(s)</span>
                      <span className="text-emerald-400 font-bold">1080x1920 HD</span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-bold text-sm text-white line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {job.title || 'Viral AI Clip'}
                    </h4>
                    <p className="mt-1 text-[11px] text-white/50">
                      {new Date(job.created_at).toLocaleDateString()} • Ready for TikTok & Reels
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex gap-2">
                  <button
                    onClick={() => navigate(`/editor?job=${job.id}`)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-all"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    onClick={() => navigate('/clips-preview')}
                    className="inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all"
                    title="Play & Stream"
                  >
                    <FaPlay className="text-[10px]" />
                  </button>
                  <button
                    onClick={() => downloadAll(job.id)}
                    className="inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-all"
                    title="Download ZIP"
                  >
                    <FaDownload className="text-xs" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
