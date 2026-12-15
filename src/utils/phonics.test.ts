import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_PHONICS_SETS,
  PLACEMENT_ITEMS,
  ROUND_SIZE,
  buildAdaptiveRoundWords,
  buildCustomWordEntry,
  buildPatternQuestion,
  buildRoundWords,
  buildWordChunks,
  checkNextBuilderLetter,
  checkNextBuilderUnit,
  evaluatePlacementResults,
  findHintTileId,
  findHintUnitTileId,
  getWordConfidenceStage,
  scrambleChunkTiles,
  scrambleWordTiles,
  validateCustomWords,
} from './phonics';
import {
  HEART_WORDS,
  SENTENCE_BUILDERS,
  SYLLABLE_WORDS,
  WORD_CHAINS,
  getSyllableSplitIndices,
} from './literacyGames';
import { EFFORT_PRAISE_MESSAGES, pickEffortPraise } from './praise';
import {
  DECODABLE_PASSAGES,
  WRITING_PROMPTS,
  splitStoryTextIntoSentences,
} from './stories';
import {
  computeSessionProgress,
  creditLearningReward,
  creditParentBonus,
  formatPounds,
  getDefaultRewardSettings,
  getDefaultWalletState,
  withdrawPocketMoney,
} from './wallet';

test('built-in structured literacy sequence has 12 cumulative levels with rules, mnemonics, and valid words', () => {
  assert.equal(BUILTIN_PHONICS_SETS.length, 12);
  assert.deepEqual(
    BUILTIN_PHONICS_SETS.map((s) => s.levelNumber),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  );

  for (const set of BUILTIN_PHONICS_SETS) {
    assert.equal(set.words.length, 5);
    assert.ok(
      set.stage === 'foundation' || set.stage === 'core' || set.stage === 'morphology',
      `unexpected stage for ${set.id}`
    );
    assert.ok(set.ruleTitle.length > 3, `${set.id} should have a ruleTitle`);
    assert.ok(set.ruleExplanation.length > 15, `${set.id} should have a ruleExplanation`);
    assert.ok(set.mnemonic.length > 10, `${set.id} should have a mnemonic`);
    if (set.exampleTransform) {
      assert.ok(set.exampleTransform.before.length > 0);
      assert.ok(set.exampleTransform.after.length > 0);
      assert.ok(set.exampleTransform.note.length > 0);
    }

    for (const entry of set.words) {
      assert.ok(entry.word.includes(entry.pattern), `${entry.word} should include ${entry.pattern}`);
      assert.equal(entry.distractors.length, 2);
      assert.notEqual(entry.distractors[0], entry.pattern);
      assert.notEqual(entry.distractors[1], entry.pattern);
      assert.ok(entry.emoji && entry.emoji.length > 0, `${entry.word} should have an emoji`);
      assert.ok(entry.sentence && entry.sentence.length > 10, `${entry.word} should have a sentence`);
      const chunks = buildWordChunks(entry);
      assert.equal(
        chunks.join('').toLowerCase(),
        entry.word.toLowerCase(),
        `chunks for ${entry.word} must reconstruct word`
      );
    }
  }
});

test('Quick Skills Placement Check evaluates answers and builds a personalised learning path', () => {
  assert.equal(PLACEMENT_ITEMS.length, 8);
  for (const item of PLACEMENT_ITEMS) {
    assert.ok(item.options.includes(item.pattern));
    assert.equal(new Set(item.options).size, 3);
    assert.ok(BUILTIN_PHONICS_SETS.some((s) => s.id === item.setId));
  }

  const mixedPlan = evaluatePlacementResults([
    { setId: 'shch', correct: true },
    { setId: 'magice', correct: true },
    { setId: 'oa', correct: false },
    { setId: 'ight', correct: false },
  ]);
  assert.equal(mixedPlan.startingSetId, 'oa');
  assert.deepEqual(mixedPlan.recommendedSetIds.slice(0, 2), ['oa', 'ight']);
  assert.ok(!mixedPlan.recommendedSetIds.includes('shch'));
  assert.ok(!mixedPlan.recommendedSetIds.includes('magice'));
  assert.deepEqual(mixedPlan.solidSetIds, ['shch', 'magice']);

  const allCorrectPlan = evaluatePlacementResults(
    PLACEMENT_ITEMS.map((item) => ({ setId: item.setId, correct: true }))
  );
  assert.ok(BUILTIN_PHONICS_SETS.some((s) => s.id === allCorrectPlan.startingSetId));
  assert.ok(!allCorrectPlan.solidSetIds.includes(allCorrectPlan.startingSetId));
  assert.ok(allCorrectPlan.recommendedSetIds.length >= 3);
});

