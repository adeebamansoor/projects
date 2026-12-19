import type {
  LearningRoadmap,
  ProjectRecommendations,
  SkillGapAnalysis,
  UserProfile,
} from '../types';

const REQUEST_TIMEOUT_MS = 45000;

export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiRequestError(
      'You appear to be offline. Switch to Offline Demo Mode to explore realistic sample plans and keep tracking your progress.',
      0,
      'OFFLINE'
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiRequestError(
        'The AI request took too long to respond. Please try again, or switch to Offline Demo Mode to continue right away.',
        504,
        'TIMEOUT'
      );
    }
    throw new ApiRequestError(
      'Network error: Could not reach the PathForge AI server. Please check your connection or switch to Offline Demo Mode.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    // leave empty and fall back to friendly error below
  }

  if (!response.ok) {
    const fallbackByStatus =
      response.status === 429
        ? 'You hit the temporary AI request limit. Please wait a moment, or switch to Offline Demo Mode.'
        : response.status === 503
        ? 'Live Gemini AI is currently unavailable or not configured. Switch to Offline Demo Mode to explore all features.'
        : 'The AI service returned an unexpected error. Please try again or switch to Offline Demo Mode.';

    const msg = typeof data.error === 'string' && data.error.trim() ? data.error : fallbackByStatus;
    const code = typeof data.code === 'string' ? data.code : 'REQUEST_FAILED';
    throw new ApiRequestError(msg, response.status, code);
  }

  return data as T;
}

export async function checkServerHealth(): Promise<{ status: string; aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { status: 'error', aiConfigured: false };
    return (await res.json()) as { status: string; aiConfigured: boolean };
  } catch {
    return { status: 'offline', aiConfigured: false };
  }
}

export function requestSkillGapAnalysis(profile: UserProfile): Promise<SkillGapAnalysis> {
  return postJson<SkillGapAnalysis>('/api/analyze-skills', { profile });
}

export function requestLearningRoadmap(
  profile: UserProfile,
  focusSkills: string[] = []
): Promise<LearningRoadmap> {
  return postJson<LearningRoadmap>('/api/generate-roadmap', { profile, focusSkills });
}

export function requestProjectRecommendations(
  profile: UserProfile
): Promise<ProjectRecommendations> {
  return postJson<ProjectRecommendations>('/api/recommend-projects', { profile });
}
