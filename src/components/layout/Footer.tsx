"use client";

import React from 'react';
import Link from 'next/link';
import { FaChevronUp } from 'react-icons/fa';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#f9fafb] border-t border-gray-200 py-10 relative mt-10">
      {/* Scroll to Top Button */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2">
        <button
          onClick={scrollToTop}
          className="bg-[#fbbd08] hover:bg-yellow-500 text-white p-4 rounded shadow-lg transition-all transform hover:-translate-y-1"
          aria-label="Scroll to top"
        >
          <FaChevronUp className="w-6 h-6" />
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
        <div className="flex flex-wrap justify-center md:justify-start items-center space-x-2 md:space-x-4 mb-4 md:mb-0">
          <span>© 2026 eTenderSync.com. All Rights Reserved.</span>
          <span className="hidden md:inline">|</span>
          <Link href="/terms" className="hover:text-blue-600">Terms and Conditions</Link>
          <span className="hidden md:inline">|</span>
          <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
          <span className="hidden md:inline">|</span>
          <Link href="/contact" className="hover:text-blue-600">Contact Us</Link>
        </div>

        <div className="text-gray-600">
          Powered by <span className="font-semibold text-gray-900">eTenderSync.com.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
