/**
 * Collects all evidence definitions available up to the player's current chapter.
 */
export function getAvailableEvidence(chapters, maxChapter) {
  const items = [];
  for (const ch of chapters) {
    if (ch.id <= maxChapter && Array.isArray(ch.evidence)) {
      for (const ev of ch.evidence) {
        items.push({ ...ev, chapter: ch.id });
      }
    }
  }
  return items;
}

/**
 * Returns all valid evidence connection pairs across chapters unlocked up to maxChapter.
 */
export function getValidConnectionPairs(chapters, maxChapter) {
  const pairs = [];
  for (const ch of chapters) {
    if (ch.id <= maxChapter && Array.isArray(ch.evidenceConnections)) {
      for (const pair of ch.evidenceConnections) {
        pairs.push({ ...pair, chapter: ch.id });
      }
    }
  }
  return pairs;
}

/**
 * Checks if two evidence IDs form a valid relationship (order-independent unless directed).
 */
export function validateEvidenceConnection(fromId, toId, validPairs) {
  if (!fromId || !toId || fromId === toId) {
    return { valid: false, label: null, reason: 'Select two different evidence cards to connect.' };
  }

  for (const pair of validPairs) {
    const matchesForward = pair.from === fromId && pair.to === toId;
    const matchesReverse = !pair.directed && pair.from === toId && pair.to === fromId;
    if (matchesForward || matchesReverse) {
      return {
        valid: true,
        pairId: `${pair.from}__${pair.to}`,
        label: pair.label || 'Verified Link',
        insight: pair.insight || 'Connection confirmed.',
      };
    }
  }

  return {
    valid: false,
    label: null,
    reason: 'No direct investigative link established between these two items yet.',
  };
}

/**
 * Returns all bonus evidence IDs across all chapters and how many the player discovered.
 */
export function getBonusEvidenceProgress(chapters, discoveredIds) {
  const discoveredSet = new Set(discoveredIds || []);
  const bonusItems = [];
  for (const ch of chapters) {
    for (const ev of ch.evidence || []) {
      if (ev.bonus) {
        bonusItems.push({ ...ev, chapter: ch.id, found: discoveredSet.has(ev.id) });
      }
    }
  }
  return {
    total: bonusItems.length,
    foundCount: bonusItems.filter((b) => b.found).length,
    allFound: bonusItems.length > 0 && bonusItems.every((b) => b.found),
    items: bonusItems,
  };
}
