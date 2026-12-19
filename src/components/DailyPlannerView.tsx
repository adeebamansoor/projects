import { useState } from 'react';
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import type { LearningRoadmap, NavSection } from '../types';
import { SourceBanner } from './SourceBanner';

interface DailyPlannerViewProps {
  roadmap: LearningRoadmap | null;
  activeWeek: number;
  completedTaskIds: string[];
  aiConfigured: boolean;
  isGenerating: boolean;
  onChangeWeek: (weekNumber: number) => void;
  onToggleTask: (taskId: string) => void;
  onRegenerateAI: () => void;
  onNavigate: (section: NavSection) => void;
}

type TaskFilter = 'All' | 'Remaining' | 'Completed';

export function DailyPlannerView({
  roadmap,
  activeWeek,
  completedTaskIds,
  aiConfigured,
  isGenerating,
  onChangeWeek,
  onToggleTask,
  onRegenerateAI,
  onNavigate,
}: DailyPlannerViewProps) {
  const [filter, setFilter] = useState<TaskFilter>('All');

  if (!roadmap || roadmap.weeks.length === 0) {
    return (
      <div className="p-10 rounded-2xl border border-slate-800 bg-[#0F1629] text-center space-y-4">
        <h2 className="text-xl font-semibold text-white">No daily tasks yet</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Generate a 12-week roadmap first so your weekly goals can be split into daily study activities.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 cursor-pointer"
        >
          Go to Profile Setup
        </button>
      </div>
    );
  }

  const week =
    roadmap.weeks.find((w) => w.weekNumber === activeWeek) || roadmap.weeks[0];
  const completedSet = new Set(completedTaskIds);

  const totalTasks = week.dailyTasks.length;
  const completedCount = week.dailyTasks.filter((t) => completedSet.has(t.id)).length;
  const remainingCount = totalTasks - completedCount;
  const pct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const remainingMinutes = week.dailyTasks
    .filter((t) => !completedSet.has(t.id))
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);

  const visibleTasks = week.dailyTasks.filter((task) => {
    const done = completedSet.has(task.id);
    if (filter === 'Remaining') return !done;
    if (filter === 'Completed') return done;
    return true;
  });

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Daily learning planner</h1>
          <p className="text-sm text-slate-400 mt-1">
            Check off each daily session to update your weekly and overall progress automatically.
          </p>
        </div>

        {/* Week Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={week.weekNumber <= 1}
            onClick={() => onChangeWeek(Math.max(1, week.weekNumber - 1))}
            className="p-2 rounded-lg border border-slate-800 bg-[#0F1629] text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            value={week.weekNumber}
            onChange={(e) => onChangeWeek(Number(e.target.value))}
            aria-label="Select week"
            className="px-3 py-2 rounded-lg border border-slate-800 bg-[#0F1629] text-sm font-medium text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            {roadmap.weeks.map((w) => (
              <option key={w.weekNumber} value={w.weekNumber}>
                Week {w.weekNumber}: {w.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={week.weekNumber >= roadmap.weeks.length}
            onClick={() => onChangeWeek(Math.min(roadmap.weeks.length, week.weekNumber + 1))}
            className="p-2 rounded-lg border border-slate-800 bg-[#0F1629] text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Next week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <SourceBanner
        source={roadmap.source}
        generatedAt={roadmap.generatedAt}
        onRefreshAI={onRegenerateAI}
        isGenerating={isGenerating}
        aiConfigured={aiConfigured}
        onGoProfile={() => onNavigate('profile')}
      />

      {/* Weekly / Daily Progress Summary */}
      <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-indigo-300 font-medium tabular-nums">
              Week {week.weekNumber} · {week.phase}
            </p>
            <h2 className="text-lg font-semibold text-white">{week.title}</h2>
            <p className="text-xs text-slate-400">{week.weeklyGoal}</p>
          </div>
          <div className="flex items-center gap-6 shrink-0 tabular-nums">
            <div>
              <p className="text-xs text-slate-400">Progress</p>
              <p className="text-xl font-bold text-white font-mono">{pct}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Remaining</p>
              <p className="text-xl font-bold text-white font-mono">{remainingCount}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Time left</p>
              <p className="text-xl font-bold text-white font-mono">
                {(remainingMinutes / 60).toFixed(1)}h
              </p>
            </div>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F1629] border border-slate-800">
          {(['All', 'Remaining', 'Completed'] as TaskFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
              {tab === 'All' ? ` (${totalTasks})` : ''}
              {tab === 'Remaining' ? ` (${remainingCount})` : ''}
              {tab === 'Completed' ? ` (${completedCount})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Day 1–7 Task Cards */}
      <div className="space-y-3">
        {visibleTasks.map((task) => {
          const done = completedSet.has(task.id);
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => onToggleTask(task.id)}
              className={`w-full p-5 rounded-2xl border text-left flex items-start gap-4 transition-all cursor-pointer ${
                done
                  ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
                  : 'border-slate-800/90 bg-[#0F1629] hover:border-indigo-500/40'
              }`}
            >
              <div className="pt-0.5 shrink-0">
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-500" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-400 tabular-nums">
                    {task.dayLabel} · {task.category}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-indigo-300 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {task.estimatedMinutes} min
                  </span>
                </div>

                <h3
                  className={`text-base font-semibold ${
                    done ? 'text-slate-400 line-through' : 'text-white'
                  }`}
                >
                  {task.title}
                </h3>

                <p className="text-sm text-slate-400 leading-relaxed">{task.details}</p>
              </div>
            </button>
          );
        })}

        {visibleTasks.length === 0 && (
          <div className="p-8 rounded-2xl border border-slate-800 bg-[#0F1629] text-center text-sm text-slate-400">
            {filter === 'Remaining'
              ? 'Great work! Every task for this week is completed.'
              : 'No tasks match this filter yet.'}
          </div>
        )}
      </div>
    </div>
  );
}
