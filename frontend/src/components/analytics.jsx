import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import {
  FaChartLine,
  FaDollarSign,
  FaEye,
  FaVideo,
  FaPhotoVideo,
  FaUpload,
  FaYoutube,
  FaInstagram,
  FaTiktok,
  FaFacebookF,
  FaArrowUp,
  FaSpinner,
  FaExternalLinkAlt,
  FaDownload,
  FaCalendarAlt,
  FaShareAlt,
  FaFire
} from 'react-icons/fa'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function Analytics() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')

  const [metrics, setMetrics] = useState({
    totalViews: '0',
    totalViewsGrowth: '+0%',
    watchTime: '0h',
    watchTimeGrowth: '+0%',
    audienceGrowth: '+0',
    engagementRate: '0%',
    estimatedEarnings: '$0.00',
    earningsGrowth: '+0%',
    averageRpm: '$0.00',
    videosProcessed: 0,
    clipsGenerated: 0,
    uploadsPublished: 0
  })

  const [topClips, setTopClips] = useState([])
  const [platforms, setPlatforms] = useState([])
  const [chartData, setChartData] = useState([])
  const [platformAnalytics, setPlatformAnalytics] = useState([])

  const fetchAnalytics = async () => {
    try {
      const accessToken = token || localStorage.getItem('access_token')
      const response = await axios.get(`${API_BASE}/api/analytics`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })

      if (response.data.success) {
        setMetrics(response.data.metrics || {})
        setTopClips(response.data.recent_jobs || [])
        setPlatforms(response.data.platforms || [])
        setChartData(response.data.chart_data || [])
        setPlatformAnalytics(response.data.platform_analytics || [])
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 10000)
    return () => clearInterval(interval)
  }, [token])

  const maxChartVal = chartData.length > 0 ? Math.max(...chartData, 1) : 100

  return (
    <AppLayout
      title="Performance Analytics"
      subtitle="Real-time multi-platform audience telemetry, viral retention, and clip leaderboards"
    >
      <div className="space-y-8 pb-12">
        {/* Controls & Quick Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-white/70">Telemetry Status: Live Database Synced</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex rounded-xl bg-white/5 p-1 border border-white/10 text-xs">
              <button
                onClick={() => setTimeRange('7d')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  timeRange === '7d' ? 'bg-cyan-500 text-dark-950 shadow-md' : 'text-white/60 hover:text-white'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeRange('30d')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  timeRange === '30d' ? 'bg-cyan-500 text-dark-950 shadow-md' : 'text-white/60 hover:text-white'
                }`}
              >
                30 Days
              </button>
              <button
                onClick={() => setTimeRange('all')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  timeRange === 'all' ? 'bg-cyan-500 text-dark-950 shadow-md' : 'text-white/60 hover:text-white'
                }`}
              >
                All Time
              </button>
            </div>

            <button
              onClick={() => navigate('/create')}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
            >
              <FaVideo />
              <span>New Job</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <FaSpinner className="animate-spin text-4xl text-cyan-400" />
            <p className="text-xs text-white/50">Aggregating processing telemetry & view stats...</p>
          </div>
        ) : (
          <>
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {/* Metric 1 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-cyan-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    <FaVideo />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                    <FaArrowUp /> Live
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Videos Processed</h4>
                <p className="text-2xl font-black text-white">{metrics.videosProcessed}</p>
              </div>

              {/* Metric 2 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-purple-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    <FaPhotoVideo />
                  </div>
                  <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                    9:16 Shorts
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Clips Generated</h4>
                <p className="text-2xl font-black text-white">{metrics.clipsGenerated}</p>
              </div>

              {/* Metric 3 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-emerald-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <FaUpload />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    Published
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Uploads Pushed</h4>
                <p className="text-2xl font-black text-white">{metrics.uploadsPublished}</p>
              </div>

              {/* Metric 4 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-amber-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <FaEye />
                  </div>
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    Estimated
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Total Views</h4>
                <p className="text-2xl font-black text-white">{metrics.totalViews}</p>
              </div>

              {/* Metric 5 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-teal-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
                    <FaDollarSign />
                  </div>
                  <span className="text-[10px] font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
                    Revenue
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Estimated Earnings</h4>
                <p className="text-2xl font-black text-white">{metrics.estimatedEarnings}</p>
              </div>

              {/* Metric 6 */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:border-cyan-500/40 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <FaChartLine />
                  </div>
                  <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                    Per 1k
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white/60 mb-1">Average RPM</h4>
                <p className="text-2xl font-black text-white">{metrics.averageRpm}</p>
              </div>
            </div>

            {/* Per-Platform Live Metrics */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Connected Platforms Telemetry</h3>
                  <p className="text-xs text-white/50">Auto-publish tracking & view counts across linked channels</p>
                </div>
                <button
                  onClick={() => navigate('/integrations')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
                >
                  <FaShareAlt /> Manage Integrations
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {platformAnalytics.map((p) => {
                  const icon =
                    p.id === 'youtube' ? (
                      <FaYoutube />
                    ) : p.id === 'instagram' ? (
                      <FaInstagram />
                    ) : p.id === 'facebook' ? (
                      <FaFacebookF />
                    ) : (
                      <FaTiktok />
                    )

                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-white/10 bg-dark-950/70 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-sm" style={{ color: p.color }}>
                          <span className="text-base">{icon}</span>
                          <span className="text-white">{p.name}</span>
                        </div>
                        <span
                          className={`text-[10px] uppercase px-2 py-0.5 rounded-full border font-bold ${
                            p.connected
                              ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                              : 'text-white/40 border-white/10 bg-white/5'
                          }`}
                        >
                          {p.connected ? 'Active' : 'Unlinked'}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-white/70">
                        <div className="flex justify-between">
                          <span>Uploads:</span>
                          <span className="font-semibold text-white">{p.uploads}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Views:</span>
                          <span className="font-semibold text-white">{p.views}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Engagement:</span>
                          <span className="font-semibold text-white">{p.engagement}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Last Publish:</span>
                          <span className="font-semibold text-white">
                            {p.last_published_at ? new Date(p.last_published_at).toLocaleDateString() : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Views Trend Bar Chart */}
              <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">Audience Growth & Views Trend</h3>
                    <p className="text-xs text-white/50">Daily impressions across all generated clips</p>
                  </div>
                  <span className="text-xs text-cyan-400 font-semibold bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                    Live Synced
                  </span>
                </div>

                {chartData.length > 0 ? (
                  <div className="space-y-3">
                    <div className="h-56 flex items-end justify-between gap-2 pt-6">
                      {chartData.map((val, i) => {
                        const heightPct = Math.max((val / maxChartVal) * 100, 8)
                        return (
                          <div key={i} className="relative w-full group flex flex-col items-center justify-end h-full">
                            <div
                              className="w-full bg-gradient-to-t from-cyan-500/30 to-teal-400/50 group-hover:from-cyan-400 group-hover:to-teal-300 border border-cyan-500/30 rounded-t-lg transition-all duration-300 relative overflow-hidden cursor-pointer"
                              style={{ height: `${heightPct}%` }}
                            >
                              <div className="absolute top-0 left-0 w-full h-1 bg-cyan-300" />
                            </div>
                            <div className="absolute -top-9 opacity-0 group-hover:opacity-100 bg-dark-950 border border-white/15 text-cyan-300 text-[10px] font-bold py-1 px-2 rounded-lg shadow-xl transition-opacity pointer-events-none whitespace-nowrap z-10">
                              {val} Views
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex justify-between text-[11px] font-medium text-white/40 pt-2 border-t border-white/5">
                      <span>Day 1</span>
                      <span>Day 7</span>
                      <span>Day 15</span>
                      <span>Day 22</span>
                      <span>Day 30</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-56 flex flex-col items-center justify-center text-center p-6">
                    <FaChartLine className="text-4xl text-white/20 mb-2" />
                    <p className="text-xs text-white/50">No traffic history recorded yet. Keep generating clips!</p>
                  </div>
                )}
              </div>

              {/* Platform Share */}
              <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white">Platform Distribution</h3>
                  <p className="text-xs text-white/50">Audience share by video channel</p>
                </div>

                {platforms.length > 0 ? (
                  <div className="space-y-4">
                    {platforms.map((platform, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-white flex items-center gap-2">
                            <span style={{ color: platform.color }}>
                              {platform.name.includes('You') && <FaYoutube />}
                              {platform.name.includes('Tik') && <FaTiktok />}
                              {platform.name.includes('Insta') && <FaInstagram />}
                            </span>
                            {platform.name}
                          </span>
                          <span className="text-cyan-300">{platform.value}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                              width: `${platform.value}%`,
                              backgroundColor: platform.color,
                              boxShadow: `0 0 10px ${platform.color}80`
                            }}
                          />
                        </div>
                      </div>
                    ))}

                    <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 mt-6 flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                        <FaFire />
                      </div>
                      <div className="text-xs">
                        <p className="font-bold text-white mb-0.5">Algorithm Insight</p>
                        <p className="text-white/60 leading-relaxed">
                          Vertical 9:16 Shorts with dynamic Hormozi subtitles yield 2.8x higher average watch-time.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-6">
                    <p className="text-xs text-white/50">Publish your first clip to unlock platform insights.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Processing Table */}
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 backdrop-blur-xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Recent Clip Performance</h3>
                  <p className="text-xs text-white/50">Top performing generated assets in your workspace</p>
                </div>
                <button
                  onClick={() => navigate('/clips')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1.5"
                >
                  View All Clips <FaExternalLinkAlt className="text-[10px]" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-white/40 uppercase tracking-wider bg-white/[0.02] border-b border-white/5 font-semibold">
                    <tr>
                      <th className="px-6 py-3.5">Video / Clip Title</th>
                      <th className="px-6 py-3.5">Destination</th>
                      <th className="px-6 py-3.5">Recorded Views</th>
                      <th className="px-6 py-3.5">Engagement</th>
                      <th className="px-6 py-3.5">Created Date</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {topClips.length > 0 ? (
                      topClips.map((clip) => (
                        <tr
                          key={clip.id}
                          className="hover:bg-white/[0.02] transition-colors cursor-pointer group"
                          onClick={() => navigate('/clips')}
                        >
                          <td className="px-6 py-4 font-semibold text-white group-hover:text-cyan-300">
                            {clip.title}
                            <span className="block text-[10px] text-white/40 font-mono mt-0.5">ID: #{clip.id}</span>
                          </td>
                          <td className="px-6 py-4">
                            {clip.platform !== 'not published' ? (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                                  clip.platform === 'youtube'
                                    ? 'bg-[#FF0000]/10 text-[#FF0000] border-[#FF0000]/20'
                                    : clip.platform === 'tiktok'
                                    ? 'bg-[#00F2FE]/10 text-[#00F2FE] border-[#00F2FE]/20'
                                    : 'bg-[#E1306C]/10 text-[#E1306C] border-[#E1306C]/20'
                                }`}
                              >
                                {clip.platform === 'youtube' && <FaYoutube />}
                                {clip.platform === 'tiktok' && <FaTiktok />}
                                {clip.platform === 'instagram' && <FaInstagram />}
                                {clip.platform.toUpperCase()}
                              </span>
                            ) : (
                              <span className="text-white/40 text-xs">Internal Archive</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-white font-medium">{clip.views}</td>
                          <td className="px-6 py-4 text-emerald-400 font-semibold">{clip.engagement}</td>
                          <td className="px-6 py-4 text-white/50">{clip.date}</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                navigate('/clips')
                              }}
                              className="rounded-lg bg-white/5 hover:bg-cyan-500 hover:text-dark-950 px-3 py-1 text-xs font-semibold text-white/80 transition-all"
                            >
                              Open Clip
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                          No clip telemetry found in database. Process a video in Dashboard to start tracking.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}