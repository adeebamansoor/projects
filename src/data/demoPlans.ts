import type {
  CareerRole,
  DailyTask,
  LearningRoadmap,
  PortfolioProject,
  ProjectRecommendations,
  RoadmapWeek,
  SkillGapAnalysis,
  UserProfile,
} from '../types';

export const DEFAULT_DEMO_PROFILE: UserProfile = {
  name: 'Alex',
  educationLevel: 'University Student (3rd–4th Year)',
  currentSkills: ['HTML & CSS', 'Git & GitHub', 'Responsive Design'],
  programmingLanguages: ['JavaScript', 'Python'],
  experienceLevel: 'Beginner',
  careerGoal: 'Full-Stack Developer',
  dailyHours: 2,
  preferredLanguage: 'English',
};

function buildDailyTasks(
  weekNumber: number,
  topicA: string,
  topicB: string,
  exercise: string,
  assignment: string,
  projectStep: string,
  dailyMinutes: number
): DailyTask[] {
  const studyMin = Math.max(30, Math.round(dailyMinutes));
  const reviewMin = Math.min(45, Math.max(20, Math.round(studyMin * 0.45)));
  return [
    {
      id: `demo-w${weekNumber}-d1`,
      weekNumber,
      dayNumber: 1,
      dayLabel: 'Day 1',
      title: `Learn core concepts: ${topicA}`,
      category: 'Learn',
      estimatedMinutes: studyMin,
      details: `Read beginner-friendly documentation or watch one focused lesson on ${topicA}. Write down 3 key takeaways in your own words.`,
    },
    {
      id: `demo-w${weekNumber}-d2`,
      weekNumber,
      dayNumber: 2,
      dayLabel: 'Day 2',
      title: `Guided practice: ${topicA}`,
      category: 'Practice',
      estimatedMinutes: studyMin,
      details: `Code along and build small working examples without copy-pasting blindly. Test edge cases and read error messages carefully.`,
    },
    {
      id: `demo-w${weekNumber}-d3`,
      weekNumber,
      dayNumber: 3,
      dayLabel: 'Day 3',
      title: `Explore next topic: ${topicB}`,
      category: 'Learn',
      estimatedMinutes: studyMin,
      details: `Study how ${topicB} fits into real software projects and connects with ${topicA}.`,
    },
    {
      id: `demo-w${weekNumber}-d4`,
      weekNumber,
      dayNumber: 4,
      dayLabel: 'Day 4',
      title: `Hands-on exercise`,
      category: 'Practice',
      estimatedMinutes: studyMin,
      details: exercise,
    },
    {
      id: `demo-w${weekNumber}-d5`,
      weekNumber,
      dayNumber: 5,
      dayLabel: 'Day 5',
      title: `Weekly mini assignment`,
      category: 'Assignment',
      estimatedMinutes: studyMin,
      details: assignment,
    },
    {
      id: `demo-w${weekNumber}-d6`,
      weekNumber,
      dayNumber: 6,
      dayLabel: 'Day 6',
      title: `Build project milestone`,
      category: 'Project',
      estimatedMinutes: studyMin,
      details: projectStep,
    },
    {
      id: `demo-w${weekNumber}-d7`,
      weekNumber,
      dayNumber: 7,
      dayLabel: 'Day 7',
      title: `Light recap and GitHub commit`,
      category: 'Review',
      estimatedMinutes: reviewMin,
      details: `Review what felt tricky this week, push your latest code to GitHub with a clear commit message, and preview next week's goal.`,
    },
  ];
}

