// engine.js — Word Relay's rules, scoring and chain state.
// The twist: every word must START with the last letter of the previous word.
// Each round also names a SPARK letter (bonus if your word holds it) and a
// CURSE letter (penalty if your word holds it), so the same chain plays
// differently every time. A 90-second clock, 3 hearts, and a combo that
// grows with every valid word in a row.

import { isRealWord, START_WORDS } from './words.js';

export const ROUND_SECONDS = 90;
export const MAX_HEARTS = 3;
export const MIN_WORD_LENGTH = 4;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function pickRandom(list, randomFn) {
  return list[Math.floor(randomFn() * list.length)];
}

export function pickSparkAndCurse(randomFn) {
  const spark = LETTERS[Math.floor(randomFn() * LETTERS.length)];
  let curse = LETTERS[Math.floor(randomFn() * LETTERS.length)];
  while (curse === spark) curse = LETTERS[Math.floor(randomFn() * LETTERS.length)];
  return { spark, curse };
}

export function createGame(randomFn) {
  const start = pickRandom(START_WORDS, randomFn);
  const { spark, curse } = pickSparkAndCurse(randomFn);
  return {
    phase: 'playing', // 'playing' | 'over'
    chain: [start],
    startWord: start,
    spark,
    curse,
    score: 0,
    hearts: MAX_HEARTS,
    combo: 0,
    bestCombo: 0,
    wordsPlayed: 0,
    secondsLeft: ROUND_SECONDS,
    lastResult: null, // { kind, text, points } shown as feedback
    endReason: null, // 'time' | 'hearts' | 'finished'
  };
}

export function requiredLetter(game) {
  const last = game.chain[game.chain.length - 1];
  return last[last.length - 1];
}

export function scoreWord(word, game) {
  const upper = word.toUpperCase();
  let points = upper.length * 10;
  const breakdown = [`${upper.length} letters x10 = ${upper.length * 10}`];
  if (upper.includes(game.spark)) {
    points += 15;
    breakdown.push(`spark letter ${game.spark} +15`);
  }
  if (upper.includes(game.curse)) {
    points -= 10;
    breakdown.push(`curse letter ${game.curse} -10`);
  }
  const comboBonus = game.combo * 5;
  if (comboBonus > 0) {
    points += comboBonus;
    breakdown.push(`combo x${game.combo} +${comboBonus}`);
  }
  return { points: Math.max(points, 5), breakdown };
}

// Check one typed word against the rules. Returns { ok, reason, points, breakdown }.
// A word nobody can play (too short, wrong first letter, not a real word) is
// rejected WITHOUT costing a heart; a real word that breaks the chain rule
// costs a heart, because the player could have checked it.
export function playWord(game, rawWord) {
  const word = rawWord.trim().toUpperCase();
  if (game.phase !== 'playing') return { ok: false, reason: 'The round is over.', heartLost: false };
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: `"${word || '...'}" is too short — words need at least ${MIN_WORD_LENGTH} letters.`, heartLost: false };
  }
  if (game.chain.includes(word)) {
    return { ok: false, reason: `"${word}" is already in your chain — use a fresh word.`, heartLost: false };
  }
  if (!isRealWord(word)) {
    return { ok: false, reason: `"${word}" is not in the Word Relay wordbook — try a common word.`, heartLost: false };
  }
  const need = requiredLetter(game);
  if (word[0] !== need) {
    game.hearts -= 1;
    game.combo = 0;
    game.lastResult = { kind: 'bad', text: `"${word}" starts with ${word[0]}, but the chain needs ${need}. Heart lost!`, points: 0 };
    if (game.hearts <= 0) endGame(game, 'hearts');
    return { ok: false, reason: game.lastResult.text, heartLost: true };
  }
  const scored = scoreWord(word, game);
  game.chain.push(word);
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.wordsPlayed += 1;
  game.score += scored.points;
  game.lastResult = {
    kind: 'good',
    text: `"${word}" links the chain! +${scored.points} points.`,
    points: scored.points,
    breakdown: scored.breakdown,
  };
  return { ok: true, reason: game.lastResult.text, points: scored.points, breakdown: scored.breakdown };
}

export function tick(game) {
  if (game.phase !== 'playing') return;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) endGame(game, 'time');
}

export function endGame(game, reason) {
  game.phase = 'over';
  game.secondsLeft = Math.max(game.secondsLeft, 0);
  game.endReason = reason;
}

export function rankTitle(score) {
  if (score >= 500) return { title: 'Word Relay Master', medal: 'GOLD' };
  if (score >= 300) return { title: 'Chain Champion', medal: 'SILVER' };
  if (score >= 150) return { title: 'Word Weaver', medal: 'BRONZE' };
  return { title: 'Apprentice Linker', medal: '—' };
}
