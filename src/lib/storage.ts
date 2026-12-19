import type {
  AppState,
  LearningRoadmap,
  ProgressState,
  ProjectRecommendations,
  SkillGapAnalysis,
} from '../types';
import {
  DEFAULT_DEMO_PROFILE,
  getDemoProjects,
  getDemoRoadmap,
  getDemoSkillAnalysis,
} from '../data/demoPlans';

const STORAGE_KEY = 'pathforge_ai_state_v1';

function isValidSkillAnalysis(val: unknown): val is SkillGapAnalysis {
  if (!val || typeof val !== 'object') return false;
  const v = val as Partial<SkillGapAnalysis>;
  return (
    typeof v.summary === 'string' &&
    Array.isArray(v.missingSkills) &&
    Array.isArray(v.existingSkills) &&
    Array.isArray(v.learnFirstSequence)
  );
}

function isValidRoadmap(val: unknown): val is LearningRoadmap {
  if (!val || typeof val !== 'object') return false;
  const v = val as Partial<LearningRoadmap>;
  return (
    typeof v.overview === 'string' &&
    Array.isArray(v.weeks) &&
    v.weeks.length > 0 &&
    v.weeks.every((w) => w && typeof w === 'object' && Array.isArray(w.dailyTasks))
  );
}

function isValidProjects(val: unknown): val is ProjectRecommendations {
  if (!val || typeof val !== 'object') return false;
  const v = val as Partial<ProjectRecommendations>;
  return (
    typeof v.intro === 'string' &&
    Array.isArray(v.projects) &&
    v.projects.length > 0 &&
    v.projects.every((p) => p && typeof p === 'object' && Array.isArray(p.developmentSteps))
  );
}

export function createInitialDemoState(): AppState {
  const profile = DEFAULT_DEMO_PROFILE;
  const roadmap = getDemoRoadmap(profile);
  const progress: ProgressState = {
    completedTaskIds: ['demo-w1-d1', 'demo-w1-d2'],
    learnedSkills: ['HTML & CSS', 'Git & GitHub'],
    completedProjectSteps: { 'demo-proj-1': [0] },
    activeWeek: 1,
    lastUpdated: new Date().toISOString(),
  };

  return {
    profile,
    skillAnalysis: getDemoSkillAnalysis(profile),
    roadmap,
    projects: getDemoProjects(profile),
    progress,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return createInitialDemoState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialDemoState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return createInitialDemoState();
    }
    const fallback = createInitialDemoState();
    const safeProfile = {
      ...fallback.profile,
      ...parsed.profile,
      dailyHours:
        typeof parsed.profile.dailyHours === 'number' &&
        Number.isFinite(parsed.profile.dailyHours) &&
        parsed.profile.dailyHours >= 0.5 &&
        parsed.profile.dailyHours <= 10
          ? parsed.profile.dailyHours
          : fallback.profile.dailyHours,
      currentSkills: Array.isArray(parsed.profile.currentSkills)
        ? parsed.profile.currentSkills.filter((s): s is string => typeof s === 'string')
        : fallback.profile.currentSkills,
      programmingLanguages: Array.isArray(parsed.profile.programmingLanguages)
        ? parsed.profile.programmingLanguages.filter((s): s is string => typeof s === 'string')
        : fallback.profile.programmingLanguages,
    };

    return {
      profile: safeProfile,
      skillAnalysis: isValidSkillAnalysis(parsed.skillAnalysis)
        ? parsed.skillAnalysis
        : getDemoSkillAnalysis(safeProfile),
      roadmap: isValidRoadmap(parsed.roadmap) ? parsed.roadmap : getDemoRoadmap(safeProfile),
      projects: isValidProjects(parsed.projects) ? parsed.projects : getDemoProjects(safeProfile),
      progress: {
        completedTaskIds: Array.isArray(parsed.progress?.completedTaskIds)
          ? parsed.progress.completedTaskIds.filter((s): s is string => typeof s === 'string')
          : [],
        learnedSkills: Array.isArray(parsed.progress?.learnedSkills)
          ? parsed.progress.learnedSkills.filter((s): s is string => typeof s === 'string')
          : [],
        completedProjectSteps:
          parsed.progress?.completedProjectSteps &&
          typeof parsed.progress.completedProjectSteps === 'object'
            ? parsed.progress.completedProjectSteps
            : {},
        activeWeek:
          typeof parsed.progress?.activeWeek === 'number' &&
          parsed.progress.activeWeek >= 1 &&
          parsed.progress.activeWeek <= 12
            ? parsed.progress.activeWeek
            : 1,
        lastUpdated: parsed.progress?.lastUpdated || new Date().toISOString(),
      },
    };
  } catch {
    return createInitialDemoState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    // Only personal learning progress and profile preferences are stored locally — never API keys.
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function resetProgressOnly(state: AppState): AppState {
  return {
    ...state,
    progress: {
      completedTaskIds: [],
      learnedSkills: [],
      completedProjectSteps: {},
      activeWeek: 1,
      lastUpdated: new Date().toISOString(),
    },
  };
}
