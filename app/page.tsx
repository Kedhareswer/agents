'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadPanel } from '@/components/upload-panel';

export default function Home() {
  const router = useRouter();

  const handleUploadComplete = (datasetId: string) => {
    router.push(`/datasets/${datasetId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Data Scientist Copilot
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your dataset and get instant EDA, visualizations, and expert guidance from an AI data scientist
          </p>
        </div>

        <UploadPanel onUploadComplete={handleUploadComplete} />

        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-center mb-8">What You'll Get</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold mb-2">Automatic EDA</h3>
              <p className="text-sm text-gray-600">
                Comprehensive exploratory data analysis with statistics, correlations, and data quality checks
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-3">📈</div>
              <h3 className="font-semibold mb-2">Smart Visualizations</h3>
              <p className="text-sm text-gray-600">
                AI-generated plots and charts tailored to your data types and analysis goals
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="font-semibold mb-2">Expert Guidance</h3>
              <p className="text-sm text-gray-600">
                Chat with an AI senior data scientist for insights, recommendations, and next steps
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
