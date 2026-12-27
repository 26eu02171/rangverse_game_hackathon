/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  ACTIVITIES,
  QUIZ_BONUS_SCORE,
  RAINBOW_MILESTONES,
  computeRevealedColours,
  computeUnlockedActivities,
  getChapterIdForActivity,
  getPendingChapter,
  isActivityUnlocked,
  isChapterUnlocked,
  isGrandFinaleUnlocked,
} from './game/config';
import { music } from './game/music';
import { sound } from './game/sound';
import { createInitialProgress, loadProgress, saveProgress } from './game/storage';
import type {
  ActivityId,
  AppView,
  DiscoveryId,
  RainbowColourId,
  RangProgress,
  StorybookChapterId,
} from './game/types';
import {
  ActivityShell,
  type ActivityCompletionOutcome,
  type ActivityResult,
} from './components/ActivityShell';
import { FestivalWorld } from './components/FestivalWorld';
import { RainbowCelebration } from './components/RainbowCelebration';
import { StorybookModal } from './components/StorybookModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FestivalParadeGame } from './components/activities/FestivalParadeGame';
import { FreezeDanceGame } from './components/activities/FreezeDanceGame';
import { GulalSplashGame } from './components/activities/GulalSplashGame';
import { MatkiPhodGame } from './components/activities/MatkiPhodGame';
import { RangoliCreatorGame } from './components/activities/RangoliCreatorGame';
import { TreasureHuntGame } from './components/activities/TreasureHuntGame';
import { WaterBalloonGame } from './components/activities/WaterBalloonGame';

