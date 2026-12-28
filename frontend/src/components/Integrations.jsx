import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaAws, FaDropbox, FaFacebookF, FaGoogleDrive,
  FaInstagram, FaSlack, FaTimes, FaVimeoV,
  FaYoutube, FaCheck, FaPlug, FaLock, FaSpinner,
  FaCheckCircle, FaExclamationTriangle, FaExternalLinkAlt
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

const PROVIDERS_META = {
  youtube: {
    name: 'YouTube',
    icon: <FaYoutube />,
    color: '#ef4444',
    bg: 'from-red-500 to-red-600',
    helper: 'Connect using OAuth client details for auto-publishing Shorts and long-form videos.',
    about: 'Directly publish generated Shorts and long videos to your YouTube channel with auto-generated viral titles, descriptions, and tags.',
    fields: [
      { key: 'client_id', label: 'OAuth Client ID', placeholder: 'Google OAuth Client ID' },
      { key: 'client_secret', label: 'OAuth Client Secret', placeholder: 'Google OAuth Client Secret', secret: true },
      { key: 'api_key', label: 'API Key (Optional)', placeholder: 'YouTube Data API key', secret: true },
      { key: 'redirect_uri', label: 'Redirect URI', placeholder: 'http://localhost:5000/oauth/callback' },
    ],
  },
  instagram: {
    name: 'Instagram Reels',
    icon: <FaInstagram />,
    color: '#ec4899',
    bg: 'from-pink-500 to-purple-500',
    helper: 'Use Instagram Graph app credentials to publish viral Reels automatically.',
    about: 'Distribute your 9:16 vertical clips directly to Instagram Reels with custom captions and hashtags.',
    fields: [
      { key: 'app_id', label: 'App ID', placeholder: 'Instagram App ID' },
      { key: 'app_secret', label: 'App Secret', placeholder: 'Instagram App Secret', secret: true },
      { key: 'access_token', label: 'Long-lived Access Token', placeholder: 'Access Token', secret: true },
    ],
  },
  tiktok: {
    name: 'TikTok Business',
    icon: <span className="font-bold text-xl leading-none">♪</span>,
    color: '#06b6d4',
    bg: 'from-cyan-400 to-blue-500',
    helper: 'Connect TikTok developer app credentials for automated vertical distribution.',
    about: 'Post trending TikTok clips seamlessly with sound optimization and viral timing.',
    fields: [
      { key: 'client_key', label: 'Client Key', placeholder: 'TikTok Client Key' },
      { key: 'client_secret', label: 'Client Secret', placeholder: 'TikTok Client Secret', secret: true },
      { key: 'access_token', label: 'Access Token', placeholder: 'TikTok Access Token', secret: true },
    ],
  },
  facebook: {
    name: 'Facebook Pages',
    icon: <FaFacebookF />,
    color: '#1877f2',
    bg: 'from-blue-500 to-blue-700',
    helper: 'Connect your Facebook Page to auto-publish native feed and reel videos.',
    about: 'Expand your reach across Facebook Pages with native video player support.',
    fields: [
      { key: 'page_id', label: 'Page ID', placeholder: 'Facebook Page ID' },
      { key: 'access_token', label: 'Page Access Token', placeholder: 'Facebook Page access token', secret: true },
    ],
  },
  google_drive: {
    name: 'Google Drive',
    icon: <FaGoogleDrive />,
    color: '#3b82f6',
    bg: 'from-blue-400 to-blue-600',
    helper: 'Sync generated clips and subtitles to Google Drive folders automatically.',
    about: 'Automatic cloud backup for all your raw, rendered, and dubbed video assets.',
    fields: [
      { key: 'client_id', label: 'Google Client ID', placeholder: 'Client ID' },
      { key: 'client_secret', label: 'Google Client Secret', placeholder: 'Client Secret', secret: true },
    ],
  },
  dropbox: {
    name: 'Dropbox',
    icon: <FaDropbox />,
    color: '#0061fe',
    bg: 'from-blue-600 to-indigo-600',
    helper: 'Backup and synchronize your final video exports to Dropbox teams.',
    about: 'Cloud storage integration for seamless handover to external editors.',
    fields: [
      { key: 'app_key', label: 'App Key', placeholder: 'Dropbox App Key' },
      { key: 'app_secret', label: 'App Secret', placeholder: 'Dropbox App Secret', secret: true },
      { key: 'access_token', label: 'Access Token', placeholder: 'Access Token', secret: true },
    ],
  },
  aws_s3: {
    name: 'Amazon S3',
    icon: <FaAws />,
    color: '#f59e0b',
    bg: 'from-amber-500 to-orange-600',
    helper: 'Archive video files to your private AWS S3 bucket for CDN streaming.',
    about: 'Enterprise object storage for high-volume video pipelines.',
    fields: [
      { key: 'bucket_name', label: 'S3 Bucket Name', placeholder: 'my-locaa-videos' },
      { key: 'access_key_id', label: 'Access Key ID', placeholder: 'AKIA...' },
      { key: 'secret_access_key', label: 'Secret Access Key', placeholder: 'AWS Secret', secret: true },
      { key: 'region', label: 'Region', placeholder: 'us-east-1' },
    ],
  },
  slack: {
    name: 'Slack Alerts',
    icon: <FaSlack />,
    color: '#4a154b',
    bg: 'from-purple-600 to-pink-600',
    helper: 'Get instant notifications in your Slack channels when video processing finishes.',
    about: 'Team notification bot that posts clips links directly into your team channels.',
    fields: [
      { key: 'webhook_url', label: 'Incoming Webhook URL', placeholder: 'https://hooks.slack.com/services/...' },
    ],
  },
}

