export interface ResumeEducationItem {
  qualification: string;
  institution: string;
  duration: string;
  score: string;
}

export interface ResumeSkillItem {
  category: string;
  value: string;
}

export interface ResumeProjectItem {
  title: string;
  technologies: string;
  descriptions: string[];
  github: string;
}

export const PROFESSIONAL_SUMMARY =
  'Computer Science and Engineering student with a strong foundation in programming, web development, database management, and REST APIs. Skilled in C, Python, Java, HTML, CSS, JavaScript, React.js, and MySQL, with hands-on experience developing interactive web applications, integrating REST APIs, and building projects such as StyleLab (an interactive CSS playground), GitHub Profile Viewer, and an e-commerce UI clone. Seeking an entry-level software development opportunity to apply technical skills, solve real-world problems, and grow in a professional environment.';

export const EDUCATION: ResumeEducationItem[] = [
  {
    qualification: 'B.E. in Computer Science and Engineering',
    institution: 'Sri Indu College of Engineering & Technology, Hyderabad',
    duration: '2023 – Present',
    score: 'CGPA: 8.59 / 10 [Till 6th Semester]',
  },
  {
    qualification: 'Telangana State Board of Intermediate Education',
    institution: 'SR Junior College',
    duration: '2021 – 2023',
    score: 'PERCENTAGE: 92.7',
  },
  {
    qualification: 'Board of Secondary Education',
    institution: 'Shanthi Nikethan Talent School',
    duration: '2021',
    score: 'CGPA: 10 / 10',
  },
];

export const SKILLS: ResumeSkillItem[] = [
  { category: 'Programming:', value: 'C, Python, Java' },
  {
    category: 'Python ML Libraries:',
    value: 'NumPy, pandas, Matplotlib, scikit-learn',
  },
  { category: 'Frontend:', value: 'HTML5, CSS3, JavaScript' },
  { category: 'Frameworks & Libraries:', value: 'React.js, Tailwind CSS' },
  { category: 'Build Tools:', value: 'Vite' },
  { category: 'Database:', value: 'MySQL' },
  { category: 'Tools:', value: 'Git, GitHub, VS Code' },
  {
    category: 'AI Tools:',
    value:
      'Cursor, Google Antigravity, ChatGPT, Claude, Gamma, Google AI Studio',
  },
];

export const RESUME_PROJECTS: ResumeProjectItem[] = [
  {
    title: 'StyleLab – Interactive CSS Playground',
    technologies: 'React.js, JavaScript, HTML5, CSS3, Tailwind CSS',
    descriptions: [
      'Developed an interactive CSS learning and development platform featuring 10 playground modules with real-time visual previews and dynamic CSS code generation.',
      'Implemented responsive viewport simulation, customizable presets, fullscreen editing, resizable panels and persistent preferences using LocalStorage.',
      'Integrated interactive educational guides, syntax highlighting and HTML/CSS export functionality.',
    ],
    github: 'https://github.com/reader-4567/StyleLab',
  },
  {
    title: 'Amazon Clone UI',
    technologies: 'HTML5, CSS3',
    descriptions: [
      'Developed an Amazon-inspired e-commerce homepage using HTML5 and CSS3.',
      'Designed a multi-section interface with navigation, search, hero banner, product categories, promotions, and footer.',
      "Recreated Amazon's layout with CSS styling, hover effects, product cards, and dropdown menus.",
    ],
    github: 'https://github.com/reader-4567/Amazon-UI-Clone',
  },
  {
    title: 'GitHub Profile Viewer',
    technologies: 'HTML5, CSS3, JavaScript, GitHub REST API',
    descriptions: [
      'Developed an interactive GitHub Profile Viewer using HTML5, CSS3, and JavaScript.',
      'Used fetch(), async/await, and the GitHub REST API to retrieve profile and repository data.',
      'Implemented username search and dynamic display of GitHub profile details and repositories.',
    ],
    github: 'https://github.com/reader-4567/Github-Profile-Viewer',
  },
];

export const CERTIFICATIONS: string[] = [
  'Infosys Foundation Finishing School for Employability Program – Test Engineer (Grade A)',
  'Merit Certificate on Technical Whiz Quiz',
  'TCS ION Career Edge – Program Professional Program',
  'LinkedIn Learning – Introduction to Web Design and Development',
  'LinkedIn Learning – Python Essential Training',
  'Gen AI Powered Data Analytics Job Simulation',
];
