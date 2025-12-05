'use client';

import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { PlotConfig } from '@/lib/data/types';

interface PlotPanelProps {
  plots: PlotConfig[];
}

export function PlotPanel({ plots }: PlotPanelProps) {
  if (plots.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No plots available yet. Ask the agent to generate visualizations!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {plots.map((plot) => (
        <div key={plot.id} className="bg-white p-4 rounded-lg border">
          <h4 className="font-semibold mb-4">{plot.title}</h4>
          <ResponsiveContainer width="100%" height={300}>
            {plot.type === 'histogram' || plot.type === 'bar' ? (
              <BarChart data={plot.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey={plot.type === 'histogram' ? 'bin' : 'category'} 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            ) : plot.type === 'scatter' ? (
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="x" name={plot.xColumn} />
                <YAxis dataKey="y" name={plot.yColumn} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={plot.data} fill="#8b5cf6" />
              </ScatterChart>
            ) : null}
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  );
}