export default function Integrations() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [integrations, setIntegrations] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modalProvider, setModalProvider] = useState(null)
  const [formValues, setFormValues] = useState({})
  const [notice, setNotice] = useState(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const fetchIntegrations = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE}/api/integrations`, authHeaders())
      const mapped = {}
      ;(response.data || []).forEach((item) => {
        mapped[item.provider] = item
      })
      setIntegrations(mapped)
    } catch (error) {
      // Graceful fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIntegrations()
  }, [])

  const openProviderModal = (provider) => {
    const existing = integrations[provider]?.config_editable || {}
    setModalProvider(provider)
    setFormValues(existing)
    setNotice(null)
  }

  const closeProviderModal = () => {
    setModalProvider(null)
    setFormValues({})
  }

  const handleSaveProvider = async () => {
    if (!modalProvider) return
    try {
      setSaving(true)
      await axios.put(
        `${API_BASE}/api/integrations/${modalProvider}`,
        { config: formValues },
        authHeaders()
      )
      setNotice({ type: 'success', text: `${PROVIDERS_META[modalProvider].name} connected successfully!` })
      await fetchIntegrations()
      closeProviderModal()
      setTimeout(() => setNotice(null), 3000)
    } catch (error) {
      setNotice({ type: 'error', text: error?.response?.data?.error || 'Failed to save integration.' })
    } finally {
      setSaving(false)
    }
  }

  const handleDisconnect = async (provider) => {
    if (!window.confirm(`Are you sure you want to disconnect ${PROVIDERS_META[provider].name}?`)) return
    try {
      await axios.post(`${API_BASE}/api/integrations/${provider}/disconnect`, {}, authHeaders())
      setNotice({ type: 'success', text: `${PROVIDERS_META[provider].name} disconnected.` })
      await fetchIntegrations()
      setTimeout(() => setNotice(null), 3000)
    } catch (error) {
      setNotice({ type: 'error', text: error?.response?.data?.error || 'Disconnect failed.' })
    }
  }

  const cardProviders = useMemo(() => Object.keys(PROVIDERS_META), [])
  const modalMeta = modalProvider ? PROVIDERS_META[modalProvider] : null

  return (
    <AppLayout title="Social & Cloud Integrations" subtitle="Connect your YouTube, TikTok, Instagram, and cloud storage providers">
      <div className="space-y-8">
        {/* Top Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-8 border border-white/10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3.5 py-1 text-xs font-semibold text-cyan-300">
                <FaPlug /> Auto-Distribution Layer
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">Automate Your Social Publishing</h2>
              <p className="text-sm text-white/60 max-w-xl">
                Connect your social channels once to enable 1-click publishing or automatic distribution for every viral clip and dubbed video.
              </p>
            </div>

            <div className="flex gap-4">
              <div className="p-4 rounded-2xl bg-dark-950/60 border border-white/10 text-center min-w-[100px]">
                <p className="text-2xl font-bold font-display text-cyan-400">{Object.values(integrations).filter(i => i?.is_connected).length}</p>
                <p className="text-[10px] uppercase tracking-wider text-white/50 mt-0.5">Connected</p>
              </div>
              <div className="p-4 rounded-2xl bg-dark-950/60 border border-white/10 text-center min-w-[100px]">
                <p className="text-2xl font-bold font-display text-white">{cardProviders.length}</p>
                <p className="text-[10px] uppercase tracking-wider text-white/50 mt-0.5">Available Apps</p>
              </div>
            </div>
          </div>
        </div>

        {notice && (
          <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
            notice.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            {notice.type === 'error' ? <FaExclamationTriangle /> : <FaCheckCircle />}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Integration Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cardProviders.map((provider) => {
            const meta = PROVIDERS_META[provider]
            const state = integrations[provider]
            const isConnected = Boolean(state?.is_connected)

            return (
              <motion.div
                key={provider}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="group rounded-2xl bg-dark-900/80 border border-white/10 p-5 backdrop-blur-xl shadow-xl hover:border-cyan-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`h-12 w-12 rounded-2xl bg-gradient-to-tr ${meta.bg} flex items-center justify-center text-2xl text-white shadow-lg`}>
                      {meta.icon}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      isConnected
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : 'bg-white/5 border-white/10 text-white/40'
                    }`}>
                      {isConnected ? 'Active' : 'Not Connected'}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">{meta.name}</h3>
                  <p className="mt-1 text-xs text-white/50 line-clamp-2 leading-relaxed">{meta.helper}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex gap-2">
                  {isConnected ? (
                    <>
                      <button
                        onClick={() => openProviderModal(provider)}
                        className="flex-1 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-all"
                      >
                        Configure
                      </button>
                      <button
                        onClick={() => handleDisconnect(provider)}
                        className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-all"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => openProviderModal(provider)}
                      className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Connect App
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Modal Dialog */}
        <AnimatePresence>
          {modalProvider && modalMeta && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-lg rounded-3xl bg-dark-900 border border-white/15 p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-tr ${modalMeta.bg} flex items-center justify-center text-xl text-white shadow-md`}>
                      {modalMeta.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-white">{modalMeta.name} Setup</h3>
                      <p className="text-xs text-white/50">Enter your developer credentials</p>
                    </div>
                  </div>
                  <button onClick={closeProviderModal} className="p-2 rounded-lg text-white/50 hover:bg-white/10 hover:text-white">
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-3.5">
                  {modalMeta.fields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-bold uppercase tracking-wider text-white/60 mb-1">
                        {field.label}
                      </label>
                      <input
                        type={field.secret ? 'password' : 'text'}
                        value={formValues[field.key] || ''}
                        onChange={(e) => setFormValues({ ...formValues, [field.key]: e.target.value })}
                        placeholder={field.placeholder}
                        className="w-full rounded-xl bg-dark-950 border border-white/15 px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                  <button
                    onClick={closeProviderModal}
                    className="px-4 py-2.5 rounded-xl bg-white/5 text-xs font-semibold text-white/70 hover:bg-white/10"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={saving}
                    onClick={handleSaveProvider}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-xs font-bold text-dark-950 shadow-md hover:scale-105 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                    <span>{saving ? 'Saving...' : 'Save & Connect'}</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  )
}
