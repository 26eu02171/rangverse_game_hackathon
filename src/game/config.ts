import type {
  ActivityId,
  ActivityMeta,
  DiscoveryCard,
  DiscoveryId,
  RainbowColourId,
  RainbowColourMeta,
  StorybookChapterId,
} from './types';

export const TOTAL_GAMES = 7;
export const TOTAL_LEVELS = 7;
export const TOTAL_CHAPTERS = 7;
export const QUIZ_BONUS_SCORE = 40;

/**
 * Exact 7-Colour Rainbow sequence mapped 1:1 to the 7 sequential levels & storybook chapters.
 * Progression strictly requires completing each level AND finishing its story chapter.
 */
export const RAINBOW_MILESTONES: RainbowColourMeta[] = [
  {
    id: 'red',
    name: 'Red',
    orderIndex: 0,
    activityId: 'water-balloon',
    hex: '#e53935',
    lightHex: '#ffdad8',
    darkHex: '#a31c19',
    shortLabel: 'R',
    worldElementsLabel: 'Haveli roofs, crimson sarees, rose garlands & red gulal',
  },
  {
    id: 'orange',
    name: 'Orange',
    orderIndex: 1,
    activityId: 'freeze-dance',
    hex: '#fb8c00',
    lightHex: '#ffe8c9',
    darkHex: '#b35900',
    shortLabel: 'O',
    worldElementsLabel: 'Marigold torans, terracotta pots, lanterns & warm awnings',
  },
  {
    id: 'yellow',
    name: 'Yellow',
    orderIndex: 2,
    activityId: 'matki-phod',
    hex: '#f4b400',
    lightHex: '#fff3c4',
    darkHex: '#9c6e00',
    shortLabel: 'Y',
    worldElementsLabel: 'Golden sunlight, brass vessels, kurtas & sunlit square',
  },
  {
    id: 'green',
    name: 'Green',
    orderIndex: 3,
    activityId: 'treasure-hunt',
    hex: '#2e9e5b',
    lightHex: '#d5f2df',
    darkHex: '#1b6b3b',
    shortLabel: 'G',
    worldElementsLabel: 'Lush mango trees, garden vines, courtyard foliage & leaves',
  },
  {
    id: 'blue',
    name: 'Blue',
    orderIndex: 4,
    activityId: 'gulal-splash',
    hex: '#1e88e5',
    lightHex: '#d6ecff',
    darkHex: '#125699',
    shortLabel: 'B',
    worldElementsLabel: 'Festival sky, splash fountain water, painted doors & blue gulal',
  },
  {
    id: 'indigo',
    name: 'Indigo',
    orderIndex: 5,
    activityId: 'rangoli-creator',
    hex: '#3949ab',
    lightHex: '#dde1f8',
    darkHex: '#232e73',
    shortLabel: 'I',
    worldElementsLabel: 'Deep indigo fabrics, stage canopy trim & evening arches',
  },
  {
    id: 'violet',
    name: 'Violet',
    orderIndex: 6,
    activityId: 'festival-parade',
    hex: '#8e24aa',
    lightHex: '#f1daf7',
    darkHex: '#5c1470',
    shortLabel: 'V',
    worldElementsLabel: 'Bougainvillea blossoms, violet drapes & the full Holi rainbow',
  },
];

export const RAINBOW_MAP: Record<RainbowColourId, RainbowColourMeta> =
  RAINBOW_MILESTONES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<RainbowColourId, RainbowColourMeta>
  );

export const ACTIVITY_ORDER: ActivityId[] = [
  'water-balloon',
  'freeze-dance',
  'matki-phod',
  'treasure-hunt',
  'gulal-splash',
  'rangoli-creator',
  'festival-parade',
];

export const CHAPTER_ORDER: StorybookChapterId[] = [1, 2, 3, 4, 5, 6, 7];

export function getLevelNumberForActivity(id: ActivityId): StorybookChapterId {
  return (ACTIVITY_ORDER.indexOf(id) + 1) as StorybookChapterId;
}

export function getChapterIdForActivity(id: ActivityId): StorybookChapterId {
  return getLevelNumberForActivity(id);
}

/**
 * Computes strictly sequential unlocked levels:
 * - Level 1 ('water-balloon') is always unlocked.
 * - Level N (2..7) unlocks ONLY after Level N-1 is completed AND Chapter N-1 is completed.
 */
