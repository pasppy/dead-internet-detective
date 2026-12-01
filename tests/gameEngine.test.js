import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildVirtualFilesystem,
  executeTerminalCommand,
  listDirectory,
} from '../src/game/filesystem/virtualFilesystem.js';
import {
  validatePuzzleSubmission,
  evaluateFinalEnding,
  getPuzzleHints,
} from '../src/game/engine/puzzleValidator.js';
import {
  getAvailableEvidence,
  getBonusEvidenceProgress,
  getValidConnectionPairs,
  validateEvidenceConnection,
} from '../src/game/engine/evidenceManager.js';
import {
  buildWorldData,
  isChapterComplete,
} from '../src/game/engine/progression.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const chaptersDir = path.resolve(__dirname, '../src/game/data/chapters');

const chapters = [1, 2, 3, 4, 5].map((n) =>
  JSON.parse(fs.readFileSync(path.join(chaptersDir, `chapter${n}.json`), 'utf8'))
);

test('All 5 chapters solve cleanly in sequence', () => {
  const solvedPuzzles = {};

  // Chapter 1
  const ch1 = chapters[0];
  assert.equal(
    validatePuzzleSubmission(ch1.puzzles[0], { value: 'Systems Engineering' }).solved,
    true
  );
  assert.equal(
    validatePuzzleSubmission(ch1.puzzles[1], { value: 'Martin Hayes' }).solved,
    true
  );
  solvedPuzzles.ch1_dept = true;
  solvedPuzzles.ch1_creator = true;
  assert.equal(isChapterComplete(ch1, solvedPuzzles), true);

  // Chapter 2
  const ch2 = chapters[1];
  assert.equal(
    validatePuzzleSubmission(ch2.puzzles[0], {
      values: { last_date: '2009-11-09', last_contact: 'victor' },
    }).solved,
    true
  );
  solvedPuzzles.ch2_disappearance = true;
  assert.equal(isChapterComplete(ch2, solvedPuzzles), true);

  // Chapter 3
  const ch3 = chapters[2];
  assert.equal(
    validatePuzzleSubmission(ch3.puzzles[0], { value: 'PROJECT ECHO' }).solved,
    true
  );
  solvedPuzzles.ch3_project = true;
  assert.equal(isChapterComplete(ch3, solvedPuzzles), true);

  // Chapter 4
  const ch4 = chapters[3];
  assert.equal(
    validatePuzzleSubmission(ch4.puzzles[0], { value: 'Elena Vance' }).solved,
    true
  );
  assert.equal(
    validatePuzzleSubmission(ch4.puzzles[1], { value: 'Victor Krell' }).solved,
    true
  );
  solvedPuzzles.ch4_authorizer = true;
  solvedPuzzles.ch4_operator = true;
  assert.equal(isChapterComplete(ch4, solvedPuzzles), true);

  // Chapter 5
  const ch5 = chapters[4];
  assert.equal(
    validatePuzzleSubmission(ch5.puzzles[0], { value: 'Martin Hayes' }).solved,
    true
  );
  solvedPuzzles.ch5_sender = true;
  assert.equal(isChapterComplete(ch5, solvedPuzzles), true);
});

test('Chapter 5 supports all 4 endings and gates Hidden Truth on all 4 bonus clues', () => {
  const ch5 = chapters[4];
  const bonus = getBonusEvidenceProgress(chapters, []);
  assert.equal(bonus.total, 4);
  assert.equal(bonus.allFound, false);

  // Hidden Truth rejected when bonus clues missing
  const blocked = evaluateFinalEnding({
    choiceId: 'conclusion_hidden',
    bonusAllFound: false,
    chapter5: ch5,
  });
  assert.equal(blocked.valid, false);

  // Standard 3 endings work
  assert.equal(
    evaluateFinalEnding({ choiceId: 'conclusion_truth', bonusAllFound: false, chapter5: ch5 })
      .endingKey,
    'truth'
  );
  assert.equal(
    evaluateFinalEnding({ choiceId: 'conclusion_wrong', bonusAllFound: false, chapter5: ch5 })
      .endingKey,
    'wrong_suspect'
  );
  assert.equal(
    evaluateFinalEnding({ choiceId: 'conclusion_unfinished', bonusAllFound: false, chapter5: ch5 })
      .endingKey,
    'unfinished'
  );

  // Hidden Truth unlocked with all 4 bonus clues
  const allBonusIds = bonus.items.map((b) => b.id);
  const fullBonus = getBonusEvidenceProgress(chapters, allBonusIds);
  assert.equal(fullBonus.allFound, true);
  assert.equal(
    evaluateFinalEnding({ choiceId: 'conclusion_hidden', bonusAllFound: true, chapter5: ch5 })
      .endingKey,
    'hidden_truth'
  );
});

