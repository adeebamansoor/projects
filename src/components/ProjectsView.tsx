import { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import type { NavSection, ProjectRecommendations } from '../types';
import { SourceBanner } from './SourceBanner';

interface ProjectsViewProps {
  recommendations: ProjectRecommendations | null;
  completedProjectSteps: Record<string, number[]>;
  aiConfigured: boolean;
  isGenerating: boolean;
  onToggleProjectStep: (projectId: string, stepIndex: number) => void;
  onRegenerateAI: () => void;
  onNavigate: (section: NavSection) => void;
}

type DiffFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

export function ProjectsView({
  recommendations,
  completedProjectSteps,
  aiConfigured,
  isGenerating,
  onToggleProjectStep,
  onRegenerateAI,
  onNavigate,
}: ProjectsViewProps) {
  const [filter, setFilter] = useState<DiffFilter>('All');

  if (!recommendations) {
    return (
      <div className="p-10 rounded-2xl border border-slate-800 bg-[#0F1629] text-center space-y-4">
        <h2 className="text-xl font-semibold text-white">No project recommendations yet</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Update your profile to generate practical portfolio projects matched to your current level.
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

  const visibleProjects =
    filter === 'All'
      ? recommendations.projects
      : recommendations.projects.filter((p) => p.difficulty === filter);

  return (
    <div className="space-y-6 animate-view-enter">
      <div>
        <h1 className="text-2xl font-bold text-white">Portfolio project recommendations</h1>
        <p className="text-sm text-slate-400 mt-1">{recommendations.intro}</p>
      </div>

      <SourceBanner
        source={recommendations.source}
        generatedAt={recommendations.generatedAt}
        onRefreshAI={onRegenerateAI}
        isGenerating={isGenerating}
        aiConfigured={aiConfigured}
        onGoProfile={() => onNavigate('profile')}
      />

      {/* Difficulty Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F1629] border border-slate-800">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as DiffFilter[]).map((tab) => (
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
          </button>
        ))}
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {visibleProjects.map((project) => {
          const doneSteps = completedProjectSteps[project.id] || [];
          const stepPct =
            project.developmentSteps.length > 0
              ? Math.round((doneSteps.length / project.developmentSteps.length) * 100)
              : 0;

          return (
            <article
              key={project.id}
              className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] flex flex-col gap-5"
            >
              <div className="space-y-2 pb-4 border-b border-slate-800/70">
                <p className="text-xs text-slate-400">
                  <span
                    className={
                      project.difficulty === 'Beginner'
                        ? 'text-emerald-300 font-medium'
                        : project.difficulty === 'Intermediate'
                        ? 'text-blue-300 font-medium'
                        : 'text-violet-300 font-medium'
                    }
                  >
                    {project.difficulty}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{project.estimatedWeeks}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{stepPct}% built</span>
                </p>

                <h2 className="text-xl font-bold text-white">{project.title}</h2>
                <p className="text-xs text-indigo-200/90">
                  {project.technologies.join(' · ')}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed pt-1">
                  {project.whatItTeaches}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-300">Main features to build</h3>
                <ul className="space-y-1.5 text-sm text-slate-300">
                  {project.mainFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-indigo-400 mt-0.5" aria-hidden="true">
                        •
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-800/70 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-300">
                    Suggested development steps
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {doneSteps.length}/{project.developmentSteps.length} done
                  </span>
                </div>

                <div className="space-y-1.5">
                  {project.developmentSteps.map((step, idx) => {
                    const checked = doneSteps.includes(idx);
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => onToggleProjectStep(project.id, idx)}
                        className="w-full py-2 px-2 -mx-2 rounded-lg hover:bg-slate-800/40 flex items-start gap-2.5 text-left transition-colors cursor-pointer"
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-sm leading-snug ${
                            checked ? 'text-slate-400 line-through' : 'text-slate-200'
                          }`}
                        >
                          {idx + 1}. {step}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
