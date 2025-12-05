'use client';

import type { EdaSummary } from '@/lib/data/types';

interface EdaSummaryProps {
  summary: EdaSummary;
}

export function EdaSummary({ summary }: EdaSummaryProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-900">{summary.nRows.toLocaleString()}</div>
          <div className="text-sm text-blue-700">Rows</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-900">{summary.nCols}</div>
          <div className="text-sm text-green-700">Columns</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-purple-900">
            {summary.columns.filter(c => c.type === 'numeric').length}
          </div>
          <div className="text-sm text-purple-700">Numeric</div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Columns</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Type</th>
                <th className="px-4 py-2 text-right">Missing %</th>
                <th className="px-4 py-2 text-right">Unique</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {summary.columns.map((col) => (
                <tr key={col.name} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{col.name}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      col.type === 'numeric' ? 'bg-blue-100 text-blue-800' :
                      col.type === 'categorical' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {col.type}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">{col.missingPercent.toFixed(1)}%</td>
                  <td className="px-4 py-2 text-right">{col.unique.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {summary.textSummary && (
        <div>
          <h3 className="text-lg font-semibold mb-3">AI Analysis</h3>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap text-sm">
            {summary.textSummary}
          </div>
        </div>
      )}
    </div>
  );
}
