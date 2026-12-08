import assert from 'node:assert';
import {
  localFeedbackAnalysis,
  analyzeBatchResponses,
  preprocessFeedbackRows
} from './services/analyzer.js';

console.log('=== Running Comprehensive Scoring & Batch Verification Tests ===\n');

// 1. Test 4 Component Scores Sum
console.log('1. Testing Component Score Sums:');
const testCases = [
  'Good okay fine.',
  'The lecturer used very clear slides for data structures and covered trees and hash tables in depth.',
  'Good good good very good excellent nice ok.',
  'Short.'
];

testCases.forEach((text, i) => {
  const result = localFeedbackAnalysis(text, 'manual', 'en');
  const segSum = result.segments.reduce((acc, s) => acc + s.score, 0);
  assert.strictEqual(
    segSum,
    result.score,
    `Test case ${i + 1} segment sum (${segSum}) does not match total score (${result.score})`
  );
  console.log(`  ✓ Case ${i + 1} ("${text.slice(0, 30)}..."): Total ${result.score} === Segments Sum ${segSum}`);
});

// 2. Test Batch Analysis & Arithmetic Mean Calculation
console.log('\n2. Testing Batch Analysis & Arithmetic Mean:');
const sampleBatch = [
  { rowNumber: 1, review: 'The database normalization explanations with 3NF examples were very helpful.' },
  { rowNumber: 2, review: 'Good teaching.' },
  { rowNumber: 3, review: 'Need more practice sessions for query optimization and index design.' },
  { rowNumber: 4, review: 'Lectures were clear and doubt clearing was punctual.' }
];

const batchResult = await analyzeBatchResponses(sampleBatch, { language: 'en', useGroq: false });

console.log(`  Total evaluated: ${batchResult.totalEvaluated}`);
assert.strictEqual(batchResult.totalEvaluated, 4, 'Total evaluated must equal row count');

const expectedMean = Math.round(
  batchResult.individualResults.reduce((sum, r) => sum + r.score, 0) / batchResult.individualResults.length
);
console.log(`  Calculated overall score: ${batchResult.overallScore}% (Expected arithmetic mean: ${expectedMean}%)`);
assert.strictEqual(batchResult.overallScore, expectedMean, 'Overall score must equal arithmetic mean');

const batchSegSum = batchResult.segments.reduce((acc, s) => acc + s.score, 0);
console.log(`  Batch segments sum: ${batchSegSum} === Overall score: ${batchResult.overallScore}`);
assert.strictEqual(batchSegSum, batchResult.overallScore, 'Batch segment components must sum to overall score');

// 3. Test Repetition Across Different Students (No Fake Penalization)
console.log('\n3. Testing Repetition Across Different Students:');
const cohortWithRepetition = [
  { rowNumber: 1, review: 'Good class and clear explanation.' },
  { rowNumber: 2, review: 'Good class and clear explanation.' },
  { rowNumber: 3, review: 'Good class and clear explanation.' }
];
const cohortResult = await analyzeBatchResponses(cohortWithRepetition, { language: 'en', useGroq: false });
cohortResult.individualResults.forEach((r) => {
  assert.notStrictEqual(r.bandLabel, 'Likely Fake Review', 'Repetition across students must not classify as Fake');
});
console.log(`  ✓ Identical comments across students are not classified as fake (Classifications: ${cohortResult.individualResults.map(r => r.bandLabel).join(', ')})`);

// 4. Test Preprocessing of Rows
console.log('\n4. Testing CSV Row Preprocessing:');
const mockCsvRows = [
  { 'Timestamp': '2026-10-12', 'Full Name': 'Student A', 'Student Review': 'Excellent labs and prompt grading.' },
  { 'Timestamp': '2026-10-12', 'Full Name': 'Student B', 'Student Review': 'Concepts were thoroughly explained.' }
];
const preprocessed = preprocessFeedbackRows(mockCsvRows);
assert.strictEqual(preprocessed.reviewRows, 2, 'Must extract 2 review rows');
assert.strictEqual(preprocessed.totalRows, 2, 'Total rows must be 2');
console.log(`  ✓ Preprocessing correctly extracted ${preprocessed.reviewRows} reviews and ignored personal fields (${preprocessed.ignoredFields.join(', ')}).`);

console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY!\n');
