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
    const { squishies, practiceWords } = req.body as {
      squishies?: unknown;
      practiceWords?: unknown;
    };
    const names = Array.isArray(squishies)
      ? squishies.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 3)
      : ['Zoey', 'Derpy Tiger'];
    const starring = names.length > 0 ? names : ['Zoey', 'Derpy Tiger'];

    const focusWords = Array.isArray(practiceWords)
      ? practiceWords
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .map((w) => w.trim().toLowerCase())
          .slice(0, 5)
      : [];

    const wordsInstruction =
      focusWords.length > 0
        ? ` Naturally weave at least 3 of her current spelling words into the story: ${focusWords.join(', ')}.`
        : '';

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Write a hilarious, warm, age-appropriate K-Pop Demon Hunters concert adventure story for an 8-year-old girl starring ${starring.join(' and ')} protecting the Golden Honmoon with music and friendship.${wordsInstruction} Split it into 4 alternating turns for Paired Reading: Turn 1 (parent: 2 engaging sentences), Turn 2 (child: 1 short, high-confidence sentence under 9 words), Turn 3 (parent: 2 funny sentences), Turn 4 (child: 1 short, satisfying ending sentence under 10 words). Also include 1 fun multiple-choice comprehension question ("sparkQuestion") with 3 short options.`,
      config: {
        systemInstruction:
          'You write joyful, kid-friendly, Barrington Stoke style K-Pop Demon Hunters stories matching an 8-year-old girl’s intellect and humour, with vivid vocabulary for parent turns and short, clear, decodable sentences for child turns. Keep everything light, funny, and non-scary. Use British English spelling.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'A fun short story title' },
            turns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  role: { type: Type.STRING, description: 'Either "parent" or "child"' },
                  text: { type: Type.STRING, description: 'The story text for this turn' },
                },
              },
            },
            sparkQuestion: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING, description: 'A fun comprehension question about the story' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Exactly 3 short answer choices',
                },
                answerIndex: { type: Type.INTEGER, description: '0, 1, or 2 index of the correct option' },
                celebration: { type: Type.STRING, description: 'Warm encouraging celebration sentence' },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      title?: string;
      turns?: Array<{ role?: string; text?: string }>;
      sparkQuestion?: {
        prompt?: string;
        options?: string[];
        answerIndex?: number;
        celebration?: string;
      };
    };

    if (!parsed.title || !Array.isArray(parsed.turns) || parsed.turns.length < 2) {
      res.status(502).json({ error: 'Could not create a story right now. Please try again.' });
      return;
    }

    const cleanTurns = parsed.turns.map((t, idx) => ({
      role: t.role === 'child' || idx % 2 === 1 ? 'child' : 'parent',
      text: String(t.text ?? '').trim(),
    }));

    const validSpark =
      parsed.sparkQuestion &&
      typeof parsed.sparkQuestion.prompt === 'string' &&
      Array.isArray(parsed.sparkQuestion.options) &&
      parsed.sparkQuestion.options.length === 3
        ? {
            prompt: parsed.sparkQuestion.prompt,
            options: [
              String(parsed.sparkQuestion.options[0]),
              String(parsed.sparkQuestion.options[1]),
              String(parsed.sparkQuestion.options[2]),
            ] as [string, string, string],
            answerIndex:
              typeof parsed.sparkQuestion.answerIndex === 'number' &&
              parsed.sparkQuestion.answerIndex >= 0 &&
              parsed.sparkQuestion.answerIndex <= 2
                ? parsed.sparkQuestion.answerIndex
                : 0,
            celebration:
              typeof parsed.sparkQuestion.celebration === 'string' &&
              parsed.sparkQuestion.celebration.trim()
                ? parsed.sparkQuestion.celebration.trim()
                : 'Brilliant listening and reading!',
          }
        : undefined;

    res.json({
      id: `lounge-${Date.now()}`,
      title: parsed.title,
      starring,
      focusWords,
      turns: cleanTurns,
      sparkQuestion: validSpark,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    console.error('Story lounge generation error:', message);
    res.status(500).json({ error: 'Our story helper needed a quick backstage breather! Tap Try Again.' });
  }
});

app.post('/api/story', async (req, res) => {
  try {
    const { squishyName, squishyTrait, words } = req.body as {
      squishyName?: unknown;
      squishyTrait?: unknown;
      words?: unknown;
    };

    if (typeof squishyName !== 'string' || !squishyName.trim()) {
      res.status(400).json({ error: 'A character name is required.' });
      return;
    }

    if (
      !Array.isArray(words) ||
      words.length < 3 ||
      words.length > 5 ||
      words.some((w) => typeof w !== 'string' || !w.trim())
    ) {
      res.status(400).json({ error: 'Between 3 and 5 spelling words are required.' });
      return;
    }

    const cleanWords = words.map((w) => w.trim().toLowerCase());
    const traitNote = typeof squishyTrait === 'string' && squishyTrait.trim() ? squishyTrait.trim() : 'cheerful and musical';

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Write a silly, cheerful 3-sentence K-Pop Demon Hunters story for an 8-year-old girl starring "${squishyName.trim()}" (${traitNote}). You MUST include every single one of these exact spelling words naturally in the story: ${cleanWords.join(', ')}.`,
      config: {
        systemInstruction:
          'You are a warm, playful children’s storyteller writing for an 8-year-old with dyslexia. Write exactly 3 short, easy-to-read, joyful, non-scary sentences. Use British English spelling where natural. Do not use markdown, bullet points, or bold formatting—return plain story text only.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const storyText = (response.text ?? '').trim();
    if (!storyText) {
      res.status(502).json({ error: 'Could not generate a story right now. Please try again.' });
      return;
    }

    res.json({ story: storyText });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error generating story.';
    console.error('Story generation error:', message);
    res.status(500).json({
      error: message.includes('GEMINI_API_KEY')
        ? 'Gemini API key is missing in Secrets.'
        : 'Oops! Our story mic needed a quick tune-up. Tap Try Again!',
    });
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
    console.log(`Honmoon Spell server listening on http://localhost:${PORT}`);
  });
}

startServer();