function roleSkillsConfig(role: CareerRole): {
  missing: SkillGapAnalysis['missingSkills'];
  sequence: string[];
  summary: string;
} {
  if (role === 'AI/ML Developer' || role === 'Python Developer' || role === 'Data Analyst') {
    return {
      summary: `Demonstration data: this sample plan outlines a realistic beginner-to-internship pathway for ${role}, building strong Python and data foundations before moving into real modeling and deployed tools.`,
      sequence: [
        'Python Core & Clean Scripting',
        'Data Manipulation (Pandas & NumPy)',
        'SQL & Relational Databases',
        'Data Visualization & Storytelling',
        'Applied APIs / Core ML Models',
      ],
      missing: [
        {
          skill: 'Python Problem Solving & Functions',
          priority: 'Beginner',
          order: 1,
          whyItMatters: 'Strong control over lists, dictionaries, functions, and file handling makes every data and backend library dramatically easier to learn.',
          estimatedHours: 16,
          learnFirstTip: 'Practice solving 2 short Python script challenges each day before installing heavy frameworks.',
        },
        {
          skill: 'SQL Queries & Database Design',
          priority: 'Beginner',
          order: 2,
          whyItMatters: 'Almost every internship expects you to filter, join, and summarize real tables using SQL.',
          estimatedHours: 14,
          learnFirstTip: 'Start with SELECT, WHERE, GROUP BY, and INNER JOIN on a small sample dataset.',
        },
        {
          skill: 'Pandas & NumPy Data Workflows',
          priority: 'Beginner',
          order: 3,
          whyItMatters: 'Real-world data arrives messy with missing values and duplicates. Pandas is the standard tool for cleaning and exploring it.',
          estimatedHours: 20,
          learnFirstTip: 'Pick one CSV dataset you enjoy (movies, sports, weather) and answer 5 questions using Pandas.',
        },
        {
          skill: 'Data Visualization & Charts',
          priority: 'Intermediate',
          order: 4,
          whyItMatters: 'Employers value developers who can turn raw numbers into clear charts that explain business insights.',
          estimatedHours: 12,
          learnFirstTip: 'Focus on choosing the right chart (bar, line, scatter) and writing clean axis titles.',
        },
        {
          skill: 'Statistics & Probability Basics',
          priority: 'Intermediate',
          order: 5,
          whyItMatters: 'Understanding averages, variance, correlation, and sampling keeps you from drawing misleading conclusions.',
          estimatedHours: 18,
          learnFirstTip: 'Learn concepts visually using real examples instead of memorizing formulas.',
        },
        {
          skill: role === 'Data Analyst' ? 'Dashboarding (Power BI / Tableau)' : 'Scikit-Learn & Model Evaluation',
          priority: 'Intermediate',
          order: 6,
          whyItMatters:
            role === 'Data Analyst'
              ? 'Interactive dashboards let non-technical stakeholders explore your findings directly.'
              : 'Training a model is easy; evaluating precision, recall, and overfitting properly is what makes you hireable.',
          estimatedHours: 22,
          learnFirstTip: 'Build one clean end-to-end notebook or dashboard and write a short README summary.',
        },
        {
          skill: 'APIs, Testing & Clean Code',
          priority: 'Advanced',
          order: 7,
          whyItMatters: 'Shipping reliable scripts or serving models through a FastAPI/Flask route separates hobby work from production engineering.',
          estimatedHours: 16,
          learnFirstTip: 'Wrap one finished script in a simple REST endpoint and add 3 automated tests.',
        },
        {
          skill: 'Git Workflow & Cloud Deployment',
          priority: 'Advanced',
          order: 8,
          whyItMatters: 'Recruiters want a live link or reproducible GitHub repo they can open in seconds.',
          estimatedHours: 12,
          learnFirstTip: 'Document setup instructions clearly with requirements.txt and sample screenshots.',
        },
      ],
    };
  }

  return {
    summary: `Demonstration data: this sample plan outlines a realistic roadmap toward becoming a job-ready ${role}, strengthening core web fundamentals, TypeScript/JavaScript depth, backend APIs, databases, and deployment.`,
    sequence: [
      'Modern JavaScript (ES6+ & Async)',
      'TypeScript Fundamentals',
      'React Components & State Management',
      'REST APIs & Node.js Backend',
      'Databases (SQL) & Deployment',
    ],
    missing: [
      {
        skill: 'Modern JavaScript (ES6+ & Async/Await)',
        priority: 'Beginner',
        order: 1,
        whyItMatters: 'Array methods, promises, and async/await appear in almost every modern web app and technical interview.',
        estimatedHours: 18,
        learnFirstTip: 'Practice map, filter, reduce, and fetching JSON from a free public API.',
      },
      {
        skill: 'TypeScript Essentials',
        priority: 'Beginner',
        order: 2,
        whyItMatters: 'TypeScript catches silly bugs before you run your code and is now standard on most engineering teams.',
        estimatedHours: 14,
        learnFirstTip: 'Start by typing function parameters, return values, and API response objects.',
      },
      {
        skill: 'React Fundamentals & State',
        priority: 'Intermediate',
        order: 3,
        whyItMatters: 'Component thinking, props, hooks, and predictable state updates power modern frontend interfaces.',
        estimatedHours: 24,
        learnFirstTip: 'Build a small task tracker with add, filter, complete, and localStorage save.',
      },
      {
        skill: 'REST API Design & Node.js / Express',
        priority: 'Intermediate',
        order: 4,
        whyItMatters: 'Understanding how browsers talk to servers using HTTP methods, status codes, and validation unlocks full-stack work.',
        estimatedHours: 20,
        learnFirstTip: 'Create a simple CRUD API for notes or bookmarks and test each route with clear error messages.',
      },
      {
        skill: 'SQL & Relational Databases (PostgreSQL)',
        priority: 'Intermediate',
        order: 5,
        whyItMatters: 'Real applications persist users, orders, and records safely across devices in a structured database.',
        estimatedHours: 18,
        learnFirstTip: 'Model two related tables (for example, Users and Tasks) and write JOIN queries.',
      },
      {
        skill: 'Authentication & Web Security Basics',
        priority: 'Intermediate',
        order: 6,
        whyItMatters: 'Protecting routes, validating inputs, hashing passwords, and keeping API keys on the server are essential hiring checks.',
        estimatedHours: 14,
        learnFirstTip: 'Review input validation, environment variables, and never committing .env files to Git.',
      },
      {
        skill: 'Automated Testing (Unit & API Tests)',
        priority: 'Advanced',
        order: 7,
        whyItMatters: 'Writing clean tests shows recruiters you care about reliability and maintainability, not just rushing features.',
        estimatedHours: 14,
        learnFirstTip: 'Write 5 simple unit tests covering your main helper functions and validation rules.',
      },
      {
        skill: 'Cloud Deployment & CI/CD Basics',
        priority: 'Advanced',
        order: 8,
        whyItMatters: 'Deploying live apps to Cloud Run or similar platforms gives interviewers proof you can ship real software.',
        estimatedHours: 12,
        learnFirstTip: 'Deploy one complete project with a custom README, architecture diagram, and live demo link.',
      },
    ],
  };
}

