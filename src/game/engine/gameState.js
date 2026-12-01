export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  ambientEnabled: false,
  scanlinesEnabled: true,
};

export function createInitialGameState(savedSettings = null) {
  return {
    version: 1,
    started: false,
    currentChapter: 1,
    completedChapters: [],
    discoveredEvidence: [],
    evidenceConnections: [],
    evidencePositions: {},
    solvedPuzzles: {},
    unlockedFiles: [],
    revealedHints: {},
    visitedPages: [],
    readEmails: [],
    viewedSource: [],
    objectivesCompleted: {},
    notes: [
      {
        id: 'note_initial',
        title: 'Case Briefing — 2026 Drop',
        chapter: 1,
        pinned: true,
        updatedAt: '2026-12-01 18:30',
        content:
          'Received an anonymous archive dump pointing to nexus-systems.local.\nNEXUS SYSTEMS officially shut down in November 2009, yet network logs suggest traffic persisted months later.\n\nStart by opening the Browser to inspect nexus-systems.local.',
      },
    ],
    questions: [
      {
        id: 'q_1',
        text: 'Who originally built nexus-systems.local and what happened to them?',
        resolved: false,
      },
    ],
    settings: savedSettings ? { ...DEFAULT_SETTINGS, ...savedSettings } : { ...DEFAULT_SETTINGS },
    endingAchieved: null,
    terminalHistory: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function mergeWithDefaults(saved) {
  const base = createInitialGameState();
  if (!saved || typeof saved !== 'object') return base;
  return {
    ...base,
    ...saved,
    settings: { ...DEFAULT_SETTINGS, ...(saved.settings || {}) },
    completedChapters: Array.isArray(saved.completedChapters) ? saved.completedChapters : [],
    discoveredEvidence: Array.isArray(saved.discoveredEvidence) ? saved.discoveredEvidence : [],
    evidenceConnections: Array.isArray(saved.evidenceConnections) ? saved.evidenceConnections : [],
    evidencePositions: saved.evidencePositions && typeof saved.evidencePositions === 'object' ? saved.evidencePositions : {},
    solvedPuzzles: saved.solvedPuzzles && typeof saved.solvedPuzzles === 'object' ? saved.solvedPuzzles : {},
    unlockedFiles: Array.isArray(saved.unlockedFiles) ? saved.unlockedFiles : [],
    revealedHints: saved.revealedHints && typeof saved.revealedHints === 'object' ? saved.revealedHints : {},
    visitedPages: Array.isArray(saved.visitedPages) ? saved.visitedPages : [],
    readEmails: Array.isArray(saved.readEmails) ? saved.readEmails : [],
    viewedSource: Array.isArray(saved.viewedSource) ? saved.viewedSource : [],
    objectivesCompleted: saved.objectivesCompleted && typeof saved.objectivesCompleted === 'object' ? saved.objectivesCompleted : {},
    notes: Array.isArray(saved.notes) && saved.notes.length > 0 ? saved.notes : base.notes,
    questions: Array.isArray(saved.questions) ? saved.questions : base.questions,
    terminalHistory: Array.isArray(saved.terminalHistory) ? saved.terminalHistory : [],
  };
}
