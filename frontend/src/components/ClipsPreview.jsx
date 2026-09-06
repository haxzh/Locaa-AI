import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaDownload,
  FaEye,
  FaPlay,
  FaSpinner,
  FaVideo,
  FaTimes,
  FaLayerGroup,
  FaCalendarAlt,
  FaYoutube,
  FaEdit,
  FaShareAlt,
  FaFilm
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export default function ClipsPreview() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [clips, setClips] = useState([])
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [loadingClips, setLoadingClips] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [previewTitle, setPreviewTitle] = useState('')
  const [previewIndex, setPreviewIndex] = useState(null)
  const [loadingPreviewIndex, setLoadingPreviewIndex] = useState(null)
  const [loadingDownloadIndex, setLoadingDownloadIndex] = useState(null)
  const [error, setError] = useState('')

  const accessToken = token || localStorage.getItem('access_token')

  const completedClipJobs = useMemo(() => {
    return jobs.filter((job) => job.status === 'completed' && (job.processing_type || 'clips') === 'clips')
  }, [jobs])

  const getAuthHeaders = () => ({ Authorization: `Bearer ${accessToken}` })

  const fetchJobs = async () => {
    setLoadingJobs(true)
    setError('')
    try {
      const response = await axios.get(`${API_BASE}/api/jobs`, { headers: getAuthHeaders() })
      const list = Array.isArray(response.data) ? response.data : []
      setJobs(list)
      const firstCompletedClipJob = list.find(
        (job) => job.status === 'completed' && (job.processing_type || 'clips') === 'clips'
      )
      if (firstCompletedClipJob) {
        setSelectedJob(firstCompletedClipJob)
      }
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to load jobs')
    } finally {
      setLoadingJobs(false)
    }
  }

  const fetchClips = async (jobId) => {
    if (!jobId) return
    setLoadingClips(true)
    setError('')
    try {
      const response = await axios.get(`${API_BASE}/api/clips/${jobId}`, {
        headers: getAuthHeaders()
      })
      setClips(response.data?.clips || [])
    } catch (err) {
      setClips([])
      setError(err?.response?.data?.error || 'Failed to load clips')
    } finally {
      setLoadingClips(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  useEffect(() => {
    if (selectedJob?.id) {
      fetchClips(selectedJob.id)
    }
  }, [selectedJob?.id])

  const openPreview = (jobId, clipIndex, clipName) => {
    setLoadingPreviewIndex(clipIndex)
    setPreviewIndex(clipIndex)
    const streamUrl = `${API_BASE}/api/stream/clip/${jobId}/${clipIndex}`
    setPreviewUrl(streamUrl)
    setPreviewTitle(clipName || `Clip #${clipIndex + 1}`)
    setLoadingPreviewIndex(null)
  }

  const downloadClip = async (jobId, clipIndex, clipName) => {
    setLoadingDownloadIndex(clipIndex)
    try {
      const response = await fetch(`${API_BASE}/api/download/clip/${jobId}/${clipIndex}?access_token=${encodeURIComponent(accessToken || '')}`, {
        method: 'GET'
      })
      if (!response.ok) {
        throw new Error('Download failed')
      }
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = clipName || `clip_${clipIndex + 1}.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message || 'Download failed')
    } finally {
      setLoadingDownloadIndex(null)
    }
  }

  const downloadAllZip = (jobId) => {
    window.location.href = `${API_BASE}/api/download/all/${jobId}?access_token=${encodeURIComponent(accessToken || '')}`
  }

  return (
    <AppLayout
      title="Clips Preview Studio"
      subtitle="Inspect 9:16 vertical shorts, preview streaming playback, and download social-ready cuts"
    >
      <div className="space-y-8 pb-12">
        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-3.5 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Completed Clip Jobs */}
          <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl h-fit space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Processed Videos</h3>
              <span className="text-xs text-cyan-400 font-semibold bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20">
                {completedClipJobs.length} Jobs
              </span>
            </div>

            {loadingJobs ? (
              <div className="flex items-center justify-center py-8 text-white/50 text-xs gap-2">
                <FaSpinner className="animate-spin text-cyan-400 text-sm" />
                <span>Loading completed jobs...</span>
              </div>
            ) : completedClipJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-white/40">
                No completed clip jobs yet. Create a video to generate viral clips!
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[65vh] overflow-y-auto custom-scrollbar pr-1">
                {completedClipJobs.map((job) => {
                  const isSelected = selectedJob?.id === job.id
                  return (
                    <button
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`w-full text-left rounded-2xl p-3.5 border transition-all duration-200 ${
                        isSelected
                          ? 'border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 to-teal-500/10 text-white shadow-lg'
                          : 'border-white/5 bg-dark-950/40 text-white/70 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10px] text-cyan-400 font-bold uppercase">
                          JOB #{String(job.id).slice(0, 8)}
                        </span>
                        <span className="text-[10px] text-white/40">
                          {new Date(job.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="font-semibold text-xs text-white line-clamp-2 leading-relaxed">
                        {job.title || 'Untitled Video'}
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-[11px] text-white/50">
                        <span className="flex items-center gap-1">
                          <FaLayerGroup className="text-cyan-400 text-[10px]" /> {job.clips_generated || 0} Clips
                        </span>
                        <span className="flex items-center gap-1">
                          <FaFilm className="text-teal-400 text-[10px]" /> 9:16 Vertical
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right Panel: Clips Grid */}
          <div className="lg:col-span-8 rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-6">
            {selectedJob ? (
              <>
                {/* Header for selected video */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                        Active Project
                      </span>
                      <span className="text-xs text-white/40">ID: #{selectedJob.id}</span>
                    </div>
                    <h2 className="text-lg font-bold text-white line-clamp-1">{selectedJob.title || 'Untitled Video'}</h2>
                    <p className="text-xs text-white/50 mt-0.5">{clips.length} shorts available with synced captions</p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => downloadAllZip(selectedJob.id)}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2.5 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
                    >
                      <FaDownload /> Download All (ZIP)
                    </button>
                    <button
                      onClick={() => navigate(`/editor?job=${selectedJob.id}&clip=0`)}
                      className="flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-all"
                    >
                      <FaEdit /> Open in Editor
                    </button>
                  </div>
                </div>

                {/* Clips Cards */}
                {loadingClips ? (
                  <div className="flex flex-col items-center justify-center py-16 space-y-3">
                    <FaSpinner className="animate-spin text-3xl text-cyan-400" />
                    <p className="text-xs text-white/50">Fetching generated clips from pipeline storage...</p>
                  </div>
                ) : clips.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-xs text-white/40">
                    Clips are still rendering or syncing for this job. Check back in a moment.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {clips.map((clip) => (
                      <motion.div
                        key={`${selectedJob.id}-${clip.index}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-white/10 bg-dark-950/60 p-4 space-y-3 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                              Short #{clip.index + 1}
                            </span>
                            <span className="font-mono text-[11px] text-white/40">{clip.size_mb} MB</span>
                          </div>
                          <p className="text-xs font-semibold text-white line-clamp-1">{clip.filename}</p>
                          <p className="text-[11px] text-white/50 mt-1">9:16 vertical • Viral hook formatted</p>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-white/5">
                          <button
                            onClick={() => openPreview(selectedJob.id, clip.index, clip.filename)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 py-2 text-xs font-semibold transition-all"
                          >
                            {loadingPreviewIndex === clip.index ? (
                              <FaSpinner className="animate-spin" />
                            ) : (
                              <FaPlay className="text-[10px]" />
                            )}
                            <span>Preview</span>
                          </button>
                          <button
                            onClick={() => downloadClip(selectedJob.id, clip.index, clip.filename)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white py-2 text-xs font-semibold transition-all"
                          >
                            {loadingDownloadIndex === clip.index ? (
                              <FaSpinner className="animate-spin" />
                            ) : (
                              <FaDownload className="text-[10px]" />
                            )}
                            <span>Download</span>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="h-full min-h-[350px] flex flex-col items-center justify-center text-center p-8 space-y-3">
                <FaFilm className="text-4xl text-white/20 mb-2" />
                <h4 className="text-base font-bold text-white">Select a Completed Job</h4>
                <p className="text-xs text-white/50 max-w-sm">
                  Choose a video from the left list to review its generated 9:16 vertical clips and download them.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Video Preview Modal */}
        <AnimatePresence>
          {previewUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            >
              <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-dark-900 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-cyan-400 uppercase">Live Player</span>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{previewTitle}</h3>
                  </div>
                  <button
                    onClick={() => {
                      setPreviewUrl(null)
                      setPreviewTitle('')
                      setPreviewIndex(null)
                    }}
                    className="rounded-xl p-2 text-white/60 hover:bg-white/10 hover:text-white transition-all"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/10 bg-black aspect-[9/16] flex items-center justify-center">
                  <video controls autoPlay className="w-full h-full object-contain">
                    <source src={previewUrl} type="video/mp4" />
                    Your browser does not support HTML5 video.
                  </video>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (selectedJob && previewIndex !== null) {
                        downloadClip(selectedJob.id, previewIndex, previewTitle)
                      }
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 font-bold py-2.5 text-xs shadow-lg shadow-cyan-500/20"
                  >
                    <FaDownload /> Download MP4
                  </button>
                  <button
                    onClick={() => {
                      if (selectedJob && previewIndex !== null) {
                        navigate(`/editor?job=${selectedJob.id}&clip=${previewIndex}`)
                      }
                    }}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold py-2.5 text-xs"
                  >
                    <FaEdit /> Open in Editor
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  )
}
