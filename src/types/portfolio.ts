export interface PortfolioProfile {
  name: string;
  stitchedName: string;
  titles: string[];
  introduction: string;
  tagline: string;
  ctaLabel: string;
  profileImageUrl: string | null;
  profileInitials: string;
}

export interface CraftFocusItem {
  id: string;
  title: string;
  description: string;
  accentColor: 'terracotta' | 'sage' | 'rose';
}

export interface ProjectSlotItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
  statusLabel: string;
}

export type DoorPageId =
  | 'projects'
  | 'achievements'
  | 'internships'
  | 'certifications';

export type DoorAccent = 'terracotta' | 'sage' | 'rose' | 'ochre';

export interface PortfolioDoorItem {
  id: DoorPageId;
  number: string;
  title: string;
  subtitle: string;
  accent: DoorAccent;
}

export interface ConnectChannel {
  id: string;
  label: string;
  value: string;
  href: string | null;
}

export interface JourneyStopItem {
  id: string;
  step: string;
  kind: string;
  title: string;
  summary: string;
  details: string;
  tags: string[];
  href?: string | null;
  imageUrl?: string | null;
}

export interface DoorJourneyConfig {
  kicker: string;
  heading: string;
  intro: string;
  accent: DoorAccent;
  stops: JourneyStopItem[];
}

export interface EmbroideryStroke {
  id: string;
  d: string;
  /** Number of subtle stitch dips along this stroke for natural sewing cadence */
  stitchCount?: number;
  /** Optional custom stitch weight multiplier (e.g., for the final French knot dot) */
  strokeScale?: number;
}

export interface EmbroideryLetter {
  id: string;
  character: string;
  strokes: EmbroideryStroke[];
}
