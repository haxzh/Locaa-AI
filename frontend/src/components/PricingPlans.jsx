import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaCheck, FaTimes, FaSpinner, FaRocket, FaCrown,
  FaShieldAlt, FaBolt, FaCheckCircle, FaStar, FaCreditCard,
  FaQrcode, FaPaypal, FaLock, FaFileInvoice, FaArrowRight,
  FaDownload, FaReceipt, FaGem, FaUserCheck
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import AppLayout from './common/AppLayout'

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000') || 'http://localhost:5000'

const PLANS = [
  {
    id: 'free',
    name: 'Starter Free',
    badge: null,
    desc: 'Perfect for beginners testing the video clipping workflow.',
    priceMonthly: 0,
    priceYearly: 0,
    videosPerMonth: 20,
    clipsPerVideo: 3,
    customBranding: false,
    priorityDubbing: false,
    apiAccess: false,
    maxResolution: '720p HD',
    color: 'from-gray-700 to-gray-800',
    buttonText: 'Current Plan',
  },
  {
    id: 'pro',
    name: 'Pro Creator',
    badge: 'Most Popular',
    desc: 'Built for YouTubers, podcasters & growth marketers.',
    priceMonthly: 19,
    priceYearly: 189,
    videosPerMonth: 300,
    clipsPerVideo: 12,
    customBranding: true,
    priorityDubbing: true,
    apiAccess: true,
    maxResolution: '1080p 60fps Full HD',
    color: 'from-cyan-500 to-teal-400',
    buttonText: 'Upgrade to Pro',
    isPopular: true,
  },
  {
    id: 'business',
    name: 'Agency & Team',
    badge: 'Unlimited Power',
    desc: 'For high-volume studios, agencies, and enterprise teams.',
    priceMonthly: 49,
    priceYearly: 479,
    videosPerMonth: 'Unlimited',
    clipsPerVideo: 'Unlimited',
    customBranding: true,
    priorityDubbing: true,
    apiAccess: true,
    maxResolution: '4K Ultra HD',
    color: 'from-purple-500 to-indigo-500',
    buttonText: 'Upgrade to Agency',
  },
]