export function computeUnlockedActivities(
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): ActivityId[] {
  const doneActs = new Set(completedActivities);
  const doneChaps = new Set(completedChapters);
  const unlocked: ActivityId[] = [ACTIVITY_ORDER[0]];

  for (let i = 1; i < ACTIVITY_ORDER.length; i += 1) {
    const prevAct = ACTIVITY_ORDER[i - 1];
    const prevChapter = i as StorybookChapterId;
    if (doneActs.has(prevAct) && doneChaps.has(prevChapter)) {
      unlocked.push(ACTIVITY_ORDER[i]);
    } else {
      break;
    }
  }
  return unlocked;
}

export function isActivityUnlocked(
  id: ActivityId,
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): boolean {
  return computeUnlockedActivities(completedActivities, completedChapters).includes(id);
}

/**
 * A storybook chapter is unlocked as soon as its corresponding level has been completed.
 */
export function isChapterUnlocked(
  chapterId: StorybookChapterId,
  completedActivities: ActivityId[]
): boolean {
  const actId = ACTIVITY_ORDER[chapterId - 1];
  return Boolean(actId && completedActivities.includes(actId));
}

/**
 * Returns the next active level awaiting play (or null when all 7 levels are done).
 */
export function getCurrentPlayableActivity(
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): ActivityId | null {
  const unlocked = computeUnlockedActivities(completedActivities, completedChapters);
  const doneActs = new Set(completedActivities);
  const nextIncomplete = unlocked.find((id) => !doneActs.has(id));
  return nextIncomplete ?? null;
}

/**
 * Returns a chapter that has been unlocked by completing a level but not yet finished.
 */
export function getPendingChapter(
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): StorybookChapterId | null {
  const doneActs = new Set(completedActivities);
  const doneChaps = new Set(completedChapters);
  for (let i = 0; i < ACTIVITY_ORDER.length; i += 1) {
    const chapId = (i + 1) as StorybookChapterId;
    if (doneActs.has(ACTIVITY_ORDER[i]) && !doneChaps.has(chapId)) {
      return chapId;
    }
  }
  return null;
}

/**
 * Grand Rainbow Celebration unlocks ONLY after ALL 7 levels AND ALL 7 chapters are completed.
 */
export function isGrandFinaleUnlocked(
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): boolean {
  const doneActs = new Set(completedActivities);
  const doneChaps = new Set(completedChapters);
  return (
    ACTIVITY_ORDER.every((id) => doneActs.has(id)) &&
    CHAPTER_ORDER.every((id) => doneChaps.has(id))
  );
}

/**
 * Colours whose assigned level has been completed.
 */
export function computeEarnedColours(completed: ActivityId[]): RainbowColourId[] {
  const done = new Set(completed);
  return RAINBOW_MILESTONES.filter((m) => done.has(m.activityId)).map((m) => m.id);
}

/**
 * Colours revealed in the festival world in STRICT RED → VIOLET sequential order.
 * Stops at the first incomplete level.
 */
export function computeRevealedColours(completed: ActivityId[]): RainbowColourId[] {
  const done = new Set(completed);
  const revealed: RainbowColourId[] = [];
  for (const m of RAINBOW_MILESTONES) {
    if (done.has(m.activityId)) {
      revealed.push(m.id);
    } else {
      break;
    }
  }
  return revealed;
}

/**
 * Sanitizes a completedActivities array so it only ever keeps a valid sequential prefix
 * (protecting against tampered or out-of-order legacy saves).
 */
export function sanitizeSequentialActivities(completed: ActivityId[]): ActivityId[] {
  const set = new Set(completed);
  const result: ActivityId[] = [];
  for (const id of ACTIVITY_ORDER) {
    if (set.has(id)) result.push(id);
    else break;
  }
  return result;
}

/**
 * Sanitizes completedChapters so chapter K can only be complete if level K is complete
 * and all prior chapters 1..K-1 are complete.
 */
export function sanitizeSequentialChapters(
  completedActivities: ActivityId[],
  completedChapters: StorybookChapterId[]
): StorybookChapterId[] {
  const actSet = new Set(completedActivities);
  const chapSet = new Set(completedChapters);
  const result: StorybookChapterId[] = [];
  for (let i = 0; i < ACTIVITY_ORDER.length; i += 1) {
    const chapId = (i + 1) as StorybookChapterId;
    if (actSet.has(ACTIVITY_ORDER[i]) && chapSet.has(chapId)) {
      result.push(chapId);
    } else {
      break;
    }
  }
  return result;
}

