const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

const PERSONAL_FIELD = /(name|email|mail|phone|mobile|roll|id|prn|division|branch|class|section|timestamp|date|time|age|gender|address|contact)/i;
const REVIEW_FIELD = /(feedback|review|comment|suggestion|experience|opinion|remark|response|improve|teaching|teacher|lecture|course|subject|session|overall)/i;

const positiveTerms = [
  'excellent', 'clear', 'helpful', 'understanding', 'interactive', 'supportive',
  'knowledgeable', 'organized', 'practical', 'engaging', 'punctual', 'effective',
  'detailed', 'patient', 'encouraging', 'satisfied', 'genuine', 'good', 'best'
];

const negativeTerms = [
  'poor', 'unclear', 'boring', 'confusing', 'late', 'rude', 'difficult',
  'bad', 'worst', 'unhelpful', 'unsatisfied', 'fake', 'irrelevant', 'slow'
];

const genericTerms = [
  'nice', 'ok', 'okay', 'fine', 'good', 'great', 'best', 'awesome', 'perfect'
];

const multilingualTerms = {
  hi: {
    positive: ['अच्छा', 'बहुत अच्छा', 'स्पष्ट', 'सहायक', 'समझ', 'उपयोगी', 'व्यवस्थित', 'उत्कृष्ट', 'संतुष्ट', 'उदाहरण'],
    negative: ['खराब', 'अस्पष्ट', 'कठिन', 'धीमा', 'उबाऊ', 'समझ नहीं', 'असंतुष्ट', 'नकली'],
    generic: ['ठीक', 'ओके', 'अच्छा', 'बढ़िया'],
    academic: ['शिक्षक', 'कक्षा', 'व्याख्यान', 'विषय', 'उदाहरण', 'सुधार', 'समझाया', 'संकल्पना']
  },
  mr: {
    positive: ['चांगले', 'स्पष्ट', 'मदत', 'उपयुक्त', 'समजले', 'उत्कृष्ट', 'समाधानी', 'व्यवस्थित', 'उदाहरण'],
    negative: ['खराब', 'अस्पष्ट', 'कठीण', 'धीमे', 'कंटाळवाणे', 'समजले नाही', 'असमाधानी', 'बनावट'],
    generic: ['ठीक', 'ओके', 'चांगले', 'छान'],
    academic: ['शिक्षक', 'वर्ग', 'व्याख्यान', 'विषय', 'उदाहरण', 'सुधारणा', 'समजावले', 'संकल्पना']
  }
};

const languageNames = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi'
};

export function cleanFeedbackText(text) {
  if (!text) return '';
  return String(text)
    // Normalize newlines and tabs
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove invisible control characters except standard whitespace
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    // Replace multiple spaces/tabs with single space per line
    .split('\n')
    .map((line) => line.trim())
    // Remove repeated empty lines
    .filter((line, index, arr) => line.length > 0 || (index > 0 && arr[index - 1].length > 0))
    .join('\n')
    .trim();
}

export async function analyzeFeedbackWithGroq({ feedback, source, language = 'en' }) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('Missing GROQ_API_KEY');
  }

  const preprocessed = cleanFeedbackText(feedback);

  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      temperature: 0.15,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: [
            'You are a rigorous student feedback review analyst evaluating educational feedback.',
            `Write all user-facing values in ${languageNames[language] || 'English'}.`,
            'Return only valid JSON format with keys: score, bandLabel, starRating, technicalSummary, segments, keywordCounts, repeatedEvidence, deductionEvidence, recommendations.',
            'CRITICAL PRINCIPLES:',
            '1. Clearly distinguish Review Quality (depth, specificity, clarity, usefulness) from Authenticity (genuineness vs fabricated/bot).',
            '2. Generic phrasing or repetition may lower review quality and usefulness, but alone does NOT prove a review is fake.',
            '3. Never label feedback as definitely authentic or definitely fake without sufficient evidence. When evidence is insufficient (e.g. short, ambiguous, generic, or borderline text under 20-30 words without conclusive verification signals), bandLabel MUST be "Inconclusive".',
            '4. score is an integer 0-100 reflecting overall review quality and actionable depth.',
            '5. When evidence is insufficient or ambiguous, classify bandLabel as "Inconclusive" (2 or 3 stars based on score).',
            '6. When evidence is sufficient, bandLabel must be: "Low Quality Review" (0-20, 1 star), "Weak Review" (21-40, 2 stars), "Average Review" (41-60, 3 stars), "Satisfactory Review" (61-80, 4 stars), "High Quality Authentic Review" (81-100, 5 stars). Only classify as "Likely Fake Review" if there is strong explicit proof of bot generation/deception.',
            '7. Do NOT artificially inflate scores or target 95%.',
            '8. segments must be an array of objects with label, score, max, explanation for: "Review Specificity" (max 25), "Actionable Usefulness" (max 25), "Authenticity & Consistency" (max 25), "Clarity & Structure" (max 25). The sum of segment scores must equal the total score.',
            '9. keywordCounts must count exact keywords/phrases found in the text.',
            '10. deductionEvidence must explain specific gaps that prevented a higher quality score.',
            '11. recommendations must offer 2-4 concrete ways students/faculty can improve the review.'
          ].join(' ')
        },
        {
          role: 'user',
          content: JSON.stringify({ feedback: preprocessed, source, language, format: 'json' })
        }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let parsedMsg = '';
    try {
      const errJson = JSON.parse(errorBody);
      parsedMsg = errJson.error?.message || errorBody;
    } catch {
      parsedMsg = errorBody;
    }
    throw new Error(`Groq returned ${response.status}: ${parsedMsg}`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  return normalizeAnalysis(JSON.parse(content), preprocessed, language);
}

