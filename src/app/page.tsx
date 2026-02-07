'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import PromptComposer from '@/components/PromptComposer';
import ImageGallery from '@/components/ImageGallery';
import ApiKeyModal from '@/components/ApiKeyModal';
import CreateProjectModal from '@/components/CreateProjectModal';
import Toast from '@/components/Toast';
import { getApiKey, setApiKey, createProject } from '@/lib/store';
import type { GeneratedImage, GenerationSettings } from '@/lib/types';
import Link from 'next/link';

export default function Home() {
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingCount, setGeneratingCount] = useState(0);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    const key = getApiKey();
    setApiKeyState(key);
    if (!key) setShowApiKeyModal(true);
  }, []);

  const handleSaveApiKey = useCallback((key: string) => {
    setApiKey(key);
    setApiKeyState(key);
    setShowApiKeyModal(false);
    setToast({ message: 'API key saved', type: 'success' });
  }, []);

  const handleGenerate = useCallback(async (prompt: string, settings: GenerationSettings) => {
    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    setIsGenerating(true);
    setGeneratingCount(settings.count);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          apiKey,
          count: settings.count,
          aspectRatio: settings.aspectRatio,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setToast({ message: data.error || 'Generation failed', type: 'error' });
        return;
      }

      const newImages: GeneratedImage[] = data.images.map((url: string) => ({
        id: uuidv4(),
        url,
        prompt,
        timestamp: Date.now(),
        selected: false,
      }));

      setImages(prev => [...newImages, ...prev]);

      if (data.errors?.length) {
        setToast({ message: `${data.images.length} succeeded, ${data.errors.length} failed`, type: 'info' });
      } else {
        setToast({ message: `${data.images.length} variation${data.images.length !== 1 ? 's' : ''} generated`, type: 'success' });
      }
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : 'Network error', type: 'error' });
    } finally {
      setIsGenerating(false);
      setGeneratingCount(0);
    }
  }, [apiKey]);

  const handleToggleSelect = useCallback((id: string) => {
    setImages(prev =>
      prev.map(img => (img.id === id ? { ...img, selected: !img.selected } : img))
    );
  }, []);

  const selectedImages = images.filter(img => img.selected);

  const handleSaveProject = useCallback((name: string, description: string) => {
    const project = createProject(name, description, selectedImages);
    setShowProjectModal(false);
    setImages(prev => prev.map(img => ({ ...img, selected: false })));
    setToast({ message: `Project "${project.name}" saved`, type: 'success' });
  }, [selectedImages]);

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
              <Link
                href="/"
                className="px-3 py-1.5 text-sm font-medium rounded-lg bg-accent-light text-accent"
              >
                Generate
              </Link>
              <Link
                href="/projects"
                className="px-3 py-1.5 text-sm font-medium rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
              >
                Projects
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {selectedImages.length > 0 && (
              <button
                onClick={() => setShowProjectModal(true)}
                className="px-4 py-2 bg-success text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Save to Project ({selectedImages.length})
              </button>
            )}
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
              title="API Key Settings"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-1">Mockup Variation Generator</h1>
          <p className="text-muted text-sm">
            Describe a UI design and generate multiple high-fidelity mockup variations with AI.
          </p>
        </div>

        <PromptComposer onGenerate={handleGenerate} isGenerating={isGenerating} />

        <div className="mt-8">
          <ImageGallery
            images={images}
            onToggleSelect={handleToggleSelect}
            isGenerating={isGenerating}
            generatingCount={generatingCount}
          />
        </div>
      </main>

      {/* Modals */}
      {showApiKeyModal && (
        <ApiKeyModal
          onSave={handleSaveApiKey}
          onClose={apiKey ? () => setShowApiKeyModal(false) : undefined}
          currentKey={apiKey}
        />
      )}

      {showProjectModal && (
        <CreateProjectModal
          selectedImages={selectedImages}
          onSave={handleSaveProject}
          onClose={() => setShowProjectModal(false)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
