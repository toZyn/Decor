import express from 'express';
import multer from 'multer';
import Groq from 'groq-sdk';
import { APP_NAME, MODEL, PORT, SYSTEM_PROMPT, MAX_IMAGES } from './settings.js';
import { normalizeImageInputs, parseModerationOutput } from './lib/parseModerationOutput.js';

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const maybeMultipart = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    return upload.any()(req, res, next);
  }
  return next();
};

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: APP_NAME });
});

app.post('/detect', maybeMultipart, async (req, res) => {
  try {
    const text = String(req.body?.text ?? req.body?.content ?? '').trim();
    const images = normalizeImageInputs(req.body, req.files || []).slice(0, MAX_IMAGES);

    if (!text && images.length === 0) {
      return res.status(400).json({
        error: 'Send text, one image URL, or an image file.',
      });
    }

    const userContent = [];
    if (text) userContent.push({ type: 'text', text });
    for (const imageUrl of images) {
      userContent.push({
        type: 'image_url',
        image_url: { url: imageUrl },
      });
    }

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: userContent,
        },
      ],
      temperature: 0.6,
      max_completion_tokens: 2048,
      top_p: 0.95,
    });

    const raw = completion.choices?.[0]?.message?.content ?? '';
    const parsed = parseModerationOutput(raw);

    res.json({
      category: parsed.category,
      percentage: parsed.percentage,
      comment: parsed.comment,
    });
  } catch (error) {
    const status = error?.status || 500;
    res.status(status).json({
      error: 'Failed to classify content.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`${APP_NAME} running on port ${PORT}`);
});
