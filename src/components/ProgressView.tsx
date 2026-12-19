import { useState } from 'react';
import { Download, RotateCcw, CheckCircle2, Circle } from 'lucide-react';
import type { AppState, NavSection } from '../types';

interface ProgressViewProps {
  state: AppState;
  onToggleLearned: (skill: string) => void;
  onJumpToWeek: (weekNumber: number) => void;
  onResetProgress: () => void;
  onNavigate: (section: NavSection) => void;
}

export function ProgressView({
  state,
  onToggleLearned,
  onJumpToWeek,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const { profile, skillAnalysis, roadmap, projects, progress } = state;
  const completedSet = new Set(progress.completedTaskIds);
  const allTasks = roadmap ? roadmap.weeks.flatMap((w) => w.dailyTasks) : [];
  const totalTasks = allTasks.length;
  const completedCount = allTasks.filter((t) => completedSet.has(t.id)).length;
  const pendingCount = Math.max(0, totalTasks - completedCount);
  const roadmapPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const totalProjectSteps =
    projects?.projects.reduce((acc, p) => acc + p.developmentSteps.length, 0) || 0;
  const completedStepsCount =
    projects?.projects.reduce(
      (acc, p) => acc + (progress.completedProjectSteps[p.id]?.length || 0),
      0
    ) || 0;

  const trackableSkills = Array.from(
    new Set([
      ...progress.learnedSkills,
      ...(skillAnalysis?.missingSkills.map((m) => m.skill) || []),
    ])
  );
  const learnedSet = new Set(progress.learnedSkills.map((s) => s.toLowerCase()));

  const handleExport = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      careerGoal: profile.careerGoal,
      experienceLevel: profile.experienceLevel,
      roadmapCompletionPercent: roadmapPct,
      completedTasks: completedCount,
      pendingTasks: pendingCount,
      skillsLearned: progress.learnedSkills,
      activeWeek: progress.activeWeek,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pathforge-progress.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Progress tracking</h1>
          <p className="text-sm text-slate-400 mt-1">
            All progress is automatically saved in this browser so you can pick up right where you left off.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-[#0F1629] hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export summary</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-800 bg-[#0F1629] hover:border-rose-500/40 text-xs font-medium text-slate-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset progress</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs text-slate-400">Roadmap completion</p>
          <p className="mt-2 text-2xl font-bold text-white font-mono tabular-nums">
            {roadmapPct}%
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
              style={{ width: `${roadmapPct}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs text-slate-400">Completed tasks</p>
          <p className="mt-2 text-2xl font-bold text-emerald-300 font-mono tabular-nums">
            {completedCount}
          </p>
          <p className="mt-2 text-xs text-slate-400">Great consistency builds skill</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs text-slate-400">Pending tasks</p>
          <p className="mt-2 text-2xl font-bold text-slate-100 font-mono tabular-nums">
            {pendingCount}
          </p>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            Out of {totalTasks} total planned tasks
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0F1629]">
          <p className="text-xs text-slate-400">Project milestones</p>
          <p className="mt-2 text-2xl font-bold text-indigo-300 font-mono tabular-nums">
            {completedStepsCount}/{totalProjectSteps}
          </p>
          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            {progress.learnedSkills.length} skills marked learned
          </p>
        </div>
      </section>

      {/* Weekly Breakdown Table */}
      <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
        <div>
          <h2 className="text-base font-semibold text-white">Weekly completion breakdown</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Select any row to jump to that week&apos;s daily planner
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Week</th>
                <th className="py-2.5 pr-4 font-medium">Focus</th>
                <th className="py-2.5 pr-4 font-medium">Phase</th>
                <th className="py-2.5 pr-4 font-medium">Progress</th>
                <th className="py-2.5 font-medium text-right">Tasks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {(roadmap?.weeks || []).map((week) => {
                const total = week.dailyTasks.length || 1;
                const done = week.dailyTasks.filter((t) => completedSet.has(t.id)).length;
                const pct = Math.round((done / total) * 100);
                return (
                  <tr
                    key={week.weekNumber}
                    onClick={() => onJumpToWeek(week.weekNumber)}
                    className="hover:bg-slate-800/35 transition-colors cursor-pointer"
                  >
                    <td className="py-3 pr-4 font-mono text-xs text-indigo-300 tabular-nums whitespace-nowrap">
                      Week {week.weekNumber}
                    </td>
                    <td className="py-3 pr-4 text-slate-100 font-medium">{week.title}</td>
                    <td className="py-3 pr-4 text-xs text-slate-400 whitespace-nowrap">
                      {week.phase}
                    </td>
                    <td className="py-3 pr-4 w-44">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct === 100
                                ? 'bg-emerald-500'
                                : 'bg-gradient-to-r from-blue-500 to-violet-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-slate-300 tabular-nums w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {done}/{total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Skills Learned Checklist */}
      <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
        <div>
          <h2 className="text-base font-semibold text-white">Skills learned checklist</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track your growing skill set as you finish courses and projects
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {trackableSkills.map((skill) => {
            const learned = learnedSet.has(skill.toLowerCase());
            return (
              <button
                key={skill}
                type="button"
                onClick={() => onToggleLearned(skill)}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                  learned
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-800/80 bg-[#0A1020] text-slate-300 hover:border-slate-700'
                }`}
              >
                {learned ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="text-sm font-medium truncate">{skill}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
