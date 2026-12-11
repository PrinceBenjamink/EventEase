import React from 'react';

export const LoadingSkeleton = ({ count = 3, type = 'card' }) => {
  if (type === 'table') {
    return (
      <div className="space-y-3 animate-pulse bg-white p-4 rounded-xl border border-slate-200">
        <div className="h-6 bg-slate-200 rounded w-1/4"></div>
        <div className="h-4 bg-slate-100 rounded w-full"></div>
        <div className="h-4 bg-slate-100 rounded w-full"></div>
        <div className="h-4 bg-slate-100 rounded w-3/4"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-subtle p-4"
        >
          <div className="h-40 bg-slate-200 rounded-lg mb-4"></div>
          <div className="h-5 bg-slate-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-slate-100 rounded w-1/2 mb-4"></div>
          <div className="flex gap-2">
            <div className="h-8 bg-slate-100 rounded w-1/3"></div>
            <div className="h-8 bg-slate-100 rounded w-1/3"></div>
          </div>
        </div>
      ))}
    </div>
  );
};
