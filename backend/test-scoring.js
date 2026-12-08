import { localFeedbackAnalysis } from './services/analyzer.js';

const testCases = [
  {
    name: 'Generic Feedback',
    input: 'Good nice okay fine. Good class.',
    expected: 'Should reflect low quality/usefulness and low confidence due to limited substantive detail.'
  },
  {
    name: 'Detailed & Constructive Feedback',
    input: 'The teacher explained data structures and algorithms with clear practical examples and slides. The doubt-solving sessions were punctual and effective. However, adding more practice assignments before the exams would help us understand complex recursion concepts better.',
    expected: 'Should reflect high quality, concrete specificity, actionable suggestions, and adequate evidence.'
  },
  {
    name: 'Repetitive Feedback',
    input: 'Good good good very good excellent good good nice nice ok ok ok fine fine good good good.',
    expected: 'Repetition should lower quality score and trigger quality deductions, but must NOT establish that the review is fake.'
  },
  {
    name: 'Insufficient Evidence',
    input: 'Nice teacher.',
    expected: 'Extremely brief feedback must return "Inconclusive" instead of claiming definitely authentic or fake.'
  }
];

console.log('=== Running Feedback Scoring Tests ===\n');

for (const tc of testCases) {
  console.log(`--- Test: ${tc.name} ---`);
  console.log(`Input: "${tc.input}"`);
  console.log(`Expectation: ${tc.expected}`);
  
  const result = localFeedbackAnalysis(tc.input, 'manual', 'en');
  
  console.log(`Result Score: ${result.score}%`);
  console.log(`Classification: ${result.bandLabel} (${result.starRating} Stars)`);
  console.log('Segments:');
  for (const seg of result.segments) {
    console.log(`  - ${seg.label}: ${seg.score}/${seg.max} (${seg.explanation})`);
  }
  console.log('Deduction Evidence:', result.deductionEvidence);
  console.log('Summary:', result.technicalSummary);
  console.log('\n');
}
