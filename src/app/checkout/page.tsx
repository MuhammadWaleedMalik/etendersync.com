"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const planDetails: Record<string, { name: string; price: string; color: string; features: string[] }> = {
  basic: {
    name: 'Basic',
    price: '$29/month',
    color: '#475569',
    features: ['50 tender alerts/month', 'Basic bid matching', 'Email notifications', '1 user account'],
  },
  standard: {
    name: 'Standard',
    price: '$79/month',
    color: '#2563eb',
    features: ['500 tender alerts/month', 'Advanced bid matching', 'Priority support', '5 user accounts'],
  },
  premium: {
    name: 'Premium',
    price: '$199/month',
    color: '#7c3aed',
    features: ['Unlimited alerts', 'AI-powered matching', '24/7 dedicated support', 'Unlimited accounts'],
  },
};

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const plan = searchParams.get('plan') || 'basic';
  const planInfo = planDetails[plan] || planDetails.basic;

  const [formData, setFormData] = useState({
    cardHolder: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [loading, setLoading] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!user) {
      showToast('Please sign in to purchase a plan.', 'warning');
      router.push('/login');
    }
  }, [user, router, showToast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'cardNumber') {
      setFormData((p) => ({ ...p, cardNumber: formatCardNumber(value) }));
    } else if (name === 'expiry') {
      setFormData((p) => ({ ...p, expiry: formatExpiry(value) }));
    } else if (name === 'cvv') {
      setFormData((p) => ({ ...p, cvv: value.replace(/\D/g, '').slice(0, 4) }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawCard = formData.cardNumber.replace(/\s/g, '');
    if (rawCard.length !== 16) {
      showToast('Please enter a valid 16-digit card number.', 'warning');
      return;
    }
    if (!formData.expiry.match(/^\d{2}\/\d{2}$/)) {
      showToast('Please enter a valid expiry date (MM/YY).', 'warning');
      return;
    }
    if (formData.cvv.length < 3) {
      showToast('Please enter a valid CVV.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package: plan,
          cardHolder: formData.cardHolder,
          cardNumber: rawCard,
          expiry: formData.expiry,
          cvv: formData.cvv,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await refreshUser();
        showToast(data.message, 'success');
        router.push('/');
      } else {
        showToast(data.error || 'Payment failed. Please try again.', 'error');
      }
    } catch {
      showToast('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Back */}
        <Link href="/pricing" className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mb-8 font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Pricing
        </Link>

        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Secure Checkout</h1>
        <p className="text-gray-500 mb-10 text-sm">
          🔒 Test mode — no real charges will be made.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
              {/* Visual Card */}
              <div
                className="relative w-full max-w-sm mx-auto mb-8 cursor-pointer select-none"
                style={{ height: '180px', perspective: '1000px' }}
                onClick={() => setFlipped(!flipped)}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.6s',
                    transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Front */}
                  <div
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      backfaceVisibility: 'hidden',
                      borderRadius: '16px',
                      background: `linear-gradient(135deg, ${planInfo.color}, #1e293b)`,
                      padding: '24px',
                      color: 'white',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div style={{ fontSize: '10px', opacity: 0.7, marginBottom: '2px' }}>eTenderSync</div>
                        <div style={{ fontSize: '12px', fontWeight: 700 }}>{planInfo.name} Plan</div>
                      </div>
                      <svg className="w-10 h-10 opacity-80" viewBox="0 0 50 50" fill="none">
                        <circle cx="20" cy="25" r="15" fill="rgba(255,255,255,0.3)" />
                        <circle cx="30" cy="25" r="15" fill="rgba(255,255,255,0.2)" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ letterSpacing: '3px', fontSize: '18px', fontWeight: 600, fontFamily: 'monospace' }}>
                        {formData.cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '12px' }}>
                        <div>
                          <div style={{ opacity: 0.7, fontSize: '9px' }}>CARD HOLDER</div>
                          <div>{formData.cardHolder || 'YOUR NAME'}</div>
                        </div>
                        <div>
                          <div style={{ opacity: 0.7, fontSize: '9px' }}>EXPIRES</div>
                          <div>{formData.expiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Back */}
                  <div
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      backfaceVisibility: 'hidden',
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #374151, #111827)',
                      padding: '24px',
                      color: 'white',
                      transform: 'rotateY(180deg)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <div style={{ background: '#374151', height: '40px', margin: '-24px -24px 20px', borderRadius: '0' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ flex: 1, background: 'rgba(255,255,255,0.1)', height: '36px', borderRadius: '4px' }} />
                      <div style={{ background: 'white', color: '#111', width: '60px', height: '36px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, letterSpacing: '2px', fontFamily: 'monospace' }}>
                        {formData.cvv || 'CVV'}
                      </div>
                    </div>
                    <div style={{ fontSize: '10px', opacity: 0.5, marginTop: '12px', textAlign: 'center' }}>
                      Click card to flip back
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-gray-400 mb-6">Click card to see CVV</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="checkout-holder" className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Card Holder Name
                  </label>
                  <input
                    id="checkout-holder"
                    type="text"
                    name="cardHolder"
                    value={formData.cardHolder}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-900 placeholder-gray-400 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-card" className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Card Number
                  </label>
                  <input
                    id="checkout-card"
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleChange}
                    placeholder="1234 5678 9012 3456"
                    required
                    inputMode="numeric"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-900 placeholder-gray-400 transition-all font-mono tracking-wider"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="checkout-expiry" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Expiry Date
                    </label>
                    <input
                      id="checkout-expiry"
                      type="text"
                      name="expiry"
                      value={formData.expiry}
                      onChange={handleChange}
                      placeholder="MM/YY"
                      required
                      inputMode="numeric"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-900 placeholder-gray-400 transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-cvv" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      CVV
                    </label>
                    <input
                      id="checkout-cvv"
                      type="text"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleChange}
                      onFocus={() => setFlipped(true)}
                      onBlur={() => setFlipped(false)}
                      placeholder="•••"
                      required
                      inputMode="numeric"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-gray-900 placeholder-gray-400 transition-all"
                    />
                  </div>
                </div>

                <button
                  id="checkout-pay-btn"
                  type="submit"
                  disabled={loading}
                  style={{ background: `linear-gradient(135deg, ${planInfo.color}, #1e293b)` }}
                  className="w-full py-3.5 text-white font-bold rounded-xl transition-all transform hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none shadow-lg mt-2"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    `🔒 Pay ${planInfo.price}`
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              <div
                className="rounded-xl p-4 text-white mb-4"
                style={{ background: `linear-gradient(135deg, ${planInfo.color}, #1e293b)` }}
              >
                <div className="text-lg font-bold">{planInfo.name} Plan</div>
                <div className="text-2xl font-extrabold mt-1">{planInfo.price}</div>
              </div>
              <ul className="space-y-2.5 mb-6">
                {planInfo.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600">
                    <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>Subtotal</span>
                  <span>{planInfo.price}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500 mb-3">
                  <span>Tax</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900">
                  <span>Total</span>
                  <span>{planInfo.price}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Test mode — 256-bit SSL encryption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <CheckoutInner />
    </Suspense>
  );
}
