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
  'Computer Science and Engineering student with a strong foundation in programming, web development, database management, and REST APIs. Skilled in C, Python, Java, HTML, CSS, JavaScript, React.js, and MySQL, with hands-on experience developing interactive web applications, integrating REST APIs, and building projects such as a GitHub Profile Viewer, e-commerce UI clone, and Tic-Tac-Toe game. Seeking an entry-level software development opportunity to apply technical skills, solve real-world problems, and grow in a professional environment.';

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
  { category: 'Frontend:', value: 'HTML5, CSS3, JavaScript, React.js' },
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
    title: 'Tic-Tac-Toe Game',
    technologies: 'HTML5, CSS3, JavaScript',
    descriptions: [
      'Developed an interactive Tic-Tac-Toe game using HTML5, CSS3, and JavaScript.',
      'Implemented game logic to detect wins, draws, and player turns.',
      'Added a restart feature to reset the game board.',
    ],
    github: 'https://github.com/reader-4567/Tic-Tac-Toe',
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