/**
 * Analyzes an individual feedback response using Groq with fallbacks.
 * In batch mode, errors are captured per response rather than failing the whole batch.
 */
export async function analyzeIndividualResponse({ review, rowNumber, language = 'en', useGroq = true }) {
  const cleaned = cleanFeedbackText(review);
  if (!cleaned) {
    return {
      rowNumber,
      review: '',
      score: 0,
      bandLabel: 'Inconclusive',
      starRating: 1,
      source: 'local-fallback',
      segments: [],
      error: 'Empty response'
    };
  }

  if (useGroq && process.env.GROQ_API_KEY) {
    try {
      const groqResult = await analyzeFeedbackWithGroq({ feedback: cleaned, source: 'google-form', language });
      return {
        rowNumber,
        review: cleaned,
        ...groqResult,
        source: 'groq'
      };
    } catch (err) {
      console.warn(`[Row ${rowNumber}] Groq analysis failed (${err.message}). Falling back to local analyzer.`);
      const localResult = localFeedbackAnalysis(cleaned, 'google-form', language);
      return {
        rowNumber,
        review: cleaned,
        ...localResult,
        source: 'local-fallback',
        fallbackReason: err.message
      };
    }
  }

  const localResult = localFeedbackAnalysis(cleaned, 'google-form', language);
  return {
    rowNumber,
    review: cleaned,
    ...localResult,
    source: 'local-fallback'
  };
}

/**
 * Scores each valid response individually in controlled batches,
 * and calculates the dataset's overall score as the arithmetic mean.
 */
