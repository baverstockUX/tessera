'use client';

import { useState } from 'react';

interface ApiKeyModalProps {
  onSave: (key: string) => void;
  onClose?: () => void;
  currentKey?: string | null;
}

export default function ApiKeyModal({ onSave, onClose, currentKey }: ApiKeyModalProps) {
  const [key, setKey] = useState(currentKey || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-2xl shadow-xl p-8 w-full max-w-md mx-4">
        <h2 className="text-xl font-semibold mb-2">Google Gemini API Key</h2>
        <p className="text-muted text-sm mb-6">
          Your key is stored locally in your browser and sent only to Google&apos;s API.
          You can get a key from{' '}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            Google AI Studio
          </a>.
        </p>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="AIzaSy..."
          className="w-full px-4 py-3 border border-border rounded-xl bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && key.trim()) onSave(key.trim());
          }}
        />
        <div className="flex gap-3 mt-6">
          {onClose && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-surface-hover transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            onClick={() => key.trim() && onSave(key.trim())}
            disabled={!key.trim()}
            className="flex-1 px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Key
          </button>
        </div>
      </div>
    </div>
  );
}