/**
 * The next rainbow colour waiting to be revealed in sequence.
 */
export function getNextSequenceColour(completed: ActivityId[]): RainbowColourMeta | null {
  const done = new Set(completed);
  return RAINBOW_MILESTONES.find((m) => !done.has(m.activityId)) ?? null;
}

export function getCompletionPercentage(completed: ActivityId[]): number {
  const uniqueCount = sanitizeSequentialActivities(completed).length;
  return Math.min(100, Math.round((uniqueCount / TOTAL_GAMES) * 100));
}

export const ACTIVITIES: Record<ActivityId, ActivityMeta> = {
  'water-balloon': {
    id: 'water-balloon',
    orderNumber: 1,
    colourId: 'red',
    name: 'Water Balloon Challenge',
    shortZoneLabel: 'Water Balloons',
    subtitle: 'Restores RED',
    description:
      'Use 14 water balloons to hit painted target rings, moving bamboo carts, and golden splash stars. Avoid splashing friendly waving villagers! Complete the round to earn RED.',
    controlsSummary: 'Aim with mouse or touch drag, then click or release to throw',
    accentHex: '#e53935',
    darkHex: '#a31c19',
    softHex: '#ffebee',
  },
  'freeze-dance': {
    id: 'freeze-dance',
    orderNumber: 2,
    colourId: 'orange',
    name: 'Rang Barse Freeze Dance',
    shortZoneLabel: 'Freeze Dance',
    subtitle: 'Restores ORANGE',
    description:
      'Groove while the music plays and freeze the instant the visual STOP cue flashes! Bonus colour-tag rounds reward quick shape-and-colour taps. Complete the dance to earn ORANGE.',
    controlsSummary: 'Space / tap Dance to groove, hold still on FREEZE, tap colour tags',
    accentHex: '#fb8c00',
    darkHex: '#b35900',
    softHex: '#fff3e0',
  },
  'matki-phod': {
    id: 'matki-phod',
    orderNumber: 3,
    colourId: 'yellow',
    name: 'Matki Phod Challenge',
    shortZoneLabel: 'Matki Phod',
    subtitle: 'Restores YELLOW',
    description:
      'Study the hanging clay pots swaying beneath the haveli archway. Match the pattern clue, launch your colour ball, and burst the reward matkis while skipping decoys to earn YELLOW!',
    controlsSummary: 'Click or tap directly on the matching swaying clay pot',
    accentHex: '#f4b400',
    darkHex: '#9c6e00',
    softHex: '#fff8db',
  },
  'treasure-hunt': {
    id: 'treasure-hunt',
    orderNumber: 4,
    colourId: 'green',
    name: 'Holi Treasure Hunt',
    shortZoneLabel: 'Treasure Hunt',
    subtitle: 'Restores GREEN',
    description:
      'Explore the sunlit village courtyard to discover 8 hidden pichkaris, gulal bowls, gujiya sweets, and decorations. Unlock the garden gate switch and dodge the rolling cart to earn GREEN!',
    controlsSummary: 'Arrow Keys / WASD, or tap anywhere in the courtyard to walk',
    accentHex: '#2e9e5b',
    darkHex: '#1b6b3b',
    softHex: '#e8f5e9',
  },
  'gulal-splash': {
    id: 'gulal-splash',
    orderNumber: 5,
    colourId: 'blue',
    name: 'Gulal Splash Challenge',
    shortZoneLabel: 'Gulal Splash',
    subtitle: 'Restores BLUE',
    description:
      'Toss shimmering handfuls of Holi gulal powder at moving festival banners, flying kites, and glowing bonus clouds along the bazaar street! Rack up hits before the timer runs out to earn BLUE.',
    controlsSummary: 'Click or tap directly on moving targets to launch a gulal splash',
    accentHex: '#1e88e5',
    darkHex: '#125699',
    softHex: '#e3f2fd',
  },
  'rangoli-creator': {
    id: 'rangoli-creator',
    orderNumber: 6,
    colourId: 'indigo',
    name: 'Holi Rangoli Creator',
    shortZoneLabel: 'Rangoli Creator',
    subtitle: 'Restores INDIGO',
    description:
      'Complete three symmetrical rangoli courtyard challenges! Pick each rainbow powder bowl and tap the glowing mandala petals to fill the pattern and earn INDIGO.',
    controlsSummary: 'Select a powder colour bowl, then tap matching rangoli petals (or Free Paint!)',
    accentHex: '#3949ab',
    darkHex: '#232e73',
    softHex: '#e8eaf6',
  },
  'festival-parade': {
    id: 'festival-parade',
    orderNumber: 7,
    colourId: 'violet',
    name: 'Holi Festival Parade',
    shortZoneLabel: 'Festival Parade',
    subtitle: 'Restores VIOLET',
    description:
      'Lead the grand finale parade down the lantern-lit boulevard! Cheer decorated floats, throw flower petals, beat the dhol rhythm markers, and unite the crowd to earn VIOLET!',
    controlsSummary: 'Tap the glowing action buttons (or press 1 / 2 / 3 / Space) as floats pass',
    accentHex: '#8e24aa',
    darkHex: '#5c1470',
    softHex: '#f3e5f5',
  },
};

