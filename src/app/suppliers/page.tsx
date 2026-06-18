import React from "react";
import PageHeader from "@/components/layout/PageHeader";

export default function Suppliers() {
  return (
    <div>
      <PageHeader 
        title="Solutions for Suppliers" 
        description="Expand your reach and win more contracts. eTenderSync provides the tools you need to find, track, and win government and private tenders."
        breadcrumb="Suppliers"
      />
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8">Why Choose eTenderSync?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-blue-600">Personalized Bid Matching</h3>
            <p className="text-gray-600 leading-relaxed">
              Our advanced algorithms analyze thousands of daily procurement notices to find the ones that perfectly match your company profile, industry, and location.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-blue-600">Daily Email Alerts</h3>
            <p className="text-gray-600 leading-relaxed">
              Never miss an opportunity. Get customized daily reports delivered straight to your inbox, keeping you informed about the latest tenders in your field.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
