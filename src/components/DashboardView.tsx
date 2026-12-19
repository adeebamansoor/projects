import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Sparkles,
  BookOpen,
  FolderGit2,
  CalendarCheck,
  Target,
} from 'lucide-react';
import type { AppState, NavSection } from '../types';
import { SourceBanner } from './SourceBanner';

interface DashboardViewProps {
  state: AppState;
  aiConfigured: boolean;
  onNavigate: (section: NavSection) => void;
  onToggleTask: (taskId: string) => void;
  onGenerateFullAI: () => void;
  isGenerating: boolean;
}

export function DashboardView({
  state,
  aiConfigured,
  onNavigate,
  onToggleTask,
  onGenerateFullAI,
  isGenerating,
}: DashboardViewProps) {
  const { profile, skillAnalysis, roadmap, projects, progress } = state;

  const allTasks = roadmap ? roadmap.weeks.flatMap((w) => w.dailyTasks) : [];
  const totalTasks = allTasks.length;
  const completedSet = new Set(progress.completedTaskIds);
  const completedTasksCount = allTasks.filter((t) => completedSet.has(t.id)).length;
  const overallPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  const activeWeekObj =
    roadmap?.weeks.find((w) => w.weekNumber === progress.activeWeek) || roadmap?.weeks[0];

  const activeWeekTasks = activeWeekObj?.dailyTasks || [];
  const activeWeekDone = activeWeekTasks.filter((t) => completedSet.has(t.id)).length;
  const activeWeekPercent =
    activeWeekTasks.length > 0 ? Math.round((activeWeekDone / activeWeekTasks.length) * 100) : 0;

  const totalMissingSkills = skillAnalysis?.missingSkills.length || 0;
  const learnedSet = new Set(progress.learnedSkills.map((s) => s.toLowerCase()));
  const totalSkillsTracked =
    new Set([
      ...progress.learnedSkills,
      ...(skillAnalysis?.missingSkills.map((m) => m.skill) || []),
    ]).size || 0;

  const displayName = profile.name.trim() ? profile.name.trim() : 'there';
  const nextTasks = activeWeekTasks.filter((t) => !completedSet.has(t.id)).slice(0, 4);
  const primarySource = roadmap?.source || skillAnalysis?.source || 'demo';

  return (
    <div className="space-y-6 animate-view-enter">
      <SourceBanner
        source={primarySource}
        generatedAt={roadmap?.generatedAt || skillAnalysis?.generatedAt}
        onRefreshAI={onGenerateFullAI}
        isGenerating={isGenerating}
        aiConfigured={aiConfigured}
        onGoProfile={() => onNavigate('profile')}
      />

      {/* Welcome Hero Banner with generated architectural navy/indigo graphic */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0B1224]">
        <img
          src="/src/assets/images/pathforge_hero_visual_1797675603735.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#070B16]/95 via-[#070B16]/85 to-[#070B16]/35 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-indigo-300 tracking-wide">
              Target career · {profile.careerGoal} · {profile.experienceLevel}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Your structured 12-week plan adapts to{' '}
              <span className="text-slate-100 font-medium tabular-nums">
                {profile.dailyHours} hours per day
              </span>
              . Keep completing small daily tasks to build internship-ready skills steadily.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 hover:from-indigo-500 hover:via-blue-500 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Open Daily Planner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 border border-slate-700 bg-slate-900/60 hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Update Profile</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Key Metric Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs font-medium text-slate-400">Overall roadmap</p>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums font-mono">
            {overallPercent}%
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            {completedTasksCount} of {totalTasks} tasks done
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs font-medium text-slate-400">Week {activeWeekObj?.weekNumber || 1} progress</p>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums font-mono">
            {activeWeekPercent}%
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-300"
              style={{ width: `${activeWeekPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            {activeWeekDone} of {activeWeekTasks.length} daily goals
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs font-medium text-slate-400">Skills learned</p>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums font-mono">
            {progress.learnedSkills.length}
          </p>
          <p className="mt-3 text-xs text-slate-400">
            {totalMissingSkills} priority gaps mapped
            {totalSkillsTracked > 0 ? ` · ${totalSkillsTracked} tracked` : ''}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('skills')}
            className="mt-2 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors cursor-pointer"
          >
            View skill gaps
          </button>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs font-medium text-slate-400">Weekly study budget</p>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums font-mono">
            {roadmap?.weeklyHourBudget ?? profile.dailyHours * 6} hrs
          </p>
          <p className="mt-3 text-xs text-slate-400 tabular-nums">
            {profile.dailyHours} hrs/day · 6 active days + review
          </p>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="mt-2 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors cursor-pointer"
          >
            Open 12-week plan
          </button>
        </div>
      </section>

      {/* Main 2-Column Content Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Learning Goals */}
        <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] flex flex-col">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Week {activeWeekObj?.weekNumber || 1} daily goals
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeWeekObj?.title || 'Select your career goal to load tasks'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              See all 7 days
            </button>
          </div>

          <div className="divide-y divide-slate-800/60 mt-2 flex-1">
            {activeWeekTasks.slice(0, 5).map((task) => {
              const done = completedSet.has(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="w-full py-3.5 flex items-start gap-3 text-left group hover:bg-slate-800/30 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        done ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {task.dayLabel} · {task.category} · {task.estimatedMinutes} min
                    </p>
                  </div>
                </button>
              );
            })}
            {activeWeekTasks.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">
                No tasks generated yet. Update your profile to build your roadmap.
              </div>
            )}
          </div>
        </div>

        {/* Skills Overview */}
        <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] flex flex-col">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-lg font-semibold text-white">Skills overview</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Start with the highest-priority gaps first
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full analysis
            </button>
          </div>

          <div className="space-y-4 mt-4 flex-1">
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">Your current foundation</p>
              <p className="text-sm text-slate-200 leading-relaxed">
                {[...new Set([...profile.programmingLanguages, ...profile.currentSkills])].length > 0
                  ? [...new Set([...profile.programmingLanguages, ...profile.currentSkills])].join(' · ')
                  : 'Starting fresh — we will build fundamentals step by step.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/70">
              <p className="text-xs font-medium text-slate-400 mb-2.5">Top skills to learn next</p>
              <div className="space-y-2.5">
                {(skillAnalysis?.missingSkills || []).slice(0, 4).map((gap) => {
                  const isLearned = learnedSet.has(gap.skill.toLowerCase());
                  return (
                    <div
                      key={gap.skill}
                      className="flex items-start justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className={`font-medium ${isLearned ? 'text-emerald-300' : 'text-slate-100'}`}>
                          {gap.order}. {gap.skill}
                        </p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          {gap.priority} · ~{gap.estimatedHours} hrs
                          {isLearned ? ' · Learned' : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Progress Chart & Recommended Next Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629]">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-lg font-semibold text-white">12-week progress</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any week bar to jump straight to that week
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="mt-6 grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-36">
            {(roadmap?.weeks || []).map((week) => {
              const total = week.dailyTasks.length || 1;
              const done = week.dailyTasks.filter((t) => completedSet.has(t.id)).length;
              const pct = Math.round((done / total) * 100);
              const isCurrent = week.weekNumber === progress.activeWeek;
              return (
                <button
                  key={week.weekNumber}
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="group flex flex-col items-center gap-2 h-full justify-end cursor-pointer"
                  title={`Week ${week.weekNumber}: ${pct}% completed (${done}/${total} tasks)`}
                >
                  <div className="w-full max-w-[32px] h-24 rounded-md bg-slate-800/80 flex items-end overflow-hidden border border-transparent group-hover:border-indigo-400/50 transition-colors">
                    <div
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        pct === 100
                          ? 'bg-emerald-500'
                          : isCurrent
                          ? 'bg-gradient-to-t from-blue-600 to-violet-400'
                          : 'bg-indigo-500/80'
                      }`}
                      style={{ height: `${Math.max(pct, done > 0 ? 12 : 4)}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isCurrent ? 'text-indigo-300 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    W{week.weekNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629]">
          <div className="pb-4 border-b border-slate-800/80">
            <h2 className="text-lg font-semibold text-white">Recommended next activities</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Practical steps tailored to keep your momentum steady
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {nextTasks[0] ? (
              <button
                type="button"
                onClick={() => onNavigate('daily')}
                className="w-full p-3.5 rounded-xl border border-slate-800/80 bg-[#0A1020] hover:border-indigo-500/50 text-left flex items-start gap-3 transition-colors cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    Finish {nextTasks[0].dayLabel}: {nextTasks[0].title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    Estimated {nextTasks[0].estimatedMinutes} minutes
                  </p>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="w-full p-3.5 rounded-xl border border-slate-800/80 bg-[#0A1020] hover:border-indigo-500/50 text-left flex items-start gap-3 transition-colors cursor-pointer"
              >
                <Target className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    Week {activeWeekObj?.weekNumber || 1} complete — move to next week
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Review your next set of goals</p>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="w-full p-3.5 rounded-xl border border-slate-800/80 bg-[#0A1020] hover:border-indigo-500/50 text-left flex items-start gap-3 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate-100">
                  Review your top missing skill
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {skillAnalysis?.learnFirstSequence[0] || 'Open Skill Gap Analysis'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="w-full p-3.5 rounded-xl border border-slate-800/80 bg-[#0A1020] hover:border-indigo-500/50 text-left flex items-start gap-3 transition-colors cursor-pointer"
            >
              <FolderGit2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate-100">
                  Build starter portfolio project
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {projects?.projects[0]?.title || 'Explore recommended projects'}
                </p>
              </div>
            </button>

            {primarySource === 'demo' && aiConfigured && (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="w-full p-3.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/15 text-left flex items-start gap-3 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-indigo-200">
                    Ready for your personalized AI plan?
                  </p>
                  <p className="text-xs text-indigo-300/80 mt-0.5">
                    Enter your own skills and generate a custom roadmap with Gemini AI.
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