export default function App() {
  const [progress, setProgress] = useState<RangProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('welcome');
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [storybookOpen, setStorybookOpen] = useState<{
    chapterId: StorybookChapterId;
    autoAdvance: boolean;
  } | null>(null);
  const [pendingWaveColour, setPendingWaveColour] = useState<RainbowColourId | null>(null);
  const [pendingWaveChapter, setPendingWaveChapter] = useState<StorybookChapterId | null>(null);

  // Sync audio preferences & persist normalized sequential progress to localStorage
  useEffect(() => {
    sound.setEnabled(progress.soundEnabled);
    sound.setVolume(progress.soundVolume);
    music.setEnabled(progress.musicEnabled);
    music.setVolume(progress.musicVolume);
    saveProgress(progress);
  }, [progress]);

  // Reliably unlock Web Audio on first user interaction (click, pointer, touch, or keyboard)
  useEffect(() => {
    const unlockOnce = () => {
      music.unlock();
      sound.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });
    window.addEventListener('touchstart', unlockOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
    };
  }, []);

  const finaleUnlocked = isGrandFinaleUnlocked(
    progress.completedActivities,
    progress.completedChapters
  );

  // Dynamic background music mood per view/activity
  useEffect(() => {
    if (view === 'celebration') {
      music.setMood('rainbow');
    } else if (view === 'activity' && activeActivity) {
      music.setMood(activeActivity);
    } else if (view === 'welcome') {
      music.setMood(finaleUnlocked ? 'rainbow' : 'welcome');
    } else {
      music.setMood(finaleUnlocked ? 'rainbow' : 'festival');
    }
  }, [view, activeActivity, finaleUnlocked]);

  const unlockAudio = useCallback(() => {
    music.unlock();
    sound.unlock();
  }, []);

  const handleToggleMusic = useCallback(() => {
    music.unlock();
    setProgress((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }));
  }, []);

  const handleToggleSound = useCallback(() => {
    sound.unlock();
    sound.click();
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleChangeMusicVolume = useCallback((vol: number) => {
    music.unlock();
    const clamped = Math.min(1, Math.max(0, vol));
    music.setVolume(clamped);
    setProgress((prev) => ({
      ...prev,
      musicVolume: clamped,
      musicEnabled: clamped > 0 ? true : prev.musicEnabled,
    }));
  }, []);

  const handleChangeSoundVolume = useCallback((vol: number) => {
    sound.unlock();
    const clamped = Math.min(1, Math.max(0, vol));
    sound.setVolume(clamped);
    setProgress((prev) => ({
      ...prev,
      soundVolume: clamped,
      soundEnabled: clamped > 0 ? true : prev.soundEnabled,
    }));
  }, []);

  /**
   * STRICT SEQUENTIAL GUARD:
   * Players may NEVER launch a locked level.
   */
  const handleStartActivity = useCallback(
    (activityId: ActivityId) => {
      if (
        !isActivityUnlocked(
          activityId,
          progress.completedActivities,
          progress.completedChapters
        )
      ) {
        return;
      }
      unlockAudio();
      sound.click();
      setActiveActivity(activityId);
      setView('activity');
    },
    [progress.completedActivities, progress.completedChapters, unlockAudio]
  );

  /**
   * STRICT 7-LEVEL SEQUENTIAL PROGRESSION:
   * - Complete Level N → Restore Colour N → Queue Storybook Chapter N.
   * - Level N+1 does NOT unlock until Chapter N is viewed and continued!
   * - Replaying an already-completed level updates best score only — never duplicates rewards.
   */
  const handleActivityComplete = useCallback(
    (result: ActivityResult): ActivityCompletionOutcome => {
      if (!activeActivity) {
        return { newlyRevealedColours: [], earnedWaitingColour: null, alreadyCompleted: false };
      }

      if (
        !isActivityUnlocked(
          activeActivity,
          progress.completedActivities,
          progress.completedChapters
        )
      ) {
        return { newlyRevealedColours: [], earnedWaitingColour: null, alreadyCompleted: false };
      }

      const prevCompleted = progress.completedActivities;
      const alreadyCompleted = prevCompleted.includes(activeActivity);
      const chapterId = getChapterIdForActivity(activeActivity);

      const nextCompleted = alreadyCompleted
        ? prevCompleted
        : [...prevCompleted, activeActivity];

      const prevRevealed = computeRevealedColours(prevCompleted);
      const nextRevealed = computeRevealedColours(nextCompleted);
      const newlyRevealedColours = RAINBOW_MILESTONES.map((m) => m.id).filter(
        (id) => nextRevealed.includes(id) && !prevRevealed.includes(id)
      );

      if (!alreadyCompleted && newlyRevealedColours.length > 0) {
        const newest = newlyRevealedColours[newlyRevealedColours.length - 1];
        setPendingWaveColour(newest);
        setPendingWaveChapter(chapterId);
        sound.milestoneWave();
      }

      setProgress((prev) => ({
        ...prev,
        rangPoints: prev.rangPoints + result.pointsEarned,
        completedActivities: nextCompleted,
        unlockedActivities: computeUnlockedActivities(
          nextCompleted,
          prev.completedChapters
        ),
        restoredColours: nextRevealed,
        activityBestScores: {
          ...prev.activityBestScores,
          [activeActivity]: Math.max(
            prev.activityBestScores[activeActivity],
            result.pointsEarned
          ),
        },
      }));

      return {
        newlyRevealedColours,
        earnedWaitingColour: null,
        alreadyCompleted,
      };
    },
    [activeActivity, progress.completedActivities, progress.completedChapters]
  );

  const handleReturnToWorld = useCallback(() => {
    sound.click();
    music.setFreezePaused(false);
    setActiveActivity(null);
    setView('world');
  }, []);

  /**
   * Dismissing the colour restoration wave opens that level's Storybook chapter directly.
   */
  const handleDismissWave = useCallback(() => {
    sound.click();
    const chap = pendingWaveChapter;
    setPendingWaveColour(null);
    setPendingWaveChapter(null);
    if (chap) {
      setStorybookOpen({ chapterId: chap, autoAdvance: true });
    }
  }, [pendingWaveChapter]);

  /**
   * Open the Holi Cultural Storybook (revisit any unlocked chapter, or jump straight to pending chapter).
   */
  const handleOpenStorybook = useCallback(
    (preferredChapter?: StorybookChapterId) => {
      unlockAudio();
      sound.click();
      if (preferredChapter && isChapterUnlocked(preferredChapter, progress.completedActivities)) {
        setStorybookOpen({ chapterId: preferredChapter, autoAdvance: false });
        return;
      }
      const pending = getPendingChapter(
        progress.completedActivities,
        progress.completedChapters
      );
      if (pending) {
        setStorybookOpen({ chapterId: pending, autoAdvance: true });
        return;
      }
      if (progress.completedActivities.length > 0) {
        const latest = Math.min(7, progress.completedActivities.length) as StorybookChapterId;
        setStorybookOpen({ chapterId: latest, autoAdvance: false });
      } else {
        // Level 1 hasn't been completed yet — let the player know gracefully via map or stay put.
        setStorybookOpen(null);
      }
    },
    [progress.completedActivities, progress.completedChapters, unlockAudio]
  );

  /**
   * Finishing a storybook chapter via its Continue button unlocks the NEXT level (1–6)
   * or triggers the GRAND FINAL RAINBOW CELEBRATION after Chapter 7!
   */
  const handleFinishChapter = useCallback(
    (chapterId: StorybookChapterId) => {
      sound.correct();
      const alreadyDone = progress.completedChapters.includes(chapterId);
      const nextChapters = alreadyDone
        ? progress.completedChapters
        : Array.from(new Set([...progress.completedChapters, chapterId])).sort(
            (a, b) => a - b
          ) as StorybookChapterId[];

      const nextUnlocked = computeUnlockedActivities(
        progress.completedActivities,
        nextChapters
      );
      const allNowDone = isGrandFinaleUnlocked(
        progress.completedActivities,
        nextChapters
      );

      setProgress((prev) => ({
        ...prev,
        completedChapters: nextChapters,
        unlockedActivities: nextUnlocked,
        celebrationSeen:
          chapterId === 7 && allNowDone ? true : prev.celebrationSeen,
      }));

      setStorybookOpen(null);

      if (chapterId === 7 && allNowDone) {
        sound.rainbowFinale();
        setView('celebration');
      } else {
        setView('world');
      }
    },
    [progress.completedActivities, progress.completedChapters]
  );

  // Integrated regional discovery quizzes inside Storybook Chapter 6 award optional bonus score ONLY.
  const handleAnswerQuiz = useCallback(
    (id: DiscoveryId, selectedIndex: number, correct: boolean) => {
      if (progress.quizRecords[id]) return;
      if (correct) sound.correct();
      else sound.wrong();
      setProgress((prev) => ({
        ...prev,
        rangPoints: correct ? prev.rangPoints + QUIZ_BONUS_SCORE : prev.rangPoints,
        discoveredCards: prev.discoveredCards.includes(id)
          ? prev.discoveredCards
          : [...prev.discoveredCards, id],
        quizRecords: {
          ...prev.quizRecords,
          [id]: { selectedIndex, correct },
        },
      }));
    },
    [progress.quizRecords]
  );

  const handleResetProgress = useCallback(() => {
    sound.click();
    music.setFreezePaused(false);
    setPendingWaveColour(null);
    setPendingWaveChapter(null);
    setStorybookOpen(null);
    setActiveActivity(null);
    setProgress((prev) => ({
      ...createInitialProgress(
        prev.soundEnabled,
        prev.musicEnabled,
        prev.soundVolume,
        prev.musicVolume
      ),
    }));
    setView('world');
  }, []);

  return (
    <div className="min-h-screen w-full" onPointerDown={unlockAudio}>
      {view === 'welcome' && (
        <WelcomeScreen
          progress={progress}
          onEnterWorld={() => {
            unlockAudio();
            sound.click();
            setView('world');
          }}
          onToggleMusic={handleToggleMusic}
          onToggleSound={handleToggleSound}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeSoundVolume={handleChangeSoundVolume}
        />
      )}

      {view === 'world' && (
        <FestivalWorld
          progress={progress}
          activeWaveColour={pendingWaveColour}
          activeWaveChapterId={pendingWaveChapter}
          onDismissWave={handleDismissWave}
          onStartActivity={handleStartActivity}
          onOpenStorybook={handleOpenStorybook}
          onOpenCelebration={() => {
            if (!finaleUnlocked) return;
            sound.rainbowFinale();
            setView('celebration');
          }}
          onBackHome={() => {
            sound.click();
            setView('welcome');
          }}
          onResetProgress={handleResetProgress}
          onToggleMusic={handleToggleMusic}
          onToggleSound={handleToggleSound}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeSoundVolume={handleChangeSoundVolume}
        />
      )}

      {view === 'activity' && activeActivity && (
        <ActivityShell
          activity={ACTIVITIES[activeActivity]}
          isAlreadyCompleted={progress.completedActivities.includes(activeActivity)}
          bestScore={progress.activityBestScores[activeActivity]}
          musicEnabled={progress.musicEnabled}
          soundEnabled={progress.soundEnabled}
          musicVolume={progress.musicVolume}
          soundVolume={progress.soundVolume}
          onToggleMusic={handleToggleMusic}
          onToggleSound={handleToggleSound}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeSoundVolume={handleChangeSoundVolume}
          onBackToWorld={handleReturnToWorld}
          onComplete={handleActivityComplete}
        >
          {({ paused, runId, finish }) => {
            if (activeActivity === 'water-balloon') {
              return <WaterBalloonGame paused={paused} runId={runId} onFinish={finish} />;
            }
            if (activeActivity === 'freeze-dance') {
              return <FreezeDanceGame paused={paused} runId={runId} onFinish={finish} />;
            }
            if (activeActivity === 'matki-phod') {
              return <MatkiPhodGame paused={paused} runId={runId} onFinish={finish} />;
            }
            if (activeActivity === 'treasure-hunt') {
              return <TreasureHuntGame paused={paused} runId={runId} onFinish={finish} />;
            }
            if (activeActivity === 'gulal-splash') {
              return <GulalSplashGame paused={paused} runId={runId} onFinish={finish} />;
            }
            if (activeActivity === 'rangoli-creator') {
              return <RangoliCreatorGame paused={paused} runId={runId} onFinish={finish} />;
            }
            return <FestivalParadeGame paused={paused} runId={runId} onFinish={finish} />;
          }}
        </ActivityShell>
      )}

      {view === 'celebration' && (
        <RainbowCelebration
          progress={progress}
          onKeepPlaying={() => {
            sound.click();
            setView('world');
          }}
          onOpenStorybook={() => handleOpenStorybook(7)}
        />
      )}

      {storybookOpen && (
        <StorybookModal
          initialChapterId={storybookOpen.chapterId}
          completedActivities={progress.completedActivities}
          completedChapters={progress.completedChapters}
          quizRecords={progress.quizRecords}
          onAnswerQuiz={handleAnswerQuiz}
          autoAdvanceMode={storybookOpen.autoAdvance}
          onFinishChapter={handleFinishChapter}
          onClose={() => setStorybookOpen(null)}
        />
      )}
    </div>
  );
}
