export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type CareerRole =
  | 'Full-Stack Developer'
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Python Developer'
  | 'AI/ML Developer'
  | 'Software Engineer'
  | 'Data Analyst';

export type PlanSource = 'demo' | 'gemini-live';

export type NavSection =
  | 'dashboard'
  | 'profile'
  | 'skills'
  | 'roadmap'
  | 'daily'
  | 'projects'
  | 'progress';

export interface UserProfile {
  name: string;
  educationLevel: string;
  currentSkills: string[];
  programmingLanguages: string[];
  experienceLevel: ExperienceLevel;
  careerGoal: CareerRole;
  dailyHours: number;
  preferredLanguage: string;
}

export interface ExistingSkillNote {
  skill: string;
  strength: 'Strong' | 'Developing' | 'Foundational';
  note: string;
}

export interface MissingSkillItem {
  skill: string;
  priority: 'Beginner' | 'Intermediate' | 'Advanced';
  order: number;
  whyItMatters: string;
  estimatedHours: number;
  learnFirstTip: string;
}

export interface SkillGapAnalysis {
  summary: string;
  readinessOverview: string;
  learnFirstSequence: string[];
  existingSkills: ExistingSkillNote[];
  missingSkills: MissingSkillItem[];
  source: PlanSource;
  generatedAt: string;
}

export interface DailyTask {
  id: string;
  weekNumber: number;
  dayNumber: number;
  dayLabel: string;
  title: string;
  category: 'Learn' | 'Practice' | 'Assignment' | 'Project' | 'Review';
  estimatedMinutes: number;
  details: string;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  phase: 'Foundation' | 'Core Skills' | 'Applied Projects' | 'Interview & Portfolio';
  weeklyGoal: string;
  targetHours: number;
  topics: string[];
  skillsToDevelop: string[];
  practicalExercises: string[];
  smallAssignment: string;
  recommendedProject: string;
  dailyTasks: DailyTask[];
}

export interface LearningRoadmap {
  overview: string;
  weeklyHourBudget: number;
  weeks: RoadmapWeek[];
  source: PlanSource;
  generatedAt: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedWeeks: string;
  technologies: string[];
  whatItTeaches: string;
  mainFeatures: string[];
  developmentSteps: string[];
}

export interface ProjectRecommendations {
  intro: string;
  projects: PortfolioProject[];
  source: PlanSource;
  generatedAt: string;
}

export interface ProgressState {
  completedTaskIds: string[];
  learnedSkills: string[];
  completedProjectSteps: Record<string, number[]>;
  activeWeek: number;
  lastUpdated: string;
}

export interface AppState {
  profile: UserProfile;
  skillAnalysis: SkillGapAnalysis | null;
  roadmap: LearningRoadmap | null;
  projects: ProjectRecommendations | null;
  progress: ProgressState;
}

export const CAREER_ROLES: CareerRole[] = [
  'Full-Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'AI/ML Developer',
  'Software Engineer',
  'Data Analyst',
];

export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const EDUCATION_OPTIONS: string[] = [
  'High School Student',
  'University Student (1st–2nd Year)',
  'University Student (3rd–4th Year)',
  'Fresh Graduate',
  'Self-Taught / Career Switcher',
  'Working Professional',
];

export const LEARNING_LANGUAGES: string[] = [
  'English',
  'Urdu / Roman Urdu (Simple)',
  'Hindi',
  'Spanish',
  'Arabic',
  'French',
  'German',
];

export const COMMON_PROGRAMMING_LANGUAGES: string[] = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'C#',
  'SQL',
  'Go',
  'PHP',
  'Kotlin',
  'Swift',
];

export const COMMON_SKILLS: string[] = [
  'HTML & CSS',
  'Responsive Design',
  'React',
  'Node.js',
  'Express.js',
  'REST APIs',
  'Git & GitHub',
  'PostgreSQL / MySQL',
  'MongoDB',
  'Tailwind CSS',
  'Data Structures & Algorithms',
  'Testing (Unit / Integration)',
  'Docker',
  'Cloud Deployment',
  'Pandas & NumPy',
  'Excel / Spreadsheets',
  'Power BI / Tableau',
  'Machine Learning Basics',
];
