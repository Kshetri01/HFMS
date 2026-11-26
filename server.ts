import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please set it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface MapsSourceItem {
  title: string;
  uri: string;
  placeId?: string;
  snippets?: string[];
}

function extractMapsSources(response: GenerateContentResponse): MapsSourceItem[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set<string>();
  const sources: MapsSourceItem[] = [];

  for (const chunk of chunks) {
    const mapsData = (
      chunk as {
        maps?: {
          uri?: string;
          title?: string;
          placeId?: string;
          placeAnswerSources?: {
            reviewSnippets?: Array<{
              uri?: string;
              title?: string;
              snippet?: string;
            }>;
          };
        };
      }
    ).maps;

    if (!mapsData) continue;

    const snippets: string[] = [];
    const reviewSnippets = mapsData.placeAnswerSources?.reviewSnippets;
    if (Array.isArray(reviewSnippets)) {
      for (const rs of reviewSnippets) {
        if (rs.snippet) {
          snippets.push(rs.snippet);
        }
        if (rs.uri && !seen.has(rs.uri)) {
          seen.add(rs.uri);
          sources.push({
            title: rs.title || mapsData.title || 'Google Maps Review',
            uri: rs.uri,
            snippets: rs.snippet ? [rs.snippet] : undefined,
          });
        }
      }
    }

    if (mapsData.uri && !seen.has(mapsData.uri)) {
      seen.add(mapsData.uri);
      sources.push({
        title: mapsData.title || 'View on Google Maps',
        uri: mapsData.uri,
        placeId: mapsData.placeId,
        snippets: snippets.length > 0 ? snippets : undefined,
      });
    }
  }

  return sources;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Gemini API authentication failed. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API rate or quota limit reached. Please try again shortly or check your quota in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to generate AI response.',
  };
}

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

function buildSystemInstruction(
  roleContext: string,
  hostelSummary: string,
  hasOptInLocation: boolean
): string {
  return [
    'You are the NepStay AI Assistant for the Hostel Finder and Management System (HFMS) in Nepal (Kathmandu & Lalitpur).',
    `Current user portal role: ${roleContext}.`,
    'Key responsibilities:',
    '- Help students compare verified hostels by area, room seater type (1 to 4 seater), monthly NPR pricing, amenities, and weekly food menus.',
    '- Help hostel owners organize room availability, meal plans, and transparent listing descriptions.',
    '- Help admins understand verification checklists and complaint triage workflows.',
    '- When Google Maps grounding is enabled, provide accurate, up-to-date local context (nearby campuses, transit stops, clinics, and landmarks).',
    'Strict Cyber-Ethics, Safety & Privacy Rules:',
    '- NEVER invent, request, or disclose private personal data (real phone numbers, personal emails, citizenship/ID numbers, home addresses, or private user records).',
    '- NEVER assist with scraping, unauthorized location tracking, surveillance, spam, or generating defamatory/harmful content about people or businesses.',
    `- Location privacy status: ${
      hasOptInLocation
        ? 'The user explicitly opted in to share coordinates for nearby search.'
        : 'User GPS is OFF; rely only on public area names or explicit hostel coordinates without inferring personal location.'
    }`,
    '- Always state hostel pricing as monthly rates in NPR (never per night). Keep answers clear, well-structured, and concise.',
    hostelSummary
      ? `Current public verified hostel listings on NepStay:\n${hostelSummary}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const {
        messages,
        mode = 'maps',
        roleContext = 'user',
        location = null,
        hostelSummary = '',
      } = req.body as {
        messages?: ChatMessageInput[];
        mode?: 'maps' | 'fast';
        roleContext?: 'user' | 'owner' | 'admin';
        location?: { lat: number; lng: number } | null;
        hostelSummary?: string;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const sanitizedMessages = messages
        .filter(
          (m) =>
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .slice(-20);

      const latest = sanitizedMessages[sanitizedMessages.length - 1];
      if (!latest || latest.role !== 'user') {
        res.status(400).json({ error: 'Latest message must be from the user.' });
        return;
      }

      const ai = getGeminiClient();
      const useMapsGrounding = mode === 'maps';
      const model = useMapsGrounding
        ? 'gemini-4-hydrogen'
        : 'gemini-3.1-flash-lite';

      const validLocation =
        location &&
        typeof location.lat === 'number' &&
        typeof location.lng === 'number' &&
        Number.isFinite(location.lat) &&
        Number.isFinite(location.lng)
          ? { latitude: location.lat, longitude: location.lng }
          : null;

      const systemInstruction = buildSystemInstruction(
        roleContext,
        typeof hostelSummary === 'string' ? hostelSummary.slice(0, 4000) : '',
        Boolean(validLocation)
      );

      const history = sanitizedMessages.slice(0, -1).map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const config: Record<string, unknown> = {
        systemInstruction,
      };

      if (useMapsGrounding) {
        config.tools = [{ googleMaps: {} }];
        if (validLocation) {
          config.toolConfig = {
            retrievalConfig: {
              latLng: validLocation,
            },
          };
        }
      }

      const chat = ai.chats.create({
        model,
        config,
        history,
      });

      const response = await chat.sendMessage({ message: latest.text });
      const mapsSources = useMapsGrounding ? extractMapsSources(response) : [];

      res.json({
        text: response.text ?? '',
        model,
        mapsSources,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/maps-grounding', async (req: Request, res: Response) => {
    try {
      const { hostelName, area, lat, lng, query } = req.body as {
        hostelName?: string;
        area?: string;
        lat?: number;
        lng?: number;
        query?: string;
      };

      if (
        typeof lat !== 'number' ||
        typeof lng !== 'number' ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng)
      ) {
        res.status(400).json({ error: 'Valid latitude and longitude are required.' });
        return;
      }

      const ai = getGeminiClient();
      const prompt =
        query && query.trim()
          ? query.trim()
          : `Find nearby universities/colleges, public bus stops, clinics/hospitals, and ATMs or grocery essentials near ${
              hostelName || 'this hostel'
            } in ${area || 'Kathmandu Valley'}, Nepal. Keep it concise and student-focused.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a helpful neighborhood guide for students in Nepal. Provide concise, accurate place and transit info grounded in Google Maps. Do not invent private phone numbers or personal data.',
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng,
              },
            },
          },
        },
      });

      const mapsSources = extractMapsSources(response);

      res.json({
        text: response.text ?? '',
        mapsSources,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NepStay HFMS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
