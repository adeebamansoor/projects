import { useState } from 'react';
import { CalendarDays, CheckCircle2, FolderGit2 } from 'lucide-react';
import type { LearningRoadmap, NavSection, RoadmapWeek } from '../types';
import { SourceBanner } from './SourceBanner';

interface RoadmapViewProps {
  roadmap: LearningRoadmap | null;
  completedTaskIds: string[];
  activeWeek: number;
  aiConfigured: boolean;
  isGenerating: boolean;
  onSelectActiveWeek: (weekNumber: number) => void;
  onRegenerateAI: () => void;
  onNavigate: (section: NavSection) => void;
}

type PhaseFilter = 'All' | RoadmapWeek['phase'];

const PHASES: PhaseFilter[] = [
  'All',
  'Foundation',
  'Core Skills',
  'Applied Projects',
  'Interview & Portfolio',
];

export function RoadmapView({
  roadmap,
  completedTaskIds,
  activeWeek,
  aiConfigured,
  isGenerating,
  onSelectActiveWeek,
  onRegenerateAI,
  onNavigate,
}: RoadmapViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('All');
  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(activeWeek || 1);

  if (!roadmap) {
    return (
      <div className="p-10 rounded-2xl border border-slate-800 bg-[#0F1629] text-center space-y-4">
        <h2 className="text-xl font-semibold text-white">No roadmap generated yet</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Set your career goal and daily study hours in Profile Setup to build a realistic 12-week plan.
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

  const completedSet = new Set(completedTaskIds);
  const visibleWeeks =
    phaseFilter === 'All'
      ? roadmap.weeks
      : roadmap.weeks.filter((w) => w.phase === phaseFilter);

  const selectedWeek =
    visibleWeeks.find((w) => w.weekNumber === selectedWeekNum) ||
    visibleWeeks[0] ||
    roadmap.weeks[0];

  const handleOpenDaily = (weekNum: number) => {
    onSelectActiveWeek(weekNum);
    onNavigate('daily');
  };

  return (
    <div className="space-y-6 animate-view-enter">
      <div>
        <h1 className="text-2xl font-bold text-white">12-week learning roadmap</h1>
        <p className="text-sm text-slate-400 mt-1">{roadmap.overview}</p>
      </div>

      <SourceBanner
        source={roadmap.source}
        generatedAt={roadmap.generatedAt}
        onRefreshAI={onRegenerateAI}
        isGenerating={isGenerating}
        aiConfigured={aiConfigured}
        onGoProfile={() => onNavigate('profile')}
      />

      {/* Phase Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0F1629] border border-slate-800 w-fit">
        {PHASES.map((phase) => (
          <button
            key={phase}
            type="button"
            onClick={() => {
              setPhaseFilter(phase);
              const firstInPhase =
                phase === 'All'
                  ? roadmap.weeks[0]
                  : roadmap.weeks.find((w) => w.phase === phase);
              if (firstInPhase) setSelectedWeekNum(firstInPhase.weekNumber);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              phaseFilter === phase
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {phase}
          </button>
        ))}
      </div>

      {/* 2-Column Selector + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2">
          {visibleWeeks.map((week) => {
            const total = week.dailyTasks.length || 1;
            const done = week.dailyTasks.filter((t) => completedSet.has(t.id)).length;
            const pct = Math.round((done / total) * 100);
            const active = selectedWeek?.weekNumber === week.weekNumber;

            return (
              <button
                key={week.weekNumber}
                type="button"
                onClick={() => setSelectedWeekNum(week.weekNumber)}
                className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-indigo-500/60 bg-indigo-500/10'
                    : 'border-slate-800/80 bg-[#0F1629] hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 tabular-nums">
                      Week {week.weekNumber} · {week.phase} · {week.targetHours} hrs
                    </p>
                    <h3 className="text-sm font-semibold text-white mt-0.5 truncate">
                      {week.title}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      pct === 100 ? 'text-emerald-400' : 'text-indigo-300'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
                <div className="mt-2.5 h-1 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct === 100
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-blue-500 to-violet-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Week Full Breakdown */}
        {selectedWeek && (
          <section className="lg:col-span-7 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-6 lg:sticky lg:top-20">
            <div className="pb-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-indigo-300 font-medium tabular-nums">
                  Week {selectedWeek.weekNumber} of 12 · {selectedWeek.phase} ·{' '}
                  {selectedWeek.targetHours} study hours
                </p>
                <h2 className="text-xl font-bold text-white">{selectedWeek.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedWeek.weeklyGoal}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenDaily(selectedWeek.weekNumber)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CalendarDays className="w-4 h-4" />
                <span>Open Daily Tasks</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-2">Learning topics</h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {selectedWeek.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span className="text-indigo-400 mt-1" aria-hidden="true">
                        •
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-2">Skills to develop</h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {selectedWeek.skillsToDevelop.map((skill) => (
                    <li key={skill} className="flex items-start gap-2">
                      <span className="text-blue-400 mt-1" aria-hidden="true">
                        •
                      </span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/70 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-2">Practical exercises</h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {selectedWeek.practicalExercises.map((ex) => (
                    <li key={ex} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-800/80 bg-[#0A1020] space-y-1">
                  <h3 className="text-xs font-semibold text-slate-300">Small weekly assignment</h3>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {selectedWeek.smallAssignment}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-800/80 bg-[#0A1020] space-y-1">
                  <div className="flex items-center gap-1.5">
                    <FolderGit2 className="w-3.5 h-3.5 text-violet-400" />
                    <h3 className="text-xs font-semibold text-slate-300">Recommended project</h3>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {selectedWeek.recommendedProject}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
