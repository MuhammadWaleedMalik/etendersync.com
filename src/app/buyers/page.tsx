import React from "react";
import PageHeader from "@/components/layout/PageHeader";

export default function Buyers() {
  return (
    <div>
      <PageHeader 
        title="Solutions for Buyers" 
        description="Streamline your procurement process. eTenderSync helps organizations find qualified suppliers and manage bidding processes with ease."
        breadcrumb="Buyers"
      />
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8">Modernize Your Procurement</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-blue-600">Post and Manage Bids</h3>
            <p className="text-gray-600 leading-relaxed">
              Easily publish your RFPs, RFQs, and tenders. Our platform allows you to manage all submissions in one central location, simplifying the evaluation process.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-blue-600">Access Qualified Suppliers</h3>
            <p className="text-gray-600 leading-relaxed">
              Reach a vast network of verified suppliers. Use our database to find companies that meet your specific requirements and certification standards.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
