import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  CAREER_ROLES,
  EXPERIENCE_LEVELS,
  type CareerRole,
  type ExperienceLevel,
  type UserProfile,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Use Gemini Helium for fast, reliable structured career planning text generation.
const GEMINI_MODEL = 'gemini-helium';

// Shared server-side Gemini client. The API key is never sent to the browser.
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

// Simple in-memory rate limiter per client IP (max 20 AI requests per 10 minutes).
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(req: Request, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(clientIp) || []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: `You have reached the temporary AI request limit. Please wait about ${Math.ceil(
        retryAfterSec / 60
      )} minute(s) or explore the Offline Demo mode in the meantime.`,
      code: 'RATE_LIMITED',
    });
    return;
  }
  recent.push(now);
  rateBuckets.set(clientIp, recent);
  next();
}

// Clean up stale rate-limit buckets every 15 minutes.
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateBuckets.entries()) {
    const active = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      rateBuckets.delete(ip);
    } else {
      rateBuckets.set(ip, active);
    }
  }
}, 15 * 60 * 1000).unref();

function cleanText(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function cleanStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}

function validateProfile(body: unknown): { profile?: UserProfile; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Please send valid profile details in JSON format.' };
  }
  const raw = (body as Record<string, unknown>).profile;
  if (!raw || typeof raw !== 'object') {
    return { error: 'Profile details are missing. Please fill out the profile form first.' };
  }
  const p = raw as Record<string, unknown>;

  const careerGoal = cleanText(p.careerGoal, 60) as CareerRole;
  if (!CAREER_ROLES.includes(careerGoal)) {
    return { error: 'Please choose a valid target career role from the list.' };
  }

  const experienceLevel = cleanText(p.experienceLevel, 30) as ExperienceLevel;
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
    return { error: 'Please choose Beginner, Intermediate, or Advanced as your experience level.' };
  }

  const parsedHours = Number(p.dailyHours);
  if (!Number.isFinite(parsedHours) || parsedHours < 0.5 || parsedHours > 10) {
    return { error: 'Daily study hours must be between 0.5 and 10 hours.' };
  }

  const educationLevel = cleanText(p.educationLevel, 80, 'University Student');
  const preferredLanguage = cleanText(p.preferredLanguage, 60, 'English');
  const name = cleanText(p.name, 60, '');
  const currentSkills = cleanStringArray(p.currentSkills, 25, 50);
  const programmingLanguages = cleanStringArray(p.programmingLanguages, 20, 40);

  return {
    profile: {
      name,
      educationLevel: educationLevel || 'University Student',
      currentSkills,
      programmingLanguages,
      experienceLevel,
      careerGoal,
      dailyHours: Math.round(parsedHours * 2) / 2,
      preferredLanguage: preferredLanguage || 'English',
    },
  };
}

function extractJsonText(rawText: string | undefined): string {
  if (!rawText) return '';
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function formatGeminiError(err: unknown): { status: number; message: string; code: string } {
  const errObj = err as { status?: number; message?: string; code?: string };
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;
  const msg = String(errObj?.message || '');

  if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 503,
      code: 'AI_KEY_INVALID',
      message:
        'The server Gemini API key needs to be checked in Settings > Secrets. You can continue exploring Offline Demo mode right now.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'AI_QUOTA_REACHED',
      message:
        'The AI service is temporarily busy or has hit its quota limit. Please try again in a minute, or switch to Offline Demo mode.',
    };
  }
  if (status === 404 || msg.includes('NOT_FOUND')) {
    return {
      status: 502,
      code: 'AI_MODEL_UNAVAILABLE',
      message: 'The configured AI model is temporarily unavailable. Please try again later or use Offline Demo mode.',
    };
  }
  return {
    status: 502,
    code: 'AI_SERVICE_ERROR',
    message: 'Unable to reach the Gemini AI service right now. Please try again shortly, or use Offline Demo mode.',
  };
}

