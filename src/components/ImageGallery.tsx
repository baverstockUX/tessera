'use client';

import { useState } from 'react';
import type { GeneratedImage } from '@/lib/types';

interface ImageGalleryProps {
  images: GeneratedImage[];
  onToggleSelect: (id: string) => void;
  isGenerating: boolean;
  generatingCount: number;
}

export default function ImageGallery({ images, onToggleSelect, isGenerating, generatingCount }: ImageGalleryProps) {
  const [lightboxImage, setLightboxImage] = useState<GeneratedImage | null>(null);

  const selectedCount = images.filter(img => img.selected).length;

  if (images.length === 0 && !isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-accent-light flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
          </svg>
        </div>
        <p className="text-muted text-sm">Your generated mockups will appear here</p>
        <p className="text-muted-light text-xs mt-1">Write a prompt above and hit Generate</p>
      </div>
    );
  }

  return (
    <>
      {/* Selection bar */}
      {images.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted">
            <span className="font-medium text-foreground">{images.length}</span> image{images.length !== 1 ? 's' : ''} generated
            {selectedCount > 0 && (
              <span className="ml-2 text-accent font-medium">
                &middot; {selectedCount} selected
              </span>
            )}
          </p>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {images.map((img) => (
          <div
            key={img.id}
            className={`image-card relative group rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
              img.selected
                ? 'border-accent shadow-lg shadow-accent/10'
                : 'border-border hover:border-border-strong'
            }`}
          >
            {/* Selection checkbox */}
            <button
              onClick={(e) => { e.stopPropagation(); onToggleSelect(img.id); }}
              className={`absolute top-3 left-3 z-10 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                img.selected
                  ? 'bg-accent text-white shadow-md'
                  : 'bg-white/80 backdrop-blur-sm text-muted hover:text-foreground border border-border shadow-sm'
              }`}
            >
              {img.selected && (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            {/* Expand button */}
            <button
              onClick={() => setLightboxImage(img)}
              className="absolute top-3 right-3 z-10 w-7 h-7 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-border shadow-sm text-muted hover:text-foreground"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </button>

            {/* Image */}
            <img
              src={img.url}
              alt={img.prompt}
              className="w-full aspect-video object-cover"
              onClick={() => onToggleSelect(img.id)}
            />

            {/* Selected overlay */}
            {img.selected && (
              <div className="absolute inset-0 bg-accent/5 pointer-events-none" />
            )}
          </div>
        ))}

        {/* Loading placeholders */}
        {isGenerating &&
          Array.from({ length: generatingCount }).map((_, i) => (
            <div
              key={`skeleton-${i}`}
              className="rounded-xl overflow-hidden border-2 border-border aspect-video skeleton"
            />
          ))
        }
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm flex items-center gap-1"
            >
              Close
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.prompt}
              className="w-full h-full object-contain rounded-lg"
            />
            <p className="text-white/60 text-xs mt-3 text-center max-w-2xl mx-auto truncate">
              {lightboxImage.prompt}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
