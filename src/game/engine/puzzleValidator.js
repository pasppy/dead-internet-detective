function normalizeAnswer(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function matchesAccepted(input, acceptedAnswers = []) {
  const norm = normalizeAnswer(input);
  if (!norm) return false;
  return acceptedAnswers.some((ans) => normalizeAnswer(ans) === norm);
}

/**
 * Validates a puzzle submission against a puzzle definition.
 * Supports types: 'text', 'choice', 'multi'.
 */
export function validatePuzzleSubmission(puzzle, submission) {
  if (!puzzle) {
    return { solved: false, message: 'Puzzle definition not found.' };
  }

  if (puzzle.type === 'text') {
    const ok = matchesAccepted(submission?.value, puzzle.acceptedAnswers || []);
    return {
      solved: ok,
      message: ok
        ? puzzle.successMessage || 'Deduction verified.'
        : puzzle.errorMessage || 'That does not match the archived evidence. Review your clues and try again.',
    };
  }

  if (puzzle.type === 'choice') {
    const selected = submission?.value;
    if (!selected) {
      return { solved: false, message: 'Select an option before submitting.' };
    }
    const ok = selected === puzzle.correctOptionId;
    return {
      solved: ok,
      message: ok
        ? puzzle.successMessage || 'Deduction verified.'
        : puzzle.errorMessage || 'Evidence does not support this conclusion.',
    };
  }

  if (puzzle.type === 'multi') {
    const values = submission?.values || {};
    const fields = puzzle.fields || [];
    for (const field of fields) {
      const val = values[field.id];
      if (!val || !String(val).trim()) {
        return { solved: false, message: `Please complete "${field.label}".` };
      }
      if (field.type === 'select' || field.type === 'choice') {
        if (val !== field.correctOptionId) {
          return {
            solved: false,
            message: puzzle.errorMessage || `Re-check "${field.label}" against the records.`,
          };
        }
      } else if (!matchesAccepted(val, field.acceptedAnswers || [])) {
        return {
          solved: false,
          message: puzzle.errorMessage || `Re-check "${field.label}" against the records.`,
        };
      }
    }
    return {
      solved: true,
      message: puzzle.successMessage || 'All deductions verified.',
    };
  }

  return { solved: false, message: 'Unsupported puzzle type.' };
}

/**
 * Evaluates Chapter 5 final conclusion & optional bonus clues to determine the ending.
 */
export function evaluateFinalEnding({ choiceId, bonusAllFound, bonusEndingId = 'hidden_truth', chapter5 }) {
  const endings = chapter5?.endings || {};
  if (!choiceId) {
    return { valid: false, endingKey: null, message: 'Select a final conclusion.' };
  }

  // If the player chose the Hidden Truth option, check if they actually collected all bonus clues
  if (choiceId === 'conclusion_hidden') {
    if (!bonusAllFound) {
      return {
        valid: false,
        endingKey: null,
        message:
          'You suspect a deeper layer behind Project Echo, but lack all optional bonus evidence across the archives to substantiate this claim.',
      };
    }
    return {
      valid: true,
      endingKey: bonusEndingId,
      ending: endings[bonusEndingId],
    };
  }

  if (choiceId === 'conclusion_truth') {
    return {
      valid: true,
      endingKey: 'truth',
      ending: endings.truth,
    };
  }

  if (choiceId === 'conclusion_wrong') {
    return {
      valid: true,
      endingKey: 'wrong_suspect',
      ending: endings.wrong_suspect,
    };
  }

  if (choiceId === 'conclusion_unfinished') {
    return {
      valid: true,
      endingKey: 'unfinished',
      ending: endings.unfinished,
    };
  }

  return { valid: false, endingKey: null, message: 'Invalid conclusion selected.' };
}

/**
 * Returns unlocked hints up to level (1..3) for a puzzle.
 */
export function getPuzzleHints(puzzle, level = 0) {
  if (!puzzle || !Array.isArray(puzzle.hints)) return [];
  return puzzle.hints.slice(0, Math.max(0, Math.min(3, level)));
}
