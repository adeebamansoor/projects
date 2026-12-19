import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserCircle2,
  Target,
  Map,
  CalendarCheck2,
  FolderGit2,
  TrendingUp,
  Menu,
  X,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { AppState, NavSection, UserProfile } from './types';
import {
  loadAppState,
  resetProgressOnly,
  saveAppState,
} from './lib/storage';
import {
  checkServerHealth,
  requestLearningRoadmap,
  requestProjectRecommendations,
  requestSkillGapAnalysis,
} from './lib/api';
import {
  getDemoProjects,
  getDemoRoadmap,
  getDemoSkillAnalysis,
} from './data/demoPlans';
import { DashboardView } from './components/DashboardView';
import { ProfileView } from './components/ProfileView';
import { SkillGapView } from './components/SkillGapView';
import { RoadmapView } from './components/RoadmapView';
import { DailyPlannerView } from './components/DailyPlannerView';
import { ProjectsView } from './components/ProjectsView';
import { ProgressView } from './components/ProgressView';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Setup', icon: UserCircle2 },
  { id: 'skills', label: 'Skill Gaps', icon: Target },
  { id: 'roadmap', label: '12-Week Roadmap', icon: Map },
  { id: 'daily', label: 'Daily Planner', icon: CalendarCheck2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  profile: 'Profile Setup',
  skills: 'Skill Gap Analysis',
  roadmap: '12-Week Roadmap',
  daily: 'Daily Planner',
  projects: 'Portfolio Projects',
  progress: 'Progress Tracking',
};

interface NoticeState {
  type: 'success' | 'error' | 'info';
  text: string;
  showDemoAction?: boolean;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const showNotice = useCallback(
    (type: NoticeState['type'], text: string, showDemoAction = false) => {
      setNotice({ type, text, showDemoAction });
      window.setTimeout(() => {
        setNotice((prev) => (prev?.text === text ? null : prev));
      }, showDemoAction ? 9000 : 5000);
    },
    []
  );