test('Virtual filesystem & terminal commands work end-to-end including stego decryption', () => {
  const world = buildWorldData(chapters, 5);
  const root = buildVirtualFilesystem(world.fsLayers);

  // Hidden dir hidden without -a, visible with -a
  const normalEntries = listDirectory(root, '/srv/nexus', false).map((e) => e.name);
  assert.equal(normalEntries.includes('.echo_staging'), false);
  const allEntries = listDirectory(root, '/srv/nexus', true).map((e) => e.name);
  assert.equal(allEntries.includes('.echo_staging'), true);

  // cd, pwd, cat, grep, find, whoami, history
  let cwd = '/srv/nexus';
  let res = executeTerminalCommand({ rawInput: 'cd .echo_staging', cwd, root });
  cwd = res.cwd;
  assert.equal(cwd, '/srv/nexus/.echo_staging');

  res = executeTerminalCommand({ rawInput: 'pwd', cwd, root });
  assert.equal(res.output, '/srv/nexus/.echo_staging');

  // Locked manifest denies cat
  res = executeTerminalCommand({ rawInput: 'cat manifest.enc.txt', cwd, root, unlockedFiles: [] });
  assert.match(res.output, /ACCESS DENIED/);

  // Decode dev_note.b64 & acrostic from changelog_final.txt
  const b64Res = executeTerminalCommand({ rawInput: 'cat dev_note.b64', cwd, root });
  const decodedHint = Buffer.from(b64Res.output.trim(), 'base64').toString('utf8');
  assert.match(decodedHint, /changelog_final\.txt/);

  const changelogRes = executeTerminalCommand({ rawInput: 'cat changelog_final.txt', cwd, root });
  const acrostic = changelogRes.output
    .split('\n')
    .map((line) => line[0])
    .join('');
  assert.equal(acrostic, 'SILENTNODE');

  // Unlock with SILENTNODE
  const unlockRes = executeTerminalCommand({
    rawInput: `unlock manifest.enc.txt ${acrostic}`,
    cwd,
    root,
    unlockedFiles: [],
  });
  assert.equal(unlockRes.unlockedFilePath, '/srv/nexus/.echo_staging/manifest.enc.txt');

  // Now cat succeeds
  const unlockedCat = executeTerminalCommand({
    rawInput: 'cat manifest.enc.txt',
    cwd,
    root,
    unlockedFiles: [unlockRes.unlockedFilePath],
  });
  assert.match(unlockedCat.output, /PROJECT ECHO/);

  // grep & find & unknown command
  const grepRes = executeTerminalCommand({
    rawInput: 'grep AUTH-EVANCE-09 /srv/nexus/projects/echo',
    cwd,
    root,
  });
  assert.match(grepRes.output, /SPEC_v2_amended\.md/);

  const findRes = executeTerminalCommand({
    rawInput: 'find /srv/nexus node04',
    cwd,
    root,
  });
  assert.match(findRes.output, /outbound_2010_2026\.log/);

  const unknownRes = executeTerminalCommand({ rawInput: 'rm -rf /', cwd, root });
  assert.match(unknownRes.output, /command not found/);
});

test('Evidence board validates real pairs and rejects unrelated pairs, and every puzzle has 3 hints', () => {
  const allEv = getAvailableEvidence(chapters, 5);
  assert.ok(allEv.length >= 20);

  const pairs = getValidConnectionPairs(chapters, 5);
  assert.equal(
    validateEvidenceConnection('ev_ch1_source', 'ev_ch1_hidden_msg', pairs).valid,
    true
  );
  assert.equal(
    validateEvidenceConnection('ev_ch1_homepage', 'ev_ch4_deploy_logs', pairs).valid,
    false
  );

  for (const ch of chapters) {
    for (const p of ch.puzzles) {
      assert.equal(getPuzzleHints(p, 3).length, 3, `Puzzle ${p.id} must have 3 hints`);
    }
  }
});
