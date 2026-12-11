import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

let ttsAiClient: GoogleGenAI | null = null;
function getTtsAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }
  if (!ttsAiClient) {
    ttsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

app.post('/api/story-lounge', async (req, res) => {
  try {
    const { topic, practiceWords } = req.body as {
      topic?: unknown;
      practiceWords?: unknown;
    };
    const chosenTopic =
      typeof topic === 'string' && topic.trim().length > 0
        ? topic.trim()
        : 'a nature walk, wildlife discovery, or cosy weekend adventure';

    const focusWords = Array.isArray(practiceWords)
      ? practiceWords
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .map((w) => w.trim().toLowerCase())
          .slice(0, 5)
      : [];

    const wordsInstruction =
      focusWords.length > 0
        ? ` Naturally weave at least 3 of her current Structured Literacy spelling words into the passage: ${focusWords.join(', ')}.`
        : '';

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Write a warm, engaging, realistic age-appropriate short reading passage for an 8-year-old girl about ${chosenTopic}.${wordsInstruction} Split it into 4 alternating turns for Paired Reading: Turn 1 (parent: 2 vivid sentences), Turn 2 (child: 1 short, high-confidence decodable sentence under 9 words), Turn 3 (parent: 2 engaging sentences), Turn 4 (child: 1 short, satisfying ending sentence under 10 words). Also include 1 clear multiple-choice comprehension question ("comprehension") with 3 short options.`,
      config: {
        systemInstruction:
          'You write warm, intelligent, Barrington Stoke style short reading passages matching an 8-year-old girl’s maturity and curiosity, with rich vocabulary for parent turns and short, clear, decodable sentences for child turns. Use British English spelling.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'A clear short story title' },
            topic: { type: Type.STRING, description: 'Short 1-2 word topic tag' },
            turns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING, description: 'Either "parent" or "child"' },
                  text: { type: Type.STRING, description: 'The passage text for this turn' },
                },
              },
            },
            comprehension: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING, description: 'A comprehension question about the passage' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Exactly 3 short answer choices',
                },
                answerIndex: { type: Type.INTEGER, description: '0, 1, or 2 index of the correct option' },
                celebration: { type: Type.STRING, description: 'Warm encouraging confirmation sentence' },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      title?: string;
      topic?: string;
      turns?: Array<{ role?: string; text?: string }>;
      comprehension?: {
        prompt?: string;
        options?: string[];
        answerIndex?: number;
        celebration?: string;
      };
    };

    if (!parsed.title || !Array.isArray(parsed.turns) || parsed.turns.length < 2) {
      res.status(502).json({ error: 'Could not create a reading passage right now. Please try again.' });
      return;
    }

    const cleanTurns = parsed.turns.map((t, idx) => ({
      role: t.role === 'child' || idx % 2 === 1 ? 'child' : 'parent',
      text: String(t.text ?? '').trim(),
    }));

    const validComp =
      parsed.comprehension &&
      typeof parsed.comprehension.prompt === 'string' &&
      Array.isArray(parsed.comprehension.options) &&
      parsed.comprehension.options.length === 3
        ? {
            prompt: parsed.comprehension.prompt,
            options: [
              String(parsed.comprehension.options[0]),
              String(parsed.comprehension.options[1]),
              String(parsed.comprehension.options[2]),
            ] as [string, string, string],
            answerIndex:
              typeof parsed.comprehension.answerIndex === 'number' &&
              parsed.comprehension.answerIndex >= 0 &&
              parsed.comprehension.answerIndex <= 2
                ? parsed.comprehension.answerIndex
                : 0,
            celebration:
              typeof parsed.comprehension.celebration === 'string' &&
              parsed.comprehension.celebration.trim()
                ? parsed.comprehension.celebration.trim()
                : 'Great reading and listening!',
          }
        : {
            prompt: 'Which detail was in this passage?',
            options: ['Careful observation', 'Outer space', 'A pirate ship'] as [string, string, string],
            answerIndex: 0,
            celebration: 'Great reading!',
          };

    res.json({
      id: `passage-${Date.now()}`,
      title: parsed.title,
      topic: parsed.topic || 'Reading',
      patternTag: 'Custom',
      focusWords,
      turns: cleanTurns,
      comprehension: validComp,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    console.error('Reading passage generation error:', message);
    res.status(500).json({ error: 'Could not generate a new passage right now. Enjoy our 6 built-in passages above!' });
  }
});

const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE_ITEMS = 120;

app.post('/api/tts', async (req, res) => {
  try {
    const { text, voiceName, pace } = req.body as {
      text?: unknown;
      voiceName?: unknown;
      pace?: unknown;
    };

    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text to speak is required.' });
      return;
    }

    const cleanText = text.trim().slice(0, 600);
    const chosenVoice = voiceName === 'Zephyr' ? 'Zephyr' : 'Kore';
    const isSlowWord = pace === 'slow' || cleanText.split(/\s+/).length <= 2;
    const cacheKey = `${chosenVoice}:${isSlowWord ? 'slow' : 'gentle'}:${cleanText.toLowerCase()}`;

    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav' });
      return;
    }

    const spokenText = /[.!?]$/.test(cleanText) ? cleanText : `${cleanText}.`;
    const stylePrompt = isSlowWord
      ? 'Soft, warm, gentle, encouraging British female primary school teacher speaking very slowly and clearly for an 8-year-old child.'
      : 'Soft, warm, gentle, unhurried, encouraging British female storyteller speaking kindly and clearly to an 8-year-old child.';

    const ai = getTtsAiClient();
    let base64Audio: string | undefined;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: spokenText,
                  speechMetadata: {
                    style: stylePrompt,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: chosenVoice },
              },
            },
          },
        });
        base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) break;
      } catch (innerErr) {
        const msg = innerErr instanceof Error ? innerErr.message : String(innerErr);
        console.warn(`TTS attempt ${attempt + 1} failed for "${cleanText}":`, msg);
      }
    }

    if (!base64Audio) {
      res.status(200).json({ fallback: true });
      return;
    }

    if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, base64Audio);

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown TTS error.';
    console.error('TTS error:', message);
    res.status(200).json({ fallback: true });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BrightPath Literacy server listening on http://localhost:${PORT}`);
  });
}

startServer();
