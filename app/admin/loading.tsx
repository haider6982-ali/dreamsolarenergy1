import React from "react";

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="bg-white border border-solar-border rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <div className="h-3 w-32 bg-solar-amber/25 rounded-full" />
          <div className="h-7 w-64 bg-solar-navy/10 rounded-xl" />
          <div className="h-3.5 w-80 max-w-full bg-solar-navy/5 rounded" />
        </div>
        <div className="h-10 w-36 bg-solar-navy/10 rounded-xl shrink-0" />
      </div>

      {/* Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white border border-solar-border rounded-2xl p-5 space-y-3"
          >
            <div className="h-3 w-24 bg-solar-navy/10 rounded" />
            <div className="h-8 w-14 bg-solar-navy/10 rounded-lg" />
          </div>
        ))}
      </div>

      {/* Content Cards Skeleton */}
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white border border-solar-border rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-40 bg-solar-navy/10 rounded-lg" />
              <div className="h-6 w-24 bg-solar-amber/20 rounded-full" />
            </div>
            <div className="h-4 w-3/4 bg-solar-navy/5 rounded" />
            <div className="h-4 w-1/2 bg-solar-navy/5 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
