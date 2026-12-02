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
 * Centralized portfolio data.
 * All displayed personal details, copy, doors, roadmap milestones, and links live here.
 */
export const PORTFOLIO_DATA: PortfolioProfile = {
  name: 'Tarunika.B',
  stitchedName: 'TARUNIKA.B',
  titles: ['Creative Developer', 'Frontend Developer', '3D Enthusiast'],
  introduction:
    "Hello! I'm Tarunika, a passionate developer who enjoys building creative digital experiences by combining technology, design and innovation.",
  tagline: 'Every stitch tells a story. Every project creates a possibility.',
  ctaLabel: 'Explore My Portfolio',
  profileImageUrl: null,
  profileInitials: 'TB',
};

export const PORTFOLIO_DOORS: PortfolioDoorItem[] = [
  {
    id: 'craft',
    number: '01',
    title: 'Craft & Skills',
    subtitle: 'Creative dev, frontend craft & 3D.',
    accent: 'terracotta',
  },
  {
    id: 'projects',
    number: '02',
    title: 'Projects',
    subtitle: 'Woven works & interactive builds.',
    accent: 'sage',
  },
  {
    id: 'connect',
    number: '03',
    title: 'Connect',
    subtitle: 'Say hello & reach out.',
    accent: 'rose',
  },
];

export const CRAFT_FOCUS_AREAS: CraftFocusItem[] = [
  {
    id: 'creative-dev',
    title: 'Creative Developer',
    description:
      'Blending interactive storytelling, motion choreography, and tactile handmade aesthetics into memorable web experiences.',
    accentColor: 'terracotta',
  },
  {
    id: 'frontend-dev',
    title: 'Frontend Developer',
    description:
      'Building responsive, accessible, component-driven interfaces with React, TypeScript, and thoughtful visual hierarchy.',
    accentColor: 'sage',
  },
  {
    id: '3d-enthusiast',
    title: '3D Enthusiast',
    description:
      'Exploring real-time WebGL, Three.js geometry, procedural materials, and lighting to bring physical craft depth to the browser.',
    accentColor: 'rose',
  },
];

export const PORTFOLIO_PROJECTS: ProjectSlotItem[] = [
  {
    id: 'crochet-portfolio',
    title: 'Interactive 3D Crochet Portfolio',
    category: 'Creative Web & 3D',
    summary:
      'A handcrafted textile portfolio opening with a real-time 3D crochet hook, procedural spun yarn textures, and cinematic camera choreography.',
    tags: ['React', 'TypeScript', 'Three.js', 'GSAP'],
    statusLabel: 'Live Experience',
  },
  {
    id: 'project-slot-2',
    title: 'Upcoming Craft Showcase',
    category: 'Frontend & Motion',
    summary:
      'Space reserved in your centralized portfolio data file to feature your next web interface or interactive design study.',
    tags: ['React', 'UI Craft', 'Animation'],
    statusLabel: 'Ready to Customize',
  },
  {
    id: 'project-slot-3',
    title: 'Upcoming 3D Exploration',
    category: '3D & Interactive',
    summary:
      'Space reserved in your centralized portfolio data file to showcase your next spatial web or Three.js experiment.',
    tags: ['Three.js', 'WebGL', 'Design'],
    statusLabel: 'Ready to Customize',
  },
];

export const CONNECT_CHANNELS: ConnectChannel[] = [
  {
    id: 'email',
    label: 'Email',
    value: 'Add your email in src/data/portfolio.ts',
    href: null,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'Add your GitHub link in src/data/portfolio.ts',
    href: null,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'Add your LinkedIn link in src/data/portfolio.ts',
    href: null,
  },
];

/**
 * Interactive Journey Roadmap stops displayed when each door opens.
 * Add your personal achievements, milestones, projects, and links here.
 */
