import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaChartLine,
  FaClock,
  FaCodeBranch,
  FaPlay,
  FaPlus,
  FaRocket,
  FaYoutube,
  FaInstagram,
  FaTiktok,
  FaMagic
} from 'react-icons/fa'
import { OrbIllustration, PremiumDevicePreview, SignalPill } from './PremiumVisuals'
import AppLayout from './common/AppLayout'

const featurePulse = [
  { label: 'Viral detection', value: 'Live', tone: 'primary' },
  { label: 'Clip queue', value: '18 jobs', tone: 'blue' },
  { label: 'Auto-post', value: 'Ready', tone: 'green' }
]

const timeline = [
  { step: '1', title: 'Fetch YouTube', desc: 'Channel sync and upload watcher enabled.' },
  { step: '2', title: 'Analyze transcript', desc: 'Emotion spikes and keyword hooks scored.' },
  { step: '3', title: 'Render clips', desc: 'Vertical 9:16, captions, zoom cuts, branded overlays.' },
  { step: '4', title: 'Schedule publish', desc: 'Queue to Shorts, Reels, and TikTok.' }
]

const recentClips = [
  {
    title: 'What nobody tells you about SaaS growth',
    duration: '00:42',
    platform: 'YouTube Shorts',
    tone: 'from-red-500/20 to-orange-500/10'
  },
  {
    title: 'The secret pricing strategy that converts',
    duration: '00:58',
    platform: 'Instagram Reels',
    tone: 'from-pink-500/20 to-fuchsia-500/10'
  },
  {
    title: 'How we hit 10K users with one video',
    duration: '00:31',
    platform: 'TikTok',
    tone: 'from-cyan-500/20 to-blue-500/10'
  }
]

export default function AdvancedStudio() {
  const navigate = useNavigate()

  return (
    <AppLayout
      title="Advanced Studio"
      subtitle="High-throughput AI pipeline control room, telemetry & scheduled publish queue"
    >
      <div className="space-y-8 pb-12">
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-dark-900/60 p-7 shadow-2xl backdrop-blur-xl md:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 pointer-events-none" />
            <div className="relative z-10">
              <div className="mb-4 flex flex-wrap gap-2">
                <SignalPill tone="primary">Advanced Creator Engine</SignalPill>
                <SignalPill tone="blue">Auto-clipping</SignalPill>
                <SignalPill tone="green">Auto-post ready</SignalPill>
              </div>

              <h1 className="max-w-3xl font-display text-3xl md:text-5xl font-bold leading-tight text-white">
                A premium control room for viral video automation.
              </h1>
              <p className="mt-4 max-w-2xl text-sm md:text-base text-white/70">
                Monitor your AI clipping pipeline, schedule posts, review previews, and track earnings from one polished studio surface.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {featurePulse.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-dark-950/60 p-4">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-white/50">{item.label}</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('/videos')}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-2.5 text-xs font-bold text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
                >
                  Open Videos
                </button>
                <button
                  onClick={() => navigate('/clips')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-all"
                >
                  <FaPlay className="text-[10px]" /> View Clips
                </button>
              </div>
            </div>
          </div>

          <OrbIllustration
            badge="Advanced"
            title="Track every clip from insight to publish."
            description="See trending hooks, queue health, and account sync state at a glance."
            stats={[
              { label: 'Views', value: '2.4M' },
              { label: 'Earnings', value: '$18.2K' },
              { label: 'Published', value: '1,284' }
            ]}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <PremiumDevicePreview
            title="Viral pipeline"
            subtitle="Detection -> render -> schedule"
            accent="primary"
            items={[
              { label: 'Hook score', value: '94/100', progress: '94%' },
              { label: 'Caption sync', value: 'Live', progress: '88%' },
              { label: 'Publish queue', value: '3 platforms', progress: '76%' }
            ]}
          />

          <div className="grid gap-6">
            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-400 font-bold">Workflow</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">Clip production timeline</h3>
                </div>
                <FaCodeBranch className="text-cyan-400" />
              </div>

              <div className="space-y-3">
                {timeline.map((item) => (
                  <div key={item.step} className="flex gap-4 rounded-2xl border border-white/5 bg-dark-950/60 p-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-400 font-bold text-dark-950 text-sm">
                      {item.step}
                    </div>
                    <div>
                      <p className="font-semibold text-xs text-white">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-white/50">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-purple-400 font-bold">Scheduler</p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">Publish calendar</h3>
                </div>
                <FaClock className="text-purple-400" />
              </div>

              <div className="space-y-2.5">
                {[
                  { time: 'Today 5:30 PM', platform: 'YouTube Shorts', icon: <FaYoutube className="text-red-400" /> },
                  { time: 'Today 7:00 PM', platform: 'Instagram Reels', icon: <FaInstagram className="text-pink-400" /> },
                  { time: 'Tomorrow 9:15 AM', platform: 'TikTok', icon: <FaTiktok className="text-cyan-300" /> }
                ].map((event) => (
                  <div key={event.time} className="flex items-center justify-between rounded-xl border border-white/5 bg-dark-950/60 p-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm">{event.icon}</div>
                      <div>
                        <p className="font-semibold text-xs text-white">{event.platform}</p>
                        <p className="text-[11px] text-white/40">{event.time}</p>
                      </div>
                    </div>
                    <FaRocket className="text-white/30 text-xs" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-emerald-400 font-bold">Metrics</p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">Studio performance</h3>
              </div>
              <FaChartLine className="text-emerald-400" />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Views', value: '2.4M' },
                { label: 'Engagement', value: '8.9%' },
                { label: 'RPM', value: '$3.20' }
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-dark-950/60 p-4">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">{item.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
              Your latest workflow is healthy. Viral score is up 18% this week.
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-dark-900/60 p-6 backdrop-blur-xl shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-400 font-bold">Recent clips</p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">Ready to publish</h3>
              </div>
              <FaMagic className="text-cyan-400" />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {recentClips.map((clip) => (
                <div key={clip.title} className="overflow-hidden rounded-2xl border border-white/10 bg-dark-950/70">
                  <div className={`aspect-[9/16] bg-gradient-to-br ${clip.tone} p-3`}>
                    <div className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-black/40 p-3">
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/70">
                        <span>{clip.platform}</span>
                        <span>{clip.duration}</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold leading-tight text-white">{clip.title}</p>
                        <div className="mt-2 inline-flex rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-cyan-300">
                          Captioned
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
