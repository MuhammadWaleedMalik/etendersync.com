import React from "react";
import PageHeader from "@/components/layout/PageHeader";

export default function AboutUs() {
  return (
    <div>
      <PageHeader 
        title="About eTenderSync" 
        description="Learn about our mission, our history, and why we are the most trusted procurement network in the industry."
        breadcrumb="About Us"
      />
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="prose prose-lg max-w-none text-gray-600">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="mb-8 leading-relaxed">
            At eTenderSync, our mission is to democratize access to business opportunities. We believe that every qualified business, regardless of size, should have the chance to compete for and win contracts in both the government and private sectors. By providing transparent, timely, and actionable procurement information, we empower businesses to grow and contribute to a more competitive and vibrant economy.
          </p>
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our History</h2>
          <p className="leading-relaxed">
            Founded in 1996, eTenderSync started as a small local initiative to help businesses navigate the complexities of government procurement. Over the past 30 years, we have grown into a nationwide network, processing millions of tender notices and facilitating billions of dollars in contract awards. Our commitment to innovation and user-centric design has kept us at the forefront of the industry.
          </p>
        </div>
      </div>
    </div>
  );
}
