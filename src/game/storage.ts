import {
  ACTIVITY_ORDER,
  CHAPTER_ORDER,
  DISCOVERY_ORDER,
  computeRevealedColours,
  computeUnlockedActivities,
  isGrandFinaleUnlocked,
  sanitizeSequentialActivities,
  sanitizeSequentialChapters,
} from './config';
import type {
  ActivityId,
  DiscoveryId,
  RangProgress,
  StorybookChapterId,
} from './types';

// Sequential 7-level + 7-chapter storybook storage key so every new adventure starts cleanly at Level 1.
const STORAGE_KEY = 'rangverse_7levels_story_v1';

export function createInitialProgress(
  soundEnabled = true,
  musicEnabled = true,
  soundVolume = 0.85,
  musicVolume = 0.75
): RangProgress {
  return {
    rangPoints: 0,
    completedActivities: [],
    unlockedActivities: [ACTIVITY_ORDER[0]],
    completedChapters: [],
    restoredColours: [],
    activityBestScores: {
      'water-balloon': 0,
      'freeze-dance': 0,
      'matki-phod': 0,
      'treasure-hunt': 0,
      'gulal-splash': 0,
      'rangoli-creator': 0,
      'festival-parade': 0,
    },
    discoveredCards: [],
    quizRecords: {},
    celebrationSeen: false,
    soundEnabled,
    musicEnabled,
    soundVolume,
    musicVolume,
  };
}

function isValidActivity(val: unknown): val is ActivityId {
  return typeof val === 'string' && ACTIVITY_ORDER.includes(val as ActivityId);
}

function isValidChapter(val: unknown): val is StorybookChapterId {
  return typeof val === 'number' && CHAPTER_ORDER.includes(val as StorybookChapterId);
}

function isValidDiscovery(val: unknown): val is DiscoveryId {
  return typeof val === 'string' && DISCOVERY_ORDER.includes(val as DiscoveryId);
}

export function loadProgress(): RangProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<RangProgress>;

    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
    const musicEnabled = typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true;
    const soundVolume =
      typeof parsed.soundVolume === 'number' && Number.isFinite(parsed.soundVolume)
        ? Math.min(1, Math.max(0, parsed.soundVolume))
        : 0.85;
    const musicVolume =
      typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
        ? Math.min(1, Math.max(0, parsed.musicVolume))
        : 0.75;
    const initial = createInitialProgress(soundEnabled, musicEnabled, soundVolume, musicVolume);

    const rangPoints =
      typeof parsed.rangPoints === 'number' && Number.isFinite(parsed.rangPoints) && parsed.rangPoints >= 0
        ? Math.round(parsed.rangPoints)
        : 0;

    // Strictly sanitize sequential level & chapter progression on every load so
    // saved data can never accidentally skip levels or unlock all 7 colours early.
    const rawActivities: ActivityId[] = Array.isArray(parsed.completedActivities)
      ? Array.from(new Set(parsed.completedActivities.filter(isValidActivity)))
      : [];
    const completedActivities = sanitizeSequentialActivities(rawActivities);

    const rawChapters: StorybookChapterId[] = Array.isArray(parsed.completedChapters)
      ? Array.from(new Set(parsed.completedChapters.filter(isValidChapter)))
      : [];
    const completedChapters = sanitizeSequentialChapters(completedActivities, rawChapters);

    const unlockedActivities = computeUnlockedActivities(completedActivities, completedChapters);
    const restoredColours = computeRevealedColours(completedActivities);

    const activityBestScores = { ...initial.activityBestScores };
    if (parsed.activityBestScores && typeof parsed.activityBestScores === 'object') {
      for (const id of ACTIVITY_ORDER) {
        const val = parsed.activityBestScores[id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          activityBestScores[id] = Math.round(val);
        }
      }
    }

    const discoveredCards: DiscoveryId[] = Array.isArray(parsed.discoveredCards)
      ? Array.from(new Set(parsed.discoveredCards.filter(isValidDiscovery)))
      : [];

    const quizRecords: RangProgress['quizRecords'] = {};
    if (parsed.quizRecords && typeof parsed.quizRecords === 'object') {
      for (const id of DISCOVERY_ORDER) {
        const rec = parsed.quizRecords[id];
        if (
          rec &&
          typeof rec.selectedIndex === 'number' &&
          rec.selectedIndex >= 0 &&
          rec.selectedIndex <= 2 &&
          typeof rec.correct === 'boolean'
        ) {
          quizRecords[id] = {
            selectedIndex: rec.selectedIndex,
            correct: rec.correct,
          };
        }
      }
    }

    const allDone = isGrandFinaleUnlocked(completedActivities, completedChapters);

    return {
      rangPoints,
      completedActivities,
      unlockedActivities,
      completedChapters,
      restoredColours,
      activityBestScores,
      discoveredCards,
      quizRecords,
      celebrationSeen: allDone && Boolean(parsed.celebrationSeen),
      soundEnabled,
      musicEnabled,
      soundVolume,
      musicVolume,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: RangProgress): void {
  try {
    const safeActivities = sanitizeSequentialActivities(progress.completedActivities);
    const safeChapters = sanitizeSequentialChapters(safeActivities, progress.completedChapters);
    const normalized: RangProgress = {
      ...progress,
      completedActivities: safeActivities,
      completedChapters: safeChapters,
      unlockedActivities: computeUnlockedActivities(safeActivities, safeChapters),
      restoredColours: computeRevealedColours(safeActivities),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or private-mode errors gracefully.
  }
}