async function runStructuredInteraction<T>(opts: {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  thinkingLevel?: 'minimal' | 'low' | 'medium';
}): Promise<T> {
  const client = getGeminiClient();
  if (!client) {
    const missingErr = new Error('GEMINI_API_KEY not configured');
    (missingErr as { status?: number; code?: string }).status = 503;
    (missingErr as { code?: string }).code = 'AI_NOT_CONFIGURED';
    throw missingErr;
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        input: opts.input,
        system_instruction: opts.systemInstruction,
        store: false,
        ...(opts.thinkingLevel ? { generation_config: { thinking_level: opts.thinkingLevel } } : {}),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: opts.schema,
        },
      });

      const jsonText = extractJsonText(interaction.output_text);
      if (!jsonText) {
        throw new Error('Empty response received from AI model');
      }
      return JSON.parse(jsonText) as T;
    } catch (err) {
      lastError = err;
      const errStatus = (err as { status?: number })?.status;
      // Retry once on transient network/5xx errors or JSON parse hiccups, not on 400/401/403/429.
      if (attempt === 0 && (!errStatus || errStatus >= 500)) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

const app = express();
app.set('trust proxy', 1);

// Basic security headers for every response.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.json({ limit: '64kb' }));

// Health check: reports configuration status without ever exposing secrets.
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiConfigured: Boolean(getGeminiClient()),
  });
});