export function getDemoSkillAnalysis(profile: UserProfile): SkillGapAnalysis {
  const cfg = roleSkillsConfig(profile.careerGoal);
  const combinedExisting = [...new Set([...profile.programmingLanguages, ...profile.currentSkills])];

  const existingSkills =
    combinedExisting.length > 0
      ? combinedExisting.slice(0, 6).map((skill, idx) => ({
          skill,
          strength: (idx < 2 ? 'Developing' : 'Foundational') as 'Strong' | 'Developing' | 'Foundational',
          note: `A helpful starting point for ${profile.careerGoal}. Building small hands-on projects will turn this into interview-ready confidence.`,
        }))
      : [
          {
            skill: 'Consistent Learning Habit',
            strength: 'Foundational' as const,
            note: 'Everyone starts from zero. Committing steady daily study hours beats cramming on weekends.',
          },
        ];

  return {
    summary: cfg.summary,
    readinessOverview: `At ${profile.dailyHours} hour(s) per day, focusing steadily for 12 weeks gives you roughly ${Math.round(
      profile.dailyHours * 6 * 12
    )} focused study hours — enough to close key beginner gaps and ship 2–3 solid portfolio projects.`,
    learnFirstSequence: cfg.sequence,
    existingSkills,
    missingSkills: cfg.missing,
    source: 'demo',
    generatedAt: new Date().toISOString(),
  };
}

