// components/CompletionWidget.tsx
'use client';

import { CompletionStats } from '@/types';
import { Calendar, TrendingUp } from 'lucide-react';

interface CompletionWidgetProps {
  stats: CompletionStats;
}

export default function CompletionWidget({ stats }: CompletionWidgetProps) {
  const periods = [
    { label: 'Today', value: stats.today, color: 'bg-blue-500' },
    { label: 'Week', value: stats.week, color: 'bg-green-500' },
    { label: 'Month', value: stats.month, color: 'bg-purple-500' },
    { label: 'Year', value: stats.year, color: 'bg-orange-500' },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-gray-700" />
        <h2 className="text-lg font-semibold text-gray-900">Completion</h2>
      </div>

      <div className="space-y-5">
        {periods.map((period) => (
          <div key={period.label}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                {period.label}
              </span>
              <span className="text-sm font-bold text-gray-900">
                {period.value}%
              </span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${period.color}`}
                style={{ width: `${period.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>Track your progress over time</span>
        </div>
      </div>
    </div>
  );
}