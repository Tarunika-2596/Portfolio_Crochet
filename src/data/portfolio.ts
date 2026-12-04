import type {
  ConnectChannel,
  CraftFocusItem,
  DoorJourneyConfig,
  DoorPageId,
  PortfolioDoorItem,
  PortfolioProfile,
  ProjectSlotItem,
} from '../types/portfolio';

/**
 * Centralized portfolio data populated from Tarunika B's resume and portrait.
 */
export const PORTFOLIO_SCHEMA_VERSION = 29;

export const PORTFOLIO_DATA: PortfolioProfile = {
  name: 'Tarunika.B',
  stitchedName: 'TARUNIKA.B',
  titles: ['Full-Stack Developer', 'MERN & AI Builder', '3D Enthusiast'],
  introduction:
    "Hello! I'm Tarunika, a passionate developer who enjoys weaving together thoughtful code, design, and interactive experiences. Step inside to explore what I've been crafting.",
  tagline: 'Every stitch tells a story. Every project creates a possibility.',
  ctaLabel: 'Explore My Portfolio',
  profileImageUrl: '/images/tarunika-cream.jpg',
  profileInitials: 'TB',
};

export const PORTFOLIO_DOORS: PortfolioDoorItem[] = [
  {
    id: 'projects',
    number: '01',
    title: 'Projects',
    subtitle: 'HearAid, NITC Attendance, Cartoon AI & Web.',
    accent: 'terracotta',
  },
  {
    id: 'achievements',
    number: '02',
    title: 'Achievements',
    subtitle: 'Hackathon victories & 4x wins.',
    accent: 'sage',
  },
  {
    id: 'internships',
    number: '03',
    title: 'Internships',
    subtitle: 'NIT Calicut & InterAptitudeHemGuru.',
    accent: 'rose',
  },
  {
    id: 'certifications',
    number: '04',
    title: 'Certifications',
    subtitle: 'Verified credentials & badges.',
    accent: 'ochre',
  },
];

export const CRAFT_FOCUS_AREAS: CraftFocusItem[] = [
  {
    id: 'fullstack-dev',
    title: 'Full-Stack & MERN Developer',
    description:
      'Building end-to-end applications across React, Express, Node.js, MongoDB, Django, Flask, Spring Boot, and SQL.',
    accentColor: 'terracotta',
  },
  {
    id: 'ai-3d-dev',
    title: '3D Web & AI Builder',
    description:
      'Combining Three.js 3D coordinate animation, speech recognition, NLP, diffusion models, and WebSockets into accessible experiences.',
    accentColor: 'sage',
  },
  {
    id: 'hackathon-winner',
    title: 'Hackathon Winner & Intern',
    description:
      'Summer Software Development Intern at NIT Calicut, MERN Intern at InterAptitudeHemGuru, and multi-hackathon winner.',
    accentColor: 'rose',
  },
];

export const PORTFOLIO_PROJECTS: ProjectSlotItem[] = [
  {
    id: 'hearaid',
    title: 'HearAid',
    category: 'Full-Stack & 3D Sign Language',
    summary:
      'Real-time speech-to-text web app mapping spoken language onto 3D (x, y, z) sign language gesture animations for inclusive communication.',
    tags: ['React', 'Three.js', 'Socket.io', 'Node.js', 'MongoDB'],
    statusLabel: 'February 2026',
  },
  {
    id: 'nitc-attendance',
    title: 'NITC Attendance',
    category: 'Mobile Academic Solution',
    summary:
      'Digital Flutter solution for efficiently managing faculty attendance, courses, student records, and Excel reports.',
    tags: ['Flutter', 'Dart', 'SQLite', 'Material Design'],
    statusLabel: 'June 2026',
  },
  {
    id: 'cartoon-movie-generator',
    title: 'Cartoon Movie Generator',
    category: 'AI & Video Synthesis',
    summary:
      'AI-driven Python web app turning user story prompts into animated cartoon videos with NLP scene parsing, diffusion frames, TTS, and FFmpeg.',
    tags: ['Python', 'Flask/Django', 'NLP', 'Diffusion', 'FFmpeg'],
    statusLabel: 'August 2025',
  },
  {
    id: 'birthday-remainder',
    title: 'Birthday Remainder',
    category: 'Full-Stack Web App',
    summary:
      "Responsive Django web app to add, view, update, and delete birthdays with SQLite ORM and Today's Birthdays dashboard.",
    tags: ['Django', 'Python', 'SQLite ORM', 'HTML/CSS'],
    statusLabel: 'March 2025',
  },
  {
    id: 'certifyhub',
    title: 'CertifyHub',
    category: 'Certificate Vault Platform',
    summary:
      'A digital certificate vault where users can save, organize, and keep their certificates safe without losing them.',
    tags: ['Certificate Vault', 'Secure Storage', 'Web Platform'],
    statusLabel: 'Featured Build',
  },
];

