import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface QuizGenerationBody {
  topic?: string;
  questionCount?: number;
  difficulty?: string;
}

app.post('/api/quiz/generate', async (req, res) => {
  try {
    const { topic, questionCount, difficulty } = (req.body || {}) as QuizGenerationBody;
    const cleanTopic = typeof topic === 'string' ? topic.trim().slice(0, 120) : '';
    const count = questionCount === 10 ? 10 : questionCount === 5 ? 5 : 0;
    const validDifficulty =
      difficulty === 'Easy' || difficulty === 'Medium' || difficulty === 'Hard' ? difficulty : '';

    if (cleanTopic.length < 2 || !count || !validDifficulty) {
      res.status(400).json({
        error: 'Invalid quiz parameters. Provide a topic (2-120 chars), questionCount (5 or 10), and difficulty (Easy, Medium, Hard).',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Server Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const prompt = `Generate a high-quality multiple-choice quiz on the topic "${cleanTopic}".
Requirements:
- Exactly ${count} unique, well-crafted questions.
- Difficulty level: ${validDifficulty}.
- Each question must have exactly 4 distinct answer choices.
- Only one option is strictly correct, and correctIndex must be the 0-based index (0, 1, 2, or 3) of that exact correct answer in the options array.
- Include a concise 1-2 sentence educational explanation for why the correct answer is right.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert educator and assessment designer. Generate accurate, engaging, unambiguous multiple-choice questions strictly adhering to the JSON schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: 'The clear question prompt.' },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactly 4 distinct answer options.',
                  },
                  correctIndex: {
                    type: Type.INTEGER,
                    description: '0-based index (0 to 3) of the correct option.',
                  },
                  explanation: {
                    type: Type.STRING,
                    description: 'Short explanation of the correct answer.',
                  },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      questions?: Array<{
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
      }>;
    };

    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const normalized = rawQuestions.slice(0, count).map((q, idx) => {
      const opts = Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).slice(0, 4) : [];
      while (opts.length < 4) {
        opts.push(`Option ${opts.length + 1}`);
      }
      const correctIdx =
        typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
          ? Math.floor(q.correctIndex)
          : 0;
      return {
        id: `q_${Date.now()}_${idx + 1}`,
        question: String(q.question || `Question ${idx + 1}`).trim(),
        options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
        correctIndex: correctIdx,
        explanation: String(q.explanation || 'Review the core concept behind this question.').trim(),
      };
    });

    if (normalized.length === 0) {
      res.status(502).json({ error: 'Failed to generate valid quiz questions. Please retry.' });
      return;
    }

    res.json({
      id: `quiz_${Date.now()}`,
      topic: cleanTopic,
      difficulty: validDifficulty,
      questionCount: count,
      questions: normalized,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected server error while generating quiz.';
    console.error('Quiz generation error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Quiz Assistant server running on http://localhost:${PORT}`);
  });
}

startServer();
