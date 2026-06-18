import React from "react";
import PageHeader from "@/components/layout/PageHeader";

export default function Certification() {
  return (
    <div>
      <PageHeader 
        title="Certification Services" 
        description="Get verified and certified to work with government and major corporations. We guide you through the entire compliance and certification process."
        breadcrumb="Certification"
      />
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold mb-6">Boost Your Credibility</h2>
        <p className="text-xl text-gray-600 mb-12 max-w-4xl mx-auto">
          Certification is often the key to unlocking major contracts. eTenderSync offers comprehensive support for various business certifications, including minority-owned, woman-owned, and small business designations.
        </p>
        <button className="bg-blue-600 text-white px-10 py-4 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-lg">
          Explore Certification Paths
        </button>
      </div>
    </div>
  );
}
