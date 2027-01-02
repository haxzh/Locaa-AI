import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaPlay,
  FaPause,
  FaCheckCircle,
  FaFire,
  FaMagic,
  FaFilm,
  FaGlobe,
  FaShareAlt,
  FaStar,
  FaArrowRight,
  FaYoutube,
  FaTiktok,
  FaInstagram,
  FaBolt,
  FaHeadphones,
  FaClock,
  FaChartLine,
  FaQuestionCircle,
  FaChevronDown,
  FaChevronUp,
  FaSlidersH,
  FaShieldAlt,
  FaHeart,
  FaEye,
  FaSmile
} from 'react-icons/fa'

export default function LandingPage() {
  const [demoUrl, setDemoUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
  const [isProcessing, setIsProcessing] = useState(false)
  const [activeCaptionStyle, setActiveCaptionStyle] = useState('hormozi')
  const [pricingCycle, setPricingCycle] = useState('monthly')
  const [openFaq, setOpenFaq] = useState(0)

  // Demo samples
  const demoSamples = [
    { title: 'The Joe Rogan Podcast #2100', url: 'https://youtube.com/watch?v=sample1', tag: 'Podcast' },
    { title: 'MrBeast $1,000,000 Challenge', url: 'https://youtube.com/watch?v=sample2', tag: 'High Energy' },
    { title: 'Huberman Lab: Master Focus & Brain', url: 'https://youtube.com/watch?v=sample3', tag: 'Educational' }
  ]

  const captionStyles = [
    { id: 'hormozi', name: 'Hormozi Gold', previewText: 'YOU MUST FOCUS', color: 'text-amber-400 bg-black/90 border-amber-400/40', glow: 'shadow-amber-500/30' },
    { id: 'cyber', name: 'Cyber Neon', previewText: 'VIRAL RETENTION', color: 'text-cyan-400 bg-dark-950/90 border-cyan-400/40', glow: 'shadow-cyan-500/30' },
    { id: 'beast', name: 'Beast Red', previewText: 'LOOK AT THIS!', color: 'text-red-400 bg-white/10 border-red-500/40', glow: 'shadow-red-500/30' },
    { id: 'minimal', name: 'Clean White', previewText: 'The secret is consistency.', color: 'text-white bg-black/80 border-white/20', glow: 'shadow-white/20' }
  ]

  const viralClips = [
    {
      title: 'How to 10x your focus in 5 mins',
      views: '1.8M',
      likes: '142K',
      retention: '94%',
      speaker: 'Andrew Huberman',
      gradient: 'from-blue-900/60 via-purple-900/40 to-slate-900',
      badge: '98/100 Virality Score',
      quote: 'If you control your dopamine in the morning, everything changes.'
    },
    {
      title: 'The $100M Business Strategy',
      views: '3.4M',
      likes: '289K',
      retention: '97%',
      speaker: 'Alex Hormozi',
      gradient: 'from-amber-950/60 via-orange-900/40 to-slate-900',
      badge: '99/100 Virality Score',
      quote: 'Make offers so good people feel stupid saying no.'
    },
    {
      title: 'Secret Behind Viral Algorithms',
      views: '920K',
      likes: '84K',
      retention: '91%',
      speaker: 'Tech Insight',
      gradient: 'from-emerald-950/60 via-teal-900/40 to-slate-900',
      badge: '95/100 Virality Score',
      quote: 'Watch what happens to the retention curve right here!'
    }
  ]

  const featureCards = [
    {
      icon: FaMagic,
      title: 'AI Virality Engine',
      badge: 'GPT-4o Vision + Audio',
      desc: 'Deep transcript & audio acoustic analysis locates high-emotion hooks, punchlines, and high-retention spikes automatically.',
      color: 'from-cyan-500 to-blue-500',
      textColor: 'text-cyan-400'
    },
    {
      icon: FaFilm,
      title: 'Smart 9:16 Face Reframe',
      badge: 'Active Speaker AI',
      desc: 'Automatically tracks active faces and center-crops 16:9 landscape footage into punchy 9:16 vertical video with dynamic zoom cuts.',
      color: 'from-teal-400 to-emerald-500',
      textColor: 'text-teal-400'
    },
    {
      icon: FaBolt,
      title: 'Kinetic Subtitles & Emojis',
      badge: 'Word-Level Accurate',
      desc: 'Auto-generates trending animated captions with keyword highlight colors, kinetic bounce animations, and matching emoji popups.',
      color: 'from-amber-400 to-orange-500',
      textColor: 'text-amber-400'
    },
    {
      icon: FaGlobe,
      title: '50+ Neural Voice Dubbing',
      badge: 'Edge-TTS + Whisper',
      desc: 'Instantly translate speech into Spanish, Hindi, German, Japanese, and 45+ languages while matching speaker vocal cadence.',
      color: 'from-purple-500 to-pink-500',
      textColor: 'text-purple-400'
    },
    {
      icon: FaShareAlt,
      title: '1-Click Multi-Publishing',
      badge: 'Direct API Integration',
      desc: 'Schedule and auto-post rendered shorts directly to YouTube Shorts, Instagram Reels, and TikTok without manual downloads.',
      color: 'from-rose-500 to-red-500',
      textColor: 'text-rose-400'
    },
    {
      icon: FaChartLine,
      title: 'Views & Revenue Insights',
      badge: 'Real-Time Telemetry',
      desc: 'Monitor clip performance, retention graphs, audience growth, and estimated monetization earnings across all linked channels.',
      color: 'from-indigo-500 to-cyan-400',
      textColor: 'text-indigo-400'
    }
  ]

  const testimonials = [
    {
      name: 'Marcus Vance',
      role: 'Podcast Host (850k Subs)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      text: 'Locaa AI cut our editing time from 20 hours a week down to 15 minutes. We went from posting 2 shorts a week to 15 shorts a week and hit 8M monthly views!',
      metric: '+480% Channel Growth'
    },
    {
      name: 'Sarah Chen',
      role: 'Agency Founder @ ViralPulse',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      text: 'Our agency manages 14 creator channels. The multi-language dubbing and automated Hormozi captions are ridiculously good. Client retention is at 100%.',
      metric: '14 Creators Managed'
    },
    {
      name: 'David Miller',
      role: 'Tech & Gaming Creator',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      text: 'The AI face tracking makes long 3-hour Twitch VODs turn into gold. One clip generated with Locaa AI got 2.8 Million views on TikTok in 48 hours.',
      metric: '2.8M Viral Hit'
    }
  ]

  const faqs = [
    {
      q: 'How does Locaa AI find the best viral moments from long videos?',
      a: 'Our AI engine analyzes the full video transcript using Faster-Whisper, evaluating conversational sentiment, excitement spikes, hook density, topic transitions, and viewer retention cues to score and extract the top 10+ high-impact moments.'
    },
    {
      q: 'What video sources and formats are supported?',
      a: 'You can paste any public YouTube URL (podcasts, interviews, streams, webinars, tutorials) or directly upload your own MP4/MOV files up to 4K resolution.'
    },
    {
      q: 'Can I customize the subtitle styles, fonts, and colors?',
      a: 'Yes! You have full control over caption templates (Hormozi, MrBeast, Neon Cyber, Minimalist), custom font sizes, text stroke/shadow, highlight colors, and automatic emoji injection.'
    },
    {
      q: 'How does the multi-language voice dubbing work?',
      a: 'We transcribe the original audio, translate it into your target language (over 50 languages supported), and synthesize crystal-clear localized neural voices while automatically ducking original background music.'
    },
    {
      q: 'Can I try Locaa AI for free without a credit card?',
      a: 'Yes! The Free Starter tier gives you 20 AI-generated clips every month with full access to video clipping, smart 9:16 reframing, and animated subtitles.'
    }
  ]

  const handleSimulate = (e) => {
    e.preventDefault()
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
    }, 2500)
  }

  return (
    <div className="min-h-screen bg-[#040711] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      {/* Background Aurora Lighting */}
      <div className="fixed -top-40 -left-40 w-[700px] h-[700px] bg-cyan-500/10 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed -bottom-40 -right-40 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[180px] pointer-events-none -z-10" />
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-teal-500/5 rounded-full blur-[200px] pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none -z-10" />

      {/* ======================= NAVIGATION BAR ======================= */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#040711]/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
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

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-white/70">
            <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">How It Works</a>
            <a href="#showcase" className="hover:text-cyan-400 transition-colors">Live Preview</a>
            <a href="#pricing" className="hover:text-cyan-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-cyan-400 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs sm:text-sm font-bold text-white/80 hover:text-white px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/25 hover:bg-white/5 transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="relative group text-xs sm:text-sm font-bold text-dark-950 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <span>Get Started Free</span>
              <FaArrowRight className="text-xs group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </header>

      {/* ======================= HERO SECTION ======================= */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          {/* Top Pill Beacon */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 backdrop-blur-md shadow-inner">
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Locaa AI 2.0 • 1 Long Video into 10+ Viral Shorts
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-black text-white tracking-tight leading-[1.1]">
            Turn Long Videos Into{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              Viral 9:16 Shorts
            </span>{' '}
            In 60 Seconds
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-white/65 max-w-2xl mx-auto font-normal leading-relaxed">
            Auto-detect hook moments, crop to vertical with active face tracking, generate dynamic animated captions, and dub in 50+ languages automatically.
          </p>

          {/* Interactive URL Input Playground */}
          <div className="pt-4 max-w-2xl mx-auto">
            <form onSubmit={handleSimulate} className="relative flex items-center p-2 rounded-2xl border border-white/15 bg-[#0B1220]/90 backdrop-blur-xl shadow-2xl focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20 transition-all">
              <FaYoutube className="text-2xl text-red-500 ml-3 mr-2 shrink-0" />
              <input
                type="text"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="Paste YouTube Video URL (e.g. https://youtube.com/watch?v=...)"
                className="w-full bg-transparent text-sm text-white placeholder-white/35 focus:outline-none pr-3"
              />
              <button
                type="submit"
                disabled={isProcessing}
                className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 text-xs sm:text-sm font-black shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <span className="animate-spin text-sm">⚡</span>
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Shorts</span>
                    <FaBolt className="text-xs" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Video Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-white/60">
              <span className="font-semibold text-white/40">Try sample:</span>
              {demoSamples.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDemoUrl(sample.url)}
                  className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 hover:text-cyan-300 transition-colors text-[11px] font-medium"
                >
                  ⚡ {sample.title}
                </button>
              ))}
            </div>
          </div>

          {/* Social Proof Badges */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-white/60">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80'
                ].map((src, i) => (
                  <img loading="lazy" decoding="async" key={i} src={src} alt="Creator" className="h-7 w-7 rounded-full border border-dark-950 object-cover" />
                ))}
              </div>
              <span><strong className="text-white">15,000+</strong> Creators</span>
            </div>
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => <FaStar key={i} />)}
              <span className="text-white font-bold ml-1">4.9/5 Rating</span>
            </div>
            <div className="flex items-center gap-1.5 text-cyan-300">
              <FaShieldAlt />
              <span>No Credit Card Required</span>
            </div>
          </div>
        </div>

        {/* ======================= INTERACTIVE 3-PHONE PREVIEW GRID ======================= */}
        <div id="showcase" className="mt-14 sm:mt-20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-teal-500/30 bg-teal-500/10 text-xs font-bold text-teal-300 uppercase">
              <FaFire /> High-Retention Output Showcase
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-2">
              Ready-to-Post Viral Shorts Generated by AI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {viralClips.map((clip, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="relative rounded-[2rem] border border-white/15 bg-gradient-to-b from-[#0F172A] to-[#070B14] p-3 shadow-2xl overflow-hidden group"
              >
                {/* Phone Shell Aspect 9:16 */}
                <div className={`relative aspect-[9/16] rounded-[1.5rem] bg-gradient-to-br ${clip.gradient} overflow-hidden flex flex-col justify-between p-4 border border-white/10`}>
                  {/* Top Status & Virality Badge */}
                  <div className="flex items-center justify-between z-10">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-bold text-cyan-300">
                      {clip.badge}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-[10px] font-bold text-emerald-400">
                      ⚡ {clip.retention} Retention
                    </span>
                  </div>

                  {/* Speaker Face & Animated Subtitle Box */}
                  <div className="space-y-4 my-auto text-center z-10">
                    <div className="relative inline-block mx-auto">
                      <div className="w-16 h-16 rounded-full border-2 border-cyan-400 p-0.5 bg-dark-950 shadow-xl overflow-hidden">
                        <img loading="lazy" decoding="async"
                          src={`https://images.unsplash.com/photo-${index === 0 ? '1534528741775-53994a69daeb' : index === 1 ? '1507003211169-0a1dd7228f2d' : '1500648767791-00dcc994a43e'}?w=200&auto=format&fit=crop&q=80`}
                          alt="Speaker"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 p-1 bg-cyan-500 rounded-full text-[8px] text-dark-950 font-bold">
                        AI
                      </div>
                    </div>

                    {/* Subtitle Highlight */}
                    <div className="px-2 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-amber-400/30 inline-block shadow-lg">
                      <p className="font-display font-black text-xs uppercase tracking-wider text-amber-300">
                        "{clip.quote}"
                      </p>
                    </div>
                  </div>

                  {/* Right Social Actions Pile */}
                  <div className="absolute right-3 bottom-24 flex flex-col items-center gap-3 z-10 text-white/90 text-xs font-bold">
                    <div className="flex flex-col items-center gap-1">
                      <div className="p-2.5 rounded-full bg-black/50 backdrop-blur-md hover:bg-red-500/30 transition-colors">
                        <FaHeart className="text-red-400 text-sm" />
                      </div>
                      <span className="text-[10px]">{clip.likes}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="p-2.5 rounded-full bg-black/50 backdrop-blur-md">
                        <FaEye className="text-cyan-400 text-sm" />
                      </div>
                      <span className="text-[10px]">{clip.views}</span>
                    </div>
                    <div className="p-2.5 rounded-full bg-black/50 backdrop-blur-md">
                      <FaShareAlt className="text-white text-xs" />
                    </div>
                  </div>

                  {/* Bottom Video Meta & Tags */}
                  <div className="z-10 space-y-1 text-left bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 -mx-2 -mb-2 rounded-b-[1.2rem]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{clip.speaker}</span>
                      <span className="text-[10px] text-cyan-400">#Shorts #Viral</span>
                    </div>
                    <p className="text-[11px] text-white/80 line-clamp-1 font-medium">{clip.title}</p>
                  </div>
                </div>

                {/* Card Bottom Bar */}
                <div className="mt-3 px-2 flex items-center justify-between text-xs">
                  <span className="text-white/60 font-semibold">Clip #{index + 1}</span>
                  <Link
                    to="/register"
                    className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                  >
                    <span>Use Template</span>
                    <FaArrowRight className="text-[10px]" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================= BEFORE VS AFTER COMPARISON ======================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">The 10x Content Advantage</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            Manual Video Editing vs Locaa AI Automation
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Manual Editing Card */}
          <div className="rounded-3xl border border-red-500/20 bg-red-950/10 p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-display font-bold text-red-400">Traditional Manual Editing</h3>
              <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold">4+ Hours / Video</span>
            </div>
            <ul className="space-y-3.5 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <span className="text-red-400 text-lg">✕</span>
                <span>Manually watching 2-hour videos to find catchy 30-second moments</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 text-lg">✕</span>
                <span>Typing and timing subtitles word-by-word with manual keyframes</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 text-lg">✕</span>
                <span>Manual 9:16 re-cropping and continuous camera panning</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 text-lg">✕</span>
                <span>Hiring expensive voice translators for multi-language localization</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 text-lg">✕</span>
                <span>Slow production: Max 2–3 shorts produced per week</span>
              </li>
            </ul>
          </div>

          {/* Locaa AI Card */}
          <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 via-[#0B1220] to-[#070B14] p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-display font-bold text-cyan-300 flex items-center gap-2">
                <FaBolt className="text-amber-400" /> Locaa AI Creator Engine
              </h3>
              <span className="px-3 py-1 rounded-full bg-cyan-400 text-dark-950 text-xs font-black">60 Seconds Flat</span>
            </div>
            <ul className="space-y-3.5 text-sm text-white/90">
              <li className="flex items-start gap-3">
                <FaCheckCircle className="text-cyan-400 text-base mt-0.5 shrink-0" />
                <span><strong className="text-white">AI Virality Detection:</strong> Instant hook finding from full transcript scoring</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheckCircle className="text-cyan-400 text-base mt-0.5 shrink-0" />
                <span><strong className="text-white">Hormozi / Beast Subtitles:</strong> Animated kinetic text with auto emojis</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheckCircle className="text-cyan-400 text-base mt-0.5 shrink-0" />
                <span><strong className="text-white">Active Face Tracking:</strong> Auto-reframes camera zooms seamlessly</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheckCircle className="text-cyan-400 text-base mt-0.5 shrink-0" />
                <span><strong className="text-white">50+ Language Dubbing:</strong> 1-click neural speech translation</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheckCircle className="text-cyan-400 text-base mt-0.5 shrink-0" />
                <span><strong className="text-white">High Velocity:</strong> Generate 10–20 viral shorts per video in minutes</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ======================= HOW IT WORKS (4 STEPS) ======================= */}
      <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-400">Streamlined 4-Step Process</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            From 1 Long YouTube Link to 10+ Viral Clips
          </h2>
          <p className="text-sm sm:text-base text-white/60">
            No complex video editors or editing skills needed. Everything runs in our cloud engine.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Paste YouTube URL', desc: 'Drop any podcast, vlog, or stream link. Our engine downloads and extracts HQ audio/video.' },
            { step: '02', title: 'AI Scans Virality', desc: 'Whisper transcribes speech and detects emotional hooks, punchlines, and retention peaks.' },
            { step: '03', title: 'Smart Auto-Cut & Style', desc: 'Crops to 9:16 vertical, applies Hormozi animated subtitles, and injects contextual emojis.' },
            { step: '04', title: 'Publish & 10x Reach', desc: 'Download in 4K 60fps or auto-publish directly to Shorts, Reels, and TikTok queues.' }
          ].map((s, i) => (
            <div key={i} className="relative rounded-3xl border border-white/10 bg-[#0B1220]/80 p-6 space-y-4 hover:border-cyan-400/40 transition-all group">
              <span className="text-4xl font-display font-black bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent opacity-80">
                {s.step}
              </span>
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">{s.title}</h3>
              <p className="text-xs text-white/60 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ======================= CORE FEATURES GRID ======================= */}
      <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Feature Suite</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            Everything You Need To Dominate Short-Form Video
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureCards.map((feat, i) => {
            const Icon = feat.icon
            return (
              <div
                key={i}
                className="rounded-3xl border border-white/10 bg-[#090E1A]/80 p-7 space-y-4 hover:border-white/25 hover:bg-[#0E1729] transition-all hover:scale-[1.02] shadow-xl group"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-2xl bg-gradient-to-br ${feat.color} text-dark-950 shadow-lg`}>
                    <Icon className="text-xl" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/70">
                    {feat.badge}
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ======================= INTERACTIVE SUBTITLE STYLE PICKER ======================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto border-t border-white/10">
        <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#0D1527] via-[#090E1A] to-[#060A14] p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-8">
            <span className="px-3 py-1 rounded-full border border-amber-400/30 bg-amber-400/10 text-xs font-bold text-amber-300 uppercase">
              ⚡ Viral Caption Styler
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
              Choose Trending Captions Formats
            </h2>
            <p className="text-xs sm:text-sm text-white/60">
              Click to preview how subtitles look on vertical shorts:
            </p>
          </div>

          {/* Selector Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            {captionStyles.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setActiveCaptionStyle(style.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  activeCaptionStyle === style.id
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 border-transparent shadow-lg shadow-cyan-500/25'
                    : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
                }`}
              >
                {style.name}
              </button>
            ))}
          </div>

          {/* Interactive Screen Preview */}
          <div className="max-w-md mx-auto aspect-[16/9] rounded-2xl border border-white/15 bg-dark-950/80 p-6 flex flex-col justify-center items-center text-center shadow-inner relative">
            <p className="text-xs text-white/40 mb-3 font-semibold uppercase tracking-wider">Dynamic Word Highlight Simulation</p>
            {(() => {
              const current = captionStyles.find((s) => s.id === activeCaptionStyle) || captionStyles[0]
              return (
                <div className={`px-5 py-3 rounded-2xl border ${current.color} shadow-xl ${current.glow} animate-pulse`}>
                  <span className="font-display font-black text-xl sm:text-2xl tracking-wide">
                    {current.previewText} 🔥
                  </span>
                </div>
              )
            })()}
            <p className="text-[11px] text-white/50 mt-4">Active Style: <strong className="text-cyan-300 font-bold">{captionStyles.find((s) => s.id === activeCaptionStyle)?.name}</strong></p>
          </div>
        </div>
      </section>

      {/* ======================= TESTIMONIALS ======================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Creator Proof</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            Loved By 15,000+ Creators & Media Studios
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="rounded-3xl border border-white/10 bg-[#090E1A] p-7 space-y-4 shadow-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-400 text-xs">
                  {[...Array(5)].map((_, idx) => <FaStar key={idx} />)}
                </div>
                <p className="text-xs text-white/80 leading-relaxed italic">
                  "{t.text}"
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img loading="lazy" decoding="async" src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover border border-white/20" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.name}</h4>
                    <p className="text-[10px] text-white/50">{t.role}</p>
                  </div>
                </div>
                <span className="text-[10px] font-black text-cyan-300 px-2 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20">
                  {t.metric}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================= PRICING SECTION ======================= */}
      <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-400">Transparent Plans</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            Simple Pricing Built for ROI
          </h2>
          <p className="text-sm text-white/60">
            Start for free. Upgrade as your channel and viewership explodes.
          </p>

          {/* Monthly / Yearly Toggle */}
          <div className="pt-4 inline-flex items-center gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setPricingCycle('monthly')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                pricingCycle === 'monthly' ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setPricingCycle('yearly')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                pricingCycle === 'yearly' ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md' : 'text-white/60 hover:text-white'
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-400 text-dark-950 font-black">20% OFF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="rounded-3xl border border-white/10 bg-[#090E1A] p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Starter Free</h3>
                <p className="text-xs text-white/50 mt-0.5">Perfect for experimenting</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-display font-black text-white">$0</span>
                <span className="text-xs text-white/50">/ forever</span>
              </div>
              <ul className="space-y-3 text-xs text-white/70 pt-2">
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 20 AI clips per month</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 720p HQ export resolution</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> Standard caption styles</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> YouTube link importer</li>
              </ul>
            </div>
            <Link
              to="/register"
              className="w-full text-center py-3.5 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition-all block"
            >
              Start Free Trial
            </Link>
          </div>

          {/* Pro Tier (Featured) */}
          <div className="rounded-3xl border-2 border-cyan-400 bg-gradient-to-b from-[#0F1D33] via-[#0A1324] to-[#070B14] p-8 space-y-6 shadow-2xl relative flex flex-col justify-between scale-105">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-teal-300 text-dark-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
              Most Popular
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Creator Pro</h3>
                <p className="text-xs text-cyan-300 mt-0.5">For growing content creators</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-display font-black text-white">
                  {pricingCycle === 'monthly' ? '$29' : '$23'}
                </span>
                <span className="text-xs text-white/50">/ month</span>
              </div>
              <ul className="space-y-3 text-xs text-white/90 pt-2">
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 300 AI clips per month</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 1080p 60fps Full HD export</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> All kinetic Hormozi/Beast styles</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 50+ Neural Voice Dubbing</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 1-Click Multi-Auto-Publishing</li>
              </ul>
            </div>
            <Link
              to="/register"
              className="w-full text-center py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 text-xs font-black shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all block"
            >
              Upgrade to Pro
            </Link>
          </div>

          {/* Agency Scale Tier */}
          <div className="rounded-3xl border border-white/10 bg-[#090E1A] p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Agency Scale</h3>
                <p className="text-xs text-white/50 mt-0.5">For production teams & agencies</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-display font-black text-white">
                  {pricingCycle === 'monthly' ? '$79' : '$63'}
                </span>
                <span className="text-xs text-white/50">/ month</span>
              </div>
              <ul className="space-y-3 text-xs text-white/70 pt-2">
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> Unlimited AI clips & rendering</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> 4K Ultra HD Export</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> Multi-Account Workspaces</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> Priority GPU Rendering Queue</li>
                <li className="flex items-center gap-2.5"><FaCheckCircle className="text-cyan-400" /> Dedicated Account Manager</li>
              </ul>
            </div>
            <Link
              to="/register"
              className="w-full text-center py-3.5 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition-all block"
            >
              Get Agency Plan
            </Link>
          </div>
        </div>
      </section>

      {/* ======================= FAQ ACCORDION ======================= */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Got Questions?</p>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div
                key={idx}
                className="rounded-2xl border border-white/10 bg-[#090E1A] overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-white">{faq.q}</span>
                  <span className="text-cyan-400 shrink-0">
                    {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                  </span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-5 text-xs sm:text-sm text-white/60 leading-relaxed border-t border-white/5 pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>

      {/* ======================= FINAL GRAND CTA ======================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-[2.5rem] border border-cyan-500/30 bg-gradient-to-r from-cyan-950/60 via-[#0B1528] to-purple-950/50 p-8 sm:p-14 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

          <span className="px-4 py-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/10 text-xs font-bold text-cyan-300 uppercase tracking-wider inline-block">
            ⚡ Start Scaling Your Views Today
          </span>

          <h2 className="text-3xl sm:text-5xl font-display font-black text-white max-w-2xl mx-auto leading-tight">
            Ready to 10x Your Short-Form Video Reach?
          </h2>

          <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto">
            Join thousands of creators turning 1 video into dozens of viral shorts every week. Free setup in 30 seconds.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 text-dark-950 font-black text-sm shadow-xl shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <span>Get Started Free</span>
              <FaArrowRight className="text-xs" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 rounded-2xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all"
            >
              Creator Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ======================= FOOTER ======================= */}
      <footer className="border-t border-white/10 bg-[#03050C] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-white/50">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 text-dark-950 font-bold">
              <span className="font-black text-black">L</span>
            </div>
            <div>
              <span className="font-bold text-white text-sm">Locaa AI</span>
              <p className="text-[10px] text-white/40">© 2026 Locaa AI. All rights reserved.</p>
            </div>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-cyan-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-cyan-400 transition-colors">FAQ</a>
            <Link to="/login" className="hover:text-cyan-400 transition-colors">Login</Link>
            <Link to="/register" className="hover:text-cyan-400 transition-colors">Sign Up</Link>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>All AI Engines Operational</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
