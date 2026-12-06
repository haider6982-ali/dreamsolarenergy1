"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface ProjectVideoPlayerProps {
  videoUrl: string;
  posterUrl: string;
  title: string;
}

export default function ProjectVideoPlayer({
  videoUrl,
  posterUrl,
  title,
}: ProjectVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden bg-solar-deep">
      {isPlaying ? (
        <video
          src={videoUrl}
          poster={posterUrl}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="w-full h-full object-contain bg-black"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          className="group relative w-full h-full block text-left cursor-pointer"
          aria-label={`Play walkthrough video for ${title}`}
        >
          <Image
            src={posterUrl}
            alt={`${title} walkthrough thumbnail`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 1024px) 100vw, 700px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-solar-deep/80 via-solar-deep/25 to-solar-deep/10 group-hover:via-solar-deep/35 transition-colors" />

          {/* Centered Amber Play Trigger */}
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-solar-amber text-solar-deep flex items-center justify-center shadow-[0_12px_35px_rgba(245,158,11,0.45)] ring-4 ring-white/25 group-hover:scale-110 transition-transform duration-200">
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current translate-x-0.5" />
            </span>
          </span>

          {/* Clean Bottom Caption */}
          <span className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide bg-solar-deep/75 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
              <span className="w-2 h-2 rounded-full bg-solar-amber animate-pulse" />
              <span>Watch Site Walkthrough</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