// 1. AI Skill Gap Analysis
app.post('/api/analyze-skills', checkRateLimit, async (req, res) => {
  const { profile, error } = validateProfile(req.body);
  if (!profile) {
    res.status(400).json({ error, code: 'INVALID_INPUT' });
    return;
  }
  if (!getGeminiClient()) {
    res.status(503).json({
      error:
        'Live Gemini AI is not configured on this server yet. You can try the full Offline Demo mode immediately while setting up GEMINI_API_KEY in Settings > Secrets.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  const prompt = [
    `Analyze the software career readiness and skill gaps for this learner:`,
    `- Target career role: ${profile.careerGoal}`,
    `- Experience level: ${profile.experienceLevel}`,
    `- Education level: ${profile.educationLevel}`,
    `- Current technical skills: ${profile.currentSkills.length ? profile.currentSkills.join(', ') : 'None listed yet'}`,
    `- Programming languages known: ${profile.programmingLanguages.length ? profile.programmingLanguages.join(', ') : 'None listed yet'}`,
    `- Daily study time available: ${profile.dailyHours} hours/day`,
    `- Preferred explanation language: ${profile.preferredLanguage}`,
    ``,
    `Return clear, encouraging, beginner-friendly JSON analysis.`,
    `Order missingSkills from Beginner (order 1) through Intermediate to Advanced (provide 7 to 9 concrete, realistic skills).`,
    `In existingSkills, recognize 2 to 6 of their listed skills/languages (if none listed, include 1 entry encouraging their starting mindset).`,
    `Keep explanations concise, practical, and free of jargon so a student preparing for internships can immediately act on them.`,
  ].join('\n');

  const schema = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      readinessOverview: { type: 'string' },
      learnFirstSequence: {
        type: 'array',
        items: { type: 'string' },
      },
      existingSkills: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            skill: { type: 'string' },
            strength: { type: 'string', enum: ['Strong', 'Developing', 'Foundational'] },
            note: { type: 'string' },
          },
          required: ['skill', 'strength', 'note'],
        },
      },
      missingSkills: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            skill: { type: 'string' },
            priority: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
            order: { type: 'integer' },
            whyItMatters: { type: 'string' },
            estimatedHours: { type: 'integer' },
            learnFirstTip: { type: 'string' },
          },
          required: ['skill', 'priority', 'order', 'whyItMatters', 'estimatedHours', 'learnFirstTip'],
        },
      },
    },
    required: ['summary', 'readinessOverview', 'learnFirstSequence', 'existingSkills', 'missingSkills'],
  };

  try {
    const result = await runStructuredInteraction<{
      summary: string;
      readinessOverview: string;
      learnFirstSequence: string[];
      existingSkills: Array<{ skill: string; strength: 'Strong' | 'Developing' | 'Foundational'; note: string }>;
      missingSkills: Array<{
        skill: string;
        priority: 'Beginner' | 'Intermediate' | 'Advanced';
        order: number;
        whyItMatters: string;
        estimatedHours: number;
        learnFirstTip: string;
      }>;
    }>({
      systemInstruction: `You are a supportive senior software engineering mentor helping students and fresh graduates plan realistic career paths. Write in clear, simple ${profile.preferredLanguage}. Never invent fake numerical match percentages. Always return strictly valid JSON matching the requested schema.`,
      input: prompt,
      schema,
      thinkingLevel: 'low',
    });

    res.json({
      ...result,
      missingSkills: [...(result.missingSkills || [])].sort((a, b) => a.order - b.order),
      source: 'gemini-live',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[analyze-skills] Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 2. AI Personalised 12-Week Learning Roadmap
app.post('/api/generate-roadmap', checkRateLimit, async (req, res) => {
  const { profile, error } = validateProfile(req.body);
  if (!profile) {
    res.status(400).json({ error, code: 'INVALID_INPUT' });
    return;
  }
  if (!getGeminiClient()) {
    res.status(503).json({
      error:
        'Live Gemini AI is not configured on this server yet. You can explore the sample 12-week roadmap in Offline Demo mode while setting up GEMINI_API_KEY in Settings > Secrets.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  // Keep schedule realistic: 6 active study days per week + Day 7 light review/rest.
  const weeklyBudget = Math.round(profile.dailyHours * 6 * 10) / 10;
  const dailyMinutes = Math.max(30, Math.round(profile.dailyHours * 60));

  const missingSkillsFocus = cleanStringArray(
    (req.body as Record<string, unknown>)?.focusSkills,
    10,
    50
  );

  const prompt = [
    `Create a realistic 12-week software learning roadmap tailored specifically to this learner:`,
    `- Target career role: ${profile.careerGoal}`,
    `- Experience level: ${profile.experienceLevel}`,
    `- Education level: ${profile.educationLevel}`,
    `- Known skills: ${profile.currentSkills.join(', ') || 'Starting from scratch'}`,
    `- Known programming languages: ${profile.programmingLanguages.join(', ') || 'None yet'}`,
    `- Daily study time available: ${profile.dailyHours} hours (${dailyMinutes} minutes/day on active days)`,
    `- Realistic weekly hour budget (6 study days + Day 7 light recap): ${weeklyBudget} hours/week`,
    `- Preferred language: ${profile.preferredLanguage}`,
    missingSkillsFocus.length
      ? `- Key skill gaps to prioritize: ${missingSkillsFocus.join(', ')}`
      : '',
    ``,
    `Rules for realism:`,
    `1. Include ALL 12 weeks (weekNumber 1 through 12).`,
    `2. Weeks 1-3: phase "Foundation". Weeks 4-6: phase "Core Skills". Weeks 7-9: phase "Applied Projects". Weeks 10-12: phase "Interview & Portfolio".`,
    `3. Each week's targetHours must be close to ${weeklyBudget} hours (do not overload a busy student!).`,
    `4. Each week must have exactly 7 dailyTasks (dayNumber 1..7, dayLabel "Day 1".."Day 7"). Days 1-6 should stay within ${dailyMinutes} minutes each; Day 7 should be a light Review task (~30-45 minutes max).`,
    `5. Keep every title, topic, exercise, and assignment crisp, practical, and easy to read.`,
  ]
    .filter(Boolean)
    .join('\n');

  const schema = {
    type: 'object',
    properties: {
      overview: { type: 'string' },
      weeklyHourBudget: { type: 'number' },
      weeks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            weekNumber: { type: 'integer' },
            title: { type: 'string' },
            phase: {
              type: 'string',
              enum: ['Foundation', 'Core Skills', 'Applied Projects', 'Interview & Portfolio'],
            },
            weeklyGoal: { type: 'string' },
            targetHours: { type: 'number' },
            topics: { type: 'array', items: { type: 'string' } },
            skillsToDevelop: { type: 'array', items: { type: 'string' } },
            practicalExercises: { type: 'array', items: { type: 'string' } },
            smallAssignment: { type: 'string' },
            recommendedProject: { type: 'string' },
            dailyTasks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  dayNumber: { type: 'integer' },
                  dayLabel: { type: 'string' },
                  title: { type: 'string' },
                  category: {
                    type: 'string',
                    enum: ['Learn', 'Practice', 'Assignment', 'Project', 'Review'],
                  },
                  estimatedMinutes: { type: 'integer' },
                  details: { type: 'string' },
                },
                required: ['dayNumber', 'dayLabel', 'title', 'category', 'estimatedMinutes', 'details'],
              },
            },
          },
          required: [
            'weekNumber',
            'title',
            'phase',
            'weeklyGoal',
            'targetHours',
            'topics',
            'skillsToDevelop',
            'practicalExercises',
            'smallAssignment',
            'recommendedProject',
            'dailyTasks',
          ],
        },
      },
    },
    required: ['overview', 'weeklyHourBudget', 'weeks'],
  };

  try {
    const result = await runStructuredInteraction<{
      overview: string;
      weeklyHourBudget: number;
      weeks: Array<{
        weekNumber: number;
        title: string;
        phase: 'Foundation' | 'Core Skills' | 'Applied Projects' | 'Interview & Portfolio';
        weeklyGoal: string;
        targetHours: number;
        topics: string[];
        skillsToDevelop: string[];
        practicalExercises: string[];
        smallAssignment: string;
        recommendedProject: string;
        dailyTasks: Array<{
          dayNumber: number;
          dayLabel: string;
          title: string;
          category: 'Learn' | 'Practice' | 'Assignment' | 'Project' | 'Review';
          estimatedMinutes: number;
          details: string;
        }>;
      }>;
    }>({
      systemInstruction: `You are a practical software engineering curriculum designer. Always respect the learner's available daily hours so schedules never cause burnout. Write in clear, simple ${profile.preferredLanguage}. Always return strictly valid JSON matching the requested schema.`,
      input: prompt,
      schema,
      thinkingLevel: 'low',
    });

    const normalizedWeeks = (result.weeks || [])
      .slice(0, 12)
      .sort((a, b) => a.weekNumber - b.weekNumber)
      .map((week, wIdx) => {
        const wNum = wIdx + 1;
        return {
          ...week,
          weekNumber: wNum,
          dailyTasks: (week.dailyTasks || []).slice(0, 7).map((task, dIdx) => ({
            ...task,
            id: `ai-w${wNum}-d${dIdx + 1}`,
            weekNumber: wNum,
            dayNumber: dIdx + 1,
            dayLabel: task.dayLabel || `Day ${dIdx + 1}`,
            estimatedMinutes: Math.max(15, Math.min(480, Math.round(task.estimatedMinutes || dailyMinutes))),
          })),
        };
      });

    res.json({
      overview: result.overview,
      weeklyHourBudget: weeklyBudget,
      weeks: normalizedWeeks,
      source: 'gemini-live',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[generate-roadmap] Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// 3. AI Portfolio Project Recommendations
app.post('/api/recommend-projects', checkRateLimit, async (req, res) => {
  const { profile, error } = validateProfile(req.body);
  if (!profile) {
    res.status(400).json({ error, code: 'INVALID_INPUT' });
    return;
  }
  if (!getGeminiClient()) {
    res.status(503).json({
      error:
        'Live Gemini AI is not configured on this server yet. You can explore the sample portfolio projects in Offline Demo mode while setting up GEMINI_API_KEY in Settings > Secrets.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  const prompt = [
    `Recommend 4 practical, recruiter-ready portfolio projects for this learner:`,
    `- Target career role: ${profile.careerGoal}`,
    `- Experience level: ${profile.experienceLevel}`,
    `- Current skills: ${profile.currentSkills.join(', ') || 'Beginner fundamentals'}`,
    `- Languages known: ${profile.programmingLanguages.join(', ') || 'Open to beginner-friendly stack'}`,
    `- Daily study time: ${profile.dailyHours} hours/day`,
    `- Preferred language: ${profile.preferredLanguage}`,
    ``,
    `Progress the difficulty gradually (for example: 1-2 approachable projects to build confidence, then 2 stronger portfolio pieces that stand out for internships/jobs).`,
    `For each project give clear, actionable mainFeatures (4-5 items) and developmentSteps (5 ordered steps from setup to deployment).`,
  ].join('\n');

  const schema = {
    type: 'object',
    properties: {
      intro: { type: 'string' },
      projects: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            difficulty: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
            estimatedWeeks: { type: 'string' },
            technologies: { type: 'array', items: { type: 'string' } },
            whatItTeaches: { type: 'string' },
            mainFeatures: { type: 'array', items: { type: 'string' } },
            developmentSteps: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'title',
            'difficulty',
            'estimatedWeeks',
            'technologies',
            'whatItTeaches',
            'mainFeatures',
            'developmentSteps',
          ],
        },
      },
    },
    required: ['intro', 'projects'],
  };

  try {
    const result = await runStructuredInteraction<{
      intro: string;
      projects: Array<{
        title: string;
        difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
        estimatedWeeks: string;
        technologies: string[];
        whatItTeaches: string;
        mainFeatures: string[];
        developmentSteps: string[];
      }>;
    }>({
      systemInstruction: `You are a helpful software engineering mentor advising students on portfolio projects that actually impress hiring managers without being impossibly complex. Write in clear, simple ${profile.preferredLanguage}. Always return strictly valid JSON matching the schema.`,
      input: prompt,
      schema,
      thinkingLevel: 'low',
    });

    res.json({
      intro: result.intro,
      projects: (result.projects || []).slice(0, 6).map((proj, idx) => ({
        ...proj,
        id: `ai-proj-${idx + 1}`,
      })),
      source: 'gemini-live',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[recommend-projects] Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

// Handle malformed JSON gracefully
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON request body.', code: 'BAD_JSON' });
    return;
  }
  next(err);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/^(?!\/api).*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathForge AI server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PathForge AI server:', err);
  process.exit(1);
});
