import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/generate-notes', async (req, res) => {
    try {
      const { courseTitle, topic, sectionTitle, language, level, sources, clos } = req.body ?? {};
      const ai = getGeminiClient();

      const langLabel = language === 'BM' ? 'Bahasa Melayu (with standard English engineering terms where appropriate)' : 'English';
      const prompt = `You are an engineering lecturer co-pilot for UniKL BMI (Malaysia).
Generate concise, technically rigorous lecture material blocks for:
- Course: ${courseTitle || 'Circuit Theory'}
- Week/Topic: ${topic || 'Week 3: Thevenin & Norton'}
- Section: ${sectionTitle || '2 Theory'}
- Level: ${level || 'Diploma'}
- Language: ${langLabel}
- Aligned CLOs: ${(clos || ['CLO2', 'CLO3']).join(', ')}
- Grounded Sources: ${(sources || ['Ch3_Thevenin.pdf']).join(', ')}

Return 2 structured blocks: one prose/heading block and one LaTeX equation or SI practical callout block using Malaysian 230V/50Hz or standard SI electrical engineering units.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a UniKL BMI engineering academic co-pilot. Output accurate electrical engineering notes grounded in standard circuit theory.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              blocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, description: 'One of: heading, equation, callout' },
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                    equation: { type: Type.STRING },
                  },
                  required: ['type', 'title', 'body'],
                },
              },
            },
            required: ['blocks'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({ blocks: parsed.blocks || [] });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate notes with Gemini.';
      console.error('AI generate-notes error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/generate-examples', async (req, res) => {
    try {
      const { courseTitle, topic, language, level, sources } = req.body ?? {};
      const ai = getGeminiClient();
      const langLabel = language === 'BM' ? 'Bahasa Melayu' : 'English';

      const prompt = `Generate 3 concise worked engineering examples for:
- Course: ${courseTitle || 'Circuit Theory'}
- Topic: ${topic || 'Week 3: Thevenin & Norton'}
- Level: ${level || 'Diploma'}
- Language: ${langLabel}
- Grounded Sources: ${(sources || ['Ch3_Thevenin.pdf']).join(', ')}

Each example must use realistic SI units (kΩ, mA, V, 230 V / 50 Hz where relevant), show step-by-step calculation summary, and state the final numerical answer clearly.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a UniKL BMI engineering lecturer assistant. Provide 3 clear worked examples with accurate numerical values.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    body: { type: Type.STRING },
                    equation: { type: Type.STRING },
                  },
                  required: ['title', 'body'],
                },
              },
            },
            required: ['examples'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({ examples: parsed.examples || [] });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate examples with Gemini.';
      console.error('AI generate-examples error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/generate-questions', async (req, res) => {
    try {
      const { courseTitle, topic, count, language, clos } = req.body ?? {};
      const ai = getGeminiClient();
      const qCount = Math.min(Math.max(Number(count) || 1, 1), 5);
      const langLabel = language === 'BM' ? 'Bahasa Melayu' : 'English';

      const prompt = `Generate ${qCount} engineering assessment question(s) for UniKL BMI:
- Course: ${courseTitle || 'Circuit Theory'}
- Topic: ${topic || 'Week 3: Thevenin & Norton'}
- Language: ${langLabel}
- Target CLOs: ${(clos || ['CLO2', 'CLO3']).join(', ')}

Mix MCQ and NUM (numeric calculation) types. For MCQ include 4 options (A, B, C, D) and correctOptionIndex (0-3). For NUM include correctAnswer (numeric), unit (e.g. kΩ, V, mA), and tolerancePercent.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an engineering assessment designer for UniKL BMI OBE quizzes. Output accurate, unambiguous engineering questions aligned to Bloom taxonomy and CLOs.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, description: 'MCQ or NUM' },
                    bloom: { type: Type.STRING, description: 'Remember, Understand, Apply, or Analyze' },
                    difficulty: { type: Type.STRING, description: 'Easy, Med, or Hard' },
                    clo: { type: Type.STRING, description: 'e.g. CLO2 or CLO3' },
                    marks: { type: Type.INTEGER },
                    category: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctOptionIndex: { type: Type.INTEGER },
                    correctAnswer: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    toleranceNote: { type: Type.STRING },
                  },
                  required: ['type', 'bloom', 'difficulty', 'clo', 'marks', 'category', 'prompt'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({ questions: parsed.questions || [] });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate questions with Gemini.';
      console.error('AI generate-questions error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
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
    console.log(`TeachStudio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
