'use client';

import { useState } from 'react';
import { promptSuggestions, categoryLabels, starterPrompts } from '@/lib/prompt-suggestions';
import type { GenerationSettings, PromptSuggestion } from '@/lib/types';

interface PromptComposerProps {
  onGenerate: (prompt: string, settings: GenerationSettings) => void;
  isGenerating: boolean;
}

const aspectRatios: GenerationSettings['aspectRatio'][] = ['16:9', '4:3', '1:1', '3:4', '9:16'];

export default function PromptComposer({ onGenerate, isGenerating }: PromptComposerProps) {
  const [prompt, setPrompt] = useState('');
  const [count, setCount] = useState(4);
  const [aspectRatio, setAspectRatio] = useState<GenerationSettings['aspectRatio']>('16:9');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState<PromptSuggestion['category']>('style');

  const categories = Object.keys(categoryLabels) as PromptSuggestion['category'][];

  function appendSuggestion(snippet: string) {
    setPrompt(prev => {
      const separator = prev.trim() ? ', ' : '';
      return prev.trim() + separator + snippet;
    });
  }

  function handleSubmit() {
    if (!prompt.trim() || isGenerating) return;
    onGenerate(prompt.trim(), { count, aspectRatio });
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      {/* Prompt textarea */}
      <div className="relative">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the UI mockup you want to generate..."
          rows={4}
          className="w-full px-4 py-3 border border-border rounded-xl bg-background text-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent placeholder:text-muted-light"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit();
          }}
        />
      </div>

      {/* Starter prompts */}
      {!prompt && (
        <div className="mt-3">
          <p className="text-xs text-muted mb-2 font-medium">Try a starter prompt:</p>
          <div className="flex flex-wrap gap-2">
            {starterPrompts.map((sp, i) => (
              <button
                key={i}
                onClick={() => setPrompt(sp)}
                className="text-xs px-3 py-1.5 rounded-lg bg-accent-light text-accent hover:bg-accent/10 transition-colors text-left"
              >
                {sp.length > 60 ? sp.slice(0, 60) + '...' : sp}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Suggestion chips toggle */}
      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setShowSuggestions(!showSuggestions)}
          className="text-xs text-accent font-medium flex items-center gap-1 hover:underline"
        >
          <svg className={`w-3.5 h-3.5 transition-transform ${showSuggestions ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          Prompt helpers
        </button>
      </div>

      {/* Expandable suggestions panel */}
      {showSuggestions && (
        <div className="mt-3 border border-border rounded-xl p-4 bg-background">
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-accent text-white'
                    : 'bg-surface border border-border text-muted hover:text-foreground'
                }`}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {promptSuggestions
              .filter(s => s.category === activeCategory)
              .map((s, i) => (
                <button
                  key={i}
                  onClick={() => appendSuggestion(s.snippet)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-hover hover:border-accent-muted transition-colors"
                >
                  + {s.label}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Settings row */}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-muted">Variations:</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(n => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                  count === n
                    ? 'bg-accent text-white'
                    : 'bg-surface border border-border text-muted hover:text-foreground'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-muted">Ratio:</label>
          <div className="flex gap-1">
            {aspectRatios.map(ar => (
              <button
                key={ar}
                onClick={() => setAspectRatio(ar)}
                className={`px-2.5 h-8 rounded-lg text-xs font-medium transition-colors ${
                  aspectRatio === ar
                    ? 'bg-accent text-white'
                    : 'bg-surface border border-border text-muted hover:text-foreground'
                }`}
              >
                {ar}
              </button>
            ))}
          </div>
        </div>

        <div className="ml-auto">
          <button
            onClick={handleSubmit}
            disabled={!prompt.trim() || isGenerating}
            className="px-6 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                Generate
                <span className="text-xs opacity-70">({count})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
