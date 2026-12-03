// app.js — Word Relay's screens, input, clock and feedback.
// Wires the engine to the page: start screen (rules on show), play screen
// (chain, spark/curse, timer, hearts, score) and end screen (rank + recap).

import { createGame, playWord, requiredLetter, tick, endGame, rankTitle, ROUND_SECONDS } from './engine.js';

const $ = (id) => document.getElementById(id);

let game = null;
let timerId = null;
let bestScore = 0;

function updateBestLine() {
  const line = $('best-line');
  line.textContent = bestScore > 0 ? `Best score this session: ${bestScore}` : '';
}

function heartRow() {
  return '♥'.repeat(game.hearts) + '♡'.repeat(3 - game.hearts);
}

function renderChain() {
  const chainEl = $('chain');
  chainEl.innerHTML = '';
  game.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      chainEl.appendChild(arrow);
    }
    const tile = document.createElement('span');
    tile.className = 'chain-word' + (i === 0 ? ' chain-start' : '') + (i === game.chain.length - 1 ? ' chain-last' : '');
    tile.textContent = word;
    chainEl.appendChild(tile);
  });
  $('need-letter').textContent = requiredLetter(game);
  $('spark-letter').textContent = game.spark;
  $('curse-letter').textContent = game.curse;
}

function renderHud() {
  $('score').textContent = game.score;
  $('hearts').textContent = heartRow();
  $('combo').textContent = game.combo > 1 ? `COMBO x${game.combo}` : '';
  const mm = Math.floor(game.secondsLeft / 60);
  const ss = String(game.secondsLeft % 60).padStart(2, '0');
  $('timer').textContent = `${mm}:${ss}`;
  $('timer').classList.toggle('timer-low', game.secondsLeft <= 15);
  $('words-count').textContent = game.wordsPlayed;
}

function showFeedback(result) {
  const box = $('feedback');
  box.textContent = result.text;
  box.className = 'feedback ' + (result.kind === 'good' ? 'feedback-good' : 'feedback-bad');
  const breakdown = $('breakdown');
  if (result.kind === 'good' && result.breakdown) {
    breakdown.textContent = result.breakdown.join('  •  ');
  } else {
    breakdown.textContent = '';
  }
}

function showScreen(name) {
  for (const s of ['start', 'play', 'end']) {
    $(`screen-${s}`).classList.toggle('hidden', s !== name);
  }
}

function startGame() {
  game = createGame(Math.random);
  $('feedback').textContent = `Your chain starts with "${game.startWord}". Now play a word starting with ${requiredLetter(game)}!`;
  $('feedback').className = 'feedback';
  $('breakdown').textContent = '';
  $('word-input').value = '';
  renderChain();
  renderHud();
  showScreen('play');
  $('word-input').focus();
  clearInterval(timerId);
  timerId = setInterval(() => {
    tick(game);
    renderHud();
    if (game.phase === 'over') finishGame();
  }, 1000);
}

function finishGame() {
  clearInterval(timerId);
  bestScore = Math.max(bestScore, game.score);
  updateBestLine();
  const rank = rankTitle(game.score);
  const reasonText = game.endReason === 'time'
    ? 'Time ran out!'
    : game.endReason === 'hearts'
      ? 'Out of hearts!'
      : 'You ended the round.';
  $('end-reason').textContent = reasonText;
  $('end-score').textContent = game.score;
  $('end-rank').textContent = `${rank.medal} — ${rank.title}`;
  $('end-words').textContent = game.wordsPlayed;
  $('end-best-combo').textContent = game.bestCombo;
  $('end-chain').textContent = game.chain.join(' → ');
  showScreen('end');
}

function submitWord() {
  if (!game || game.phase !== 'playing') return;
  const input = $('word-input');
  const result = playWord(game, input.value);
  input.value = '';
  input.focus();
  if (result.ok) {
    showFeedback({ kind: 'good', text: result.reason, breakdown: result.breakdown });
  } else {
    showFeedback({ kind: 'bad', text: result.reason });
  }
  renderChain();
  renderHud();
  if (game.phase === 'over') finishGame();
}

$('start-button').addEventListener('click', startGame);
$('play-again-button').addEventListener('click', startGame);
$('back-button').addEventListener('click', () => { clearInterval(timerId); updateBestLine(); showScreen('start'); });
$('submit-button').addEventListener('click', submitWord);
$('finish-button').addEventListener('click', () => { if (game && game.phase === 'playing') { endGame(game, 'finished'); finishGame(); } });
$('word-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') submitWord();
});

// Small handle for automated playtesting only; it changes nothing about the game.
window.wordRelay = {
  get state() { return game; },
  start: startGame,
};
