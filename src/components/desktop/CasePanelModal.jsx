import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { getPuzzleHints, validatePuzzleSubmission } from '../../game/engine/puzzleValidator';
import { sound } from '../../utils/sound';

export function CasePanelModal({
  open,
  initialTab = 'briefing',
  onClose,
  chapter,
  objectives = [],
  solvedPuzzles = {},
  revealedHints = {},
  bonusProgress,
  endingAchieved,
  onRevealHint,
  onSolvePuzzle,
  onAdvanceChapter,
  onSubmitChapter5Ending,
}) {
  const [tab, setTab] = useState(initialTab);
  const [inputs, setInputs] = useState({});
  const [feedback, setFeedback] = useState({});
  const [finalChoice, setFinalChoice] = useState('');
  const [finalError, setFinalError] = useState('');

  if (!chapter) return null;

  const isCh5 = chapter.id === 5;
  const puzzles = chapter.puzzles || [];
  const allPuzzlesSolved = puzzles
    .filter((p) => !p.optional)
    .every((p) => Boolean(solvedPuzzles[p.id]));

  const handleFieldChange = (puzzleId, fieldId, value) => {
    setInputs((prev) => ({
      ...prev,
      [puzzleId]: { ...(prev[puzzleId] || {}), [fieldId]: value },
    }));
  };

  const handleSubmitPuzzle = (e, puzzle) => {
    e.preventDefault();
    const formState = inputs[puzzle.id] || {};
    const submission =
      puzzle.type === 'multi'
        ? { values: formState }
        : { value: formState.single || '' };

    const result = validatePuzzleSubmission(puzzle, submission);
    if (result.solved) {
      sound.playSolve();
      setFeedback((prev) => ({ ...prev, [puzzle.id]: { ok: true, msg: result.message } }));
      onSolvePuzzle(puzzle.id);
    } else {
      sound.playError();
      setFeedback((prev) => ({ ...prev, [puzzle.id]: { ok: false, msg: result.message } }));
    }
  };

  const handleChapter5Submit = (e) => {
    e.preventDefault();
    const res = onSubmitChapter5Ending(finalChoice);
    if (!res.valid) {
      sound.playError();
      setFinalError(res.message);
    } else {
      sound.playSolve();
      setFinalError('');
    }
  };

  const endingObj =
    isCh5 && endingAchieved && chapter.endings ? chapter.endings[endingAchieved] : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`CASE FILE // CHAPTER ${chapter.id}: ${chapter.title.toUpperCase()}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Sub-navigation */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#2c3835] pb-2">
          <Button
            size="sm"
            variant={tab === 'briefing' ? 'primary' : 'default'}
            onClick={() => setTab('briefing')}
          >
            Briefing & Objectives
          </Button>
          <Button
            size="sm"
            variant={tab === 'deduction' ? 'primary' : 'default'}
            onClick={() => setTab('deduction')}
          >
            Puzzles & Deduction
          </Button>
          <Button
            size="sm"
            variant={tab === 'hints' ? 'amber' : 'default'}
            onClick={() => setTab('hints')}
          >
            Hints (3-Tier)
          </Button>
        </div>

        {/* Briefing & Objectives */}
        {tab === 'briefing' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-tech text-[#95d5b2]">
              <span>DIFFICULTY: {chapter.difficulty.toUpperCase()}</span>
              <span>
                OBJECTIVES: {objectives.filter((o) => o.completed).length}/{objectives.length}
              </span>
            </div>

            <div className="p-3 bg-[#111717] border border-[#2b3734] text-sm leading-relaxed text-[#d7e2dc] whitespace-pre-line">
              {chapter.intro}
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#d4a373] mb-2">
                Investigation Objectives
              </h2>
              <div className="space-y-1.5">
                {objectives.map((obj) => (
                  <div
                    key={obj.id}
                    className={`flex items-center gap-2 p-2 text-xs border ${
                      obj.completed
                        ? 'bg-[#152821] border-[#316350] text-[#c7eedb]'
                        : 'bg-[#121717] border-[#26312e] text-[#c2d0c9]'
                    }`}
                  >
                    {obj.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#74c69d] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#5e736a] shrink-0" />
                    )}
                    <span>{obj.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="primary" onClick={() => setTab('deduction')}>
                <span>Go to Deduction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Puzzles & Final Deduction */}
        {tab === 'deduction' && (
          <div className="space-y-5">
            {puzzles.map((puzzle, idx) => {
              const isSolved = Boolean(solvedPuzzles[puzzle.id]);
              const fb = feedback[puzzle.id];
              const formState = inputs[puzzle.id] || {};
              return (
                <form
                  key={puzzle.id}
                  onSubmit={(e) => handleSubmitPuzzle(e, puzzle)}
                  className={`p-3.5 border space-y-3 ${
                    isSolved
                      ? 'bg-[#142720] border-[#3c7a62]'
                      : 'bg-[#121717] border-[#2e3b38]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono-tech text-[#d4a373]">
                        {puzzle.isFinal ? 'FINAL CHAPTER DEDUCTION' : `DEDUCTION STEP ${idx + 1}`}
                      </div>
                      <h3 className="text-sm font-bold text-[#ebf5f0]">{puzzle.prompt}</h3>
                    </div>
                    {isSolved && (
                      <span className="px-2 py-0.5 text-[11px] bg-[#1f4d3e] text-[#b7e4c7] border border-[#52b788] font-mono-tech">
                        SOLVED
                      </span>
                    )}
                  </div>

                  {!isSolved && (
                    <>
                      {puzzle.type === 'text' && (
                        <input
                          type="text"
                          value={formState.single || ''}
                          onChange={(e) => handleFieldChange(puzzle.id, 'single', e.target.value)}
                          placeholder={puzzle.placeholder || 'Type your answer...'}
                          className="w-full px-3 py-1.5 bg-[#0b1010] retro-inset text-sm text-[#e1ede7] font-mono-tech focus:outline-none"
                        />
                      )}

                      {puzzle.type === 'choice' && (
                        <div className="space-y-1.5">
                          {(puzzle.options || []).map((opt) => (
                            <label
                              key={opt.id}
                              className="flex items-start gap-2 p-2 bg-[#171f1f] border border-[#2a3734] hover:border-[#4b6960] cursor-pointer text-xs"
                            >
                              <input
                                type="radio"
                                name={puzzle.id}
                                value={opt.id}
                                checked={formState.single === opt.id}
                                onChange={() => handleFieldChange(puzzle.id, 'single', opt.id)}
                                className="mt-0.5 accent-[#52b788]"
                              />
                              <span>{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {puzzle.type === 'multi' && (
                        <div className="space-y-2.5">
                          {(puzzle.fields || []).map((field) => (
                            <div key={field.id} className="space-y-1">
                              <label className="block text-xs font-semibold text-[#b8cac1]">
                                {field.label}
                              </label>
                              {field.type === 'select' ? (
                                <select
                                  value={formState[field.id] || ''}
                                  onChange={(e) =>
                                    handleFieldChange(puzzle.id, field.id, e.target.value)
                                  }
                                  className="w-full px-2.5 py-1.5 bg-[#0b1010] retro-inset text-xs text-[#e1ede7] focus:outline-none"
                                >
                                  <option value="">-- Select --</option>
                                  {(field.options || []).map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  value={formState[field.id] || ''}
                                  onChange={(e) =>
                                    handleFieldChange(puzzle.id, field.id, e.target.value)
                                  }
                                  placeholder={field.placeholder || 'Enter answer...'}
                                  className="w-full px-2.5 py-1.5 bg-[#0b1010] retro-inset text-xs text-[#e1ede7] font-mono-tech focus:outline-none"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <Button type="submit" variant="primary" size="sm">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify Answer</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() => setTab('hints')}
                          className="text-xs text-[#d4a373] hover:underline cursor-pointer"
                        >
                          Need a hint?
                        </button>
                      </div>
                    </>
                  )}

                  {(fb || isSolved) && (
                    <div
                      className={`text-xs p-2 border ${
                        isSolved || fb?.ok
                          ? 'bg-[#17362a] border-[#42856a] text-[#caf0dd]'
                          : 'bg-[#361b1b] border-[#783f3f] text-[#f5c4c1]'
                      }`}
                    >
                      {isSolved ? puzzle.successMessage : fb?.msg}
                    </div>
                  )}
                </form>
              );
            })}

            {/* Chapter 1-4 Conclusion & Unlock Next */}
            {!isCh5 && allPuzzlesSolved && (
              <div className="p-4 bg-[#162d25] border-2 border-[#52b788] space-y-3">
                <div className="text-xs font-mono-tech uppercase tracking-wider text-[#95d5b2]">
                  Chapter {chapter.id} Solved
                </div>
                <p className="text-sm text-[#e4f2eb] leading-relaxed whitespace-pre-line">
                  {chapter.conclusion}
                </p>
                <div className="flex justify-end">
                  <Button variant="primary" onClick={onAdvanceChapter}>
                    <span>Unlock Chapter {chapter.id + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Chapter 5 Final Investigation Verdict */}
            {isCh5 && allPuzzlesSolved && !endingObj && (
              <form
                onSubmit={handleChapter5Submit}
                className="p-4 bg-[#182221] border-2 border-[#d4a373] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase text-[#e9c46a]">
                    FINAL CASE VERDICT
                  </span>
                  <span className="text-xs font-mono-tech text-[#95d5b2]">
                    Bonus Clues: {bonusProgress.foundCount}/{bonusProgress.total}
                  </span>
                </div>
                <p className="text-xs text-[#c7d5ce]">
                  Select the conclusion best supported by the evidence you uncovered across all five
                  chapters:
                </p>

                <div className="space-y-2">
                  {(chapter.finalConclusions || []).map((opt) => {
                    const lockedSecret = opt.requiresAllBonus && !bonusProgress.allFound;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2.5 p-2.5 border text-xs cursor-pointer ${
                          finalChoice === opt.id
                            ? 'bg-[#213831] border-[#52b788]'
                            : 'bg-[#121818] border-[#2e3c38] hover:border-[#4b635c]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="final_verdict"
                          value={opt.id}
                          checked={finalChoice === opt.id}
                          onChange={() => setFinalChoice(opt.id)}
                          className="mt-0.5 accent-[#52b788]"
                        />
                        <div className="space-y-1">
                          <div className="font-semibold text-[#eef7f2] flex items-center gap-1.5">
                            <span>{opt.title}</span>
                            {opt.requiresAllBonus && (
                              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.2 bg-[#382d17] text-[#e9c46a] border border-[#8a6a2a]">
                                {lockedSecret ? <Lock className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
                                Bonus Clues {bonusProgress.foundCount}/{bonusProgress.total}
                              </span>
                            )}
                          </div>
                          <p className="text-[#a9bbb2] leading-relaxed">{opt.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {finalError && (
                  <div className="p-2 bg-[#361b1b] border border-[#7d3e3e] text-xs text-[#f5c4c1] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{finalError}</span>
                  </div>
                )}

                <Button type="submit" variant="amber">
                  Submit Final Case Report
                </Button>
              </form>
            )}

            {/* Chapter 5 Ending Display */}
            {isCh5 && endingObj && (
              <div className="p-4 bg-[#152822] border-2 border-[#52b788] space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#e9c46a]">
                  <Sparkles className="w-4 h-4" />
                  <span>ENDING ACHIEVED: {endingObj.label}</span>
                </div>
                <h3 className="text-base font-bold text-white">{endingObj.title}</h3>
                <p className="text-sm text-[#dcebe3] leading-relaxed whitespace-pre-line">
                  {endingObj.summary}
                </p>
                <p className="text-xs text-[#9dc4b1] italic">
                  You may keep exploring the desktop to hunt down any remaining optional clues or
                  try an alternate conclusion from the Main Menu.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3-Tier Hints */}
        {tab === 'hints' && (
          <div className="space-y-4">
            <p className="text-xs text-[#9fb2a9]">
              Hints are revealed progressively without spoiling answers prematurely:
              Level 1 gives general direction, Level 2 points to relevant evidence, and Level 3
              walks through the reasoning.
            </p>
            {puzzles.map((puzzle, idx) => {
              const currentLevel = revealedHints[puzzle.id] || 0;
              const unlockedHints = getPuzzleHints(puzzle, currentLevel);
              return (
                <div
                  key={puzzle.id}
                  className="p-3 bg-[#121717] border border-[#2c3835] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#e5f1eb]">
                      Step {idx + 1}: {puzzle.prompt}
                    </div>
                    {currentLevel < 3 && (
                      <Button
                        size="xs"
                        variant="amber"
                        onClick={() => onRevealHint(puzzle.id, currentLevel + 1)}
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Reveal Hint {currentLevel + 1}/3</span>
                      </Button>
                    )}
                  </div>

                  {unlockedHints.length === 0 ? (
                    <div className="text-[11px] text-[#788c83] italic">
                      No hints revealed for this step yet.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {unlockedHints.map((h, hIdx) => (
                        <div
                          key={hIdx}
                          className="p-2 bg-[#1a2220] border border-[#3a4a45] text-xs text-[#d6e4dd]"
                        >
                          <span className="font-mono-tech text-[#e9c46a] mr-1.5">
                            [Hint {hIdx + 1}]
                          </span>
                          {h}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
