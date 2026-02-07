export interface GeneratedImage {
  id: string;
  url: string; // base64 data URL
  prompt: string;
  timestamp: number;
  selected: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  images: GeneratedImage[];
  createdAt: number;
  updatedAt: number;
}

export interface PromptSuggestion {
  label: string;
  snippet: string;
  category: 'style' | 'layout' | 'component' | 'color' | 'device';
}

export interface GenerationSettings {
  count: number; // how many variations to generate (1-4)
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
}
