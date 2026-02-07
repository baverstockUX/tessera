import { GeneratedImage, Project } from './types';
import { v4 as uuidv4 } from 'uuid';

const PROJECTS_KEY = 'tessera_projects';
const API_KEY_KEY = 'tessera_gemini_api_key';

// API Key management
export function getApiKey(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(API_KEY_KEY);
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_KEY, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(API_KEY_KEY);
}

// Project management
export function getProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(PROJECTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveProject(project: Project): void {
  const projects = getProjects();
  const idx = projects.findIndex(p => p.id === project.id);
  if (idx >= 0) {
    projects[idx] = project;
  } else {
    projects.unshift(project);
  }
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function getProject(id: string): Project | null {
  return getProjects().find(p => p.id === id) || null;
}

export function createProject(name: string, description: string, images: GeneratedImage[]): Project {
  const project: Project = {
    id: uuidv4(),
    name,
    description,
    images: images.map(img => ({ ...img, selected: true })),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  saveProject(project);
  return project;
}

// Share: encode project as a compressed URL-safe payload
export function encodeProjectForShare(project: Project): string {
  // For sharing, we create a JSON summary without full image data
  // (images are too large for URLs). Instead we store metadata.
  const shareable = {
    id: project.id,
    name: project.name,
    description: project.description,
    imageCount: project.images.length,
    createdAt: project.createdAt,
  };
  return btoa(JSON.stringify(shareable));
}