export function getDemoRoadmap(profile: UserProfile): LearningRoadmap {
  const weeklyBudget = Math.round(profile.dailyHours * 6 * 10) / 10;
  const dailyMinutes = Math.max(30, Math.round(profile.dailyHours * 60));

  const isDataTrack =
    profile.careerGoal === 'AI/ML Developer' ||
    profile.careerGoal === 'Python Developer' ||
    profile.careerGoal === 'Data Analyst';

  const rawWeeks: Array<{
    title: string;
    phase: RoadmapWeek['phase'];
    weeklyGoal: string;
    topics: string[];
    skillsToDevelop: string[];
    practicalExercises: string[];
    smallAssignment: string;
    recommendedProject: string;
  }> = isDataTrack
    ? [
        {
          title: 'Python Environment & Core Foundations',
          phase: 'Foundation',
          weeklyGoal: 'Write clean Python scripts using variables, loops, functions, and dictionaries.',
          topics: ['Python setup & virtual environments', 'Functions, lists, and dictionaries'],
          skillsToDevelop: ['Clean Python syntax', 'Reading tracebacks'],
          practicalExercises: ['Build a CLI unit converter', 'Parse a sample text log into counts'],
          smallAssignment: 'Create a simple expense summary script that reads values and prints totals by category.',
          recommendedProject: 'Personal Study Time Log CLI',
        },
        {
          title: 'Files, Error Handling & Git Workflow',
          phase: 'Foundation',
          weeklyGoal: 'Read/write CSV and JSON files safely and track versions on GitHub.',
          topics: ['CSV & JSON handling', 'Git branches & clean commits'],
          skillsToDevelop: ['Defensive error handling', 'Version control'],
          practicalExercises: ['Handle missing CSV columns cleanly', 'Push a project with a clear README'],
          smallAssignment: 'Refactor Week 1 script to load and save records in JSON.',
          recommendedProject: 'Flashcard Study CSV Manager',
        },
        {
          title: 'SQL Queries & Relational Thinking',
          phase: 'Foundation',
          weeklyGoal: 'Query tables comfortably with filtering, aggregation, and JOINs.',
          topics: ['SELECT, WHERE, GROUP BY', 'PRIMARY/FOREIGN keys & JOINs'],
          skillsToDevelop: ['Data querying', 'Table schema thinking'],
          practicalExercises: ['Answer 10 analytical questions on a sample store database'],
          smallAssignment: 'Write a SQL report showing top 5 categories by monthly sales.',
          recommendedProject: 'Student Grades SQL Mini-Database',
        },
        {
          title: 'NumPy & Pandas Data Cleaning',
          phase: 'Core Skills',
          weeklyGoal: 'Load, clean, filter, and transform messy real-world datasets.',
          topics: ['Pandas DataFrames & indexing', 'Handling nulls, types, and duplicates'],
          skillsToDevelop: ['Data wrangling', 'Exploratory analysis'],
          practicalExercises: ['Clean a 1,000-row public CSV file', 'Group data to spot seasonal trends'],
          smallAssignment: 'Publish a short cleaned dataset notebook with 5 clear observations.',
          recommendedProject: 'Job Market Skills CSV Analyzer',
        },
        {
          title: 'Data Visualization & Storytelling',
          phase: 'Core Skills',
          weeklyGoal: 'Communicate patterns clearly with clean charts and plain-English insights.',
          topics: ['Matplotlib / Seaborn basics', 'Choosing honest chart types'],
          skillsToDevelop: ['Visual communication', 'Insight writing'],
          practicalExercises: ['Create a 4-chart summary figure', 'Eliminate cluttered labels and colors'],
          smallAssignment: 'Turn Week 4 insights into a visual summary slide or README report.',
          recommendedProject: 'Personal Spending Visual Report',
        },
        {
          title: 'Practical Statistics for Developers',
          phase: 'Core Skills',
          weeklyGoal: 'Apply averages, distributions, correlation, and basic hypothesis checks.',
          topics: ['Mean vs median & variance', 'Correlation vs causation'],
          skillsToDevelop: ['Analytical judgment', 'Spotting bad metrics'],
          practicalExercises: ['Compare distributions across two cohorts in Python'],
          smallAssignment: 'Write a 1-page explanation of 3 insights from a public dataset.',
          recommendedProject: 'A/B Test Outcome Explorer',
        },
        {
          title: 'Building Python APIs or Core ML Pipelines',
          phase: 'Applied Projects',
          weeklyGoal: 'Connect Python logic to real apps via FastAPI or scikit-learn pipelines.',
          topics: ['Train/test splits & baselines', 'FastAPI JSON endpoints'],
          skillsToDevelop: ['Applied engineering', 'Structured inputs'],
          practicalExercises: ['Evaluate a baseline classification model', 'Serve predictions via JSON route'],
          smallAssignment: 'Add clear input validation and error messages to your script or route.',
          recommendedProject: 'Course Recommendation Mini-API',
        },
        {
          title: 'Model Evaluation & Feature Care',
          phase: 'Applied Projects',
          weeklyGoal: 'Measure quality honestly and avoid common data leakage mistakes.',
          topics: ['Precision, recall & RMSE', 'Feature scaling & validation'],
          skillsToDevelop: ['Model debugging', 'Experiment tracking'],
          practicalExercises: ['Compare two models side-by-side in a summary table'],
          smallAssignment: 'Document why your final model beats a simple baseline.',
          recommendedProject: 'Student Score Predictor Notebook',
        },
        {
          title: 'Capstone Build: End-to-End Portfolio Piece',
          phase: 'Applied Projects',
          weeklyGoal: 'Assemble data loading, logic, visuals, and documentation in one clean repo.',
          topics: ['Project structure & modularity', 'Reproducible setup steps'],
          skillsToDevelop: ['End-to-end delivery', 'Technical writing'],
          practicalExercises: ['Run your project from scratch in a fresh environment'],
          smallAssignment: 'Write a recruiter-friendly README with screenshots and key findings.',
          recommendedProject: 'Interactive Career Insights Dashboard',
        },
        {
          title: 'Automated Testing & Code Quality',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Protect key calculations and API responses with repeatable tests.',
          topics: ['Pytest fundamentals', 'Code readability & formatting'],
          skillsToDevelop: ['Automated testing', 'Debugging confidence'],
          practicalExercises: ['Write 6 unit tests for data cleaning helpers'],
          smallAssignment: 'Fix any warnings or duplicated functions found during refactoring.',
          recommendedProject: 'Test Suite for Capstone Project',
        },
        {
          title: 'Deployment & Portfolio Polish',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Host your capstone online and refine your resume and GitHub profile.',
          topics: ['Environment variables & safety', 'Clear project demos'],
          skillsToDevelop: ['Shipping live software', 'Storytelling'],
          practicalExercises: ['Record a 60-second walkthrough note', 'Audit secrets before pushing'],
          smallAssignment: 'Update GitHub pinned repos and draft 3 resume bullet points per project.',
          recommendedProject: 'Developer Portfolio & Case Study',
        },
        {
          title: 'Interview Preparation & Next Steps',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Practice explaining your projects, SQL queries, and Python solutions aloud.',
          topics: ['Common Python & SQL interview prompts', 'Mock technical walkthrough'],
          skillsToDevelop: ['Clear explanation', 'Problem decomposition'],
          practicalExercises: ['Complete 3 timed practice problems', 'Walk through your capstone out loud'],
          smallAssignment: 'Apply to 5 internships or share your live project for peer feedback.',
          recommendedProject: 'Interview Reflection & Roadmap v2',
        },
      ]
    : [
        {
          title: 'Web & Modern JavaScript Essentials',
          phase: 'Foundation',
          weeklyGoal: 'Master core JavaScript syntax, array methods, and async/await.',
          topics: ['Variables, scopes & functions', 'map/filter/reduce & fetch API'],
          skillsToDevelop: ['JavaScript fluency', 'Reading browser DevTools'],
          practicalExercises: ['Fetch and display public JSON data', 'Fix 5 broken snippet bugs'],
          smallAssignment: 'Build a simple interactive filterable list with plain JavaScript.',
          recommendedProject: 'Weather & City Lookup Card',
        },
        {
          title: 'Git, GitHub & Responsive Layout Mastery',
          phase: 'Foundation',
          weeklyGoal: 'Build clean mobile-friendly layouts and collaborate cleanly with Git.',
          topics: ['Flexbox & CSS Grid patterns', 'Git branches, PRs & READMEs'],
          skillsToDevelop: ['Responsive UI thinking', 'Version control'],
          practicalExercises: ['Recreate a clean 2-column dashboard section for desktop and mobile'],
          smallAssignment: 'Publish your Week 1 project on GitHub with clear setup steps.',
          recommendedProject: 'Personal Developer Bio Page',
        },
        {
          title: 'TypeScript Fundamentals for Safer Code',
          phase: 'Foundation',
          weeklyGoal: 'Add types to functions, state, and API responses comfortably.',
          topics: ['Primitive types & interfaces', 'Union types & type narrowing'],
          skillsToDevelop: ['Catching bugs early', 'Readable contracts'],
          practicalExercises: ['Convert one small JS utility file to TypeScript'],
          smallAssignment: 'Define typed models for a todo or bookmark application.',
          recommendedProject: 'Typed Expense Calculator',
        },
        {
          title: 'React Components, Props & Hooks',
          phase: 'Core Skills',
          weeklyGoal: 'Build reusable, interactive React components with clean state management.',
          topics: ['JSX, props & composition', 'useState, useEffect & derived state'],
          skillsToDevelop: ['Component architecture', 'Predictable UI updates'],
          practicalExercises: ['Build a searchable list with loading and empty states'],
          smallAssignment: 'Create a clean multi-tab planner saved to browser localStorage.',
          recommendedProject: 'Study Habit Tracker (React)',
        },
        {
          title: 'Forms, Validation & Accessible UI',
          phase: 'Core Skills',
          weeklyGoal: 'Create beginner-friendly forms with helpful validation and keyboard support.',
          topics: ['Controlled inputs & error states', 'Contrast, focus rings & mobile touch targets'],
          skillsToDevelop: ['User-first UX', 'Accessibility basics'],
          practicalExercises: ['Add live validation and confirmation messages to a form'],
          smallAssignment: 'Audit your React app on mobile width and fix any awkward wrapping.',
          recommendedProject: 'Internship Application Form & Tracker',
        },
        {
          title: 'Node.js, Express & REST API Design',
          phase: 'Core Skills',
          weeklyGoal: 'Build a clean backend API with validation, status codes, and safe error messages.',
          topics: ['HTTP verbs & REST conventions', 'Express routes & middleware'],
          skillsToDevelop: ['Backend thinking', 'Input validation'],
          practicalExercises: ['Create GET, POST, PATCH, and DELETE routes for notes'],
          smallAssignment: 'Connect your React frontend to your Express backend routes.',
          recommendedProject: 'Bookmarks REST API Service',
        },
        {
          title: 'Relational Databases with SQL',
          phase: 'Applied Projects',
          weeklyGoal: 'Store and query connected application data safely using parameterized queries.',
          topics: ['Tables, keys & relationships', 'Safe parameterized SQL queries'],
          skillsToDevelop: ['Data modeling', 'Persistence reliability'],
          practicalExercises: ['Design Users and Projects tables and write 4 JOIN queries'],
          smallAssignment: 'Write a clean schema note explaining how your entities relate.',
          recommendedProject: 'Task Manager Data Layer',
        },
        {
          title: 'Security Basics & Environment Config',
          phase: 'Applied Projects',
          weeklyGoal: 'Protect keys, validate untrusted inputs, and handle API errors gracefully.',
          topics: ['Server-side environment variables', 'Rate limiting & safe error messages'],
          skillsToDevelop: ['Security awareness', 'Resilient UX'],
          practicalExercises: ['Verify no secret keys appear in frontend bundles or Git'],
          smallAssignment: 'Add clear fallback messages when an external API is temporarily unavailable.',
          recommendedProject: 'Hardened Full-Stack API Checklist',
        },
        {
          title: 'Capstone Build: End-to-End Web App',
          phase: 'Applied Projects',
          weeklyGoal: 'Combine React, TypeScript, Express, and clean design into one flagship project.',
          topics: ['End-to-end feature flow', 'Clean component & folder structure'],
          skillsToDevelop: ['Project planning', 'Finishing strong'],
          practicalExercises: ['Complete core MVP features before adding extra polish'],
          smallAssignment: 'Ask one friend or classmate to test your app and note confusing steps.',
          recommendedProject: 'Flagship Portfolio Web App',
        },
        {
          title: 'Testing & Performance Cleanup',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Test key user flows and verify fast, smooth rendering on laptop and phone.',
          topics: ['Unit tests for core helpers', 'Bundle checks & error handling'],
          skillsToDevelop: ['Quality discipline', 'Debugging'],
          practicalExercises: ['Test every button, form, and empty/error state systematically'],
          smallAssignment: 'Fix the top 3 UX friction points discovered during testing.',
          recommendedProject: 'QA Checklist & Automated Helpers',
        },
        {
          title: 'Cloud Deployment & Portfolio Storytelling',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Deploy your project to a public HTTPS URL and write a clear case study.',
          topics: ['Cloud Run / container basics', 'README screenshots & resume bullets'],
          skillsToDevelop: ['Shipping live apps', 'Recruiter communication'],
          practicalExercises: ['Test your deployed HTTPS link on your phone'],
          smallAssignment: 'Write 3 impact-focused bullet points describing what you built and learned.',
          recommendedProject: 'Live Portfolio Showcase Site',
        },
        {
          title: 'Interview Readiness & Job Applications',
          phase: 'Interview & Portfolio',
          weeklyGoal: 'Explain architecture choices clearly and practice core coding fundamentals.',
          topics: ['Frontend/backend interview Q&A', 'Walking through real code decisions'],
          skillsToDevelop: ['Technical storytelling', 'Steady confidence'],
          practicalExercises: ['Practice 2 short coding prompts and 1 project walkthrough'],
          smallAssignment: 'Share your live app link with teachers, peers, or on LinkedIn.',
          recommendedProject: 'Application Tracker & Next 90-Day Plan',
        },
      ];

  const weeks: RoadmapWeek[] = rawWeeks.map((w, idx) => {
    const weekNumber = idx + 1;
    return {
      weekNumber,
      title: w.title,
      phase: w.phase,
      weeklyGoal: w.weeklyGoal,
      targetHours: weeklyBudget,
      topics: w.topics,
      skillsToDevelop: w.skillsToDevelop,
      practicalExercises: w.practicalExercises,
      smallAssignment: w.smallAssignment,
      recommendedProject: w.recommendedProject,
      dailyTasks: buildDailyTasks(
        weekNumber,
        w.topics[0],
        w.topics[1] || w.topics[0],
        w.practicalExercises[0],
        w.smallAssignment,
        `Advance "${w.recommendedProject}": complete one working slice and test it thoroughly.`,
        dailyMinutes
      ),
    };
  });

  return {
    overview: `Sample 12-week ${profile.careerGoal} roadmap realistically paced at ${weeklyBudget} hours/week (${profile.dailyHours} hr/day for 6 study days + Day 7 light review).`,
    weeklyHourBudget: weeklyBudget,
    weeks,
    source: 'demo',
    generatedAt: new Date().toISOString(),
  };
}