export async function analyzeBatchResponses(reviews, { language = 'en', useGroq = true, concurrency = 3 } = {}) {
  const validReviews = Array.isArray(reviews) ? reviews.filter((r) => Boolean(r && r.review && r.review.trim())) : [];
  if (!validReviews.length) {
    return {
      individualResults: [],
      totalEvaluated: 0,
      overallScore: 0,
      averageRating: 1,
      bandLabel: 'Inconclusive',
      segments: [],
      keywordCounts: [],
      recommendations: []
    };
  }

  // Execute in controlled concurrent batches to prevent API rate-limit exhaustion
  const results = [];
  for (let i = 0; i < validReviews.length; i += concurrency) {
    const chunk = validReviews.slice(i, i + concurrency);
    const chunkPromises = chunk.map((item) =>
      analyzeIndividualResponse({
        review: item.review,
        rowNumber: item.rowNumber,
        language,
        useGroq
      })
    );
    const chunkResults = await Promise.all(chunkPromises);
    results.push(...chunkResults);
  }

  // Calculate dataset's overall score as exact arithmetic mean of individual scores
  const totalScoreSum = results.reduce((sum, r) => sum + (Number(r.score) || 0), 0);
  const totalStarsSum = results.reduce((sum, r) => sum + (Number(r.starRating) || 1), 0);
  const overallScore = Math.round(totalScoreSum / results.length);
  const avgStars = clampInteger(Math.round(totalStarsSum / results.length), 1, 5, 3);

  // Compute average of each segment across all individual responses
  const segmentTotals = {
    specificity: 0,
    usefulness: 0,
    clarity: 0,
    authenticity: 0
  };

  results.forEach((r) => {
    if (Array.isArray(r.segments) && r.segments.length >= 4) {
      segmentTotals.specificity += Number(r.segments[0].score) || 0;
      segmentTotals.usefulness += Number(r.segments[1].score) || 0;
      segmentTotals.clarity += Number(r.segments[2].score) || 0;
      segmentTotals.authenticity += Number(r.segments[3].score) || 0;
    }
  });

  let avgSpecificity = Math.round(segmentTotals.specificity / results.length);
  let avgUsefulness = Math.round(segmentTotals.usefulness / results.length);
  let avgClarity = Math.round(segmentTotals.clarity / results.length);
  // Ensure the 4 segment components exactly sum to overallScore
  let avgAuthenticity = overallScore - (avgSpecificity + avgUsefulness + avgClarity);
  if (avgAuthenticity < 0) {
    avgSpecificity = Math.max(0, avgSpecificity + avgAuthenticity);
    avgAuthenticity = 0;
  } else if (avgAuthenticity > 25) {
    const overflow = avgAuthenticity - 25;
    avgAuthenticity = 25;
    avgUsefulness = Math.min(25, avgUsefulness + overflow);
  }

  const averageSegments = [
    {
      label: localText(language, 'specificityLabel'),
      score: clampInteger(avgSpecificity, 0, 25, 0),
      max: 25,
      explanation: `Dataset average specificity across ${results.length} student submissions.`
    },
    {
      label: localText(language, 'usefulnessLabel'),
      score: clampInteger(avgUsefulness, 0, 25, 0),
      max: 25,
      explanation: `Dataset average actionable usefulness across ${results.length} student submissions.`
    },
    {
      label: localText(language, 'clarityLabel'),
      score: clampInteger(avgClarity, 0, 25, 0),
      max: 25,
      explanation: `Dataset average clarity and structure across ${results.length} student submissions.`
    },
    {
      label: localText(language, 'authenticityLabel'),
      score: clampInteger(avgAuthenticity, 0, 25, 0),
      max: 25,
      explanation: `Dataset average authenticity & consistency across ${results.length} student submissions.`
    }
  ];

  // Consolidate top keywords across the entire dataset
  const keywordMap = new Map();
  results.forEach((r) => {
    (r.keywordCounts || []).forEach((k) => {
      const prev = keywordMap.get(k.term) || { count: 0, sentiment: k.sentiment };
      keywordMap.set(k.term, { count: prev.count + k.count, sentiment: k.sentiment });
    });
  });

  const consolidatedKeywords = [...keywordMap.entries()]
    .map(([term, data]) => ({ term, count: data.count, sentiment: data.sentiment }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 18);

  const overallBand = determineClassification(overallScore, results.length >= 5, false);

  // Calculate accurate engine breakdown across all individual responses
  const groqCount = results.filter((r) => r.source === 'groq').length;
  const localCount = results.filter((r) => r.source === 'local-fallback').length;
  const engineSummary = {
    groqCount,
    localCount,
    total: results.length,
    dominant: groqCount === results.length ? 'groq' : localCount === results.length ? 'local-fallback' : 'mixed'
  };

  return {
    individualResults: results,
    totalEvaluated: results.length,
    overallScore,
    starRating: avgStars,
    bandLabel: localizeBand(overallBand, language),
    source: 'batch-evaluated',
    engineSummary,
    technicalSummary: `Dataset evaluated: ${results.length} individual student responses analyzed independently. Arithmetic mean quality score is ${overallScore}% (${localizeBand(overallBand, language)}).`,
    segments: averageSegments,
    keywordCounts: consolidatedKeywords,
    repeatedEvidence: consolidatedKeywords.filter((k) => k.count > 1).slice(0, 8).map((k) => localText(language, 'repeatedSentence', k)),
    deductionEvidence: [
      `Overall dataset score (${overallScore}%) calculated as the arithmetic mean of ${results.length} individual student responses.`,
      `Scores reflect individual specificity, depth, and constructive feedback across responses.`
    ],
    recommendations: [
      'Review individual low-scoring responses for specific areas needing clarification.',
      'Encourage students to provide detailed examples alongside rating feedback.'
    ]
  };
}

export function preprocessFeedbackRows(rows) {
  const extracted = [];
  const ignoredFields = new Set();
  const usedFields = new Set();

  rows.forEach((row, index) => {
    const parts = [];
    Object.entries(row || {}).forEach(([field, value]) => {
      const key = String(field || '').trim();
      const text = String(value || '').trim();
      if (!text) return;

      // Check if this column is explicitly a personal identifier (name, email, roll, phone, etc.)
      const isPersonal = PERSONAL_FIELD.test(key) && !/(feedback|review|comment|suggestion|experience|opinion|remark|what|how|rate|why|learn)/i.test(key);

      if (isPersonal) {
        ignoredFields.add(key);
        return;
      }

      // Discard pure numeric IDs, timestamps, or URLs
      if (/^\d{1,6}$/.test(text) || /^\d{4}-\d{2}-\d{2}/.test(text) || /^https?:\/\//i.test(text)) {
        ignoredFields.add(key);
        return;
      }

      // Include all legitimate feedback text (including short comments like "Good", "Needs improvement", etc.)
      usedFields.add(key);
      parts.push(text);
    });

    if (parts.length) {
      extracted.push({
        rowNumber: index + 1,
        review: parts.join(' ').replace(/\s+/g, ' ').trim()
      });
    }
  });

  return {
    reviews: extracted,
    combinedFeedback: extracted.map((item) => item.review).join('\n\n'),
    usedFields: [...usedFields],
    ignoredFields: [...ignoredFields],
    totalRows: rows.length,
    reviewRows: extracted.length
  };
}

export function localFeedbackAnalysis(feedback, source = 'manual', language = 'en') {
  const sentences = splitSentences(feedback);
  const words = tokenize(feedback);
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const counts = countKeywords(words, feedback);
  const terms = termsForLanguage(language);
  const positiveHits = sumCounts(counts, terms.positive);
  const negativeHits = sumCounts(counts, terms.negative);
  const genericHits = sumCounts(counts, terms.generic);
  const uniqueRatio = wordCount ? new Set(words).size / wordCount : 0;
  const detailSignals = countDetailSignals(feedback);

  // 1. Specificity (0 to 25): concrete topics, lectures, concepts, examples
  const specificityScore = clampInteger(
    Math.round(detailSignals * 4 + Math.min(10, wordCount / 10)),
    0,
    25,
    0
  );

  // 2. Actionable Usefulness (0 to 25): balance, recommendations, constructive feedback
  const hasConstructive = /(improve|better|suggest|add|more|slow|fast|doubt|need|revision|assignment|practice|सुधार|सुधारणा|अधिक|मदत)/i.test(feedback);
  const usefulnessScore = clampInteger(
    Math.round((hasConstructive ? 10 : 4) + Math.min(10, sentenceCount * 3) + Math.min(5, positiveHits + negativeHits)),
    0,
    25,
    5
  );

  // 3. Clarity & Structure (0 to 25): sentence flow, length, vocabulary variety
  const clarityScore = clampInteger(
    Math.round(Math.min(12, sentenceCount * 3) + Math.round(uniqueRatio * 13)),
    0,
    25,
    5
  );

  // 4. Authenticity Confidence & Consistency (0 to 25):
  // NOTE: Repetition and generic wording lower quality, but alone do NOT establish that a review is fake.
  // Sufficient evidence requires adequate length and substantive content.
  const hasSufficientEvidence = wordCount >= 20 && detailSignals >= 1;
  const isExtremelyRepetitive = wordCount > 8 && genericHits / (wordCount || 1) > 0.6;

  let authenticityScore = 12; // Neutral baseline when inconclusive
  if (!hasSufficientEvidence) {
    // Insufficient evidence to judge authenticity with high confidence
    authenticityScore = wordCount < 6 ? 8 : 12;
  } else {
    // With evidence: evaluate natural tone vs unnatural distortion
    const naturalBonus = Math.min(8, detailSignals * 2);
    const repetitionDeduction = isExtremelyRepetitive ? 6 : Math.min(3, Math.max(0, genericHits - 3));
    authenticityScore = clampInteger(14 + naturalBonus - repetitionDeduction, 5, 25, 14);
  }

  // Total quality score (0 to 100) exactly equals the sum of the 4 segments
  const totalScore = clampInteger(
    specificityScore + usefulnessScore + clarityScore + authenticityScore,
    0,
    100,
    40
  );

  // Classification & Star Rating:
  // When evidence is insufficient, explicitly classify as Inconclusive rather than authentic or fake
  const band = determineClassification(totalScore, hasSufficientEvidence, isExtremelyRepetitive);

  const keywordCounts = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 18)
    .map(([term, count]) => ({ term, count, sentiment: termSentiment(term) }));

  const segments = [
    {
      label: localText(language, 'specificityLabel'),
      score: specificityScore,
      max: 25,
      explanation: localText(language, 'specificityExp', { signals: detailSignals })
    },
    {
      label: localText(language, 'usefulnessLabel'),
      score: usefulnessScore,
      max: 25,
      explanation: localText(language, 'usefulnessExp', { sentences: sentenceCount })
    },
    {
      label: localText(language, 'clarityLabel'),
      score: clarityScore,
      max: 25,
      explanation: localText(language, 'clarityExp', { ratio: Math.round(uniqueRatio * 100) })
    },
    {
      label: localText(language, 'authenticityLabel'),
      score: authenticityScore,
      max: 25,
      explanation: hasSufficientEvidence
        ? localText(language, 'authenticitySufficientExp')
        : localText(language, 'authenticityInsufficientExp')
    }
  ];

  return normalizeAnalysis({
    score: totalScore,
    bandLabel: localizeBand(band, language),
    starRating: band.stars,
    technicalSummary: buildTechnicalSummary(totalScore, wordCount, sentenceCount, uniqueRatio, source, language, band, hasSufficientEvidence),
    segments,
    keywordCounts,
    repeatedEvidence: keywordCounts
      .filter((item) => item.count > 1)
      .slice(0, 8)
      .map((item) => localText(language, 'repeatedSentence', item)),
    deductionEvidence: buildDeductionEvidence({
      score: totalScore,
      keywordCounts,
      specificityScore,
      usefulnessScore,
      clarityScore,
      authenticityScore,
      hasSufficientEvidence,
      isExtremelyRepetitive,
      wordCount,
      language
    }),
    recommendations: buildRecommendations(totalScore, wordCount, source, language, hasSufficientEvidence)
  }, feedback, language);
}

