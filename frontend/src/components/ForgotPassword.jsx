import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaEnvelope,
  FaLock,
  FaSpinner,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaShieldAlt,
  FaKey,
  FaUserLock,
  FaHistory,
  FaStar,
  FaFire
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function ForgotPassword() {
  const navigate = useNavigate()

  // State
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [step, setStep] = useState(1) // 1 = Request OTP, 2 = Verify & Reset
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!newPassword) return { score: 0, label: '', color: 'bg-white/10' }
    let score = 0
    if (newPassword.length >= 6) score += 1
    if (newPassword.length >= 10) score += 1
    if (/[A-Z]/.test(newPassword)) score += 1
    if (/[0-9]/.test(newPassword)) score += 1
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1

    if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-400' }
    if (score <= 4) return { score: 2, label: 'Good', color: 'bg-amber-400' }
    return { score: 3, label: 'Strong', color: 'bg-emerald-400' }
  }

  const strength = getPasswordStrength()

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    if (!email) {
      setError('Please enter your account email address')
      setLoading(false)
      return
    }

    try {
      await axios.post(`${API_BASE}/api/auth/forgot-password-otp`, { email })
      setMessage('Password reset code sent. Please check your email inbox.')
      setStep(2)
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to send reset code. Verify your email.')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Verify OTP and set New Password
  const handleResetPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    if (!otp || otp.length !== 6) {
      setError('Please enter the valid 6-digit OTP code')
      setLoading(false)
      return
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.')
      setLoading(false)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      setLoading(false)
      return
    }

    try {
      const response = await axios.post(`${API_BASE}/api/auth/reset-password-otp`, {
        email,
        otp,
        new_password: newPassword
      })

      setMessage(response.data.message || 'Password successfully updated! Redirecting to login...')

      setTimeout(() => {
        navigate('/login')
      }, 1800)
    } catch (err) {
      setError(err?.response?.data?.error || 'Invalid or expired OTP code.')
    } finally {
      setLoading(false)
    }
  }

  const recoveryFeatures = [
    { icon: FaShieldAlt, title: 'End-to-End Encrypted', desc: 'SHA-256 password hashing with zero plain-text storage', color: 'text-cyan-400', border: 'border-cyan-500/20 bg-cyan-500/10' },
    { icon: FaKey, title: '6-Digit Direct OTP', desc: 'Time-limited single-use passcode delivered straight to inbox', color: 'text-teal-400', border: 'border-teal-500/20 bg-teal-500/10' },
    { icon: FaUserLock, title: 'Account Protection', desc: 'Automated brute-force lockout and session invalidation', color: 'text-purple-400', border: 'border-purple-500/20 bg-purple-500/10' },
    { icon: FaHistory, title: 'Instant Workspace Restore', desc: 'Regain full access to jobs, clips, and templates instantly', color: 'text-amber-400', border: 'border-amber-500/20 bg-amber-500/10' }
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
                to="/login"
                className="text-xs text-white/60 hover:text-cyan-300 font-semibold transition-colors flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10"
              >
                ← Back to Login
              </Link>
            </div>

            {/* Headline */}
            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                <FaShieldAlt className="text-cyan-400" /> Secure Account Recovery
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-black text-white leading-tight">
                Recover Access to Your{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                  Content Studio
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                Reset your password securely with instant 2-step OTP verification and resume your high-retention video clipping workflows.
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {recoveryFeatures.map((feat, i) => {
                const Icon = feat.icon
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-3.5 backdrop-blur-md transition-all hover:scale-[1.02] ${feat.border}`}
                  >
                    <div className="flex items-center gap-2.5 mb-1">
                      <Icon className={`text-base ${feat.color}`} />
                      <span className="text-xs font-bold text-white">{feat.title}</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-snug">{feat.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Trust Footer */}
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
              Trusted by <span className="text-cyan-300 font-bold">15,000+ creators</span> and video editing teams worldwide.
            </p>
          </div>
        </div>

        {/* ======================= RIGHT FORM PANEL ======================= */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-[#070B14]/95 backdrop-blur-2xl">
          <div className="max-w-md mx-auto w-full space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  Step {step} of 2
                </span>
              </div>
              <h2 className="text-3xl font-display font-bold text-white tracking-tight">
                {step === 1 ? 'Reset Password' : 'Set New Password'}
              </h2>
              <p className="text-xs text-white/60 mt-1">
                {step === 1
                  ? 'Enter your registered email address to receive a 6-digit recovery code.'
                  : 'Enter the verification code sent to your inbox along with your new password.'}
              </p>
            </div>

            {/* Alert Notifications */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-400"
                >
                  <FaExclamationTriangle className="text-sm shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-400"
                >
                  <FaCheckCircle className="text-sm shrink-0" />
                  <span>{message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* STEP 1: REQUEST OTP */}
            {step === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    Account Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError('')
                      }}
                      placeholder="creator@locaa.ai"
                      disabled={loading}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full mt-2 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Sending Recovery Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send 6-Digit OTP</span>
                      <FaArrowRight className="text-xs" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* STEP 2: ENTER OTP & NEW PASSWORD */
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value)
                      setError('')
                    }}
                    placeholder="••••••"
                    maxLength="6"
                    disabled={loading}
                    required
                    className="w-full rounded-2xl border border-white/15 bg-[#0B1220] py-3.5 text-center font-mono text-xl tracking-[0.5em] text-cyan-300 placeholder-white/20 focus:border-cyan-400 focus:bg-[#0F172A] focus:outline-none focus:ring-2 focus:ring-cyan-400/20 shadow-inner"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white/70">
                    New Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value)
                        setError('')
                      }}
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
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <FaLock className="absolute top-1/2 left-4 -translate-y-1/2 text-cyan-400/70 pointer-events-none z-10" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        setError('')
                      }}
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

                {/* Password Strength Meter */}
                {newPassword && (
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
                  disabled={loading || !otp || !newPassword}
                  className="w-full mt-2 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3.5 text-sm font-bold text-dark-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin text-base" />
                      <span>Verifying & Updating...</span>
                    </>
                  ) : (
                    <>
                      <span>Set New Password & Login</span>
                      <FaArrowRight className="text-xs" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-white/50 pt-2">
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold"
                  >
                    Resend Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1)
                      setOtp('')
                      setNewPassword('')
                      setConfirmPassword('')
                      setError('')
                      setMessage('')
                    }}
                    className="text-white/60 hover:text-white"
                  >
                    Change Email
                  </button>
                </div>
              </form>
            )}

            {/* Back to Login link */}
            <div className="pt-4 text-center border-t border-white/10">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white font-medium transition-colors"
              >
                <FaArrowLeft className="text-[10px]" /> Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