export const DOOR_JOURNEYS: Record<DoorPageId, DoorJourneyConfig> = {
  craft: {
    kicker: 'Door 01 / Journey Map',
    heading: 'Craft, Skills & Milestones',
    intro:
      'Follow the stitched trail through my core creative disciplines and customizable achievement stops.',
    accent: 'terracotta',
    stops: [
      {
        id: 'craft-stop-1',
        step: '01',
        kind: 'Core Discipline',
        title: 'Creative Developer',
        summary:
          'Blending technology, design, and innovation into expressive digital experiences.',
        details:
          'Focused on crafting interactive stories on the web—pairing tactile aesthetics, smooth GSAP timelines, and thoughtful visual rhythm so every interaction feels intentional.',
        tags: ['Creative Coding', 'GSAP Motion', 'Visual Storytelling'],
      },
      {
        id: 'craft-stop-2',
        step: '02',
        kind: 'Core Discipline',
        title: 'Frontend Developer',
        summary:
          'Building clean, responsive, component-driven web applications.',
        details:
          'Structured React and TypeScript architecture with responsive layouts, accessible reduced-motion fallbacks, and fine-tuned CSS styling.',
        tags: ['React', 'TypeScript', 'Responsive UI'],
      },
      {
        id: 'craft-stop-3',
        step: '03',
        kind: 'Core Discipline',
        title: '3D Enthusiast',
        summary:
          'Bringing depth, procedural materials, and real-time lighting to the browser.',
        details:
          'Creating Three.js and React Three Fiber scenes with custom geometry, physically-based yarn textures, shadows, and camera choreography.',
        tags: ['Three.js', 'React Three Fiber', 'WebGL'],
      },
      {
        id: 'craft-stop-4',
        step: '04',
        kind: 'Achievement Slot',
        title: 'Add Your Achievement or Milestone',
        summary:
          'Reserved stop in src/data/portfolio.ts for your personal achievement, award, or certification.',
        details:
          'Edit DOOR_JOURNEYS.craft.stops in src/data/portfolio.ts to add your own achievements, hackathon recognitions, or milestones along this stitched roadmap.',
        tags: ['Editable in portfolio.ts', 'Milestone'],
      },
    ],
  },
  projects: {
    kicker: 'Door 02 / Journey Map',
    heading: 'Project Journey & Works',
    intro:
      'Step along the yarn trail and click any stop to open its full story card.',
    accent: 'sage',
    stops: [
      {
        id: 'proj-stop-1',
        step: '01',
        kind: 'Live Experience',
        title: 'Interactive 3D Crochet Portfolio',
        summary:
          'A handmade textile portfolio opening with a real-time 3D crochet hook stitching TARUNIKA.B.',
        details:
          'Features procedural 3-ply terracotta yarn materials, interlocking braided V-stitches, a dynamic working yarn strand unwinding from a 3D yarn ball, torn-fabric transitions, and interactive doors.',
        tags: ['React', 'TypeScript', 'Three.js', 'GSAP'],
      },
      {
        id: 'proj-stop-2',
        step: '02',
        kind: 'Project Slot',
        title: 'Featured Project Milestone 02',
        summary:
          'Reserved showcase slot in src/data/portfolio.ts for your frontend or creative web project.',
        details:
          'Customize this stop in DOOR_JOURNEYS.projects.stops with your project title, live link, tech stack, and highlights.',
        tags: ['Frontend', 'UI Craft', 'Customizable'],
      },
      {
        id: 'proj-stop-3',
        step: '03',
        kind: 'Project Slot',
        title: 'Featured Project Milestone 03',
        summary:
          'Reserved showcase slot in src/data/portfolio.ts for your 3D or interactive experiment.',
        details:
          'Add your Three.js scenes, interactive prototypes, or creative development builds directly in src/data/portfolio.ts.',
        tags: ['Three.js', '3D Web', 'Customizable'],
      },
    ],
  },
  connect: {
    kicker: 'Door 03 / Journey Map',
    heading: 'Connect & Collaborations',
    intro:
      'Every stitch tells a story—follow the final trail to reach out or connect.',
    accent: 'rose',
    stops: [
      {
        id: 'connect-stop-1',
        step: '01',
        kind: 'Direct Reach',
        title: 'Email',
        summary: 'Add your preferred email address in src/data/portfolio.ts.',
        details:
          'Open src/data/portfolio.ts and set both summary/details and href (e.g. mailto:...) on connect-stop-1 so visitors can email you directly from this pop-up.',
        tags: ['Email', 'Editable in portfolio.ts'],
        href: null,
      },
      {
        id: 'connect-stop-2',
        step: '02',
        kind: 'Code & Builds',
        title: 'GitHub',
        summary: 'Add your GitHub profile URL in src/data/portfolio.ts.',
        details:
          'Link your repositories and creative code experiments here by setting href on connect-stop-2 in src/data/portfolio.ts.',
        tags: ['GitHub', 'Open Source'],
        href: null,
      },
      {
        id: 'connect-stop-3',
        step: '03',
        kind: 'Network',
        title: 'LinkedIn',
        summary: 'Add your LinkedIn profile URL in src/data/portfolio.ts.',
        details:
          'Update connect-stop-3 in src/data/portfolio.ts with your LinkedIn URL to enable one-click visiting from this roadmap pop-up.',
        tags: ['LinkedIn', 'Connect'],
        href: null,
      },
    ],
  },
};
