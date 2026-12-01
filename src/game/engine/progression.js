/**
 * Checks whether all required puzzles for a chapter are solved.
 */
export function isChapterComplete(chapter, solvedPuzzles = {}) {
  if (!chapter) return false;
  const required = (chapter.puzzles || []).filter((p) => !p.optional);
  if (required.length === 0) return false;
  return required.every((p) => Boolean(solvedPuzzles[p.id]));
}

/**
 * Evaluates a chapter's objectives against current game state.
 */
export function getChapterObjectivesStatus(chapter, gameState) {
  if (!chapter || !Array.isArray(chapter.objectives)) return [];
  const visited = new Set(gameState.visitedPages || []);
  const readEmails = new Set(gameState.readEmails || []);
  const viewedSource = new Set(gameState.viewedSource || []);
  const discovered = new Set(gameState.discoveredEvidence || []);
  const solved = gameState.solvedPuzzles || {};
  const unlocked = new Set(gameState.unlockedFiles || []);
  const manual = gameState.objectivesCompleted || {};

  return chapter.objectives.map((obj) => {
    let completed = Boolean(manual[obj.id]);
    if (!completed && obj.trigger) {
      const { type, target } = obj.trigger;
      if (type === 'visit_page') completed = visited.has(target);
      else if (type === 'read_email') completed = readEmails.has(target);
      else if (type === 'view_source') completed = viewedSource.has(target);
      else if (type === 'discover_evidence') completed = discovered.has(target);
      else if (type === 'solve_puzzle') completed = Boolean(solved[target]);
      else if (type === 'unlock_file') completed = unlocked.has(target);
      else if (type === 'ending_achieved') completed = Boolean(gameState.endingAchieved);
    }
    return { ...obj, completed };
  });
}

/**
 * Collects all unlocked items (websites, emails, forum threads, filesystem overlays)
 * for chapters 1..maxChapter.
 */
export function buildWorldData(chapters, maxChapter) {
  const unlockedChapters = chapters.filter((c) => c.id <= maxChapter);

  const pages = {};
  const emails = [];
  const forumThreads = [];
  const fsLayers = [];

  for (const ch of unlockedChapters) {
    if (ch.browserPages) {
      for (const [url, page] of Object.entries(ch.browserPages)) {
        pages[url] = { ...page, chapter: ch.id };
      }
    }
    if (Array.isArray(ch.emails)) {
      for (const mail of ch.emails) {
        emails.push({ ...mail, chapter: ch.id });
      }
    }
    if (Array.isArray(ch.forumThreads)) {
      for (const thread of ch.forumThreads) {
        forumThreads.push({ ...thread, chapter: ch.id });
      }
    }
    if (ch.filesystem) {
      fsLayers.push(ch.filesystem);
    }
  }

  return { pages, emails, forumThreads, fsLayers };
}