export interface ContactDetailItem extends ConnectChannel {
  kicker: string;
  description: string;
}

export const CONTACT_EMAIL = 'tarunikabaktha@gmail.com';

export const CONNECT_CHANNELS: ContactDetailItem[] = [
  {
    id: 'email',
    kicker: 'Direct Email',
    label: 'Email',
    value: CONTACT_EMAIL,
    description: 'Reach out anytime for internships, hackathons, or software collaborations.',
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    id: 'phone',
    kicker: 'Phone',
    label: 'Phone',
    value: '+91 8248039422',
    description: 'Available for quick calls, interview scheduling, and project demos.',
    href: 'tel:+918248039422',
  },
  {
    id: 'github',
    kicker: 'Code & Builds',
    label: 'GitHub',
    value: 'github.com/Tarunika-2596',
    description: 'Browse source repositories for HearAid, Cartoon Movie Generator, and more.',
    href: 'https://github.com/Tarunika-2596',
  },
  {
    id: 'linkedin',
    kicker: 'Professional Network',
    label: 'LinkedIn',
    value: 'linkedin.com/in/tarunika-b-ab0846333',
    description: 'Connect professionally for software roles and technical updates.',
    href: 'https://www.linkedin.com/in/tarunika-b-ab0846333/',
  },
  {
    id: 'self-intro',
    kicker: 'Introduction',
    label: 'Self-Intro Video',
    value: 'Watch on Google Drive',
    description: 'A quick personal introduction covering my background, projects, and goals.',
    href: 'https://drive.google.com/file/d/1rPKROU6OC96NKGvCEfCXg46X_QOfh9GL/view?usp=sharing',
  },
];

/**
 * Floating 3D gallery items for the 4 Door rooms:
 * Door 01: Projects
 * Door 02: Achievements
 * Door 03: Internships
 * Door 04: Certifications (supports certificate image uploads)
 */
