import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_PHONICS_SETS,
  ROUND_SIZE,
  buildCustomWordEntry,
  buildPatternQuestion,
  buildRoundWords,
  checkNextBuilderLetter,
  findHintTileId,
  scrambleWordTiles,
  validateCustomWords,
} from './phonics';
import {
  BRAIN_SUPERPOWER_CARDS,
  SQUISHY_COLLECTION,
  STARTER_SQUISHY_IDS,
  getUnlockedSuperpowerCards,
  pickNextMysterySquishy,
} from './squishies';
import { EFFORT_PRAISE_MESSAGES, pickEffortPraise } from './praise';
import { SAMPLE_LOUNGE_STORIES, splitStoryTextIntoSentences } from './stories';

test('built-in phonics sets contain 5 sets (-ight, ea, -tion, -ture, kn-) of 5 valid words each', () => {
  assert.equal(BUILTIN_PHONICS_SETS.length, 5);
  assert.deepEqual(
    BUILTIN_PHONICS_SETS.map((s) => s.id),
    ['ight', 'ea', 'tion', 'ture', 'kn']
  );
  for (const set of BUILTIN_PHONICS_SETS) {
    assert.equal(set.words.length, 5);
    for (const entry of set.words) {
      assert.ok(entry.word.includes(entry.pattern), `${entry.word} should include ${entry.pattern}`);
      assert.equal(entry.distractors.length, 2);
      assert.notEqual(entry.distractors[0], entry.pattern);
      assert.notEqual(entry.distractors[1], entry.pattern);
    }
  }
});

test('validateCustomWords enforces 3 to 5 unique valid words', () => {
  assert.equal(validateCustomWords(['cat', 'dog']).valid, false);
  assert.equal(validateCustomWords(['cat', 'dog', 'sun', 'moon', 'star', 'tree']).valid, false);
  assert.equal(validateCustomWords(['cat', 'cat', 'dog']).valid, false);
  assert.equal(validateCustomWords(['a', 'dog', 'sun']).valid, false);

  const valid3 = validateCustomWords([' Bright ', 'night!', 'star']);
  assert.equal(valid3.valid, true);
  assert.deepEqual(valid3.words, ['bright', 'night', 'star']);
});

test('buildRoundWords always produces 5 words even from a 3-word custom list', () => {
  const customEntries = ['cloud', 'spark', 'dream'].map((w) => buildCustomWordEntry(w));
  const round = buildRoundWords(customEntries, ROUND_SIZE, () => 0.4);
  assert.equal(round.length, 5);
});

test('buildCustomWordEntry respects explicit group pattern when present', () => {
  const entry = buildCustomWordEntry('adventure', 'ture');
  assert.equal(entry.pattern, 'ture');
  assert.equal(entry.word, 'adventure');
});

test('buildPatternQuestion splits word cleanly around pattern and supplies 3 unique options', () => {
  const bright = BUILTIN_PHONICS_SETS[0].words[0];
  const q = buildPatternQuestion(bright, () => 0.5);
  assert.equal(q.before, 'br');
  assert.equal(q.pattern, 'ight');
  assert.equal(q.after, '');
  assert.equal(q.options.length, 3);
  assert.ok(q.options.includes('ight'));
  assert.equal(new Set(q.options).size, 3);
});

test('buildCustomWordEntry handles arbitrary words without invalid patterns', () => {
  const entry = buildCustomWordEntry('rainbow');
  assert.ok(entry.word.includes(entry.pattern));
  assert.equal(new Set([entry.pattern, ...entry.distractors]).size, 3);

  const shortEntry = buildCustomWordEntry('sky');
  assert.ok(shortEntry.word.includes(shortEntry.pattern));
  assert.equal(new Set([shortEntry.pattern, ...shortEntry.distractors]).size, 3);
});

test('scrambleWordTiles preserves letters and avoids identical spelling when possible', () => {
  const tiles = scrambleWordTiles('bright', () => 0.3);
  assert.equal(tiles.length, 6);
  assert.notEqual(tiles.map((t) => t.letter).join(''), 'bright');
  assert.deepEqual(tiles.map((t) => t.letter).sort(), 'bright'.split('').sort());
});

test('builder letter checking and hint finder work step by step', () => {
  const tiles = [
    { id: '0-b', letter: 'b' },
    { id: '1-r', letter: 'r' },
    { id: '2-i', letter: 'i' },
  ];
  assert.equal(checkNextBuilderLetter('bright', 0, 'b'), true);
  assert.equal(checkNextBuilderLetter('bright', 0, 'r'), false);
  assert.equal(findHintTileId('bright', 1, tiles), '1-r');
});

test('squishy collection has 12 unique toys and Brain Superpowers unlock every 2 squishies', () => {
  assert.equal(SQUISHY_COLLECTION.length, 12);
  assert.equal(BRAIN_SUPERPOWER_CARDS.length, 6);
  assert.equal(getUnlockedSuperpowerCards(2).length, 1);
  assert.equal(getUnlockedSuperpowerCards(6).length, 3);
  assert.equal(getUnlockedSuperpowerCards(12).length, 6);

  const pick = pickNextMysterySquishy(STARTER_SQUISHY_IDS, () => 0);
  assert.equal(pick.isNewUnlock, true);
  assert.ok(!STARTER_SQUISHY_IDS.includes(pick.squishy.id));
});

test('effort praise messages focus on effort and strategy', () => {
  assert.ok(EFFORT_PRAISE_MESSAGES.length >= 4);
  for (const msg of EFFORT_PRAISE_MESSAGES) {
    assert.ok(!/wrong|clever|smart/i.test(msg));
  }
  assert.equal(pickEffortPraise(0), EFFORT_PRAISE_MESSAGES[0]);
});

test('story lounge sample has alternating parent and child turns and splits sentences cleanly', () => {
  const sample = SAMPLE_LOUNGE_STORIES[0];
  assert.ok(sample.turns.some((t) => t.role === 'parent'));
  assert.ok(sample.turns.some((t) => t.role === 'child'));
  const sentences = splitStoryTextIntoSentences('Hello world! How are you? Great.');
  assert.deepEqual(sentences, ['Hello world!', 'How are you?', 'Great.']);
});
