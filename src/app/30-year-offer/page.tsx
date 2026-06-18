import React from "react";
import PageHeader from "@/components/layout/PageHeader";

export default function Offer30Year() {
  return (
    <div>
      <PageHeader 
        title="30th Anniversary Offer" 
        description="Celebrating three decades of connecting businesses. Enjoy exclusive benefits and discounts as we celebrate our 30-year milestone."
        breadcrumb="30 Year Offer"
      />
      <div className="max-w-7xl mx-auto px-4 py-16 text-center bg-blue-50 my-10 rounded-3xl">
        <h2 className="text-4xl font-black text-blue-900 mb-6 uppercase tracking-widest">30 Years of Excellence</h2>
        <p className="text-2xl text-blue-700 mb-10 italic">
          "Empowering businesses to grow since 1996."
        </p>
        <div className="max-w-2xl mx-auto text-left bg-white p-8 rounded-2xl shadow-sm">
          <h3 className="text-2xl font-bold mb-4">Limited Time Anniversary Benefits:</h3>
          <ul className="space-y-4">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2 font-bold">✓</span>
              <span>30% discount on all Annual Premium Subscriptions.</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2 font-bold">✓</span>
              <span>Complimentary business profile audit and optimization.</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2 font-bold">✓</span>
              <span>Priority access to our anniversary networking event series.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
