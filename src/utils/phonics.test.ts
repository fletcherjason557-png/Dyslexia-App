import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_PHONICS_SETS,
  ROUND_SIZE,
  buildAdaptiveRoundWords,
  buildCustomWordEntry,
  buildPatternQuestion,
  buildRoundWords,
  buildWordChunks,
  checkNextBuilderLetter,
  checkNextBuilderUnit,
  findHintTileId,
  findHintUnitTileId,
  getWordConfidenceStage,
  scrambleChunkTiles,
  scrambleWordTiles,
  validateCustomWords,
} from './phonics';
import {
  HEART_WORDS,
  SYLLABLE_WORDS,
  WORD_CHAINS,
  getSyllableSplitIndices,
} from './literacyGames';
import {
  BRAIN_SUPERPOWER_CARDS,
  DAILY_QUEST_TEMPLATES,
  SHELF_THEMES,
  SQUISHY_ACCESSORIES,
  SQUISHY_COLLECTION,
  STARTER_SQUISHY_IDS,
  getFriendshipStage,
  getUnlockedSuperpowerCards,
  pickNextMysterySquishy,
} from './squishies';
import { EFFORT_PRAISE_MESSAGES, pickEffortPraise } from './praise';
import {
  SAMPLE_LOUNGE_STORIES,
  buildOfflineFallbackStory,
  splitStoryTextIntoSentences,
} from './stories';

