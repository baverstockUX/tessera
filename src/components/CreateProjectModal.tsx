'use client';

import { useState } from 'react';
import type { GeneratedImage } from '@/lib/types';

interface CreateProjectModalProps {
  selectedImages: GeneratedImage[];
  onSave: (name: string, description: string) => void;
  onClose: () => void;
}

export default function CreateProjectModal({ selectedImages, onSave, onClose }: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-2xl shadow-xl p-8 w-full max-w-lg mx-4">
        <h2 className="text-xl font-semibold mb-1">Save to Project</h2>
        <p className="text-muted text-sm mb-6">
          {selectedImages.length} image{selectedImages.length !== 1 ? 's' : ''} selected
        </p>

        {/* Preview strip */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {selectedImages.map(img => (
            <img
              key={img.id}
              src={img.url}
              alt=""
              className="w-20 h-14 rounded-lg object-cover border border-border flex-shrink-0"
            />
          ))}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Dashboard Redesign v2"
              className="w-full px-4 py-2.5 border border-border rounded-xl bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this mockup collection..."
              rows={2}
              className="w-full px-4 py-2.5 border border-border rounded-xl bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-surface-hover transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => name.trim() && onSave(name.trim(), description.trim())}
            disabled={!name.trim()}
            className="flex-1 px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Project
          </button>
        </div>
      </div>
    </div>
  );
}
