import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaEnvelope,
  FaLock,
  FaSpinner,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaCheckCircle,
  FaExclamationTriangle,
  FaMagic,
  FaFilm,
  FaGlobe,
  FaShareAlt,
  FaFire,
  FaStar,
  FaShieldAlt
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'

const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '') || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com'

export default function Login() {
  const navigate = useNavigate()
  const { login, loginOtp, loginGoogle, error } = useAuth()
  const hasGoogleClientId = GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')

  // Auth Method: 'password' or 'otp'
  const [loginMethod, setLoginMethod] = useState('password')
  const [otpSent, setOtpSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const [formData, setFormData] = useState({
    email: localStorage.getItem('rememberedEmail') || '',
    password: '',
    otp: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setLocalError(null)
  }

  const handleRememberMe = () => {
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', formData.email)
    } else {
      localStorage.removeItem('rememberedEmail')
    }
  }

  // Standard Password Login
  const handleLogin = async (e) => {
    e.preventDefault()
    setLocalError(null)
    setLoading(true)

    if (!formData.email || !formData.password) {
      setLocalError('Please enter both email and password')
      setLoading(false)
      return
    }

    const result = await login(formData.email, formData.password)
    if (result.success) {
      handleRememberMe()
      navigate('/dashboard')
    } else {
      setLocalError(result.error || 'Invalid credentials. Please check and try again.')
    }
    setLoading(false)
  }

  // Request OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLocalError(null)
    setLoading(true)

    if (!formData.email) {
      setLocalError('Please enter your email to receive an OTP')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${(process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, type: 'login' })
      })

      const data = await response.json()
      if (response.ok) {
        setOtpSent(true)
        setSuccessMessage('6-digit login OTP sent to your inbox!')
      } else {
        setLocalError(data.error || 'Failed to send OTP code')
      }
    } catch {
      setLocalError('Network error connecting to backend server.')
    } finally {
      setLoading(false)
    }
  }

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setLocalError(null)
    setLoading(true)

    if (!formData.otp || formData.otp.length !== 6) {
      setLocalError('Please enter the 6-digit OTP code')
      setLoading(false)
      return
    }

    try {
      const otpResponse = await fetch(`${(process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp_code: formData.otp })
      })

      const otpData = await otpResponse.json()
      if (!otpResponse.ok) {
        setLocalError(otpData.error || 'Invalid or expired OTP code')
        setLoading(false)
        return
      }

      const loginResult = await loginOtp(formData.email)
      if (loginResult.success) {
        handleRememberMe()
        navigate('/dashboard')
      } else {
        setLocalError(loginResult.error || 'Failed to establish login session.')
      }
    } catch {
      setLocalError('Network error during verification.')
    } finally {
      setLoading(false)
    }
  }

  // Google OAuth
  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true)
    setLocalError(null)
    try {
      const result = await loginGoogle(credentialResponse.credential)
      if (result.success) {
        navigate('/dashboard')
      } else {
        setLocalError(result.error || 'Google Login was unsuccessful.')
      }
    } catch {
      setLocalError('Failed to process Google Authentication.')
    } finally {
      setLoading(false)
    }
  }

  const featurePills = [
    { icon: FaMagic, title: 'AI Viral Detection', desc: 'Auto-detects high-retention moments from transcripts', color: 'text-cyan-400', border: 'border-cyan-500/20 bg-cyan-500/10' },
    { icon: FaFilm, title: 'Smart 9:16 Vertical Slicing', desc: 'Auto-reframes face camera with dynamic zoom cuts', color: 'text-teal-400', border: 'border-teal-500/20 bg-teal-500/10' },
    { icon: FaGlobe, title: '50+ Neural Voice Dubbing', desc: 'Faster-Whisper + Edge-TTS multilingual localization', color: 'text-purple-400', border: 'border-purple-500/20 bg-purple-500/10' },
    { icon: FaShareAlt, title: '1-Click Multi-Publishing', desc: 'Instant queue to YouTube Shorts, Reels & TikTok', color: 'text-amber-400', border: 'border-amber-500/20 bg-amber-500/10' }
  ]

  const inputClass = "w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 pl-11 pr-4 text-sm text-white placeholder-white/35 focus:bg-[#0F172A] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"

  return (
    <div className="min-h-screen bg-[#040711] text-white flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Aurora Ambient Glow Effects */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[650px] h-[650px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-500/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      {/* Main Glass Shell */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-6xl rounded-[2.5rem] border border-white/10 bg-[#090E1A]/90 backdrop-blur-2xl shadow-2xl overflow-hidden relative z-10 grid grid-cols-1 lg:grid-cols-12"
      >
        {/* ======================= LEFT HERO SHOWCASE PANEL ======================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#0B1220] via-[#090E1A] to-[#0D1527] border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Brand Header */}
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-dark-950 font-bold shadow-lg shadow-cyan-500/30 group-hover:scale-105 transition-transform">
                  <span className="text-xl font-black text-black">L</span>
                  <div className="absolute -inset-1 rounded-2xl bg-cyan-400 opacity-40 blur-sm -z-10 group-hover:opacity-70 transition-opacity" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-2xl font-black tracking-tight text-white">Locaa</span>
                    <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-2xl font-black text-transparent">AI</span>
                  </div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-cyan-300/80">Creator Studio Pro</p>
                </div>
              </Link>

              <Link
                to="/"
                className="text-xs text-white/60 hover:text-cyan-300 font-semibold transition-colors flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10"
              >
                ← Back to Home
              </Link>
            </div>

            {/* Headline */}
            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                <FaFire className="text-amber-400" /> AI Video Repurposing 2.0
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-black text-white leading-tight">
                Turn 1 Long Video into{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  10+ Viral Shorts
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                Automated transcription, viral moment detection, animated kinetic subtitles, voice dubbing, and instant multi-platform publishing.
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {featurePills.map((pill, i) => {
                const Icon = pill.icon
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-3.5 backdrop-blur-md transition-all hover:scale-[1.02] ${pill.border}`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Icon className={`text-base ${pill.color}`} />
                      <span className="text-xs font-bold text-white">{pill.title}</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-snug">{pill.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Social Proof Footer */}
          <div className="relative z-10 pt-8 mt-6 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {[
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80'
                ].map((src, idx) => (
                  <img loading="lazy" decoding="async"
                    key={idx}
                    src={src}
                    alt="Creator avatar"
                    className="h-8 w-8 rounded-full border-2 border-dark-950 object-cover shadow-md"
                  />
                ))}
              </div>
              <div className="flex items-center gap-1 text-amber-400 text-xs">
                {[...Array(5)].map((_, idx) => (
                  <FaStar key={idx} />
                ))}
                <span className="font-bold text-white text-xs ml-1">4.9/5.0</span>
              </div>
            </div>
            <p className="text-xs text-white/50">
              Trusted by <span className="text-cyan-300 font-bold">15,000+ creators</span>, agencies, and media companies worldwide.
            </p>
          </div>
        </div>

        {/* ======================= RIGHT AUTH FORM PANEL ======================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#070B14]/95 backdrop-blur-2xl">
          <div className="max-w-md mx-auto w-full space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Secure Workspace Access
                </span>
              </div>
              <h2 className="text-3xl font-display font-bold text-white tracking-tight">Welcome Back</h2>
              <p className="text-xs text-white/60 mt-1">Sign in to your account to manage your video processing pipelines</p>
            </div>

            {/* Method Tabs */}
            <div className="flex rounded-2xl bg-white/5 p-1.5 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('password')
                  setLocalError(null)
                  setSuccessMessage(null)
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                  loginMethod === 'password'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('otp')
                  setLocalError(null)
                  setSuccessMessage(null)
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                  loginMethod === 'otp'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                1-Click OTP Login
              </button>
            </div>

            {/* Alert Notifications */}
            <AnimatePresence>
              {(error || localError) && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-400"
                >
                  <FaExclamationTriangle className="text-sm shrink-0" />
                  <span>{error || localError}</span>
                </motion.div>
              )}
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-400"
                >
                  <FaCheckCircle className="text-sm shrink-0" />
                  <span>{successMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* METHOD 1: PASSWORD FORM */}
            {loginMethod === 'password' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="creator@locaa.ai"
                      disabled={loading}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••••••"
                      disabled={loading}
                      required
                      className="w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 pl-11 pr-11 text-sm text-white placeholder-white/35 focus:bg-[#0F172A] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 right-4 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-white/60 hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-white/20 bg-[#0B1220] accent-cyan-400 cursor-pointer"
                    />
                    <span>Remember me</span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <FaArrowRight className="text-xs" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* METHOD 2: OTP LOGIN FORM */}
            {loginMethod === 'otp' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="creator@locaa.ai"
                      disabled={loading || otpSent}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading || !formData.email}
                    className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 py-3.5 text-sm font-bold text-white transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        <span>Sending Code...</span>
                      </>
                    ) : (
                      <span>Send 6-Digit Login Code</span>
                    )}
                  </button>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                        Enter 6-Digit OTP Code
                      </label>
                      <input
                        type="text"
                        name="otp"
                        value={formData.otp}
                        onChange={handleChange}
                        placeholder="••••••"
                        maxLength="6"
                        disabled={loading}
                        required
                        className="w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 text-center font-mono text-xl tracking-[0.5em] text-cyan-300 placeholder-white/20 focus:border-cyan-400 focus:bg-[#0F172A] focus:outline-none focus:ring-2 focus:ring-cyan-400/20 shadow-inner"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || formData.otp.length !== 6}
                      className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <FaSpinner className="animate-spin" />
                          <span>Verifying OTP...</span>
                        </>
                      ) : (
                        <span>Verify & Sign In</span>
                      )}
                    </button>

                    <div className="flex items-center justify-between text-xs text-white/50 pt-1">
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        Resend OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className="text-white/60 hover:text-white"
                      >
                        Change Email
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] uppercase font-bold text-white/40 tracking-wider">or continue with</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Google OAuth Button */}
            <div>
              {hasGoogleClientId ? (
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  <div className="rounded-2xl overflow-hidden shadow-lg border border-white/10">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => setLocalError('Google authentication failed.')}
                      theme="filled_black"
                      size="large"
                      width="100%"
                      text="continue_with"
                      shape="rectangular"
                    />
                  </div>
                </GoogleOAuthProvider>
              ) : (
                <button
                  type="button"
                  onClick={() => setLocalError('Google OAuth Client ID not configured.')}
                  className="w-full flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 py-3 text-xs font-semibold text-white/80 transition-all cursor-pointer"
                >
                  <img loading="lazy" decoding="async" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="h-4 w-4" />
                  <span>Continue with Google</span>
                </button>
              )}
            </div>

            {/* Bottom Switcher */}
            <div className="pt-2 text-center">
              <p className="text-xs text-white/60">
                Don't have an account yet?{' '}
                <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                  Create Free Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
