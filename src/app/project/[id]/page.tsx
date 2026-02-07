'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getProject, saveProject, encodeProjectForShare } from '@/lib/store';
import type { Project } from '@/lib/types';
import Toast from '@/components/Toast';

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');

  useEffect(() => {
    const p = getProject(id);
    setProject(p);
    if (p) setNameValue(p.name);
  }, [id]);

  const handleRemoveImage = useCallback((imageId: string) => {
    if (!project) return;
    const updated = {
      ...project,
      images: project.images.filter(img => img.id !== imageId),
      updatedAt: Date.now(),
    };
    saveProject(updated);
    setProject(updated);
    setToast({ message: 'Image removed', type: 'info' });
  }, [project]);

  const handleRename = useCallback(() => {
    if (!project || !nameValue.trim()) return;
    const updated = { ...project, name: nameValue.trim(), updatedAt: Date.now() };
    saveProject(updated);
    setProject(updated);
    setEditingName(false);
  }, [project, nameValue]);

  const handleShare = useCallback(async () => {
    if (!project) return;

    // Create a shareable text summary
    const shareText = [
      `Tessera Project: ${project.name}`,
      project.description ? `\n${project.description}` : '',
      `\n${project.images.length} mockup variation${project.images.length !== 1 ? 's' : ''}`,
      `\nCreated: ${new Date(project.createdAt).toLocaleDateString()}`,
    ].join('');

    // Try native share API first (mobile + modern browsers)
    if (navigator.share) {
      try {
        // Convert base64 images to blobs for sharing
        const files: File[] = [];
        for (let i = 0; i < Math.min(project.images.length, 4); i++) {
          const img = project.images[i];
          const res = await fetch(img.url);
          const blob = await res.blob();
          files.push(new File([blob], `mockup-${i + 1}.png`, { type: 'image/png' }));
        }

        const shareData: ShareData = {
          title: project.name,
          text: shareText,
        };

        if (files.length > 0 && navigator.canShare?.({ files })) {
          shareData.files = files;
        }

        await navigator.share(shareData);
        setToast({ message: 'Shared successfully', type: 'success' });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // Fall through to clipboard
      }
    }

    // Fallback: copy a share token to clipboard
    const token = encodeProjectForShare(project);
    const shareUrl = `${window.location.origin}/project/${project.id}?share=${token}`;
    await navigator.clipboard.writeText(shareUrl);
    setToast({ message: 'Share link copied to clipboard', type: 'success' });
  }, [project]);

  const handleDownloadAll = useCallback(async () => {
    if (!project) return;
    for (let i = 0; i < project.images.length; i++) {
      const img = project.images[i];
      const link = document.createElement('a');
      link.href = img.url;
      link.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}-${i + 1}.png`;
      link.click();
    }
    setToast({ message: `${project.images.length} images downloaded`, type: 'success' });
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted text-sm">Project not found</p>
          <Link href="/projects" className="text-accent text-sm mt-2 inline-block hover:underline">
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Tessera
            </Link>
            <nav className="hidden sm:flex items-center gap-1">
              <Link href="/" className="px-3 py-1.5 text-sm font-medium rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors">
                Generate
              </Link>
              <Link href="/projects" className="px-3 py-1.5 text-sm font-medium rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors">
                Projects
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadAll}
              className="px-3 py-2 text-sm font-medium rounded-xl border border-border hover:bg-surface-hover transition-colors flex items-center gap-2 text-muted hover:text-foreground"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Download All
            </button>
            <button
              onClick={handleShare}
              className="px-3 py-2 bg-accent text-white text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
              </svg>
              Share
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Project title */}
        <div className="mb-8">
          <Link href="/projects" className="text-xs text-muted hover:text-accent transition-colors mb-3 inline-flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            All Projects
          </Link>

          {editingName ? (
            <div className="flex items-center gap-2 mt-2">
              <input
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                className="text-2xl font-semibold bg-transparent border-b-2 border-accent focus:outline-none"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') setEditingName(false);
                }}
                onBlur={handleRename}
              />
            </div>
          ) : (
            <h1
              className="text-2xl font-semibold mt-2 cursor-pointer hover:text-accent transition-colors inline-block"
              onClick={() => setEditingName(true)}
              title="Click to rename"
            >
              {project.name}
            </h1>
          )}

          {project.description && (
            <p className="text-muted text-sm mt-1">{project.description}</p>
          )}
          <p className="text-xs text-muted-light mt-2">
            {project.images.length} image{project.images.length !== 1 ? 's' : ''} &middot; Created {new Date(project.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Image grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {project.images.map((img, idx) => (
            <div
              key={img.id}
              className="relative group rounded-xl overflow-hidden border border-border hover:shadow-md transition-shadow"
            >
              <img
                src={img.url}
                alt={img.prompt}
                className="w-full aspect-video object-cover cursor-pointer"
                onClick={() => setLightboxIdx(idx)}
              />
              {/* Remove button */}
              <button
                onClick={() => handleRemoveImage(img.id)}
                className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-border shadow-sm text-muted hover:text-danger"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              {/* Download single */}
              <a
                href={img.url}
                download={`${project.name.replace(/\s+/g, '-').toLowerCase()}-${idx + 1}.png`}
                className="absolute top-3 left-3 w-7 h-7 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-border shadow-sm text-muted hover:text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </main>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full" onClick={e => e.stopPropagation()}>
            <div className="absolute -top-10 right-0 flex items-center gap-4">
              <span className="text-white/50 text-sm">
                {lightboxIdx + 1} / {project.images.length}
              </span>
              <button
                onClick={() => setLightboxIdx(null)}
                className="text-white/70 hover:text-white text-sm flex items-center gap-1"
              >
                Close
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Nav arrows */}
            {lightboxIdx > 0 && (
              <button
                onClick={() => setLightboxIdx(lightboxIdx - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
            )}
            {lightboxIdx < project.images.length - 1 && (
              <button
                onClick={() => setLightboxIdx(lightboxIdx + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            )}

            <img
              src={project.images[lightboxIdx].url}
              alt={project.images[lightboxIdx].prompt}
              className="w-full h-full object-contain rounded-lg"
            />
            <p className="text-white/60 text-xs mt-3 text-center max-w-2xl mx-auto truncate">
              {project.images[lightboxIdx].prompt}
            </p>
          </div>
        </div>
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
