'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { EdaSummary } from '@/components/eda-summary';
import { PlotPanel } from '@/components/plot-panel';
import { ChatPanel } from '@/components/chat-panel';
import type { EdaSummary as EdaSummaryType } from '@/lib/data/types';

export default function DatasetPage() {
  const params = useParams();
  const datasetId = params.id as string;
  
  const [dataset, setDataset] = useState<any>(null);
  const [eda, setEda] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDataset = async () => {
      try {
        const response = await fetch(`/api/datasets/${datasetId}`);
        if (!response.ok) throw new Error('Failed to fetch dataset');
        
        const data = await response.json();
        setDataset(data.dataset);
        setEda(data.eda);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dataset');
      } finally {
        setLoading(false);
      }
    };

    fetchDataset();
    const interval = setInterval(() => {
      if (dataset?.status === 'processing') {
        fetchDataset();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [datasetId, dataset?.status]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dataset...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl font-semibold mb-2">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (dataset?.status === 'processing') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold mb-2">Running EDA...</p>
          <p className="text-gray-600">Analyzing your dataset. This may take a minute.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">{dataset?.name}</h1>
          <p className="text-sm text-gray-600">
            {dataset?.rows?.toLocaleString()} rows × {dataset?.columns} columns
          </p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Dataset Overview</h2>
              {eda?.summary && <EdaSummary summary={eda.summary as EdaSummaryType} />}
            </div>

            {eda?.plots && eda.plots.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Visualizations</h2>
                <PlotPanel plots={eda.plots} />
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow h-[calc(100vh-12rem)] flex flex-col">
            <div className="p-4 border-b">
              <h2 className="text-xl font-semibold">Chat with DS Copilot</h2>
            </div>
            <div className="flex-1 overflow-hidden">
              <ChatPanel datasetId={datasetId} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
