export type AppView = 'welcome' | 'world' | 'activity' | 'celebration';

export type RainbowColourId =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'indigo'
  | 'violet';

export type ActivityId =
  | 'water-balloon'
  | 'freeze-dance'
  | 'matki-phod'
  | 'treasure-hunt'
  | 'gulal-splash'
  | 'rangoli-creator'
  | 'festival-parade';

export type DiscoveryId =
  | 'lathmar-holi'
  | 'basanta-utsav'
  | 'yaosang'
  | 'phoolon-wali-holi';

export type StorybookChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface StorybookPage {
  heading: string;
  paragraphs: string[];
  highlightLabel: string;
  highlightText: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  /** Optional attribution displayed below verified CC/public-domain photographs. */
  imageCredit?: {
    photographer: string;
    sourceName: string;
    sourceUrl: string;
    licenseLabel: string;
  };
  /** Optional quick regional spotlight list. */
  spotlights?: Array<{
    title: string;
    region: string;
    summary: string;
  }>;
  /** Optional closing quote displayed inside an ornamental banner. */
  closingQuote?: string;
  /** Optional discovery quiz preserved directly inside the storybook chapter page. */
  discoveryId?: DiscoveryId;
  quiz?: {
    question: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    explanation: string;
  };
}

export interface StorybookChapter {
  id: StorybookChapterId;
  title: string;
  subtitle: string;
  colourId: RainbowColourId;
  unlockActivityId: ActivityId;
  contextTag: string;
  pages: StorybookPage[];
}

export interface RainbowColourMeta {
  id: RainbowColourId;
  name: string;
  orderIndex: number; // 0 = Red ... 6 = Violet
  activityId: ActivityId;
  hex: string;
  lightHex: string;
  darkHex: string;
  shortLabel: string;
  worldElementsLabel: string;
}

export interface ActivityMeta {
  id: ActivityId;
  orderNumber: number; // 1..7
  colourId: RainbowColourId;
  name: string;
  shortZoneLabel: string;
  subtitle: string;
  description: string;
  controlsSummary: string;
  accentHex: string;
  darkHex: string;
  softHex: string;
}

export interface FestivalPhoto {
  imageUrl: string;
  alt: string;
  caption: string;
  photographer: string;
  sourceName: string;
  sourceUrl: string;
  licenseLabel: string;
  licenseUrl: string;
  fallbackSearchUrl: string;
}

export interface DiscoveryCard {
  id: DiscoveryId;
  festivalName: string;
  location: string;
  culturalBackground: string;
  interestingFact: string;
  disclaimer: string;
  accentHex: string;
  darkHex: string;
  softHex: string;
  photo: FestivalPhoto;
  quiz: {
    question: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    explanation: string;
  };
}

export interface QuizRecord {
  selectedIndex: number;
  correct: boolean;
}

export interface RangProgress {
  /** Optional gameplay score counter — NEVER controls level unlocking or colour restoration. */
  rangPoints: number;
  /** Completed level activity IDs (unlocked strictly sequentially 1 → 7). */
  completedActivities: ActivityId[];
  /** Currently unlocked level activity IDs (derived strictly from previous level + chapter completion). */
  unlockedActivities: ActivityId[];
  /** Storybook chapters viewed and finished via Continue (1 → 7). */
  completedChapters: StorybookChapterId[];
  /** Colours strictly revealed across the world in exact RED → VIOLET order. */
  restoredColours: RainbowColourId[];
  /** Best score per activity. */
  activityBestScores: Record<ActivityId, number>;
  discoveredCards: DiscoveryId[];
  quizRecords: Partial<Record<DiscoveryId, QuizRecord>>;
  celebrationSeen: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
}