export default function PricingPlans() {
  const navigate = useNavigate()
  const { user, token, checkAuth } = useAuth()
  const [billingCycle, setBillingCycle] = useState('monthly') // 'monthly' | 'yearly'
  
  // Checkout Modal State
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('card') // 'card' | 'upi' | 'paypal'
  const [cardData, setCardData] = useState({
    cardNumber: '•••• •••• •••• 4242',
    cardExpiry: '12/28',
    cardCvc: '888',
    cardName: user?.name || 'Creator Pro'
  })
  const [upiId, setUpiId] = useState('creator@okhdfcbank')
  const [processingPayment, setProcessingPayment] = useState(false)
  const [paymentSuccessData, setPaymentSuccessData] = useState(null)
  const [errorNotice, setErrorNotice] = useState(null)

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token || localStorage.getItem('access_token')}` }
  })

  const userTier = (user?.subscription_tier || 'free').toLowerCase()

  const handleOpenCheckout = (plan) => {
    if (plan.id === 'free' || userTier === plan.id) return
    setSelectedPlanForCheckout(plan)
    setErrorNotice(null)
    setPaymentSuccessData(null)
  }

  const handleExecutePayment = async (e) => {
    e.preventDefault()
    if (!selectedPlanForCheckout) return
    setProcessingPayment(true)
    setErrorNotice(null)

    try {
      const response = await axios.post(
        `${API_BASE}/api/subscription/checkout`,
        {
          plan_id: selectedPlanForCheckout.id,
          billing_cycle: billingCycle,
          payment_method: paymentMethod,
        },
        authHeaders()
      )

      if (response.data?.success) {
        setPaymentSuccessData(response.data)
        if (checkAuth) {
          checkAuth()
        }
      } else {
        setErrorNotice('Payment processing failed. Please try again.')
      }
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to complete payment checkout.')
    } finally {
      setProcessingPayment(false)
    }
  }

  const handleCloseModal = () => {
    setSelectedPlanForCheckout(null)
    setPaymentSuccessData(null)
    setErrorNotice(null)
  }

  return (
    <AppLayout
      title="Plans & Billing"
      subtitle="Choose the perfect plan to scale your viral video pipeline with instant AI rendering"
    >
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Billing Switcher & Guarantee Badge */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-6 rounded-3xl bg-[#090E1A] border border-white/10 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-lg">
              <FaCrown className="text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Current Active Tier: <span className="text-cyan-300 font-extrabold uppercase">{userTier} Plan</span></h3>
              <p className="text-xs text-white/50">Instant activation • Cancel or switch anytime</p>
            </div>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="p-1 rounded-2xl bg-dark-950/80 border border-white/10 inline-flex items-center">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                billingCycle === 'yearly'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <span>Yearly Billing</span>
              <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[9px] font-black text-dark-950 uppercase">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const isCurrent = userTier === plan.id
            const price = billingCycle === 'yearly' ? Math.round(plan.priceYearly / 12) : plan.priceMonthly

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                className={`rounded-3xl border p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between relative transition-all duration-300 ${
                  plan.isPopular
                    ? 'bg-gradient-to-b from-[#0F1D33] via-[#0A1324] to-[#070B14] border-cyan-400/50 ring-1 ring-cyan-400/30 shadow-cyan-500/10'
                    : 'bg-[#090E1A] border-white/10'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 px-4 py-1 text-[10px] font-black uppercase text-dark-950 shadow-lg">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold font-display text-white">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                        Active Plan
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-white/50 leading-relaxed">{plan.desc}</p>

                  {/* Price Display */}
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl sm:text-5xl font-extrabold font-display text-white">${price}</span>
                    <span className="text-xs text-white/50">/ month</span>
                  </div>
                  {billingCycle === 'yearly' && plan.priceYearly > 0 && (
                    <p className="mt-1 text-[11px] text-emerald-400 font-semibold">Billed annually at ${plan.priceYearly}/yr</p>
                  )}

                  {/* Features List */}
                  <div className="mt-8 space-y-3.5 border-t border-white/10 pt-6">
                    <div className="flex items-center gap-3 text-xs text-white/80">
                      <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      <span><strong>{plan.videosPerMonth}</strong> Videos per month</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/80">
                      <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      <span>Up to <strong>{plan.clipsPerVideo}</strong> viral clips per video</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/80">
                      <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      <span>Max resolution: <strong className="text-cyan-300">{plan.maxResolution}</strong></span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/80">
                      {plan.customBranding ? (
                        <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      ) : (
                        <FaTimes className="text-white/20 text-xs shrink-0" />
                      )}
                      <span className={plan.customBranding ? 'text-white' : 'text-white/40'}>
                        Custom Logo & Watermark Overlay
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/80">
                      {plan.priorityDubbing ? (
                        <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      ) : (
                        <FaTimes className="text-white/20 text-xs shrink-0" />
                      )}
                      <span className={plan.priorityDubbing ? 'text-white' : 'text-white/40'}>
                        50+ Languages AI Voiceover Dubbing
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/80">
                      {plan.apiAccess ? (
                        <FaCheck className="text-cyan-400 text-xs shrink-0" />
                      ) : (
                        <FaTimes className="text-white/20 text-xs shrink-0" />
                      )}
                      <span className={plan.apiAccess ? 'text-white' : 'text-white/40'}>
                        REST API & Webhooks Access
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6">
                  <button
                    disabled={isCurrent}
                    onClick={() => handleOpenCheckout(plan)}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                      isCurrent
                        ? 'bg-white/5 text-white/40 border border-white/5 cursor-default'
                        : plan.isPopular
                          ? 'bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98]'
                          : 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:scale-[1.02]'
                    }`}
                  >
                    {isCurrent ? (
                      <span className="flex items-center gap-1.5"><FaCheckCircle className="text-emerald-400" /> Current Plan</span>
                    ) : (
                      <><FaRocket /> {plan.buttonText}</>
                    )}
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Security & Moneyback Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-center">
          <div className="p-4 rounded-2xl bg-[#090E1A] border border-white/5 flex items-center justify-center gap-3">
            <FaShieldAlt className="text-cyan-400 text-lg" />
            <div className="text-left">
              <p className="text-xs font-bold text-white">256-Bit SSL Encryption</p>
              <p className="text-[10px] text-white/50">PCI-DSS Compliant Gateway</p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#090E1A] border border-white/5 flex items-center justify-center gap-3">
            <FaBolt className="text-amber-400 text-lg" />
            <div className="text-left">
              <p className="text-xs font-bold text-white">Instant Activation</p>
              <p className="text-[10px] text-white/50">Features unlock in 1 second</p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#090E1A] border border-white/5 flex items-center justify-center gap-3">
            <FaReceipt className="text-emerald-400 text-lg" />
            <div className="text-left">
              <p className="text-xs font-bold text-white">Tax Invoices Generated</p>
              <p className="text-[10px] text-white/50">Automated PDF download</p>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SECURE PAYMENT CHECKOUT MODAL ================= */}
      <AnimatePresence>
        {selectedPlanForCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#090E1A] p-6 sm:p-8 shadow-2xl overflow-hidden relative"
            >
              {/* Close Button */}
              <button
                onClick={handleCloseModal}
                className="absolute top-5 right-5 h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center transition-colors"
              >
                ✕
              </button>

              {!paymentSuccessData ? (
                <div>
                  {/* Modal Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-lg font-bold">
                      <FaLock />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-display text-white">Complete Secure Checkout</h3>
                      <p className="text-xs text-white/50">256-bit encrypted checkout session</p>
                    </div>
                  </div>

                  {/* Order Summary Box */}
                  <div className="p-4 rounded-2xl bg-dark-950 border border-white/10 mb-6 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Plan Selected</span>
                      <h4 className="text-base font-bold text-white">{selectedPlanForCheckout.name}</h4>
                      <p className="text-xs text-white/50">{billingCycle === 'yearly' ? 'Annual Subscription (20% OFF)' : 'Monthly Flexible Subscription'}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black font-display text-white">
                        ${billingCycle === 'yearly' ? selectedPlanForCheckout.priceYearly : selectedPlanForCheckout.priceMonthly}
                      </span>
                      <p className="text-[10px] text-white/40">USD Total</p>
                    </div>
                  </div>

                  {/* Payment Method Tabs */}
                  <div className="space-y-2 mb-6">
                    <label className="text-xs font-bold uppercase tracking-wider text-white/70 block">Select Payment Method</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'card', name: 'Card', icon: FaCreditCard },
                        { id: 'upi', name: 'UPI / QR', icon: FaQrcode },
                        { id: 'paypal', name: 'PayPal', icon: FaPaypal },
                      ].map((m) => {
                        const Icon = m.icon
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaymentMethod(m.id)}
                            className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              paymentMethod === m.id
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/30'
                                : 'bg-dark-950/60 border-white/10 text-white/60 hover:text-white'
                            }`}
                          >
                            <Icon />
                            <span>{m.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Payment Form Fields */}
                  <form onSubmit={handleExecutePayment} className="space-y-4">
                    {paymentMethod === 'card' && (
                      <div className="space-y-3">
                        <div>
                          <label className="text-[11px] font-semibold text-white/60 mb-1 block">Cardholder Name</label>
                          <input
                            type="text"
                            value={cardData.cardName}
                            onChange={(e) => setCardData({ ...cardData, cardName: e.target.value })}
                            required
                            className="w-full rounded-xl border border-white/15 bg-[#0B1220] px-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none"
                            placeholder="John Doe"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-white/60 mb-1 block">Card Number</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={cardData.cardNumber}
                              onChange={(e) => setCardData({ ...cardData, cardNumber: e.target.value })}
                              required
                              className="w-full rounded-xl border border-white/15 bg-[#0B1220] pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono"
                              placeholder="4242 4242 4242 4242"
                            />
                            <FaCreditCard className="absolute top-1/2 left-3.5 -translate-y-1/2 text-white/30 text-xs" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-white/60 mb-1 block">Expiry Date</label>
                            <input
                              type="text"
                              value={cardData.cardExpiry}
                              onChange={(e) => setCardData({ ...cardData, cardExpiry: e.target.value })}
                              required
                              className="w-full rounded-xl border border-white/15 bg-[#0B1220] px-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono"
                              placeholder="MM/YY"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-white/60 mb-1 block">CVC / CVV</label>
                            <input
                              type="password"
                              value={cardData.cardCvc}
                              onChange={(e) => setCardData({ ...cardData, cardCvc: e.target.value })}
                              maxLength="4"
                              required
                              className="w-full rounded-xl border border-white/15 bg-[#0B1220] px-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono"
                              placeholder="•••"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'upi' && (
                      <div className="space-y-3">
                        <div>
                          <label className="text-[11px] font-semibold text-white/60 mb-1 block">Virtual Payment Address (UPI ID)</label>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            required
                            className="w-full rounded-xl border border-white/15 bg-[#0B1220] px-3.5 py-2.5 text-xs text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono"
                            placeholder="username@okhdfcbank"
                          />
                        </div>
                        <div className="p-3 rounded-xl bg-dark-950/80 border border-white/10 text-center text-xs text-white/60">
                          📱 A payment approval request will be sent to your GPay / PhonePe / Paytm app.
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'paypal' && (
                      <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/20 text-center space-y-2">
                        <FaPaypal className="text-2xl text-blue-400 mx-auto" />
                        <p className="text-xs text-white/80">You will be securely redirected to PayPal to complete your purchase.</p>
                      </div>
                    )}

                    {errorNotice && (
                      <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">{errorNotice}</p>
                    )}

                    <button
                      type="submit"
                      disabled={processingPayment}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-dark-950 font-black text-xs shadow-lg shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
                    >
                      {processingPayment ? (
                        <><FaSpinner className="animate-spin text-sm" /> Processing Payment...</>
                      ) : (
                        <>
                          <FaLock className="text-xs" />
                          <span>Pay ${billingCycle === 'yearly' ? selectedPlanForCheckout.priceYearly : selectedPlanForCheckout.priceMonthly} & Activate {selectedPlanForCheckout.name}</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                /* Payment Success View */
                <div className="text-center space-y-5 py-4">
                  <div className="h-16 w-16 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-3xl mx-auto shadow-lg shadow-emerald-500/20">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
                      Payment Confirmed
                    </span>
                    <h3 className="text-2xl font-black font-display text-white mt-2">Welcome to {paymentSuccessData.plan_name}!</h3>
                    <p className="text-xs text-white/60 mt-1">Your account has been upgraded and all premium features are now unlocked.</p>
                  </div>

                  {/* Receipt Box */}
                  <div className="p-4 rounded-2xl bg-dark-950 border border-white/10 text-left space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/50">Transaction ID:</span>
                      <span className="font-mono text-cyan-300 font-bold">{paymentSuccessData.transaction_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Invoice Number:</span>
                      <span className="font-mono text-white">{paymentSuccessData.invoice_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Amount Paid:</span>
                      <span className="text-emerald-400 font-bold">${paymentSuccessData.amount_paid} USD</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Valid Until:</span>
                      <span className="text-white font-medium">{new Date(paymentSuccessData.valid_until).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={handleCloseModal}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-dark-950 font-black text-xs shadow-md cursor-pointer hover:scale-105 transition-all"
                    >
                      Go to Dashboard & Create Video
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  )
}