test('built-in phonics sets contain 12 structured sets (60 valid words) with chunks, emoji, and context sentences', () => {
  assert.equal(BUILTIN_PHONICS_SETS.length, 12);
  assert.deepEqual(
    BUILTIN_PHONICS_SETS.slice(0, 5).map((s) => s.id),
    ['ight', 'ea', 'tion', 'ture', 'kn']
  );

  for (const set of BUILTIN_PHONICS_SETS) {
    assert.equal(set.words.length, 5);
    assert.ok(set.stage === 'foundation' || set.stage === 'year34');
    for (const entry of set.words) {
      assert.ok(entry.word.includes(entry.pattern), `${entry.word} should include ${entry.pattern}`);
      assert.equal(entry.distractors.length, 2);
      assert.notEqual(entry.distractors[0], entry.pattern);
      assert.notEqual(entry.distractors[1], entry.pattern);
      assert.ok(entry.emoji && entry.emoji.length > 0, `${entry.word} should have an emoji`);
      assert.ok(entry.sentence && entry.sentence.length > 10, `${entry.word} should have a context sentence`);
      const chunks = buildWordChunks(entry);
      assert.equal(chunks.join('').toLowerCase(), entry.word.toLowerCase(), `chunks for ${entry.word} must reconstruct word`);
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

test('buildAdaptiveRoundWords tags words needing practice with Review Sparkle and tracks confidence', () => {
  const mastery = {
    bright: { attempts: 2, cleanRuns: 2, hintsUsed: 0, wobbles: 0, lastPracticedAt: '4 Dec' },
    night: { attempts: 1, cleanRuns: 0, hintsUsed: 1, wobbles: 2, lastPracticedAt: '4 Dec' },
  };
  assert.equal(getWordConfidenceStage(mastery.bright), 'confident');
  assert.equal(getWordConfidenceStage(mastery.night), 'growing');
  assert.equal(getWordConfidenceStage(undefined), 'new');

  const adaptive = buildAdaptiveRoundWords(BUILTIN_PHONICS_SETS[0].words, mastery, ROUND_SIZE, () => 0.3);
  const nightItem = adaptive.find((item) => item.entry.word === 'night');
  const brightItem = adaptive.find((item) => item.entry.word === 'bright');
  assert.equal(nightItem?.isReviewSparkle, true);
  assert.equal(brightItem?.isReviewSparkle, false);
});

test('buildCustomWordEntry respects explicit group pattern and generates valid chunks', () => {
  const entry = buildCustomWordEntry('adventure', 'ture');
  assert.equal(entry.pattern, 'ture');
  assert.equal(entry.word, 'adventure');
  assert.equal(buildWordChunks(entry).join(''), 'adventure');
  assert.ok(buildWordChunks(entry).includes('ture'));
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
  assert.deepEqual(q.chunks, ['b', 'r', 'ight']);
});

test('buildCustomWordEntry handles arbitrary words without invalid patterns', () => {
  const entry = buildCustomWordEntry('rainbow');
  assert.ok(entry.word.includes(entry.pattern));
  assert.equal(new Set([entry.pattern, ...entry.distractors]).size, 3);

  const shortEntry = buildCustomWordEntry('sky');
  assert.ok(shortEntry.word.includes(shortEntry.pattern));
  assert.equal(new Set([shortEntry.pattern, ...shortEntry.distractors]).size, 3);
});

test('scrambleWordTiles and scrambleChunkTiles preserve units and avoid identical order', () => {
  const letterTiles = scrambleWordTiles('bright', () => 0.3);
  assert.equal(letterTiles.length, 6);
  assert.notEqual(letterTiles.map((t) => t.letter).join(''), 'bright');
  assert.deepEqual(letterTiles.map((t) => t.letter).sort(), 'bright'.split('').sort());

  const chunkTiles = scrambleChunkTiles(['b', 'r', 'ight'], 'ight', () => 0.3);
  assert.equal(chunkTiles.length, 3);
  assert.notEqual(chunkTiles.map((t) => t.letter).join(''), 'bright');
  assert.ok(chunkTiles.some((t) => t.letter === 'ight' && t.isPattern === true));
});

test('builder unit checking and hint finder work for both single letters and grapheme chunks', () => {
  const letterTiles = [
    { id: '0-b', letter: 'b' },
    { id: '1-r', letter: 'r' },
    { id: '2-i', letter: 'i' },
  ];
  assert.equal(checkNextBuilderLetter('bright', 0, 'b'), true);
  assert.equal(checkNextBuilderLetter('bright', 0, 'r'), false);
  assert.equal(findHintTileId('bright', 1, letterTiles), '1-r');

  const chunks = ['kn', 'igh', 't'];
  const chunkTiles = [
    { id: 'c-0', letter: 'kn', isPattern: true },
    { id: 'c-1', letter: 'igh', isPattern: true },
    { id: 'c-2', letter: 't', isPattern: false },
  ];
  assert.equal(checkNextBuilderUnit(chunks, 0, 'kn'), true);
  assert.equal(checkNextBuilderUnit(chunks, 1, 't'), false);
  assert.equal(findHintUnitTileId(chunks, 1, chunkTiles), 'c-1');
});

test('Word Arcade datasets (Syllable Slicer, Word Chains, Heart Words) are well-formed', () => {
  assert.ok(SYLLABLE_WORDS.length >= 12);
  for (const sw of SYLLABLE_WORDS) {
    assert.equal(sw.syllables.join(''), sw.word, `syllables should join to ${sw.word}`);
    const splits = getSyllableSplitIndices(sw.syllables);
    assert.equal(splits.length, sw.syllables.length - 1);
  }
  assert.deepEqual(getSyllableSplitIndices(['ad', 'ven', 'ture']), [2, 5]);

  assert.ok(WORD_CHAINS.length >= 4);
  for (const pack of WORD_CHAINS) {
    assert.equal(pack.steps.length, 4);
    for (const step of pack.steps) {
      assert.equal(`${step.before}${step.swapTarget}${step.after}`, step.word);
      assert.ok(step.options.includes(step.swapTarget));
      assert.equal(new Set(step.options).size, 3);
    }
  }

  assert.ok(HEART_WORDS.length >= 10);
  for (const hw of HEART_WORDS) {
    assert.equal(hw.parts.map((p) => p.text).join(''), hw.word);
    assert.ok(hw.parts.some((p) => p.isHeart), `${hw.word} must have at least one Heart Part`);
  }
});

test('idol crew collection, accessories, stage themes, friendship stages, and rarity upgrades work cleanly', () => {
  assert.equal(SQUISHY_COLLECTION.length, 12);
  assert.equal(SQUISHY_ACCESSORIES.length, 10);
  assert.equal(SHELF_THEMES.length, 4);
  assert.equal(DAILY_QUEST_TEMPLATES.length, 3);
  assert.equal(BRAIN_SUPERPOWER_CARDS.length, 6);
  assert.equal(STARTER_SQUISHY_IDS[0], 'zoey');
  assert.equal(getUnlockedSuperpowerCards(2).length, 1);
  assert.equal(getUnlockedSuperpowerCards(6).length, 3);
  assert.equal(getUnlockedSuperpowerCards(12).length, 6);

  assert.equal(getFriendshipStage(0).label, 'Rookie Fan');
  assert.equal(getFriendshipStage(5).label, 'Backstage Pal');
  assert.equal(getFriendshipStage(15).label, 'Tour Bestie');
  assert.equal(getFriendshipStage(30).label, 'Golden Legend');

  const pick = pickNextMysterySquishy(STARTER_SQUISHY_IDS, () => 0);
  assert.equal(pick.isNewUnlock, true);
  assert.ok(!STARTER_SQUISHY_IDS.includes(pick.squishy.id));

  // Once all 12 are unlocked, Mystery Boxes upgrade Debut -> Encore Shimmer!
  const allIds = SQUISHY_COLLECTION.map((s) => s.id);
  const upgradePick = pickNextMysterySquishy(allIds, () => 0, {});
  assert.equal(upgradePick.isNewUnlock, false);
  assert.equal(upgradePick.isFinishUpgrade, true);
  assert.equal(upgradePick.finishAwarded, 'shimmer');
});

test('effort praise messages focus on effort and strategy', () => {
  assert.ok(EFFORT_PRAISE_MESSAGES.length >= 4);
  for (const msg of EFFORT_PRAISE_MESSAGES) {
    assert.ok(!/wrong|clever|smart/i.test(msg));
  }
  assert.equal(pickEffortPraise(0), EFFORT_PRAISE_MESSAGES[0]);
});

test('story lounge has 6 paired stories with spark questions and offline fallback story includes all words', () => {
  assert.equal(SAMPLE_LOUNGE_STORIES.length, 6);
  for (const story of SAMPLE_LOUNGE_STORIES) {
    assert.ok(story.turns.some((t) => t.role === 'parent'));
    assert.ok(story.turns.some((t) => t.role === 'child'));
    assert.ok(story.sparkQuestion && story.sparkQuestion.options.length === 3);
  }
  const sentences = splitStoryTextIntoSentences('Hello world! How are you? Great.');
  assert.deepEqual(sentences, ['Hello world!', 'How are you?', 'Great.']);

  const fallback = buildOfflineFallbackStory('Zoey', 'the bubbly HUNTR/X rapper', ['bright', 'night', 'light', 'sight']);
  assert.ok(fallback.includes('Zoey'));
  for (const w of ['bright', 'night', 'light', 'sight']) {
    assert.ok(fallback.includes(w), `fallback story should contain ${w}`);
  }
});