function normalizeAnalysis(analysis, feedback, language = 'en') {
  const words = tokenize(feedback);
  const detailSignals = countDetailSignals(feedback);
  const hasSufficientEvidence = words.length >= 20 && detailSignals >= 1;

  let score = clampInteger(analysis.score, 0, 100, 45);

  // Normalize segments and ensure they sum reliably
  let segments = [];
  if (Array.isArray(analysis.segments) && analysis.segments.length >= 4) {
    segments = analysis.segments.slice(0, 4).map(normalizeSegment);
  } else {
    segments = localFeedbackAnalysis(feedback, 'manual', language).segments;
  }

  // Ensure segment scores exactly sum to total score
  const currentSegSum = segments.reduce((sum, s) => sum + (s.score || 0), 0);
  if (currentSegSum !== score && segments.length >= 4) {
    const diff = score - currentSegSum;
    // Adjust last segment (authenticity/consistency) within its bounds [0, max]
    const targetScore = clampInteger(segments[3].score + diff, 0, segments[3].max, segments[3].score);
    segments[3].score = targetScore;
    const remainingDiff = score - segments.reduce((sum, s) => sum + (s.score || 0), 0);
    if (remainingDiff !== 0) {
      segments[1].score = clampInteger(segments[1].score + remainingDiff, 0, segments[1].max, segments[1].score);
    }
  }

  // Calculate band considering evidence sufficiency
  const rawBandLabel = String(analysis.bandLabel || '');
  let band;
  if (!hasSufficientEvidence && words.length < 20) {
    band = { label: 'Inconclusive', stars: score <= 40 ? 2 : 3 };
  } else if (/inconclusive/i.test(rawBandLabel)) {
    band = { label: 'Inconclusive', stars: clampInteger(analysis.starRating, 1, 5, 3) };
  } else {
    band = determineClassification(score, hasSufficientEvidence, false);
  }

  return {
    score,
    bandLabel: localizeBand(band, language),
    starRating: clampInteger(analysis.starRating, 1, 5, band.stars),
    technicalSummary: String(analysis.technicalSummary || buildTechnicalSummary(score, words.length, splitSentences(feedback).length, 0, 'manual', language, band, hasSufficientEvidence)),
    segments,
    keywordCounts: Array.isArray(analysis.keywordCounts) && analysis.keywordCounts.length
      ? analysis.keywordCounts.slice(0, 20).map(normalizeKeyword)
      : [],
    repeatedEvidence: Array.isArray(analysis.repeatedEvidence) && analysis.repeatedEvidence.length
      ? analysis.repeatedEvidence.slice(0, 10).map(String)
      : [localText(language, 'noRepeated')],
    deductionEvidence: Array.isArray(analysis.deductionEvidence) && analysis.deductionEvidence.length
      ? analysis.deductionEvidence.slice(0, 8).map(String)
      : buildDeductionEvidence({ score, keywordCounts: [], wordCount: words.length, language }),
    recommendations: Array.isArray(analysis.recommendations) && analysis.recommendations.length
      ? analysis.recommendations.slice(0, 5).map(String)
      : buildRecommendations(score, words.length, 'manual', language, hasSufficientEvidence)
  };
}

