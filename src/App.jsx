import React, { useEffect, useState } from 'react';
import chapter1 from './game/data/chapters/chapter1.json';
import chapter2 from './game/data/chapters/chapter2.json';
import chapter3 from './game/data/chapters/chapter3.json';
import chapter4 from './game/data/chapters/chapter4.json';
import chapter5 from './game/data/chapters/chapter5.json';
import {
  clearSaveState,
  loadSaveState,
  saveGameState,
} from './game/engine/storage';
import {
  createInitialGameState,
  mergeWithDefaults,
} from './game/engine/gameState';
import { getBonusEvidenceProgress } from './game/engine/evidenceManager';
import { evaluateFinalEnding } from './game/engine/puzzleValidator';
import { MainMenu } from './components/desktop/MainMenu';
import { Desktop } from './components/desktop/Desktop';
import { sound } from './utils/sound';

const CHAPTERS = [chapter1, chapter2, chapter3, chapter4, chapter5];

export default function App() {
  const [gameState, setGameState] = useState(() => {
    const saved = loadSaveState();
    return saved ? mergeWithDefaults(saved) : createInitialGameState();
  });

  const [inDesktop, setInDesktop] = useState(false);

  // Sync settings to Web Audio engine
  useEffect(() => {
    sound.configure(gameState.settings);
  }, [gameState.settings]);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  const hasSavedProgress =
    gameState.started ||
    gameState.currentChapter > 1 ||
    gameState.discoveredEvidence.length > 0 ||
    Object.keys(gameState.solvedPuzzles).length > 0;

  const handleContinue = () => {
    sound.playStartup();
    setInDesktop(true);
  };

  const handleNewGame = () => {
    sound.playStartup();
    setGameState((prev) => ({
      ...createInitialGameState(prev.settings),
      started: true,
    }));
    setInDesktop(true);
  };

  const handleResetProgress = () => {
    clearSaveState();
    setGameState((prev) => createInitialGameState(prev.settings));
    setInDesktop(false);
  };

  const handleUpdateSettings = (patch) => {
    setGameState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleSolvePuzzle = (puzzleId) => {
    setGameState((prev) => ({
      ...prev,
      solvedPuzzles: { ...prev.solvedPuzzles, [puzzleId]: true },
    }));
  };

  const handleAdvanceChapter = () => {
    setGameState((prev) => {
      const nextCh = Math.min(5, prev.currentChapter + 1);
      const completed = prev.completedChapters.includes(prev.currentChapter)
        ? prev.completedChapters
        : [...prev.completedChapters, prev.currentChapter];
      return {
        ...prev,
        currentChapter: nextCh,
        completedChapters: completed,
      };
    });
  };

  const handleSubmitChapter5Ending = (choiceId) => {
    const bonusProgress = getBonusEvidenceProgress(
      CHAPTERS,
      gameState.discoveredEvidence
    );
    const res = evaluateFinalEnding({
      choiceId,
      bonusAllFound: bonusProgress.allFound,
      chapter5,
    });
    if (res.valid) {
      setGameState((prev) => ({
        ...prev,
        completedChapters: prev.completedChapters.includes(5)
          ? prev.completedChapters
          : [...prev.completedChapters, 5],
        endingAchieved: res.endingKey,
      }));
    }
    return res;
  };

  return (
    <div className={gameState.settings.scanlinesEnabled ? 'crt-scanlines' : ''}>
      {inDesktop ? (
        <Desktop
          chapters={CHAPTERS}
          gameState={gameState}
          onUpdateState={setGameState}
          onReturnToMenu={() => setInDesktop(false)}
          onUpdateSettings={handleUpdateSettings}
          onSolvePuzzle={handleSolvePuzzle}
          onAdvanceChapter={handleAdvanceChapter}
          onSubmitChapter5Ending={handleSubmitChapter5Ending}
        />
      ) : (
        <MainMenu
          hasSavedProgress={hasSavedProgress}
          gameState={gameState}
          chapters={CHAPTERS}
          onContinue={handleContinue}
          onNewGame={handleNewGame}
          onResetProgress={handleResetProgress}
          onUpdateSettings={handleUpdateSettings}
        />
      )}
    </div>
  );
}
