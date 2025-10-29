"use client";

import { useState } from 'react';
import Image from 'next/image';
import { PlayCircle } from 'lucide-react';

type VideoPlayerProps = {
  imageUrl: string;
  embedCode: string;
  title: string;
};

export function VideoPlayer({ imageUrl, embedCode, title }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!isPlaying) {
    return (
      <div
        className="relative aspect-video w-full cursor-pointer group overflow-hidden rounded-lg shadow-lg bg-card"
        onClick={() => setIsPlaying(true)}
        aria-label={`Play movie ${title}`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setIsPlaying(true)}
      >
        <Image
          src={imageUrl}
          alt={`Poster for ${title}`}
          fill
          className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 66vw"
        />
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center transition-colors duration-300 group-hover:bg-black/30">
          <PlayCircle className="h-20 w-20 text-white/70 drop-shadow-lg transition-all duration-300 group-hover:text-white group-hover:scale-110" />
        </div>
      </div>
    );
  }

  return (
    <div className="aspect-video w-full rounded-lg overflow-hidden shadow-lg [&_iframe]:w-full [&_iframe]:h-full bg-black">
      <div
        dangerouslySetInnerHTML={{
          __html: embedCode,
        }}
      />
    </div>
  );
}
