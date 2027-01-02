import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaUser,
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

export default function Register() {
  const navigate = useNavigate()
  const { register, registerOtp, loginGoogle } = useAuth()
  const hasGoogleClientId = GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')

  // Signup Mode: 'password' or 'otp'
  const [signupMethod, setSignupMethod] = useState('password')
  const [otpSent, setOtpSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    otp: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setLocalError(null)
  }

  // Password strength calculation
  const getPasswordStrength = () => {
    const pwd = formData.password
    if (!pwd) return { score: 0, label: '', color: 'bg-white/10' }
    let score = 0
    if (pwd.length >= 6) score += 1
    if (pwd.length >= 10) score += 1
    if (/[A-Z]/.test(pwd)) score += 1
    if (/[0-9]/.test(pwd)) score += 1
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1

    if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-400' }
    if (score <= 4) return { score: 2, label: 'Good', color: 'bg-amber-400' }
    return { score: 3, label: 'Strong', color: 'bg-emerald-400' }
  }

  const validateBase = () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.username.trim()) {
      setLocalError('Full name, username, and email are required')
      return false
    }
    return true
  }

  const validatePasswordMode = () => {
    if (!validateBase()) return false
    if (!formData.password) {
      setLocalError('Password is required')
      return false
    }
    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters long')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match')
      return false
    }
    return true
  }

  // Password Registration
  const handleRegister = async (e) => {
    e.preventDefault()
    setLocalError(null)
    setLoading(true)

    if (!validatePasswordMode()) {
      setLoading(false)
      return
    }

    const nameParts = formData.name.trim().split(' ')
    const firstName = nameParts[0]
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''

    const result = await register(
      formData.email.trim(),
      formData.username.trim(),
      formData.password,
      firstName,
      lastName
    )

    if (result.success) {
      navigate('/dashboard')
    } else {
      setLocalError(result.error || 'Registration failed. Try a different email/username.')
    }
    setLoading(false)
  }

  // OTP Signup Flow
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLocalError(null)
    setLoading(true)

    if (!validateBase()) {
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${(process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email.trim(), type: 'signup' })
      })

      const data = await response.json()
      if (response.ok) {
        setOtpSent(true)
        setSuccessMessage('6-digit signup OTP sent to your email!')
      } else {
        setLocalError(data.error || 'Failed to send OTP')
      }
    } catch {
      setLocalError('Network error connecting to backend server.')
    } finally {
      setLoading(false)
    }
  }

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
        body: JSON.stringify({ email: formData.email.trim(), otp_code: formData.otp })
      })

      const otpData = await otpResponse.json()
      if (!otpResponse.ok) {
        setLocalError(otpData.error || 'Invalid or expired OTP code')
        setLoading(false)
        return
      }

      const nameParts = formData.name.trim().split(' ')
      const firstName = nameParts[0]
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : ''

      const regResult = await registerOtp(
        formData.email.trim(),
        formData.username.trim(),
        firstName,
        lastName
      )

      if (regResult.success) {
        navigate('/dashboard')
      } else {
        setLocalError(regResult.error || 'Failed to complete registration.')
      }
    } catch {
      setLocalError('Network error during registration.')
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
        setLocalError(result.error || 'Google Sign Up failed.')
      }
    } catch {
      setLocalError('Failed to process Google login.')
    } finally {
      setLoading(false)
    }
  }

  const strength = getPasswordStrength()

  const onboardingBenefits = [
    { icon: FaMagic, title: 'AI Highlight Extractor', desc: 'Instantly finds hooks from long podcasts & gaming VODs', color: 'text-cyan-400', border: 'border-cyan-500/20 bg-cyan-500/10' },
    { icon: FaFilm, title: 'Hormozi / MrBeast Captions', desc: 'Kinetic animations, keyword highlights, and emojis', color: 'text-teal-400', border: 'border-teal-500/20 bg-teal-500/10' },
    { icon: FaGlobe, title: 'AI Neural Voice Dubbing', desc: 'Translate spoken speech into 50+ localized languages', color: 'text-purple-400', border: 'border-purple-500/20 bg-purple-500/10' },
    { icon: FaShareAlt, title: 'Multi-Channel Auto-Post', desc: 'Direct distribution to YouTube Shorts, Reels, TikTok', color: 'text-amber-400', border: 'border-amber-500/20 bg-amber-500/10' }
  ]

  // Shared input styling class to guarantee dark glass appearance
  const inputClass = "w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 pl-11 pr-4 text-sm text-white placeholder-white/35 focus:bg-[#0F172A] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"

  return (
    <div className="min-h-screen bg-[#040711] text-white flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Aurora Ambient Background Glow */}
      <div className="absolute -top-40 -right-40 w-[650px] h-[650px] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-[650px] h-[650px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none" />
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

          {/* Header */}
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
                <FaFire className="text-amber-400" /> Free Plan Included
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-black text-white leading-tight">
                Build Your Content Engine{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  In Minutes
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                Join thousands of creators turning 1 long-form YouTube stream into dozens of viral vertical shorts every single week.
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {onboardingBenefits.map((benefit, i) => {
                const Icon = benefit.icon
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-3.5 backdrop-blur-md transition-all hover:scale-[1.02] ${benefit.border}`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Icon className={`text-base ${benefit.color}`} />
                      <span className="text-xs font-bold text-white">{benefit.title}</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-snug">{benefit.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Social Proof */}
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
                <span className="font-bold text-white text-xs ml-1">4.9/5 Rating</span>
              </div>
            </div>
            <p className="text-xs text-white/50">
              No credit card required. Free plan includes <span className="text-cyan-300 font-bold">20 videos/month</span>.
            </p>
          </div>
        </div>

        {/* ======================= RIGHT SIGNUP FORM PANEL ======================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#070B14]/95 backdrop-blur-2xl">
          <div className="max-w-md mx-auto w-full space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  New Creator Account
                </span>
              </div>
              <h2 className="text-3xl font-display font-bold text-white tracking-tight">Create Your Account</h2>
              <p className="text-xs text-white/60 mt-1">Get instant access to AI clipping, dubbing, and viral studio</p>
            </div>

            {/* Method Tabs */}
            <div className="flex rounded-2xl bg-white/5 p-1.5 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setSignupMethod('password')
                  setLocalError(null)
                  setSuccessMessage(null)
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                  signupMethod === 'password'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Standard Signup
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignupMethod('otp')
                  setLocalError(null)
                  setSuccessMessage(null)
                }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                  signupMethod === 'otp'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-lg shadow-cyan-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                1-Click OTP Signup
              </button>
            </div>

            {/* Alerts */}
            <AnimatePresence>
              {localError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-400"
                >
                  <FaExclamationTriangle className="text-sm shrink-0" />
                  <span>{localError}</span>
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

            {/* METHOD 1: STANDARD PASSWORD REGISTRATION */}
            {signupMethod === 'password' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                      Full Name
                    </label>
                    <div className="relative">
                      <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        disabled={loading}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                      Username
                    </label>
                    <div className="relative">
                      <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="johndoe"
                        disabled={loading}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="••••••••••••"
                        disabled={loading}
                        required
                        className="w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 pl-11 pr-11 text-sm text-white placeholder-white/35 focus:bg-[#0F172A] focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute top-1/2 right-4 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
                      >
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password Strength Meter */}
                {formData.password && (
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-white/60">Password Strength:</span>
                      <span className="font-bold text-white">{strength.label}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden flex gap-1">
                      <div className={`h-full flex-1 rounded-full transition-all ${strength.score >= 1 ? strength.color : 'bg-white/10'}`} />
                      <div className={`h-full flex-1 rounded-full transition-all ${strength.score >= 2 ? strength.color : 'bg-white/10'}`} />
                      <div className={`h-full flex-1 rounded-full transition-all ${strength.score >= 3 ? strength.color : 'bg-white/10'}`} />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-3 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Start Free Workspace</span>
                      <FaArrowRight className="text-xs" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* METHOD 2: OTP SIGNUP FORM */}
            {signupMethod === 'otp' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                      Full Name
                    </label>
                    <div className="relative">
                      <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        disabled={loading || otpSent}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                      Username
                    </label>
                    <div className="relative">
                      <FaUser className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="johndoe"
                        disabled={loading || otpSent}
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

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
                    disabled={loading || !formData.email || !formData.username || !formData.name}
                    className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 py-3.5 text-sm font-bold text-white transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        <span>Sending Code...</span>
                      </>
                    ) : (
                      <span>Get 6-Digit Verification Code</span>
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
                          <span>Setting up Account...</span>
                        </>
                      ) : (
                        <span>Verify & Create Account</span>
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
                        Edit Details
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[11px] uppercase font-bold text-white/40 tracking-wider">or sign up with</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Google OAuth Button */}
            <div>
              {hasGoogleClientId ? (
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  <div className="rounded-2xl overflow-hidden shadow-lg border border-white/10">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => setLocalError('Google Sign Up failed.')}
                      theme="filled_black"
                      size="large"
                      width="100%"
                      text="signup_with"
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
                  <span>Sign Up with Google</span>
                </button>
              )}
            </div>

            {/* Bottom Switcher */}
            <div className="pt-2 text-center">
              <p className="text-xs text-white/60">
                Already have an account?{' '}
                <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
