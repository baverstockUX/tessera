import { NextRequest, NextResponse } from 'next/server';
import { buildSystemPrefix } from '@/lib/prompt-suggestions';

export async function POST(req: NextRequest) {
  try {
    const { prompt, apiKey, count, aspectRatio } = await req.json();

    if (!prompt || !apiKey) {
      return NextResponse.json({ error: 'Missing prompt or API key' }, { status: 400 });
    }

    const fullPrompt = `${buildSystemPrefix()}\n\n${prompt}`;
    const numVariations = Math.min(Math.max(count || 1, 1), 4);

    // Generate images in parallel
    const promises = Array.from({ length: numVariations }, () =>
      generateSingleImage(apiKey, fullPrompt, aspectRatio || '16:9')
    );

    const results = await Promise.allSettled(promises);
    const images: string[] = [];
    const errors: string[] = [];

    for (const result of results) {
      if (result.status === 'fulfilled') {
        images.push(result.value);
      } else {
        errors.push(result.reason?.message || 'Generation failed');
      }
    }

    if (images.length === 0) {
      return NextResponse.json(
        { error: errors[0] || 'All image generations failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({ images, errors: errors.length > 0 ? errors : undefined });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function generateSingleImage(
  apiKey: string,
  prompt: string,
  aspectRatio: string
): Promise<string> {
  // Use Gemini's image generation via the Imagen model through Gemini API
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          responseMimeType: 'text/plain',
        },
      }),
    }
  );

  if (!response.ok) {
    const errBody = await response.text();
    let message = `Gemini API error (${response.status})`;
    try {
      const parsed = JSON.parse(errBody);
      message = parsed.error?.message || message;
    } catch {
      // use default message
    }
    throw new Error(message);
  }

  const data = await response.json();

  // Extract image from response
  const candidates = data.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error('No candidates returned from Gemini');
  }

  const parts = candidates[0].content?.parts;
  if (!parts) {
    throw new Error('No content parts in response');
  }

  for (const part of parts) {
    if (part.inlineData) {
      const mimeType = part.inlineData.mimeType || 'image/png';
      const base64 = part.inlineData.data;
      return `data:${mimeType};base64,${base64}`;
    }
  }

  throw new Error('No image data found in Gemini response. The model may not have generated an image for this prompt.');
}
