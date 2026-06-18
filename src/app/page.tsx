"use client";

import React from 'react';
import { FaSearch, FaBriefcase, FaUserTie, FaCertificate, FaHandshake } from 'react-icons/fa';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-700 to-blue-900 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center text-white">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Connecting Suppliers & Buyers in <br />
            <span className="text-blue-300">Government & Private Sectors</span>
          </h1>
          <p className="text-xl md:text-2xl mb-10 text-blue-100 max-w-3xl mx-auto">
            Find your next business opportunity with eTenderSync. Access thousands of tenders, RFP's, and procurement notices.
          </p>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto bg-white rounded-lg p-2 shadow-2xl flex flex-col md:flex-row gap-2">
            <div className="flex-grow flex items-center px-4 border-b md:border-b-0 md:border-r border-gray-200">
              <FaSearch className="text-gray-400 mr-3" />
              <input 
                type="text" 
                placeholder="Search tenders, keywords, or industry..." 
                className="w-full py-3 outline-none text-gray-700 placeholder-gray-400"
              />
            </div>
            <div className="flex items-center px-4 bg-gray-50 rounded md:w-64">
              <select className="w-full bg-transparent py-3 outline-none text-gray-600 cursor-pointer">
                <option>All Industries</option>
                <option>Construction</option>
                <option>Technology</option>
                <option>Healthcare</option>
                <option>Manufacturing</option>
              </select>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-3 rounded-md font-bold transition-all transform hover:scale-105">
              SEARCH
            </button>
          </div>
          
          <div className="mt-8 flex justify-center space-x-6 text-sm text-blue-200">
            <span>Popular: Construction, IT Services, Janitorial, Consulting</span>
          </div>
        </div>
      </section>

      {/* Features / Quick Access */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<FaBriefcase className="w-8 h-8 text-blue-600" />}
              title="For Suppliers"
              description="Find bids that match your business profile. Get daily alerts and stay ahead of competition."
              link="/suppliers"
              linkText="Start Winning Bids"
            />
            <FeatureCard 
              icon={<FaUserTie className="w-8 h-8 text-blue-600" />}
              title="For Buyers"
              description="Streamline your procurement process. Reach qualified suppliers and manage bids efficiently."
              link="/buyers"
              linkText="Post a Tender"
            />
            <FeatureCard 
              icon={<FaCertificate className="w-8 h-8 text-blue-600" />}
              title="Certification"
              description="Get certified to work with government agencies. We guide you through the compliance process."
              link="/certification"
              linkText="Get Certified"
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Trusted by over 100,000 businesses</h2>
          <p className="text-gray-600 mb-12 max-w-2xl mx-auto">
            eTenderSync is the leading procurement platform connecting thousands of organizations with reliable suppliers across the country.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-60">
            <div className="flex justify-center items-center h-12 text-2xl font-bold text-gray-400">PARTNER 1</div>
            <div className="flex justify-center items-center h-12 text-2xl font-bold text-gray-400">PARTNER 2</div>
            <div className="flex justify-center items-center h-12 text-2xl font-bold text-gray-400">PARTNER 3</div>
            <div className="flex justify-center items-center h-12 text-2xl font-bold text-gray-400">PARTNER 4</div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-blue-50">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl shadow-xl p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-100 rounded-full opacity-50"></div>
            <div className="relative z-10">
              <h2 className="text-3xl font-extrabold text-gray-900 mb-6">Ready to expand your business?</h2>
              <p className="text-lg text-gray-600 mb-10">
                Join eTenderSync today and get access to exclusive tenders tailored to your industry and location.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/create-account" className="bg-blue-600 text-white px-8 py-4 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-lg">
                  Create Free Account
                </Link>
                <Link href="/contact" className="bg-white text-blue-600 border-2 border-blue-600 px-8 py-4 rounded-lg font-bold hover:bg-blue-50 transition-all">
                  Talk to an Expert
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, link, linkText }: { icon: any, title: string, description: string, link: string, linkText: string }) {
  return (
    <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-6">{icon}</div>
      <h3 className="text-2xl font-bold text-gray-900 mb-4">{title}</h3>
      <p className="text-gray-600 mb-6 leading-relaxed">
        {description}
      </p>
      <Link href={link} className="text-blue-600 font-bold hover:text-blue-700 flex items-center group">
        {linkText}
        <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
      </Link>
    </div>
  );
}