export const DISCOVERY_ORDER: DiscoveryId[] = [
  'lathmar-holi',
  'basanta-utsav',
  'yaosang',
  'phoolon-wali-holi',
];

export const DISCOVERIES: Record<DiscoveryId, DiscoveryCard> = {
  'lathmar-holi': {
    id: 'lathmar-holi',
    festivalName: 'Lathmar Holi',
    location: 'Barsana, Uttar Pradesh',
    culturalBackground:
      'Lathmar Holi is a well-known spring celebration associated with the neighbouring towns of Barsana and Nandgaon in Uttar Pradesh. It is closely connected to folk songs, storytelling, and devotional traditions surrounding Radha and Krishna.',
    interestingFact:
      'Barsana and Nandgaon hold their festive gatherings in the days leading up to the main day of Holi, bringing communities together around traditional Hori music.',
    disclaimer:
      'Note: The seven interactive activities in Rangverse are playful fictional festival games inspired by the joy of Holi — not recreations of traditional rituals in Barsana.',
    accentHex: '#e53935',
    darkHex: '#a31c19',
    softHex: '#ffe6e6',
    photo: {
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Famous_Lathmar_Holi_of_Barsana_and_Nandgaon.jpg',
      alt: 'Participants celebrating traditional Lathmar Holi associated with Barsana and Nandgaon amidst vibrant pink colour clouds.',
      caption: 'Lathmar Holi celebration associated with Barsana and Nandgaon, Uttar Pradesh.',
      photographer: 'Naman990',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Famous_Lathmar_Holi_of_Barsana_and_Nandgaon.jpg',
      licenseLabel: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      fallbackSearchUrl: 'https://commons.wikimedia.org/wiki/Category:Lathmar_Holi',
    },
    quiz: {
      question: 'Which two towns in Uttar Pradesh are famously associated with Lathmar Holi?',
      options: ['Barsana and Nandgaon', 'Jaipur and Udaipur', 'Shantiniketan and Kolkata'],
      correctIndex: 0,
      explanation:
        'Lathmar Holi is celebrated in the twin towns of Barsana and Nandgaon and draws on regional Radha-Krishna folklore.',
    },
  },
  'basanta-utsav': {
    id: 'basanta-utsav',
    festivalName: 'Basanta Utsav',
    location: 'Shantiniketan, West Bengal',
    culturalBackground:
      'Basanta Utsav ("Spring Festival") is closely associated with Shantiniketan in West Bengal. Poet and Nobel laureate Rabindranath Tagore helped shape a graceful seasonal gathering at Visva-Bharati combining song, dance, poetry, and natural spring colours.',
    interestingFact:
      'Participants often wear yellow and golden tones decorated with seasonal flowers like palash, echoing the blooming spring trees on campus.',
    disclaimer:
      'Note: The seven interactive activities in Rangverse are playful fictional festival games — not reproductions of the Basanta Utsav ceremony.',
    accentHex: '#f4b400',
    darkHex: '#9c6e00',
    softHex: '#fff5d1',
    photo: {
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Basantotsav.jpg/960px-Basantotsav.jpg',
      alt: 'Basanta Utsav spring festival gathering in Santiniketan, West Bengal, with participants in spring colours celebrating with songs and dance.',
      caption: 'Basanta Utsav celebrations in Santiniketan, West Bengal.',
      photographer: 'Tushar Baran Sinha',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Basantotsav.jpg',
      licenseLabel: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      fallbackSearchUrl: 'https://commons.wikimedia.org/wiki/Category:Basanta_Utsav_in_Santiniketan',
    },
    quiz: {
      question: 'Which renowned poet is closely associated with establishing Basanta Utsav in Shantiniketan?',
      options: ['Premchand', 'Rabindranath Tagore', 'Bankim Chandra Chattopadhyay'],
      correctIndex: 1,
      explanation:
        'Rabindranath Tagore introduced the cultural spring festival tradition at Shantiniketan celebrating poetry, music, dance, and colour.',
    },
  },
  yaosang: {
    id: 'yaosang',
    festivalName: 'Yaosang and Thabal Chongba',
    location: 'Manipur',
    culturalBackground:
      'Yaosang is a vibrant multi-day spring festival celebrated in Manipur around the full moon of Lamda. It brings neighbourhoods together through community sports, songs, festive meals, and Thabal Chongba — a traditional group folk dance.',
    interestingFact:
      'Thabal Chongba roughly translates to "dancing in the moonlight", reflecting how people traditionally gather in an outdoor circle under the evening sky.',
    disclaimer:
      'Note: The seven interactive activities in Rangverse are playful fictional festival games — not authentic performances of Yaosang or Thabal Chongba.',
    accentHex: '#1e88e5',
    darkHex: '#125699',
    softHex: '#e1f1ff',
    photo: {
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Thabal_Chongba_Imphal_image.jpg',
      alt: 'Evening Thabal Chongba group circle dance performed under festival lights in Imphal, Manipur.',
      caption: 'Thabal Chongba traditional group dance in Imphal, Manipur (April 2019).',
      photographer: 'Titodutta',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Thabal_Chongba_Imphal_image.jpg',
      licenseLabel: 'CC0 1.0 (Public Domain)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
      fallbackSearchUrl: 'https://commons.wikimedia.org/wiki/Category:Yaosang',
    },
    quiz: {
      question: 'What is the traditional group dance associated with the Yaosang festival in Manipur?',
      options: ['Garba', 'Thabal Chongba', 'Bhangra'],
      correctIndex: 1,
      explanation:
        'Thabal Chongba is a beloved Manipuri group dance closely tied to Yaosang celebrations.',
    },
  },
  'phoolon-wali-holi': {
    id: 'phoolon-wali-holi',
    festivalName: 'Phoolon Wali Holi',
    location: 'Vrindavan, Uttar Pradesh',
    culturalBackground:
      'Phoolon Wali Holi ("Holi of Flowers") is a flower-based celebration associated with Vrindavan in Uttar Pradesh, notably observed in temple courtyards such as Banke Bihari Temple. Fresh flower petals are showered gently instead of coloured powders or water.',
    interestingFact:
      'Not every Holi celebration across India uses flowers — different regions celebrate spring uniquely with folk music, bonfires, sports, dances, or dry gulal.',
    disclaimer:
      'Note: The seven interactive activities in Rangverse are playful fictional festival games — not recreations of temple ceremonies in Vrindavan.',
    accentHex: '#8e24aa',
    darkHex: '#5c1470',
    softHex: '#f3e5f5',
    photo: {
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Flowers_Holi_Celebration.jpg/960px-Flowers_Holi_Celebration.jpg',
      alt: 'Bright marigold and rose flower petals showered inside Banke Bihari Temple in Vrindavan during Phoolon Wali Holi.',
      caption: 'Flower petal Holi celebration at Banke Bihari Temple, Vrindavan.',
      photographer: 'Saxenation',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Flowers_Holi_Celebration.jpg',
      licenseLabel: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      fallbackSearchUrl: 'https://commons.wikimedia.org/wiki/Category:Holi_in_Vrindavan',
    },
    quiz: {
      question: 'What is primarily showered during Phoolon Wali Holi in Vrindavan?',
      options: ['Coloured paper lanterns', 'Fresh flower petals', 'Wooden spinning tops'],
      correctIndex: 1,
      explanation:
        'Phoolon Wali Holi celebrates spring with fragrant showers of fresh flower petals.',
    },
  },
};
