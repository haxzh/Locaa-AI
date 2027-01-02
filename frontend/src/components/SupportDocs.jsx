import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaBookOpen, FaRocket, FaQuestionCircle, FaEnvelope,
  FaChevronDown, FaCode, FaVideo, FaLanguage, FaMagic,
  FaShieldAlt, FaExternalLinkAlt, FaCheckCircle
} from 'react-icons/fa'
import AppLayout from './common/AppLayout'
import useDebouncedValue from '../utils/useDebouncedValue'

const SUPPORT_EMAIL = 'support@locaa.ai'

const FAQS = [
  {
    q: 'How does YouTube video downloading and clipping work in Locaa AI?',
    a: 'Locaa AI uses an advanced yt-dlp automation engine paired with JavaScript runtimes and Android player fallback to safely extract high-definition footage without anti-bot blocks or 429 throttling. It then extracts speech audio, transcribes word timestamps using faster-whisper, and intelligently cuts high-engagement viral clips.'
  },
  {
    q: 'What subtitle styles are supported?',
    a: 'We support modern dynamic vertical subtitle formats (Alex Hormozi style, MrBeast punchy style, neon glow). Captions are rendered at 60fps with word-level animation, high-contrast black borders, drop shadows, and automatic safe zone padding so they are never hidden behind TikTok or Instagram UI elements.'
  },
  {
    q: 'Can I dub my video into another language?',
    a: 'Yes! Select the Full Video AI Dubbing mode or AI Config step, choose from over 50 target languages (Spanish, Hindi, French, German, Japanese, etc.), and Locaa AI will transcribe, translate, synthesize natural voiceovers with ElevenLabs/EdgeTTS, and merge audio with the original video.'
  },
  {
    q: 'How do I add my custom brand logo or watermark?',
    a: 'Visit the Branding Studio or upload your logo directly during video creation. You can set the logo position (top-left, top-right, bottom-left, bottom-right, center), adjust opacity, and choose your custom color schemes.'
  },
  {
    q: 'How does Auto-Publishing work for YouTube Shorts and TikTok?',
    a: 'Connect your YouTube channel or social accounts under the Integrations tab. When enabled, completed clips and dubbed videos can be published immediately to your channel with optimized viral titles, descriptions, and hashtags.'
  },
]

const GUIDES = [
  {
    title: 'Quick Start: Making your first viral short in 60s',
    desc: 'Learn how to paste a YouTube URL and get 3-5 ready-to-post vertical clips with captions.',
    icon: FaRocket,
    color: 'from-cyan-500 to-teal-400'
  },
  {
    title: 'AI Video Dubbing & Multi-Language Translation',
    desc: 'Translate your long-form videos and podcasts into 50+ languages with synchronized voiceovers.',
    icon: FaLanguage,
    color: 'from-blue-500 to-indigo-500'
  },
  {
    title: 'Custom Branding, Watermarks & Subtitles',
    desc: 'Setup your logo overlays, custom fonts, brand colors, and Alex Hormozi caption animations.',
    icon: FaMagic,
    color: 'from-amber-500 to-orange-500'
  },
  {
    title: 'REST API & Webhooks Integration',
    desc: 'Automate video processing pipelines with your developer API keys and JWT authentication.',
    icon: FaCode,
    color: 'from-purple-500 to-pink-500'
  },
]

export default function SupportDocs() {
  const [openFaq, setOpenFaq] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250)

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx)
  }

  const filteredFaqs = FAQS.filter(f =>
    f.q.toLowerCase().includes(debouncedSearchQuery.trim().toLowerCase()) ||
    f.a.toLowerCase().includes(debouncedSearchQuery.trim().toLowerCase())
  )

  return (
    <AppLayout title="Documentation & Knowledge Base" subtitle="Guides, FAQs, tutorials and developer API reference">
      <div className="space-y-10">
        {/* Search Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-dark-800/80 via-dark-900/90 to-dark-950 p-8 border border-white/10 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <FaBookOpen /> Locaa AI Help Center
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white">How can we help you today?</h2>
            <p className="text-sm text-white/60">
              Explore step-by-step guides, troubleshooting tips, and API documentation for clipping, dubbing, and publishing.
            </p>

            <div className="pt-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tutorials, error solutions, API questions..."
                className="w-full rounded-2xl bg-dark-950/70 border border-white/15 py-3.5 px-5 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 shadow-inner transition-all"
              />
            </div>
          </div>
        </div>

        {/* Quick Guides Grid */}
        <div>
          <h3 className="text-lg font-bold font-display text-white mb-4">Core Guides & Tutorials</h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDES.map((guide, idx) => {
              const Icon = guide.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group rounded-2xl bg-dark-900/80 border border-white/10 p-5 backdrop-blur-xl shadow-xl hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-tr ${guide.color} flex items-center justify-center text-dark-950 text-base font-bold mb-4 shadow-md`}>
                      <Icon />
                    </div>
                    <h4 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors leading-snug">
                      {guide.title}
                    </h4>
                    <p className="mt-2 text-xs text-white/50 leading-relaxed">
                      {guide.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center text-xs font-semibold text-cyan-400 group-hover:text-cyan-300">
                    <span>Read Guide</span>
                    <FaExternalLinkAlt className="ml-1 text-[10px]" />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold font-display text-white">Frequently Asked Questions</h3>
            <span className="text-xs text-white/50">{filteredFaqs.length} questions</span>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen ? 'bg-dark-900/90 border-cyan-500/30' : 'bg-dark-900/60 border-white/10 hover:border-white/20'
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left transition-colors"
                  >
                    <span className="font-bold text-sm text-white">{faq.q}</span>
                    <FaChevronDown className={`text-xs text-white/50 transition-transform duration-300 ${isOpen ? 'rotate-180 text-cyan-400' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-4 pb-5 sm:px-5 text-xs text-white/70 leading-relaxed border-t border-white/5 pt-3"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>

        {/* Direct Contact Support Box */}
        <div className="rounded-3xl bg-gradient-to-r from-cyan-950/40 via-dark-900 to-teal-950/40 border border-cyan-500/20 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <h4 className="text-lg font-bold font-display text-white">Still need assistance?</h4>
            <p className="text-xs text-white/60">Our engineering team is ready to help resolve your setup or integration questions.</p>
          </div>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            <FaEnvelope /> Contact Support Team
          </a>
        </div>
      </div>
    </AppLayout>
  )
}