export const DOOR_JOURNEYS: Record<DoorPageId, DoorJourneyConfig> = {
  projects: {
    kicker: 'Door 01 / Projects',
    heading: 'Projects & Engineering Builds',
    intro:
      'Click any floating studio display to inspect architecture, tech stack, and GitHub repository links.',
    accent: 'terracotta',
    stops: [
      {
        id: 'proj-hearaid',
        step: '01',
        kind: 'February 2026 • Flagship',
        title: 'HearAid — Speech to 3D Sign Language',
        summary:
          'Converts real-time speech into text and maps it to stored 3D (x, y, z) sign language animation coordinates.',
        details:
          'Developed an inclusive communication platform using React, Three.js, React Speech Recognition, Socket.io, and Bootstrap on the frontend with Node.js, Express, MongoDB, Mongoose, and Socket.io on the backend. Winner of 4 inter-collegiate project presentations.',
        tags: ['React', 'Three.js', 'Socket.io', 'Node.js', 'MongoDB'],
        href: 'https://github.com/cse253/HEARAIDNEWW.git',
      },
      {
        id: 'proj-nitc-attendance',
        step: '02',
        kind: 'June 2026 • Mobile App',
        title: 'NITC Attendance Management System',
        summary:
          'Digital Flutter solution for efficiently managing faculty attendance, courses, student records, and Excel reports.',
        details:
          'Built with Flutter, Dart, SQLite, Shared Preferences, Excel Package, and Material Design using Android Studio, VS Code, and GitHub. Simplifies attendance tracking, reduces manual work, and ensures accurate, organized academic records.',
        tags: ['Flutter', 'Dart', 'SQLite', 'Excel Export'],
        href: 'https://github.com/Tarunika-2596/Faculty-Attendance-Management-System.git',
      },
      {
        id: 'proj-cartoon-generator',
        step: '03',
        kind: 'August 2025 • Generative AI',
        title: 'Cartoon Movie Generator',
        summary:
          'AI-driven web app turning story text into cartoon videos with NLP, diffusion imagery, TTS, and FFmpeg.',
        details:
          'Uses NLP for scene and story understanding, Text-to-Image diffusion models for cartoon frame generation, dialogue speech bubbles, TTS narration, and FFmpeg video assembly inside a Flask/Django web UI.',
        tags: ['Python', 'Flask/Django', 'Diffusion AI', 'FFmpeg'],
        href: 'https://github.com/Tarunika-2596/cartoon_movie_generator.git',
      },
      {
        id: 'proj-birthday-remainder',
        step: '04',
        kind: 'March 2025 • Web App',
        title: 'Birthday Remainder',
        summary:
          "Responsive Django web app to add, view, update, and delete birthdays with a Today's Birthdays dashboard.",
        details:
          'Built with Django, Python, HTML, and CSS. Migrated file-based records to SQLite via Django ORM with server-side form validation and clean mobile-friendly navigation.',
        tags: ['Django', 'Python', 'SQLite ORM', 'HTML/CSS'],
        href: 'https://github.com/Tarunika-2596/Birthday-Remainder.git',
      },
      {
        id: 'proj-certifyhub',
        step: '05',
        kind: 'Certificate Vault Platform',
        title: 'CertifyHub',
        summary:
          'A platform where users can save their certificates safely without losing them, acting as a personal certificate vault.',
        details:
          'CertifyHub is a dedicated certificate vault platform built so users can securely store, organize, and retrieve all their academic and achievement certificates in one place without risking loss or misplacement.',
        tags: ['Certificate Vault', 'Secure Storage', 'Web Platform'],
        href: 'https://github.com/Tarunika-2596/CertifyHub.git',
      },
    ],
  },
  achievements: {
    kicker: 'Door 02 / Achievements',
    heading: 'Hackathon Wins & Honors',
    intro:
      'Click any floating display to explore hackathon victories, project presentation wins, and national finalist highlights.',
    accent: 'sage',
    stops: [
      {
        id: 'ach-melinia',
        step: '01',
        kind: '2026 • Hackathon Winner',
        title: "Melinia '26 — Flagship Hackathon Winner",
        summary:
          "First-place winners of the Melinia '26 flagship hackathon event with Rs. 10,000 cash prize.",
        details:
          "Led prototype architecture and rapid full-stack execution to win the Rs. 10,000 flagship hackathon championship at Melinia '26.",
        tags: ['Winner', 'Rs. 10,000 Prize', '2026'],
        imageUrl: '/images/achievements/melinia-26.jpg',
      },
      {
        id: 'ach-wie-hacks',
        step: '02',
        kind: '2026 • IEEE Winner',
        title: 'WIE Hacks 2026 — IEEE Winners',
        summary:
          'Emerged as winners at the 2026 IEEE Women in Engineering (WIE) Hacks competition.',
        details:
          'Designed, engineered, and pitched a high-impact technical prototype to claim first place at IEEE WIE Hacks 2026.',
        tags: ['IEEE', 'WIE Hacks', 'Winner', '2026'],
        imageUrl: '/images/achievements/wie-hacks-2026.jpg',
      },
      {
        id: 'ach-hearaid-4x',
        step: '03',
        kind: '2026 • 4x Champion',
        title: '4x Project Presentation Winner (HearAid)',
        summary:
          'HearAid won 4 separate project presentation events for real-time speech-to-3D accessibility.',
        details:
          'Showcased live speech recognition driving 3D (x, y, z) sign language coordinates across four competitive project presentations, winning first prize in all four.',
        tags: ['4x Winner', 'HearAid', 'Accessibility'],
        imageUrl: '/images/achievements/hearaid-4x-winner.jpg',
      },
      {
        id: 'ach-skillawake',
        step: '04',
        kind: '2026 • MSME Runner-Up',
        title: 'SkillAwake — MSME Hackathon Runner-Up',
        summary:
          'Secured Runner-Up finish at the SkillAwake MSME Hackathon in 2026.',
        details:
          'Built a practical, user-tested solution under hackathon time constraints to win the MSME Hackathon Runner-Up honor.',
        tags: ['Runner-Up', 'MSME', '2026'],
        imageUrl: '/images/achievements/skillawake-2026.jpg',
      },
      {
        id: 'ach-adya-ai',
        step: '05',
        kind: '2025 • Finalist',
        title: 'Adya AI Hack N Thon — Finalist',
        summary:
          'Selected as Finalist at the Adya AI Hack N Thon competition in 2025.',
        details:
          'Advanced through competitive evaluation rounds with an applied AI solution at Adya AI Hack N Thon 2025.',
        tags: ['Finalist', 'AI Hackathon', '2025'],
      },
      {
        id: 'ach-hack-horizon',
        step: '06',
        kind: '2025 • Top 50 / 300 Teams',
        title: 'Hack The Horizon — Top 50 (ATHLIXURE)',
        summary:
          'Shortlisted among the Top 50 out of 300 competing teams at Hack The Horizon 2025.',
        details:
          'Team ATHLIXURE was shortlisted into the Top 50 out of 300 participating teams for problem framing, design clarity, and technical execution.',
        tags: ['Top 50 / 300', 'ATHLIXURE', '2025'],
        imageUrl: '/images/achievements/hack-the-horizon.jpg',
      },
      {
        id: 'ach-mini-expo',
        step: '07',
        kind: 'Sri Eshwar College of Engineering • 3rd Place',
        title: 'MINI Project Expo — Third Place Winner',
        summary:
          'Won Third Place at the MINI Project Expo hosted at Sri Eshwar College of Engineering.',
        details:
          'Presented our team project at the MINI Project Expo at Sri Eshwar College of Engineering and secured Third Place among participating student teams.',
        tags: ['Third Place', 'MINI Project Expo', 'Sri Eshwar'],
        imageUrl: '/images/achievements/mini-project-expo.jpg',
      },
    ],
  },
  internships: {
    kicker: 'Door 03 / Internships',
    heading: 'Industry & Research Internships',
    intro:
      'Hands-on software engineering internships across Java desktop systems at NIT Calicut and full-stack MERN development.',
    accent: 'rose',
    stops: [
      {
        id: 'intern-nitc',
        step: '01',
        kind: '2026 • Summer Internship • NIT Calicut',
        title: 'Software Development — Summer Internship at NIT, Calicut',
        summary:
          'Completed a one-month Summer Internship Programme at the National Institute of Technology Calicut (NITC), developing an Offline Standalone Faculty Attendance Management System.',
        details:
          'Designed and implemented a standalone offline desktop application at NIT Calicut using Java, Java Swing, MySQL, and JDBC. Managed faculty attendance tracking, structured course records, and local MySQL persistence without relying on internet connectivity.',
        tags: ['NIT Calicut', 'Java', 'Java Swing', 'MySQL', 'JDBC'],
        imageUrl: '/images/nit-calicut-internship.jpg',
      },
      {
        id: 'intern-mern',
        step: '02',
        kind: 'December 2025 • MERN Stack Internship',
        title: 'MERN Stack Development — InterAptitudeHemGuru',
        summary:
          'Completed a one-month MERN Stack internship (December 2025), developing a full-stack Movie Booking System.',
        details:
          'Developed an end-to-end Movie Booking System combining MongoDB, Express.js, React, Node.js, and Flowise workflows—supporting interactive seat & showtime booking flows backed by REST APIs and database persistence.',
        tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Flowise'],
        imageUrl: '/images/mern-internship-certificate.jpg',
      },
    ],
  },
  certifications: {
    kicker: 'Door 04 / Certifications',
    heading: 'Certifications & Credentials',
    intro:
      'Verified certifications and technical credentials across AWS Cloud, MERN, Java, SQL, Python, and Data Structures.',
    accent: 'ochre',
    stops: [
      {
        id: 'cert-aws-cp',
        step: '01',
        kind: '2026 • Amazon Web Services',
        title: 'AWS Certified Cloud Practitioner',
        summary:
          'Earned the AWS Certified Cloud Practitioner credential (Issued Nov 30, 2026 – Valid Nov 30, 2029).',
        details:
          'Validation Number: ac1d437e64864efe9166a9420b6c1d4d. Validates foundational cloud fluency across AWS core services, security, billing, and cloud architecture.',
        tags: ['AWS Certified', 'Cloud', '2026–2029'],
        href: 'https://aws.amazon.com/verification',
        imageUrl: '/images/certifications/aws-cloud-practitioner.jpg',
      },
      {
        id: 'cert-nptel-ob',
        step: '02',
        kind: 'Jul–Oct 2026 • NPTEL Elite (IIT Hyderabad)',
        title: 'NPTEL — Organisational Behaviour (Elite)',
        summary:
          'Awarded Elite NPTEL Online Certification with 76% consolidated score in the 12-week Organisational Behaviour course.',
        details:
          'Completed 25/25 in online assignments and 51/75 in the proctored exam (Roll No: NPTEL26MG113S1384107040) conducted by IIT Hyderabad via SWAYAM-NPTEL.',
        tags: ['NPTEL Elite', 'IIT Hyderabad', '76% Score'],
        imageUrl: '/images/certifications/nptel-organisational-behaviour.jpg',
      },
      {
        id: 'cert-nptel-dt',
        step: '03',
        kind: 'Jan–Feb 2026 • NPTEL Elite (IIT Madras)',
        title: 'NPTEL — Design Thinking - A Primer (Elite)',
        summary:
          'Awarded Elite NPTEL Online Certification with 67% consolidated score in Design Thinking - A Primer (4-week course).',
        details:
          'Scored 22.33/25 in online assignments and 45/75 in the proctored exam (Roll No: NPTEL26MG51S353705115) offered by IIT Madras via SWAYAM-NPTEL.',
        tags: ['NPTEL Elite', 'IIT Madras', 'Design Thinking'],
        imageUrl: '/images/certifications/nptel-design-thinking.jpg',
      },
      {
        id: 'cert-mern',
        step: '04',
        kind: '2026 • Udemy',
        title: 'Modern MERN Stack | React Node Express MongoDB',
        summary:
          'Completed comprehensive full-stack MERN certification on Udemy (2026).',
        details:
          'Covered REST APIs, React state & hooks, Node.js, Express routing/middleware, and MongoDB schema modeling.',
        tags: ['Udemy', 'MERN Stack', '2026'],
        imageUrl: '/images/certifications/modern-mern-stack.png',
      },
      {
        id: 'cert-oracle-java',
        step: '05',
        kind: '2025 • Oracle',
        title: 'Oracle Badge in Java Programming',
        summary:
          'Earned the official Oracle Badge recognizing Java Programming proficiency (2025).',
        details:
          'Validated object-oriented design, core Java APIs, collections, exception handling, and strong coding fundamentals.',
        tags: ['Oracle Badge', 'Java', '2025'],
        imageUrl: '/images/certifications/oracle-java-badge.png',
      },
      {
        id: 'cert-hackerrank-sql',
        step: '06',
        kind: '2025 • HackerRank',
        title: 'Certified in SQL (Basics, Intermediate, Advanced)',
        summary:
          'Cleared all three HackerRank SQL certifications: Basics, Intermediate, and Advanced (2025).',
        details:
          'Demonstrated mastery across joins, aggregations, window functions, subqueries, and relational query optimization.',
        tags: ['HackerRank', 'SQL', '2025'],
        imageUrl: '/images/certifications/hackerrank-sql-combined.png',
      },
      {
        id: 'cert-dsa-cpp',
        step: '07',
        kind: '2025 • Udemy',
        title: 'Mastered Data Structure & Algorithm in C and C++',
        summary:
          'Completed intensive Data Structures and Algorithms training in C and C++ (2025).',
        details:
          'Studied recursion, arrays, linked lists, stacks, queues, trees, graphs, sorting, and dynamic programming.',
        tags: ['Udemy', 'DSA', 'C / C++'],
        imageUrl: '/images/certifications/dsa-cpp-mastery.jpg',
      },
      {
        id: 'cert-python',
        step: '08',
        kind: '2025 • Udemy',
        title: 'Certified in Python Programming Language MasterClass',
        summary:
          'Completed full Python Programming MasterClass certification on Udemy (2025).',
        details:
          'Covered core Python, OOP, file handling, modules, scripting, and application foundations.',
        tags: ['Udemy', 'Python', '2025'],
        imageUrl: '/images/certifications/python-masterclass.png',
      },
      {
        id: 'cert-complete-java',
        step: '09',
        kind: '2025 • Udemy',
        title: 'Certified in Complete Java-Programming',
        summary:
          'Completed Complete Java-Programming course certification on Udemy (2025).',
        details:
          'Built hands-on OOP programs, multi-threading exercises, JDBC connectivity, and modular Java code.',
        tags: ['Udemy', 'Java', '2025'],
        imageUrl: '/images/certifications/complete-java-programming.jpg',
      },
    ],
  },
};
