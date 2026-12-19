import { useState } from 'react';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import type { NavSection, SkillGapAnalysis } from '../types';
import { SourceBanner } from './SourceBanner';

interface SkillGapViewProps {
  analysis: SkillGapAnalysis | null;
  learnedSkills: string[];
  aiConfigured: boolean;
  isGenerating: boolean;
  onToggleLearned: (skill: string) => void;
  onRegenerateAI: () => void;
  onNavigate: (section: NavSection) => void;
}

type PriorityFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

export function SkillGapView({
  analysis,
  learnedSkills,
  aiConfigured,
  isGenerating,
  onToggleLearned,
  onRegenerateAI,
  onNavigate,
}: SkillGapViewProps) {
  const [filter, setFilter] = useState<PriorityFilter>('All');

  if (!analysis) {
    return (
      <div className="p-10 rounded-2xl border border-slate-800 bg-[#0F1629] text-center space-y-4">
        <h2 className="text-xl font-semibold text-white">No skill gap analysis yet</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Fill out your profile to run a personalized AI skill gap analysis or load the Offline Demo sample plan.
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

  const learnedSet = new Set(learnedSkills.map((s) => s.toLowerCase()));
  const filteredMissing =
    filter === 'All'
      ? analysis.missingSkills
      : analysis.missingSkills.filter((m) => m.priority === filter);

  return (
    <div className="space-y-6 animate-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Skill gap analysis</h1>
          <p className="text-sm text-slate-400 mt-1">
            Understand what you already have, what is missing, and the clearest order to learn next.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>See 12-week roadmap</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <SourceBanner
        source={analysis.source}
        generatedAt={analysis.generatedAt}
        onRefreshAI={onRegenerateAI}
        isGenerating={isGenerating}
        aiConfigured={aiConfigured}
        onGoProfile={() => onNavigate('profile')}
      />

      {/* Summary & Recommended Starting Order */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-3">
          <h2 className="text-base font-semibold text-white">Overall assessment</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{analysis.summary}</p>
          <p className="text-sm text-slate-400 leading-relaxed pt-2 border-t border-slate-800/70">
            {analysis.readinessOverview}
          </p>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-3">
          <h2 className="text-base font-semibold text-white">What to learn first</h2>
          <ol className="space-y-2.5 text-sm text-slate-200">
            {analysis.learnFirstSequence.map((item, idx) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-indigo-300 tabular-nums mt-0.5 w-5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Existing Skills */}
      <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
        <div>
          <h2 className="text-base font-semibold text-white">Your current strengths</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Skills and foundations you can build on right away
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analysis.existingSkills.map((item) => (
            <div
              key={item.skill}
              className="p-4 rounded-xl border border-slate-800/80 bg-[#0A1020] space-y-1.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">{item.skill}</h3>
                <span className="text-xs text-indigo-300 whitespace-nowrap shrink-0">
                  {item.strength}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Missing Skills prioritized */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Missing skills prioritized
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Mark skills as learned as you complete topics and projects
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0F1629] border border-slate-800 self-start">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as PriorityFilter[]).map((tab) => (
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMissing.map((item) => {
            const isLearned = learnedSet.has(item.skill.toLowerCase());
            return (
              <article
                key={item.skill}
                className="p-5 rounded-2xl border border-slate-800/90 bg-[#0F1629] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 tabular-nums">
                        Step {item.order} · {item.priority} · ~{item.estimatedHours} hrs
                      </p>
                      <h3 className="text-base font-semibold text-white">{item.skill}</h3>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">{item.whyItMatters}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <span className="text-slate-200 font-medium">How to start:</span>{' '}
                    {item.learnFirstTip}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleLearned(item.skill)}
                    className={`inline-flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer ${
                      isLearned
                        ? 'text-emerald-300 hover:text-emerald-200'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {isLearned ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500" />
                    )}
                    <span>{isLearned ? 'Learned' : 'Mark as learned'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filteredMissing.length === 0 && (
          <div className="p-8 rounded-2xl border border-slate-800 bg-[#0F1629] text-center text-sm text-slate-400">
            No missing skills found under the {filter} filter.
          </div>
        )}
      </section>
    </div>
  );
}