test('Pocket Money Wallet credits £1 per 10 minutes, handles Daddy bonus, and withdraws safely', () => {
  const settings = getDefaultRewardSettings();
  assert.equal(settings.minutesPerReward, 10);
  assert.equal(settings.rewardPence, 100);
  assert.equal(settings.parentPin, '1234');
  assert.equal(formatPounds(0), '£0.00');
  assert.equal(formatPounds(100), '£1.00');
  assert.equal(formatPounds(350), '£3.50');

  let wallet = getDefaultWalletState();
  wallet = creditLearningReward(wallet, 100, '10 minutes of reading & spelling', '11 Dec 2026');
  assert.equal(wallet.balancePence, 100);
  assert.equal(wallet.totalEarnedPence, 100);
  assert.equal(wallet.transactions.length, 1);
  assert.equal(wallet.transactions[0].type, 'earned');

  wallet = creditParentBonus(wallet, 200, 'Bonus from Daddy', '11 Dec 2026');
  assert.equal(wallet.balancePence, 300);
  assert.equal(wallet.totalEarnedPence, 300);
  assert.equal(wallet.transactions[0].type, 'bonus');

  // Cannot withdraw more than balance or £0
  const overdraft = withdrawPocketMoney(wallet, 500, 'Too much');
  assert.equal(overdraft.ok, false);
  assert.equal(overdraft.wallet.balancePence, 300);

  const zeroWithdraw = withdrawPocketMoney(wallet, 0, 'Nothing');
  assert.equal(zeroWithdraw.ok, false);

  // Valid withdrawal with Daddy
  const spent = withdrawPocketMoney(wallet, 150, 'Hot chocolate with Daddy', '11 Dec 2026');
  assert.equal(spent.ok, true);
  assert.equal(spent.wallet.balancePence, 150);
  assert.equal(spent.wallet.totalWithdrawnPence, 150);
  assert.equal(spent.wallet.totalEarnedPence, 300);
  assert.equal(spent.wallet.transactions[0].type, 'withdrawn');
  assert.equal(spent.wallet.transactions[0].note, 'Hot chocolate with Daddy');

  // Session progress formatting
  const prog = computeSessionProgress(305, 10);
  assert.equal(prog.targetSeconds, 600);
  assert.equal(prog.minutesDone, 5);
  assert.equal(prog.secondsRemainder, 5);
  assert.equal(prog.percent, 51);
  assert.equal(prog.timeDisplay, '5m 05s');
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

test('buildAdaptiveRoundWords tags words needing review and tracks confidence', () => {
  const ightSet = BUILTIN_PHONICS_SETS.find((s) => s.id === 'ight')!;
  const mastery = {
    bright: { attempts: 2, cleanRuns: 2, hintsUsed: 0, wobbles: 0, lastPracticedAt: '11 Dec' },
    night: { attempts: 1, cleanRuns: 0, hintsUsed: 1, wobbles: 2, lastPracticedAt: '11 Dec' },
  };
  assert.equal(getWordConfidenceStage(mastery.bright), 'confident');
  assert.equal(getWordConfidenceStage(mastery.night), 'growing');
  assert.equal(getWordConfidenceStage(undefined), 'new');

  const adaptive = buildAdaptiveRoundWords(ightSet.words, mastery, ROUND_SIZE, () => 0.3);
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
  const ightSet = BUILTIN_PHONICS_SETS.find((s) => s.id === 'ight')!;
  const bright = ightSet.words[0];
  const q = buildPatternQuestion(bright, () => 0.5);
  assert.equal(q.before, 'br');
  assert.equal(q.pattern, 'ight');
  assert.equal(q.after, '');
  assert.equal(q.options.length, 3);
  assert.ok(q.options.includes('ight'));
  assert.equal(new Set(q.options).size, 3);
  assert.deepEqual(q.chunks, ['b', 'r', 'ight']);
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

test('Word Skills Lab datasets (Syllables, Word Chains, Heart Words, Sentence Builders) are well-formed', () => {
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

  assert.ok(SENTENCE_BUILDERS.length >= 5);
  for (const sb of SENTENCE_BUILDERS) {
    assert.ok(sb.chunks.length >= 4);
    assert.equal(sb.chunks.join(' '), sb.fullSentence);
    assert.ok(sb.focusSkill.length > 3);
    assert.ok(sb.hint.length > 10);
  }
});

test('effort praise messages focus on effort and strategy', () => {
  assert.ok(EFFORT_PRAISE_MESSAGES.length >= 4);
  for (const msg of EFFORT_PRAISE_MESSAGES) {
    assert.ok(!/wrong|clever|smart/i.test(msg));
  }
  assert.equal(pickEffortPraise(0), EFFORT_PRAISE_MESSAGES[0]);
});

test('Decodable Reading Room has 6 structured passages with comprehension checks and writing prompts', () => {
  assert.equal(DECODABLE_PASSAGES.length, 6);
  for (const passage of DECODABLE_PASSAGES) {
    assert.ok(passage.turns.some((t) => t.role === 'parent'));
    assert.ok(passage.turns.some((t) => t.role === 'child'));
    assert.ok(passage.comprehension && passage.comprehension.options.length === 3);
    assert.ok(passage.focusWords.length >= 3);
  }
  assert.ok(WRITING_PROMPTS.length >= 4);
  const sentences = splitStoryTextIntoSentences('Hello world! How are you? Great.');
  assert.deepEqual(sentences, ['Hello world!', 'How are you?', 'Great.']);
});
