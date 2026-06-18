import React from 'react';

interface PageHeaderProps {
  title: string;
  description: string;
  breadcrumb?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, breadcrumb }) => {
  return (
    <div className="bg-gray-50 border-b border-gray-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {breadcrumb && (
          <div className="text-sm text-gray-500 mb-4">
            <span className="hover:text-blue-600 cursor-pointer">Home</span>
            <span className="mx-2">/</span>
            <span className="text-gray-900 font-medium">{breadcrumb}</span>
          </div>
        )}
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{title}</h1>
        <p className="text-lg text-gray-600 max-w-3xl">
          {description}
        </p>
      </div>
    </div>
  );
};

export default PageHeader;