function normalizeSegment(segment) {
  const max = clampInteger(segment.max, 1, 100, 10);
  return {
    label: String(segment.label || 'Segment'),
    score: clampInteger(segment.score, 0, max, Math.round(max / 2)),
    max,
    explanation: String(segment.explanation || 'Segment analyzed.')
  };
}

function normalizeKeyword(item) {
  if (typeof item === 'string') {
    return { term: item, count: 1, sentiment: termSentiment(item) };
  }
  const term = String(item.term || item.word || 'feedback').toLowerCase();
  return {
    term,
    count: clampInteger(item.count, 1, 999, 1),
    sentiment: item.sentiment || termSentiment(term)
  };
}

function splitSentences(text) {
  return String(text || '').split(/[.!?\n]+/).map((part) => part.trim()).filter(Boolean);
}

function tokenize(text) {
  return String(text || '').toLowerCase().match(/[\p{L}\p{M}]{2,}/gu) || [];
}

function countKeywords(words, text) {
  const important = [...new Set([
    ...positiveTerms,
    ...negativeTerms,
    ...genericTerms,
    ...multilingualTerms.hi.positive,
    ...multilingualTerms.hi.negative,
    ...multilingualTerms.hi.generic,
    ...multilingualTerms.hi.academic,
    ...multilingualTerms.mr.positive,
    ...multilingualTerms.mr.negative,
    ...multilingualTerms.mr.generic,
    ...multilingualTerms.mr.academic,
    'teacher', 'lecture', 'class', 'subject', 'explain', 'examples', 'practical', 'improve', 'understand'
  ])];
  const counts = Object.fromEntries(important.map((term) => [term, 0]));
  words.forEach((word) => {
    if (counts[word] !== undefined) counts[word] += 1;
  });
  const lower = text.toLowerCase();
  ['well explained', 'easy to understand', 'needs improvement', 'very helpful', 'clear explanation', 'समझने में आसान', 'स्पष्ट समझाया', 'सुधार की जरूरत', 'समजायला सोपे', 'स्पष्ट समजावले', 'सुधारणा आवश्यक'].forEach((phrase) => {
    const matches = lower.match(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'));
    if (matches?.length) counts[phrase] = matches.length;
  });
  return counts;
}

function sumCounts(counts, terms) {
  return terms.reduce((sum, term) => sum + (counts[term] || 0), 0);
}

function countDetailSignals(text) {
  const signals = text.match(/(teacher|lecture|class|subject|topic|example|practical|assignment|explain|understand|doubt|notes|concept|improve|syllabus|शिक्षक|कक्षा|व्याख्यान|विषय|उदाहरण|सुधार|समझाया|संकल्पना|वर्ग|सुधारणा|समजावले)/gi);
  return signals ? signals.length : 0;
}

function termSentiment(term) {
  const allPositive = [...positiveTerms, ...multilingualTerms.hi.positive, ...multilingualTerms.mr.positive];
  const allNegative = [...negativeTerms, ...multilingualTerms.hi.negative, ...multilingualTerms.mr.negative];
  const allGeneric = [...genericTerms, ...multilingualTerms.hi.generic, ...multilingualTerms.mr.generic];
  if (allPositive.includes(term)) return 'positive';
  if (allNegative.includes(term)) return 'negative';
  if (allGeneric.includes(term)) return 'generic';
  return 'academic';
}

function determineClassification(score, hasSufficientEvidence, isExtremelyRepetitive) {
  // If evidence is insufficient, do not claim authentic or fake with high confidence
  if (!hasSufficientEvidence) {
    return {
      label: 'Inconclusive',
      stars: score <= 30 ? 2 : 3,
      isAuthentic: null,
      confidence: 'low'
    };
  }

  if (isExtremelyRepetitive && score <= 20) {
    return { label: 'Low Quality Review', stars: 1, isAuthentic: null, confidence: 'moderate' };
  }

  if (score <= 25) return { label: 'Low Quality Review', stars: 1, isAuthentic: 'unlikely', confidence: 'moderate' };
  if (score <= 45) return { label: 'Weak Review', stars: 2, isAuthentic: 'inconclusive', confidence: 'moderate' };
  if (score <= 65) return { label: 'Average Review', stars: 3, isAuthentic: 'likely', confidence: 'moderate' };
  if (score <= 80) return { label: 'Satisfactory Review', stars: 4, isAuthentic: 'likely', confidence: 'high' };
  return { label: 'High Quality Authentic Review', stars: 5, isAuthentic: 'confirmed', confidence: 'high' };
}

function bandForScore(score) {
  return determineClassification(score, true, false);
}

function buildTechnicalSummary(score, wordCount, sentenceCount, uniqueRatio, source, language = 'en', band = null, hasSufficientEvidence = true) {
  const finalBand = band || bandForScore(score);
  const localizedLabel = localizeBand(finalBand, language);

  if (language === 'hi') {
    const evidenceNote = hasSufficientEvidence
      ? 'समीक्षा में पर्याप्त विवरण उपलब्ध हैं।'
      : 'शब्द संख्या या विशिष्ट विवरण सीमित होने के कारण प्रामाणिकता का निश्चित निष्कर्ष नहीं निकाला जा सका (Inconclusive)।';
    return `${localizedLabel} (${finalBand.stars} स्टार, गुणवत्ता स्कोर: ${score}%). विश्लेषक ने ${sentenceCount} वाक्य खंड, ${wordCount} शब्द, विशिष्ट विवरण, शब्दावली विविधता (${Math.round(uniqueRatio * 100)}%) और उपयोगिता की जांच की। ${evidenceNote}`;
  }

  if (language === 'mr') {
    const evidenceNote = hasSufficientEvidence
      ? 'अभिप्रायामध्ये पुरेसा तपशील उपलब्ध आहे.'
      : 'शब्द संख्या किंवा विशिष्ट तपशील मर्यादित असल्यामुळे सत्यतेचा ठोस निष्कर्ष काढता आला नाही (Inconclusive).';
    return `${localizedLabel} (${finalBand.stars} स्टार, गुणवत्ता गुण: ${score}%). विश्लेषकाने ${sentenceCount} वाक्य खंड, ${wordCount} शब्द, विशिष्ट तपशील, शब्दसंग्रह विविधता (${Math.round(uniqueRatio * 100)}%) आणि उपयुक्तता तपासली. ${evidenceNote}`;
  }

  const evidenceNote = hasSufficientEvidence
    ? 'Sufficient substantive details were provided to evaluate review quality and authenticity.'
    : 'Evidence is insufficient to confirm authenticity or deception with high confidence; classification is Inconclusive.';
  return `${finalBand.label} (${finalBand.stars} star(s), quality score: ${score}%). The analyzer evaluated review quality (specificity, actionable usefulness, clarity) separately from authenticity across ${sentenceCount} sentence block(s), ${wordCount} word(s), and vocabulary diversity (${Math.round(uniqueRatio * 100)}%). ${evidenceNote}`;
}

function buildRecommendations(score, wordCount, source, language = 'en', hasSufficientEvidence = true) {
  if (language === 'hi') {
    const tips = [];
    if (!hasSufficientEvidence || wordCount < 30) tips.push('फीडबैक में विशिष्ट व्याख्यान विषय और ठोस उदाहरण जोड़ें ताकि पर्याप्त प्रमाण मिल सके।');
    if (score < 60) tips.push('समीक्षा को अधिक उपयोगी बनाने के लिए स्पष्ट सुधार बिंदु (actionable suggestions) बताएं।');
    if (score >= 75) tips.push('यह समीक्षा पर्याप्त विवरण और उपयोगी मार्गदर्शन प्रदान करती है।');
    tips.push('पुनरावृत्ति से बचें और वास्तविक सीखने के अनुभव पर ध्यान केंद्रित करें।');
    return tips.slice(0, 4);
  }
  if (language === 'mr') {
    const tips = [];
    if (!hasSufficientEvidence || wordCount < 30) tips.push('अभिप्रायामध्ये विशिष्ट व्याख्यान विषय आणि ठोस उदाहरणे जोडा जेणेकरून पुरेसा पुरावा मिळेल.');
    if (score < 60) tips.push('पुनरावलोकन अधिक उपयुक्त करण्यासाठी स्पष्ट सुधारणा मुद्दे (actionable suggestions) सांगा.');
    if (score >= 75) tips.push('हा अभिप्राय पुरेसा तपशील आणि उपयुक्त मार्गदर्शन प्रदान करतो.');
    tips.push('पुनरावृत्ती टाळा आणि प्रत्यक्ष शिकण्याच्या अनुभवावर लक्ष केंद्रित करा.');
    return tips.slice(0, 4);
  }
  const tips = [];
  if (!hasSufficientEvidence || wordCount < 30) tips.push('Include specific lecture topics and concrete examples so sufficient evidence is available.');
  if (score < 60) tips.push('Add balanced constructive suggestions to make the feedback more actionable.');
  if (score >= 75) tips.push('This review contains clear substantive observations suitable for authentic feedback compilation.');
  tips.push('Avoid repetitive filler phrases and describe specific learning outcomes.');
  return tips.slice(0, 4);
}

function termsForLanguage(language) {
  if (!multilingualTerms[language]) {
    return {
      positive: positiveTerms,
      negative: negativeTerms,
      generic: genericTerms
    };
  }
  return {
    positive: [...positiveTerms, ...multilingualTerms[language].positive],
    negative: [...negativeTerms, ...multilingualTerms[language].negative],
    generic: [...genericTerms, ...multilingualTerms[language].generic]
  };
}

function localizeBand(band, language) {
  const labels = {
    hi: {
      'Inconclusive': 'अनिर्णायक (Inconclusive)',
      'Low Quality Review': 'निम्न गुणवत्ता समीक्षा',
      'Weak Review': 'कमजोर समीक्षा',
      'Average Review': 'औसत समीक्षा',
      'Satisfactory Review': 'संतोषजनक समीक्षा',
      'High Quality Authentic Review': 'उच्च गुणवत्ता प्रामाणिक समीक्षा',
      'Genuine Review': 'प्रामाणिक समीक्षा',
      'Fake / Low Quality Review': 'निम्न गुणवत्ता समीक्षा'
    },
    mr: {
      'Inconclusive': 'अनिर्णायक (Inconclusive)',
      'Low Quality Review': 'कमी दर्जाचा अभिप्राय',
      'Weak Review': 'कमकुवत अभिप्राय',
      'Average Review': 'मध्यम अभिप्राय',
      'Satisfactory Review': 'समाधानकारक अभिप्राय',
      'High Quality Authentic Review': 'उत्कृष्ट दर्जाचा अस्सल अभिप्राय',
      'Genuine Review': 'अस्सल अभिप्राय',
      'Fake / Low Quality Review': 'कमी दर्जाचा अभिप्राय'
    }
  };
  return labels[language]?.[band.label] || band.label;
}

function buildDeductionEvidence({
  score,
  keywordCounts = [],
  specificityScore = 0,
  usefulnessScore = 0,
  clarityScore = 0,
  authenticityScore = 0,
  hasSufficientEvidence = true,
  isExtremelyRepetitive = false,
  wordCount = 0,
  language = 'en'
}) {
  const items = [];
  if (!hasSufficientEvidence) {
    items.push(localText(language, 'insufficientEvidenceDeduction'));
  }
  if (specificityScore < 15) {
    items.push(localText(language, 'detailDeduction'));
  }
  if (usefulnessScore < 15) {
    items.push(localText(language, 'usefulnessDeduction'));
  }
  if (isExtremelyRepetitive) {
    items.push(localText(language, 'repetitionQualityDeduction'));
  }
  if (wordCount < 25) {
    items.push(localText(language, 'shortDeduction'));
  }
  if (!items.length) {
    items.push(localText(language, 'balancedDeduction'));
  }
  return items.slice(0, 6);
}

function localText(language, key, values = {}) {
  const text = {
    en: {
      specificityLabel: 'Review Specificity',
      specificityExp: `${values.signals || 0} concrete course or lecture signal(s) found. Specific details improve quality.`,
      usefulnessLabel: 'Actionable Usefulness',
      usefulnessExp: 'Evaluates constructive feedback, suggestions, and practical feedback value.',
      clarityLabel: 'Clarity & Structure',
      clarityExp: `Vocabulary diversity is ${values.ratio || 0}%, assessing clear expression and sentence flow.`,
      authenticityLabel: 'Authenticity & Consistency',
      authenticitySufficientExp: 'Sufficient context is available to confirm natural student tone and consistent expression.',
      authenticityInsufficientExp: 'Insufficient evidence to establish high confidence in authenticity or deception; marked Inconclusive.',
      repeatedSentence: `"${values.term}" appeared ${values.count} time(s) (${values.sentiment} signal). Repeated generic wording lowers quality without proving deception.`,
      noRepeated: 'No strong repeated terms were detected.',
      insufficientEvidenceDeduction: 'Evidence is insufficient: short or general statements cannot confirm authenticity with high certainty.',
      detailDeduction: 'Low specificity: lacks concrete references to topics, lectures, concepts, or assignments.',
      usefulnessDeduction: 'Limited usefulness: lacks actionable suggestions or balanced observations.',
      repetitionQualityDeduction: 'Excessive repetitive wording lowers review quality and readability (does not prove review is fake).',
      shortDeduction: 'Brief submission: insufficient depth for a high-quality review rating.',
      balancedDeduction: 'Balanced quality: feedback provides useful observations with room for additional concrete detail.'
    },
    hi: {
      specificityLabel: 'समीक्षा विशिष्टता (Specificity)',
      specificityExp: `${values.signals || 0} ठोस विषय/व्याख्यान संकेत मिले। विशिष्ट विवरण गुणवत्ता बढ़ाते हैं।`,
      usefulnessLabel: 'क्रियात्मक उपयोगिता (Usefulness)',
      usefulnessExp: 'रचनात्मक सुझावों और व्यावहारिक फीडबैक मूल्य का मूल्यांकन करता है।',
      clarityLabel: 'स्पष्टता और संरचना (Clarity)',
      clarityExp: `शब्दावली विविधता ${values.ratio || 0}% है, जो स्पष्ट अभिव्यक्ति दर्शाती है।`,
      authenticityLabel: 'प्रामाणिकता और निरंतरता',
      authenticitySufficientExp: 'प्राकृतिक छात्र भाषा और प्रामाणिकता की पुष्टि के लिए पर्याप्त संदर्भ उपलब्ध है।',
      authenticityInsufficientExp: 'प्रामाणिकता या बनावट का निश्चित निष्कर्ष निकालने के लिए प्रमाण अपर्याप्त हैं (Inconclusive)।',
      repeatedSentence: `"${values.term}" ${values.count} बार आया। सामान्य शब्दों की पुनरावृत्ति गुणवत्ता घटाती है, पर अकेले नकली साबित नहीं करती।`,
      noRepeated: 'कोई मजबूत पुनरावृत्त शब्द नहीं मिला।',
      insufficientEvidenceDeduction: 'प्रमाण अपर्याप्त हैं: संक्षिप्त कथनों से प्रामाणिकता का निश्चित निर्णय नहीं लिया जा सकता।',
      detailDeduction: 'कम विशिष्टता: विषयों, व्याख्यानों या उदाहरणों का ठोस संदर्भ नहीं है।',
      usefulnessDeduction: 'सीमित उपयोगिता: व्यावहारिक सुझावों या संतुलित टिप्पणियों की कमी है।',
      repetitionQualityDeduction: 'अत्यधिक दोहराव समीक्षा की गुणवत्ता और पठनीयता घटाता है (नकली होने का प्रमाण नहीं)।',
      shortDeduction: 'संक्षिप्त प्रतिक्रिया: उच्च गुणवत्ता रेटिंग के लिए गहराई सीमित है।',
      balancedDeduction: 'संतुलित गुणवत्ता: फीडबैक उपयोगी है, अतिरिक्त ठोस विवरण जोड़े जा सकते हैं।'
    },
    mr: {
      specificityLabel: 'अभिप्राय विशिष्टता (Specificity)',
      specificityExp: `${values.signals || 0} ठोस विषय/व्याख्यान संकेत आढळले. विशिष्ट तपशील गुणवत्ता वाढवतात.`,
      usefulnessLabel: 'उपयुक्तता (Usefulness)',
      usefulnessExp: 'रचनात्मक सूचना आणि व्यावहारिक मूल्याचे मूल्यांकन करते.',
      clarityLabel: 'स्पष्टता आणि रचना (Clarity)',
      clarityExp: `शब्दसंग्रह विविधता ${values.ratio || 0}% आहे, जी स्पष्ट मांडणी दर्शवते.`,
      authenticityLabel: 'सत्यता आणि सुसंगतता',
      authenticitySufficientExp: 'विद्यार्थी भाषेतील सत्यतेची पुष्टी करण्यासाठी पुरेसा संदर्भ उपलब्ध आहे.',
      authenticityInsufficientExp: 'सत्यतेचा किंवा बनावट असण्याचा निश्चित निष्कर्ष काढण्यासाठी पुरावा अपुरा आहे (Inconclusive).',
      repeatedSentence: `"${values.term}" ${values.count} वेळा आले. वारंवार येणारे सामान्य शब्द दर्जा कमी करतात, पण ते बनावट असल्याचे सिद्ध करत नाहीत.`,
      noRepeated: 'कोणतेही महत्त्वपूर्ण पुनरावृत्त शब्द आढळले नाहीत.',
      insufficientEvidenceDeduction: 'पुरावा अपुरा आहे: संक्षिप्त विधानांवरून सत्यतेचा खात्रीशीर निर्णय घेता येत नाही.',
      detailDeduction: 'कमी विशिष्टता: विषय, व्याख्यान किंवा उदाहरणांचा ठोस उल्लेख नाही.',
      usefulnessDeduction: 'मर्यादित उपयुक्तता: कृतीयोग्य सूचना किंवा संतुलित मतांची कमतरता आहे.',
      repetitionQualityDeduction: 'अति पुनरावृत्तीमुळे अभिप्रायाचा दर्जा कमी होतो (हा बनावट असल्याचा पुरावा नाही).',
      shortDeduction: 'संक्षिप्त प्रतिसाद: उच्च दर्जाच्या मूल्यांकनासाठी पुरेशी खोली नाही.',
      balancedDeduction: 'संतुलित दर्जा: अभिप्राय उपयुक्त आहे, अधिक ठोस उदाहरणे जोडता येतील.'
    }
  };
  return text[language]?.[key] || text.en[key] || key;
}

function clampInteger(value, min, max, fallback) {
  const numeric = Number.parseInt(value, 10);
  if (Number.isNaN(numeric)) return fallback;
  return Math.min(max, Math.max(min, numeric));
}
