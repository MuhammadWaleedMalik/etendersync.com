"use client";

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    price: '$29',
    period: '/month',
    description: 'Perfect for small businesses getting started with tenders.',
    color: 'from-slate-600 to-slate-700',
    badge: null,
    features: [
      '50 tender alerts/month',
      'Basic bid matching',
      'Email notifications',
      'PDF export',
      '1 user account',
      'Standard support',
    ],
    missing: ['Advanced analytics', 'Priority support', 'API access'],
  },
  {
    id: 'standard',
    name: 'Standard',
    price: '$79',
    period: '/month',
    description: 'Ideal for growing companies actively pursuing contracts.',
    color: 'from-blue-600 to-blue-700',
    badge: 'Most Popular',
    features: [
      '500 tender alerts/month',
      'Advanced bid matching',
      'Real-time notifications',
      'PDF & Excel export',
      '5 user accounts',
      'Priority email support',
      'Advanced analytics',
    ],
    missing: ['API access'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$199',
    period: '/month',
    description: 'For enterprises that need full access and dedicated support.',
    color: 'from-purple-600 to-indigo-700',
    badge: 'Best Value',
    features: [
      'Unlimited tender alerts',
      'AI-powered bid matching',
      'Real-time + SMS notifications',
      'All export formats',
      'Unlimited user accounts',
      '24/7 dedicated support',
      'Advanced analytics & reports',
      'Full API access',
    ],
    missing: [],
  },
];

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50">
      {/* Hero */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">
            Simple Pricing
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Choose the plan that&apos;s right for you
          </h1>
          <p className="text-gray-500 text-lg">
            No hidden fees. Cancel anytime. All plans include a 14-day free trial.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="pb-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl border-2 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col ${
                plan.badge ? 'border-blue-500' : 'border-gray-100'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className={`inline-block px-4 py-1 rounded-full text-white text-xs font-bold bg-gradient-to-r ${plan.color}`}>
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className={`bg-gradient-to-br ${plan.color} text-white p-6 rounded-t-2xl`}>
                <h2 className="text-xl font-bold mb-1">{plan.name}</h2>
                <p className="text-white/70 text-sm">{plan.description}</p>
                <div className="mt-4 flex items-end gap-1">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-white/70 pb-1">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <div className="p-6 flex-1 flex flex-col">
                <ul className="space-y-3 mb-6 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm text-gray-700">
                      <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                  {plan.missing.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm text-gray-400">
                      <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center text-xs flex-shrink-0">
                        ✕
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                {user && user.role !== 'admin' ? (
                  <Link
                    href={`/checkout?plan=${plan.id}`}
                    id={`select-plan-${plan.id}`}
                    className={`w-full py-3 rounded-xl font-bold text-center transition-all transform hover:scale-[1.02] block bg-gradient-to-r ${plan.color} text-white shadow-md`}
                  >
                    Get {plan.name}
                  </Link>
                ) : (
                  <Link
                    href="/signup"
                    id={`signup-for-${plan.id}`}
                    className={`w-full py-3 rounded-xl font-bold text-center transition-all transform hover:scale-[1.02] block bg-gradient-to-r ${plan.color} text-white shadow-md`}
                  >
                    Get Started
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Strip */}
      <section className="border-t border-gray-100 py-12 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Questions? We&apos;ve got answers.</h3>
          <p className="text-gray-500 text-sm mb-6">All plans come with a 14-day free trial. No credit card required to start.</p>
          <Link
            href="/about-us"
            className="inline-block px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            Learn More About Us
          </Link>
        </div>
      </section>
    </div>
  );
}
