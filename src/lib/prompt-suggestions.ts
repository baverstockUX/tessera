import { PromptSuggestion } from './types';

export const promptSuggestions: PromptSuggestion[] = [
  // Style
  { label: 'Minimal & clean', snippet: 'minimalist, clean design with generous whitespace', category: 'style' },
  { label: 'Glassmorphism', snippet: 'glassmorphism style with frosted glass effects and subtle transparency', category: 'style' },
  { label: 'Brutalist', snippet: 'brutalist web design with bold typography and raw aesthetic', category: 'style' },
  { label: 'Neumorphism', snippet: 'neumorphic design with soft shadows and extruded elements', category: 'style' },
  { label: 'Flat design', snippet: 'flat design with solid colors and no gradients or shadows', category: 'style' },
  { label: 'Material Design', snippet: 'Material Design 3 style with elevated surfaces and rounded corners', category: 'style' },

  // Layout
  { label: 'Dashboard', snippet: 'admin dashboard layout with sidebar navigation and data cards', category: 'layout' },
  { label: 'Landing page', snippet: 'marketing landing page with hero section, features grid, and CTA', category: 'layout' },
  { label: 'Card grid', snippet: 'responsive card grid layout with consistent spacing', category: 'layout' },
  { label: 'Split screen', snippet: 'split screen layout with content on one side and visual on the other', category: 'layout' },
  { label: 'Magazine', snippet: 'editorial magazine-style layout with mixed column widths', category: 'layout' },
  { label: 'Full-bleed hero', snippet: 'full-width hero image with overlaid text and scroll-down content', category: 'layout' },

  // Component
  { label: 'Pricing table', snippet: 'pricing comparison table with 3 tiers and feature checkmarks', category: 'component' },
  { label: 'User profile', snippet: 'user profile page with avatar, stats, and activity feed', category: 'component' },
  { label: 'Settings panel', snippet: 'settings panel with grouped toggle switches and form inputs', category: 'component' },
  { label: 'Chat interface', snippet: 'messaging chat interface with conversation bubbles and input bar', category: 'component' },
  { label: 'Data table', snippet: 'data table with sortable columns, filters, and pagination', category: 'component' },
  { label: 'Onboarding flow', snippet: 'multi-step onboarding wizard with progress indicator', category: 'component' },

  // Color
  { label: 'Dark mode', snippet: 'dark theme with deep navy background and vibrant accent colors', category: 'color' },
  { label: 'Warm pastels', snippet: 'warm pastel color palette with peach, cream, and soft coral tones', category: 'color' },
  { label: 'Monochrome', snippet: 'monochromatic color scheme using shades of a single hue', category: 'color' },
  { label: 'High contrast', snippet: 'high contrast black and white with a single bold accent color', category: 'color' },
  { label: 'Earth tones', snippet: 'earth-toned palette with olive, terracotta, and sand colors', category: 'color' },
  { label: 'Vibrant gradients', snippet: 'vibrant gradient backgrounds transitioning between bold colors', category: 'color' },

  // Device
  { label: 'Mobile', snippet: 'mobile phone screen (375x812) with touch-friendly tap targets', category: 'device' },
  { label: 'Tablet', snippet: 'tablet screen (768x1024) with adaptive layout', category: 'device' },
  { label: 'Desktop wide', snippet: 'widescreen desktop (1440x900) with multi-column layout', category: 'device' },
  { label: 'Desktop compact', snippet: 'compact desktop view (1280x720)', category: 'device' },
];

export const categoryLabels: Record<PromptSuggestion['category'], string> = {
  style: 'Style',
  layout: 'Layout',
  component: 'Component',
  color: 'Color Palette',
  device: 'Device / Viewport',
};

export const starterPrompts = [
  'A modern SaaS dashboard showing analytics with charts, a sidebar nav, and notification badges',
  'An e-commerce product page for a sneaker brand with image gallery, size selector, and reviews',
  'A fitness app onboarding flow with step indicators, illustrations, and a sign-up form',
  'A recipe sharing social feed with food photography cards, like buttons, and user avatars',
  'A project management board with kanban columns, task cards, and team member avatars',
];

export function buildSystemPrefix(): string {
  return 'Generate a high-fidelity static UI mockup screenshot. The image should look like a real application screenshot, with realistic placeholder content, proper typography hierarchy, consistent spacing, and polished visual details. No wireframes — this should look production-ready.';
}