export function getDemoProjects(profile: UserProfile): ProjectRecommendations {
  const isDataTrack =
    profile.careerGoal === 'AI/ML Developer' ||
    profile.careerGoal === 'Python Developer' ||
    profile.careerGoal === 'Data Analyst';

  const projects: PortfolioProject[] = isDataTrack
    ? [
        {
          id: 'demo-proj-1',
          title: 'University Course Grade & GPA Analyzer',
          difficulty: 'Beginner',
          estimatedWeeks: '1–2 weeks',
          technologies: ['Python', 'Pandas', 'Matplotlib', 'CSV'],
          whatItTeaches: 'Cleaning tabular data, writing reusable Python functions, and producing readable charts.',
          mainFeatures: [
            'Import course grades from a CSV spreadsheet',
            'Calculate semester GPA and cumulative progress',
            'Highlight strongest and weakest subject areas',
            'Export a clean visual summary chart',
          ],
          developmentSteps: [
            'Create a small sample CSV with realistic course rows',
            'Write data-loading and validation helper functions',
            'Compute weighted GPA and category averages using Pandas',
            'Plot semester progression with clear labels',
            'Write a beginner-friendly README with sample output',
          ],
        },
        {
          id: 'demo-proj-2',
          title: 'Tech Internship Skills Trend Dashboard',
          difficulty: 'Intermediate',
          estimatedWeeks: '2–3 weeks',
          technologies: ['Python', 'SQL', 'Pandas', 'Charting Library'],
          whatItTeaches: 'Combining SQL queries, data aggregation, and clear storytelling around real career data.',
          mainFeatures: [
            'Store job postings cleanly in a SQLite/PostgreSQL table',
            'Filter required skills by career role and experience level',
            'Rank top 10 requested tools with trend counts',
            'Generate concise takeaway summaries for students',
          ],
          developmentSteps: [
            'Design a clean relational schema for jobs and skills',
            'Write a Python script to normalize and insert dataset rows',
            'Build reusable SQL queries for role comparisons',
            'Visualize top skills with clean horizontal bar charts',
            'Publish notebook and SQL scripts to GitHub',
          ],
        },
        {
          id: 'demo-proj-3',
          title: 'Smart Expense Categorizer API',
          difficulty: 'Intermediate',
          estimatedWeeks: '3 weeks',
          technologies: ['Python', 'FastAPI', 'scikit-learn', 'Pytest'],
          whatItTeaches: 'Turning a trained text-classification baseline into a validated backend web service.',
          mainFeatures: [
            'Accept expense descriptions via a JSON API endpoint',
            'Predict category labels with confidence guidance',
            'Validate inputs cleanly and return helpful errors',
            'Include automated unit tests for edge cases',
          ],
          developmentSteps: [
            'Prepare a labeled sample dataset of daily expenses',
            'Train and evaluate a simple TF-IDF + Logistic Regression model',
            'Wrap prediction logic in a clean FastAPI route',
            'Add pytest checks for empty and unusual inputs',
            'Deploy container or share clear local run instructions',
          ],
        },
        {
          id: 'demo-proj-4',
          title: 'Personal Study Forecast & Habit Report',
          difficulty: 'Advanced',
          estimatedWeeks: '3–4 weeks',
          technologies: ['Python', 'FastAPI', 'PostgreSQL', 'React'],
          whatItTeaches: 'End-to-end delivery connecting data analysis, backend API design, and a clean web UI.',
          mainFeatures: [
            'Log daily study sessions and topics completed',
            'Track rolling weekly consistency averages',
            'Flag realistic pacing alerts when behind schedule',
            'Export clean PDF/CSV progress reports',
          ],
          developmentSteps: [
            'Plan database tables for sessions and weekly goals',
            'Create backend API endpoints with safe parameterized SQL',
            'Build a clean responsive dashboard summarizing trends',
            'Test mobile layout and empty-state onboarding',
            'Deploy live and link it at the top of your resume',
          ],
        },
      ]
    : [
        {
          id: 'demo-proj-1',
          title: 'Student Internship Application Tracker',
          difficulty: 'Beginner',
          estimatedWeeks: '1–2 weeks',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'localStorage'],
          whatItTeaches: 'Component state, filtering, forms, validation, and saving user data in the browser.',
          mainFeatures: [
            'Add applications with company, role, link, and deadline',
            'Filter cleanly by status (Applied, Interview, Offer)',
            'Track total applications and upcoming follow-ups',
            'Persist entries automatically across browser refreshes',
          ],
          developmentSteps: [
            'Sketch a simple table and add-entry form layout',
            'Define clean TypeScript types for application items',
            'Build add, edit, delete, and status filter interactions',
            'Add localStorage sync and friendly empty states',
            'Deploy online and write a clear GitHub README',
          ],
        },
        {
          id: 'demo-proj-2',
          title: 'Developer Study Timer & Weekly Goal Board',
          difficulty: 'Intermediate',
          estimatedWeeks: '2 weeks',
          technologies: ['React', 'TypeScript', 'Node.js', 'Express'],
          whatItTeaches: 'Full-stack communication between a polished frontend and a validated REST API.',
          mainFeatures: [
            'Create weekly study goals split into daily tasks',
            'Track focus session duration with pause and reset',
            'Review completed vs remaining hours per week',
            'Handle API errors gracefully with retry options',
          ],
          developmentSteps: [
            'Design REST API routes for goals and study sessions',
            'Validate every request body strictly on the server',
            'Connect React hooks to fetch, update, and display tasks',
            'Add keyboard-friendly controls and mobile responsiveness',
            'Verify clean builds and deploy both frontend and server',
          ],
        },
        {
          id: 'demo-proj-3',
          title: 'Campus Event Discovery & RSVP App',
          difficulty: 'Intermediate',
          estimatedWeeks: '3 weeks',
          technologies: ['React', 'Express', 'PostgreSQL', 'REST APIs'],
          whatItTeaches: 'Relational database modeling, search filtering, and real user flows.',
          mainFeatures: [
            'Browse workshops, hackathons, and club meetups',
            'Search by title, category, or upcoming date',
            'Save favorite events and track seat availability',
            'Responsive cards that read cleanly on phone screens',
          ],
          developmentSteps: [
            'Model Events and Registrations tables with foreign keys',
            'Write safe parameterized SQL queries for search and filters',
            'Build clean list and detail views with clear typography',
            'Test empty searches, past events, and slow network states',
            'Document architecture and screenshots in GitHub',
          ],
        },
        {
          id: 'demo-proj-4',
          title: 'Portfolio Code Snippet & Notes Vault',
          difficulty: 'Advanced',
          estimatedWeeks: '3–4 weeks',
          technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Testing'],
          whatItTeaches: 'Production habits: clean architecture, search UX, automated tests, and cloud deployment.',
          mainFeatures: [
            'Save reusable code snippets organized by language',
            'Instant search across titles, tags, and notes',
            'One-click copy with clear feedback toast',
            'Export backup JSON and verify core logic with tests',
          ],
          developmentSteps: [
            'Plan clean folder structure separating UI, API, and DB',
            'Implement CRUD API with rate limiting and input validation',
            'Add fast client-side filtering and syntax-clean preview',
            'Write unit tests covering parsing and validation helpers',
            'Deploy to Cloud Run and showcase as your flagship project',
          ],
        },
      ];

  return {
    intro: `Sample portfolio projects selected for a ${profile.experienceLevel.toLowerCase()} learner targeting ${profile.careerGoal}. Start with Project 1 to build momentum, then finish 2–3 strong projects for your GitHub and resume.`,
    projects,
    source: 'demo',
    generatedAt: new Date().toISOString(),
  };
}
