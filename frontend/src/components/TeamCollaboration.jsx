import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  FaUserPlus, FaUsers, FaShieldAlt, FaClock,
  FaHistory, FaCheckCircle, FaExclamationTriangle,
  FaSpinner, FaCopy, FaCrown, FaTrashAlt
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

export default function TeamCollaboration() {
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Editor')
  const [inviteStatus, setInviteStatus] = useState({ sent: false, error: null, message: '' })
  const [sendingInvite, setSendingInvite] = useState(false)
  const [revokingInviteId, setRevokingInviteId] = useState(null)
  const [latestInviteLink, setLatestInviteLink] = useState('')
  const [pendingInvites, setPendingInvites] = useState([])
  const [sentInvites, setSentInvites] = useState([])
  const [loadingPanels, setLoadingPanels] = useState(true)
  const [respondingToken, setRespondingToken] = useState(null)
  const [urlInviteToken, setUrlInviteToken] = useState('')

  const tierRaw = (user?.subscription_tier || 'free').toString().trim().toLowerCase()
  const tierLabel = tierRaw ? tierRaw.charAt(0).toUpperCase() + tierRaw.slice(1) : 'Free'
  const seatLimit = tierRaw === 'business' ? 15 : tierRaw === 'pro' ? 8 : 3

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const fetchTeam = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE}/api/invites/team`, authHeaders())
      setMembers(response.data || [])
    } catch (err) {
      console.error('Failed to fetch team data:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchInvitePanels = async () => {
    try {
      setLoadingPanels(true)
      const [pendingRes, sentRes] = await Promise.all([
        axios.get(`${API_BASE}/api/invites/pending`, authHeaders()).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/api/invites/sent`, authHeaders()).catch(() => ({ data: [] }))
      ])
      setPendingInvites(pendingRes.data || [])
      setSentInvites(sentRes.data || [])
    } finally {
      setLoadingPanels(false)
    }
  }

  useEffect(() => {
    fetchTeam()
    fetchInvitePanels()
    const params = new URLSearchParams(window.location.search)
    setUrlInviteToken(params.get('inviteToken') || '')
  }, [token])

  const handleInvite = async (e) => {
    e.preventDefault()
    if (!inviteEmail) return
    setInviteStatus({ sent: false, error: null, message: '' })
    setSendingInvite(true)
    setLatestInviteLink('')

    const normalizedEmail = inviteEmail.trim().toLowerCase()
    if (normalizedEmail === (user?.email || '').trim().toLowerCase()) {
      setInviteStatus({ sent: false, error: 'You cannot invite your own email address.', message: '' })
      setSendingInvite(false)
      return
    }

    if (members.length >= seatLimit) {
      setInviteStatus({ sent: false, error: `Seat limit reached (${seatLimit} seats) on your ${tierLabel} plan. Upgrade for more seats.`, message: '' })
      setSendingInvite(false)
      return
    }

    try {
      const response = await axios.post(`${API_BASE}/api/invites/send`, {
        invite_email: normalizedEmail,
        role: inviteRole.toLowerCase()
      }, {
        ...authHeaders(),
        headers: { ...authHeaders().headers, 'X-Frontend-Url': window.location.origin }
      })

      setInviteStatus({ sent: true, error: null, message: response?.data?.message || 'Invitation sent successfully!' })
      if (response?.data?.invite_link) setLatestInviteLink(response.data.invite_link)
      setInviteEmail('')
      setInviteRole('Editor')
      fetchTeam()
      fetchInvitePanels()
      setTimeout(() => setInviteStatus({ sent: false, error: null, message: '' }), 5000)
    } catch (err) {
      setInviteStatus({
        sent: false,
        error: err.response?.data?.error || 'Failed to send invitation',
        message: ''
      })
    } finally {
      setSendingInvite(false)
    }
  }

  const handleRevokeInvite = async (inviteId) => {
    if (!inviteId) return
    setRevokingInviteId(inviteId)
    try {
      await axios.post(`${API_BASE}/api/invites/${inviteId}/revoke`, {}, authHeaders())
      await Promise.all([fetchTeam(), fetchInvitePanels()])
      setInviteStatus({ sent: true, error: null, message: 'Invitation revoked.' })
      setTimeout(() => setInviteStatus({ sent: false, error: null, message: '' }), 3000)
    } catch (err) {
      setInviteStatus({ sent: false, error: err.response?.data?.error || 'Failed to revoke invite', message: '' })
    } finally {
      setRevokingInviteId(null)
    }
  }

  const handleRespondInvite = async (tokenValue, action) => {
    if (!tokenValue || !['accept', 'decline'].includes(action)) return
    setRespondingToken(tokenValue)
    try {
      await axios.post(`${API_BASE}/api/invites/${action}/${tokenValue}`, {}, authHeaders())
      await Promise.all([fetchInvitePanels(), fetchTeam()])
      setInviteStatus({ sent: true, error: null, message: `Invite ${action}ed successfully.` })
      setUrlInviteToken('')
      setTimeout(() => setInviteStatus({ sent: false, error: null, message: '' }), 3000)
    } catch (err) {
      setInviteStatus({ sent: false, error: err.response?.data?.error || `Failed to ${action} invite`, message: '' })
    } finally {
      setRespondingToken(null)
    }
  }

  const copyInviteLink = async () => {
    if (!latestInviteLink) return
    try {
      await navigator.clipboard.writeText(latestInviteLink)
      setInviteStatus({ sent: true, error: null, message: 'Invite link copied to clipboard!' })
      setTimeout(() => setInviteStatus({ sent: false, error: null, message: '' }), 3000)
    } catch (e) {}
  }

  return (
    <AppLayout title="Team Workspaces & Roles" subtitle="Collaborate with your editors, managers, and clients">
      <div className="space-y-8">
        {/* Invite link banner if present in URL */}
        {urlInviteToken && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg"
          >
            <div>
              <p className="text-sm text-white font-bold">You have a pending workspace invitation!</p>
              <p className="text-xs text-white/70">Join this team to collaborate on video rendering and publishing.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleRespondInvite(urlInviteToken, 'accept')}
                disabled={respondingToken === urlInviteToken}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-dark-950 shadow-md hover:scale-105 transition-all disabled:opacity-50"
              >
                {respondingToken === urlInviteToken ? 'Joining...' : 'Accept & Join'}
              </button>
              <button
                onClick={() => handleRespondInvite(urlInviteToken, 'decline')}
                disabled={respondingToken === urlInviteToken}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 text-white/70 hover:bg-white/20 transition-all disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          </motion.div>
        )}

        {/* Main Grid: Team Members List + Invite Form */}
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Members Access List */}
          <div className="rounded-3xl bg-dark-900/80 border border-white/10 overflow-hidden backdrop-blur-xl shadow-xl flex flex-col justify-between">
            <div>
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-base">
                    <FaShieldAlt />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-display text-white">Active Team Members</h3>
                    <p className="text-xs text-white/50">Manage roles and workspace permissions</p>
                  </div>
                </div>

                <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-xs font-bold text-cyan-300">
                  {members.length} / {seatLimit} Seats
                </span>
              </div>

              <div className="divide-y divide-white/5">
                {loading ? (
                  <div className="p-12 text-center text-xs text-white/50 flex items-center justify-center gap-2">
                    <FaSpinner className="animate-spin text-cyan-400" /> Loading team members...
                  </div>
                ) : members.length === 0 ? (
                  <div className="p-12 text-center text-xs text-white/50">
                    No other team members yet. Invite someone using the form on the right.
                  </div>
                ) : (
                  members.map((member) => (
                    <div key={member.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
                          {member.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm text-white truncate">{member.name}</p>
                            {member.role === 'Owner' && (
                              <span className="rounded bg-amber-400/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.2 text-[9px] font-bold uppercase">
                                Owner
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-white/50 truncate">{member.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs font-bold text-white">{member.role}</p>
                          <span className={`text-[10px] font-semibold ${
                            member.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {member.status}
                          </span>
                        </div>

                        {member.can_revoke && (
                          <button
                            onClick={() => handleRevokeInvite(member.invite_id)}
                            disabled={revokingInviteId === member.invite_id}
                            className="p-2 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Revoke Invite"
                          >
                            <FaTrashAlt className="text-xs" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Invite Module */}
          <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-5 h-fit">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-dark-950 font-bold text-sm">
                <FaUserPlus />
              </div>
              <div>
                <h3 className="text-base font-bold font-display text-white">Invite Teammate</h3>
                <p className="text-xs text-white/50">Add a coworker to your workspace</p>
              </div>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-white/60 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="editor@company.com"
                  className="w-full rounded-xl bg-dark-950/70 border border-white/15 px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-white/60 mb-1.5">
                  Workspace Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full rounded-xl bg-dark-950/70 border border-white/15 px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="Admin">Admin (Full Editing & Billing)</option>
                  <option value="Editor">Editor (Create & Download Clips)</option>
                  <option value="Viewer">Viewer (Preview & Comments Only)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={sendingInvite || !inviteEmail.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 font-bold text-xs text-dark-950 shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {sendingInvite ? <FaSpinner className="animate-spin" /> : <FaUserPlus />}
                <span>{sendingInvite ? 'Sending Invitation...' : 'Send Workspace Invite'}</span>
              </button>
            </form>

            {inviteStatus.error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2 font-medium">
                <FaExclamationTriangle className="shrink-0" />
                <span>{inviteStatus.error}</span>
              </div>
            )}

            {inviteStatus.sent && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2 font-medium">
                <FaCheckCircle className="shrink-0" />
                <span>{inviteStatus.message}</span>
              </div>
            )}

            {latestInviteLink && (
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs space-y-2">
                <p className="font-semibold text-cyan-300">Direct Invite Link:</p>
                <p className="break-all font-mono text-[11px] text-white/80 bg-black/40 p-2 rounded-lg border border-white/5">
                  {latestInviteLink}
                </p>
                <button
                  type="button"
                  onClick={copyInviteLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-xs hover:bg-cyan-500/30 transition-colors"
                >
                  <FaCopy /> Copy Link
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sent & Pending Invites History */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Pending Invites for you */}
          <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <FaClock className="text-amber-400" /> Pending Invitations For You
              </h4>
              <span className="text-xs text-white/50">{pendingInvites.length} Waiting</span>
            </div>

            <div className="divide-y divide-white/5">
              {loadingPanels ? (
                <div className="py-6 text-center text-xs text-white/40">Loading invites...</div>
              ) : pendingInvites.length === 0 ? (
                <div className="py-6 text-center text-xs text-white/40">No pending invites for your account.</div>
              ) : (
                pendingInvites.map((inv) => (
                  <div key={inv.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-white">{inv.inviter_name || 'Team Owner'}</p>
                      <p className="text-white/50">{inv.inviter_email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRespondInvite(inv.token, 'accept')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-dark-950 font-bold hover:scale-105 transition-all"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleRespondInvite(inv.token, 'decline')}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 transition-all"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sent Invites History */}
          <div className="rounded-3xl bg-dark-900/80 border border-white/10 p-6 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <FaHistory className="text-cyan-400" /> Outgoing Invites Log
              </h4>
              <span className="text-xs text-white/50">{sentInvites.length} Total</span>
            </div>

            <div className="divide-y divide-white/5 max-h-48 overflow-y-auto custom-scrollbar">
              {loadingPanels ? (
                <div className="py-6 text-center text-xs text-white/40">Loading history...</div>
              ) : sentInvites.length === 0 ? (
                <div className="py-6 text-center text-xs text-white/40">You have not sent invites yet.</div>
              ) : (
                sentInvites.map((inv) => (
                  <div key={inv.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-white">{inv.invite_email}</p>
                      <p className="text-[11px] text-white/50">Role: {(inv.role || 'editor').toUpperCase()}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      inv.status === 'accepted'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : inv.status === 'declined'
                          ? 'bg-red-500/10 border-red-500/30 text-red-400'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    }`}>
                      {inv.status || 'Pending'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
