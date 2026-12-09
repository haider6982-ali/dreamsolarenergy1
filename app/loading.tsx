import React from "react";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-solar-alabaster pt-24 pb-16 px-4 sm:px-6 lg:px-8 animate-pulse">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Hero / Header Skeleton */}
        <div className="rounded-3xl bg-white border border-solar-border p-6 sm:p-10 space-y-4">
          <div className="h-3.5 w-36 bg-solar-amber/25 rounded-full" />
          <div className="h-9 sm:h-11 w-3/4 max-w-xl bg-solar-navy/10 rounded-xl" />
          <div className="h-4 w-full max-w-2xl bg-solar-navy/5 rounded-lg" />
          <div className="h-4 w-2/3 max-w-lg bg-solar-navy/5 rounded-lg" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-40 bg-solar-navy/10 rounded-xl" />
            <div className="h-11 w-36 bg-solar-navy/5 rounded-xl" />
          </div>
        </div>

        {/* Cards Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="rounded-3xl bg-white border border-solar-border overflow-hidden p-4 space-y-4"
            >
              <div className="h-48 w-full bg-solar-navy/5 rounded-2xl" />
              <div className="space-y-2.5 px-1">
                <div className="h-3 w-20 bg-solar-amber/20 rounded-full" />
                <div className="h-5 w-4/5 bg-solar-navy/10 rounded-lg" />
                <div className="h-3.5 w-full bg-solar-navy/5 rounded" />
                <div className="h-9 w-full bg-solar-navy/10 rounded-xl mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
