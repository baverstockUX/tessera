'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getProjects, deleteProject } from '@/lib/store';
import type { Project } from '@/lib/types';
import Toast from '@/components/Toast';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  const handleDelete = useCallback((id: string, name: string) => {
    if (!confirm(`Delete project "${name}"?`)) return;
    deleteProject(id);
    setProjects(getProjects());
    setToast({ message: `"${name}" deleted`, type: 'info' });
  }, []);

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
                className="px-3 py-1.5 text-sm font-medium rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
              >
                Generate
              </Link>
              <Link
                href="/projects"
                className="px-3 py-1.5 text-sm font-medium rounded-lg bg-accent-light text-accent"
              >
                Projects
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold mb-1">Projects</h1>
        <p className="text-muted text-sm mb-8">Your saved mockup collections.</p>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-accent-light flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
              </svg>
            </div>
            <p className="text-muted text-sm">No projects yet</p>
            <p className="text-muted-light text-xs mt-1 mb-4">Generate mockups and save your favorites to a project</p>
            <Link
              href="/"
              className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors"
            >
              Start Generating
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => (
              <div
                key={project.id}
                className="bg-surface border border-border rounded-2xl overflow-hidden hover:shadow-md transition-shadow group"
              >
                {/* Thumbnail strip */}
                <div className="h-32 bg-background flex gap-0.5 overflow-hidden">
                  {project.images.slice(0, 3).map((img, i) => (
                    <div key={img.id} className={`flex-1 ${i > 0 ? 'hidden sm:block' : ''}`}>
                      <img
                        src={img.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {project.images.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-muted-light text-xs">
                      No images
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <Link href={`/project/${project.id}`} className="font-medium text-sm hover:text-accent transition-colors block truncate">
                        {project.name}
                      </Link>
                      {project.description && (
                        <p className="text-xs text-muted mt-0.5 truncate">{project.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(project.id, project.name)}
                      className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors opacity-0 group-hover:opacity-100 ml-2 flex-shrink-0"
                      title="Delete project"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex items-center gap-3 mt-3 text-xs text-muted-light">
                    <span>{project.images.length} image{project.images.length !== 1 ? 's' : ''}</span>
                    <span>&middot;</span>
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