  // Persist user profile, plans, and progress locally (never API keys).
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Track browser online/offline state so users can seamlessly rely on Demo Mode offline.
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check whether server-side Gemini AI is configured.
  useEffect(() => {
    let active = true;
    checkServerHealth().then((health) => {
      if (active) setAiConfigured(health.aiConfigured);
    });
    return () => {
      active = false;
    };
  }, [isOnline]);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setProfileError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile,
      progress: {
        ...prev.progress,
        lastUpdated: new Date().toISOString(),
      },
    }));
  };

  const handleLoadDemo = (profileOverride?: UserProfile) => {
    const targetProfile = profileOverride ?? state.profile;
    const roadmap = getDemoRoadmap(targetProfile);
    const skillAnalysis = getDemoSkillAnalysis(targetProfile);
    const projects = getDemoProjects(targetProfile);

    // Preserve locally saved skills, project milestones, and any matching task progress.
    setState((prev) => {
      const validDemoTaskIds = new Set(
        roadmap.weeks.flatMap((w) => w.dailyTasks.map((t) => t.id))
      );
      const keptTaskIds = prev.progress.completedTaskIds.filter((id) =>
        validDemoTaskIds.has(id)
      );
      return {
        profile: targetProfile,
        skillAnalysis,
        roadmap,
        projects,
        progress: {
          completedTaskIds: keptTaskIds,
          learnedSkills: prev.progress.learnedSkills,
          completedProjectSteps: prev.progress.completedProjectSteps,
          activeWeek: Math.min(Math.max(1, prev.progress.activeWeek), roadmap.weeks.length),
          lastUpdated: new Date().toISOString(),
        },
      };
    });
    setProfileError(null);
    showNotice(
      'info',
      `Switched to Offline Demo (demonstration data) for ${targetProfile.careerGoal}. Your saved skills and matching progress were preserved.`
    );
    setActiveSection('dashboard');
  };

  const handleGenerateFullAI = async (profileOverride?: UserProfile) => {
    const targetProfile = profileOverride ?? state.profile;
    setIsGenerating(true);
    setProfileError(null);
    setGenerationStep('Step 1 of 3: Analyzing your current skills and missing gaps...');

    try {
      const skillAnalysis = await requestSkillGapAnalysis(targetProfile);
      const focusSkills = skillAnalysis.missingSkills.slice(0, 8).map((s) => s.skill);

      setGenerationStep('Step 2 of 3: Designing your realistic 12-week learning roadmap...');
      const roadmap = await requestLearningRoadmap(targetProfile, focusSkills);

      setGenerationStep('Step 3 of 3: Recommending tailored portfolio projects...');
      const projects = await requestProjectRecommendations(targetProfile);

      setState((prev) => ({
        profile: targetProfile,
        skillAnalysis,
        roadmap,
        projects,
        progress: {
          completedTaskIds: [],
          learnedSkills: prev.progress.learnedSkills,
          completedProjectSteps: prev.progress.completedProjectSteps,
          activeWeek: 1,
          lastUpdated: new Date().toISOString(),
        },
      }));
      showNotice(
        'success',
        `Your live Gemini AI plan for ${targetProfile.careerGoal} is ready.`
      );
      setActiveSection('dashboard');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini AI right now. Please try again or use Offline Demo mode.';
      setProfileError(message);
      showNotice('error', message, true);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleRegenerateSkills = async () => {
    setIsGenerating(true);
    try {
      const analysis = await requestSkillGapAnalysis(state.profile);
      setState((prev) => ({
        ...prev,
        skillAnalysis: analysis,
      }));
      showNotice('success', 'Skill gap analysis refreshed with Gemini AI.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not refresh skill analysis.',
        true
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateRoadmap = async () => {
    setIsGenerating(true);
    try {
      const focusSkills =
        state.skillAnalysis?.missingSkills.slice(0, 8).map((m) => m.skill) || [];
      const roadmap = await requestLearningRoadmap(state.profile, focusSkills);
      setState((prev) => ({
        ...prev,
        roadmap,
        progress: {
          ...prev.progress,
          activeWeek: 1,
          lastUpdated: new Date().toISOString(),
        },
      }));
      showNotice('success', '12-week roadmap generated with Gemini AI.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not generate roadmap.',
        true
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateProjects = async () => {
    setIsGenerating(true);
    try {
      const projects = await requestProjectRecommendations(state.profile);
      setState((prev) => ({
        ...prev,
        projects,
      }));
      showNotice('success', 'Portfolio projects refreshed with Gemini AI.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not refresh portfolio projects.',
        true
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      const exists = prev.progress.completedTaskIds.includes(taskId);
      const nextIds = exists
        ? prev.progress.completedTaskIds.filter((id) => id !== taskId)
        : [...prev.progress.completedTaskIds, taskId];
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedTaskIds: nextIds,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleLearned = (skill: string) => {
    setState((prev) => {
      const exists = prev.progress.learnedSkills.some(
        (s) => s.toLowerCase() === skill.toLowerCase()
      );
      const nextSkills = exists
        ? prev.progress.learnedSkills.filter((s) => s.toLowerCase() !== skill.toLowerCase())
        : [...prev.progress.learnedSkills, skill];
      return {
        ...prev,
        progress: {
          ...prev.progress,
          learnedSkills: nextSkills,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleProjectStep = (projectId: string, stepIndex: number) => {
    setState((prev) => {
      const existing = prev.progress.completedProjectSteps[projectId] || [];
      const next = existing.includes(stepIndex)
        ? existing.filter((i) => i !== stepIndex)
        : [...existing, stepIndex].sort((a, b) => a - b);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedProjectSteps: {
            ...prev.progress.completedProjectSteps,
            [projectId]: next,
          },
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  const handleSelectActiveWeek = (weekNumber: number) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        activeWeek: weekNumber,
        lastUpdated: new Date().toISOString(),
      },
    }));
  };

  const handleResetProgress = () => {
    setState((prev) => resetProgressOnly(prev));
    showNotice('info', 'Task and skill progress has been reset.');
  };

  const currentSource = state.roadmap?.source || state.skillAnalysis?.source || 'demo';

  return (
    <div className="min-h-screen bg-[#070B16] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-800/80 bg-[#0A0F1E] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-800/70">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-blue-500 to-violet-600 flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap">
            PathForge AI
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600/20 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-300' : 'text-slate-500'}`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/70 space-y-2 text-xs text-slate-400">
          <p className="font-medium text-slate-300 truncate">{state.profile.careerGoal}</p>
          <p className="tabular-nums">
            {state.profile.experienceLevel} · {state.profile.dailyHours} hrs/day
          </p>
          <p className={currentSource === 'demo' ? 'text-amber-300/90' : 'text-indigo-300'}>
            {currentSource === 'demo' ? 'Offline Demo Mode' : 'Live Gemini AI Plan'}
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60"
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0A0F1E] border-r border-slate-800 flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-blue-500 to-violet-600 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-white" />
                </div>
                <span className="font-display font-bold text-base text-white">
                  PathForge AI
                </span>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-indigo-600/20 text-white'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-300' : 'text-slate-500'}`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800/70 text-xs text-slate-400 space-y-1">
              <p className="text-slate-200 font-medium">{state.profile.careerGoal}</p>
              <p>{currentSource === 'demo' ? 'Offline Demo Mode' : 'Live Gemini AI Plan'}</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="h-16 sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B16]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">
                PathForge AI
              </span>
              <span className="hidden sm:inline text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-white truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Build Plan</span>
          </button>
        </header>

        {/* Offline status notice */}
        {!isOnline && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4 max-w-6xl w-full mx-auto">
            <div className="px-4 py-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-sm text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                You are currently offline. Live Gemini AI is paused, and Offline Demo Mode with local progress tracking continues working normally.
              </span>
              {currentSource !== 'demo' && (
                <button
                  type="button"
                  onClick={() => handleLoadDemo()}
                  className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-semibold text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Switch to Offline Demo
                </button>
              )}
            </div>
          </div>
        )}

        {/* Inline Notice Banner */}
        {notice && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4 max-w-6xl w-full mx-auto">
            <div
              role="status"
              className={`px-4 py-3 rounded-xl border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                notice.type === 'error'
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  : notice.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-indigo-500/40 bg-indigo-500/10 text-indigo-100'
              }`}
            >
              <span>{notice.text}</span>
              <div className="flex items-center gap-2 shrink-0">
                {notice.showDemoAction && (
                  <button
                    type="button"
                    onClick={() => {
                      handleLoadDemo();
                      setNotice(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-semibold text-amber-200 whitespace-nowrap cursor-pointer"
                  >
                    Switch to Demo Mode
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Dismiss message"
                  onClick={() => setNotice(null)}
                  className="p-1 text-current opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              aiConfigured={aiConfigured}
              onNavigate={handleNavigate}
              onToggleTask={handleToggleTask}
              onGenerateFullAI={() => handleGenerateFullAI()}
              isGenerating={isGenerating}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              profile={state.profile}
              aiConfigured={aiConfigured}
              isGenerating={isGenerating}
              generationStep={generationStep}
              errorMessage={profileError}
              onSaveProfile={handleSaveProfile}
              onGenerateAI={(p) => handleGenerateFullAI(p)}
              onLoadDemo={(p) => handleLoadDemo(p)}
            />
          )}

          {activeSection === 'skills' && (
            <SkillGapView
              analysis={state.skillAnalysis}
              learnedSkills={state.progress.learnedSkills}
              aiConfigured={aiConfigured}
              isGenerating={isGenerating}
              onToggleLearned={handleToggleLearned}
              onRegenerateAI={handleRegenerateSkills}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'roadmap' && (
            <RoadmapView
              roadmap={state.roadmap}
              completedTaskIds={state.progress.completedTaskIds}
              activeWeek={state.progress.activeWeek}
              aiConfigured={aiConfigured}
              isGenerating={isGenerating}
              onSelectActiveWeek={handleSelectActiveWeek}
              onRegenerateAI={handleRegenerateRoadmap}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'daily' && (
            <DailyPlannerView
              roadmap={state.roadmap}
              activeWeek={state.progress.activeWeek}
              completedTaskIds={state.progress.completedTaskIds}
              aiConfigured={aiConfigured}
              isGenerating={isGenerating}
              onChangeWeek={handleSelectActiveWeek}
              onToggleTask={handleToggleTask}
              onRegenerateAI={handleRegenerateRoadmap}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              recommendations={state.projects}
              completedProjectSteps={state.progress.completedProjectSteps}
              aiConfigured={aiConfigured}
              isGenerating={isGenerating}
              onToggleProjectStep={handleToggleProjectStep}
              onRegenerateAI={handleRegenerateProjects}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'progress' && (
            <ProgressView
              state={state}
              onToggleLearned={handleToggleLearned}
              onJumpToWeek={(weekNum) => {
                handleSelectActiveWeek(weekNum);
                handleNavigate('daily');
              }}
              onResetProgress={handleResetProgress}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <footer className="border-t border-slate-800/70 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2 max-w-6xl w-full mx-auto">
          <span>PathForge AI · Portfolio Demonstration Prototype</span>
          <span>Progress is saved locally in this browser.</span>
        </footer>
      </div>
    </div>
  );
}
