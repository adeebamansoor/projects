import { useState, type FormEvent } from 'react';
import { Sparkles, Plus, X, Loader2, Check, Layers } from 'lucide-react';
import {
  CAREER_ROLES,
  COMMON_PROGRAMMING_LANGUAGES,
  COMMON_SKILLS,
  EDUCATION_OPTIONS,
  EXPERIENCE_LEVELS,
  LEARNING_LANGUAGES,
  type CareerRole,
  type ExperienceLevel,
  type UserProfile,
} from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  aiConfigured: boolean;
  isGenerating: boolean;
  generationStep: string;
  errorMessage: string | null;
  onSaveProfile: (profile: UserProfile) => void;
  onGenerateAI: (profile: UserProfile) => void;
  onLoadDemo: (profile: UserProfile) => void;
}

export function ProfileView({
  profile,
  aiConfigured,
  isGenerating,
  generationStep,
  errorMessage,
  onSaveProfile,
  onGenerateAI,
  onLoadDemo,
}: ProfileViewProps) {
  const [form, setForm] = useState<UserProfile>(profile);
  const [customSkill, setCustomSkill] = useState('');
  const [customLang, setCustomLang] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleItem = (field: 'currentSkills' | 'programmingLanguages', value: string) => {
    setForm((prev) => {
      const exists = prev[field].some((i) => i.toLowerCase() === value.toLowerCase());
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((i) => i.toLowerCase() !== value.toLowerCase())
          : [...prev[field], value],
      };
    });
  };

  const addCustomItem = (
    field: 'currentSkills' | 'programmingLanguages',
    value: string,
    clearFn: (v: string) => void
  ) => {
    const trimmed = value.trim().slice(0, 45);
    if (!trimmed) return;
    if (!form[field].some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setForm((prev) => ({
        ...prev,
        [field]: [...prev[field], trimmed],
      }));
    }
    clearFn('');
  };

  const handleSaveOnly = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleGenerate = () => {
    onSaveProfile(form);
    onGenerateAI(form);
  };

  const handleDemo = () => {
    onSaveProfile(form);
    onLoadDemo(form);
  };

  const weeklyEstimate = Math.round(form.dailyHours * 6 * 10) / 10;

  return (
    <div className="space-y-6 animate-view-enter max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Your profile &amp; career goal</h1>
        <p className="text-sm text-slate-400 mt-1">
          Tell PathForge AI about your current level and daily study time. Your preferences are saved privately in this browser.
        </p>
      </div>

      {!aiConfigured && (
        <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-sm text-amber-200">
          Live Gemini AI is not configured on the server yet. You can still customize your profile and click{' '}
          <strong className="font-semibold">Load Sample Demo Plan</strong> to explore a tailored demo for any career role.
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-rose-200">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={handleDemo}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Switch to Offline Demo</span>
          </button>
        </div>
      )}

      {isGenerating && (
        <div className="p-5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 flex items-center gap-3 text-sm text-indigo-100">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-300 shrink-0" />
          <div>
            <p className="font-semibold">Building your personalized plan with Gemini AI...</p>
            <p className="text-xs text-indigo-200/80 mt-0.5">{generationStep}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSaveOnly} className="space-y-6">
        {/* Basic Details */}
        <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-5">
          <h2 className="text-base font-semibold text-white">Basic information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Name (optional)
              </label>
              <input
                id="pf-name"
                type="text"
                maxLength={60}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Adeeba or Alex"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090F1E] border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="pf-education" className="block text-xs font-medium text-slate-300 mb-1.5">
                Current education level
              </label>
              <select
                id="pf-education"
                value={form.educationLevel}
                onChange={(e) => setForm((p) => ({ ...p, educationLevel: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090F1E] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-career" className="block text-xs font-medium text-slate-300 mb-1.5">
                Target career role
              </label>
              <select
                id="pf-career"
                value={form.careerGoal}
                onChange={(e) =>
                  setForm((p) => ({ ...p, careerGoal: e.target.value as CareerRole }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090F1E] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {CAREER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-language" className="block text-xs font-medium text-slate-300 mb-1.5">
                Preferred learning language
              </label>
              <select
                id="pf-language"
                value={form.preferredLanguage}
                onChange={(e) => setForm((p) => ({ ...p, preferredLanguage: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#090F1E] border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {LEARNING_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                Experience level
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#090F1E] border border-slate-800">
                {EXPERIENCE_LEVELS.map((lvl) => {
                  const active = form.experienceLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, experienceLevel: lvl as ExperienceLevel }))
                      }
                      className={`py-2 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="pf-hours" className="text-xs font-medium text-slate-300">
                  Daily available study hours
                </label>
                <span className="text-xs font-mono font-semibold text-indigo-300 tabular-nums">
                  {form.dailyHours} hrs/day ({weeklyEstimate} hrs/week)
                </span>
              </div>
              <input
                id="pf-hours"
                type="range"
                min={0.5}
                max={8}
                step={0.5}
                value={form.dailyHours}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dailyHours: Number(e.target.value) }))
                }
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                <span>0.5 hr</span>
                <span>2 hrs (steady)</span>
                <span>4 hrs</span>
                <span>8 hrs</span>
              </div>
            </div>
          </div>
        </section>

        {/* Programming Languages */}
        <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Programming languages you know</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select any languages you have used before (even basics). Leave empty if you are brand new.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMMON_PROGRAMMING_LANGUAGES.map((lang) => {
              const selected = form.programmingLanguages.some(
                (i) => i.toLowerCase() === lang.toLowerCase()
              );
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleItem('programmingLanguages', lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-indigo-600/25 border-indigo-400/60 text-indigo-100'
                      : 'bg-[#090F1E] border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {selected ? `${lang} ✓` : lang}
                </button>
              );
            })}
          </div>

          {form.programmingLanguages.filter((l) => !COMMON_PROGRAMMING_LANGUAGES.includes(l)).length >
            0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {form.programmingLanguages
                .filter((l) => !COMMON_PROGRAMMING_LANGUAGES.includes(l))
                .map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleItem('programmingLanguages', lang)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/25 border border-indigo-400/60 text-indigo-100 cursor-pointer"
                  >
                    <span>{lang}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
            </div>
          )}

          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={customLang}
              maxLength={40}
              onChange={(e) => setCustomLang(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomItem('programmingLanguages', customLang, setCustomLang);
                }
              }}
              placeholder="Add another language..."
              className="flex-1 px-3 py-2 rounded-lg bg-[#090F1E] border border-slate-700/80 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => addCustomItem('programmingLanguages', customLang, setCustomLang)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </section>

        {/* Technical Skills */}
        <section className="p-6 rounded-2xl border border-slate-800/90 bg-[#0F1629] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Current technical skills</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose tools or concepts you already feel somewhat comfortable with.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMMON_SKILLS.map((skill) => {
              const selected = form.currentSkills.some(
                (i) => i.toLowerCase() === skill.toLowerCase()
              );
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleItem('currentSkills', skill)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-blue-600/25 border-blue-400/60 text-blue-100'
                      : 'bg-[#090F1E] border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {selected ? `${skill} ✓` : skill}
                </button>
              );
            })}
          </div>

          {form.currentSkills.filter((s) => !COMMON_SKILLS.includes(s)).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {form.currentSkills
                .filter((s) => !COMMON_SKILLS.includes(s))
                .map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleItem('currentSkills', skill)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600/25 border border-blue-400/60 text-blue-100 cursor-pointer"
                  >
                    <span>{skill}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
            </div>
          )}

          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={customSkill}
              maxLength={45}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomItem('currentSkills', customSkill, setCustomSkill);
                }
              }}
              placeholder="Add another skill..."
              className="flex-1 px-3 py-2 rounded-lg bg-[#090F1E] border border-slate-700/80 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => addCustomItem('currentSkills', customSkill, setCustomSkill)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </section>

        {/* Submit & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating || !aiConfigured}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 hover:from-indigo-500 hover:via-blue-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isGenerating ? 'Generating...' : 'Generate My Plan with AI'}</span>
            </button>

            <button
              type="button"
              onClick={handleDemo}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 border border-slate-700 bg-[#0F1629] hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-amber-300" />
              <span>Load Sample Demo Plan</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            {savedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Profile saved</span>
              </>
            ) : (
              <span>Save profile only</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
