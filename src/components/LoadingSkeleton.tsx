"use client";

import { Brain } from "lucide-react";

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="gradient-bg py-4 px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MindCare</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="skeleton w-32 h-4 bg-white/20"></div>
            <div className="skeleton-avatar bg-white/20"></div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="skeleton-card">
              <div className="skeleton skeleton-title"></div>
              <div className="skeleton skeleton-text w-3/4"></div>
              <div className="flex gap-3 mt-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="skeleton w-12 h-12 rounded-full"></div>
                ))}
              </div>
            </div>
            
            <div className="skeleton-card">
              <div className="skeleton skeleton-title w-1/2"></div>
              <div className="space-y-3 mt-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-16 w-full"></div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="skeleton-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="skeleton-avatar"></div>
                <div className="flex-1">
                  <div className="skeleton skeleton-text w-2/3"></div>
                  <div className="skeleton skeleton-text w-1/2"></div>
                </div>
              </div>
              <div className="skeleton h-24 w-full"></div>
            </div>

            <div className="skeleton-card">
              <div className="skeleton skeleton-title w-1/2"></div>
              <div className="space-y-2 mt-4">
                {[1, 2].map((i) => (
                  <div key={i} className="skeleton h-12 w-full"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="skeleton-card animate-fade-in-fast">
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-text w-3/4"></div>
      <div className="skeleton skeleton-text w-1/2"></div>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-14 w-full"></div>
      ))}
    </div>
  );
}

export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="skeleton h-4 w-full"></div>
        </td>
      ))}
    </tr>
  );
}
