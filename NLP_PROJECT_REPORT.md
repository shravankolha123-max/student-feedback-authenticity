# ACADEMIC MINI PROJECT REPORT

---

# VeritasReview: Multi-Stage NLP Pipeline for Student Feedback Analysis, OCR Extraction, and Authenticity Auditing

---

## 1. Project Title & Abstract

### Title
**VeritasReview: An End-to-End NLP Pipeline System for Educational Feedback Evaluation, Multilingual Sentiment Auditing, and Survey Preprocessing**

### Abstract
In higher education and training institutes, student feedback serves as a cornerstone for curriculum refinement, teaching assessment, and institutional accreditation (such as NAAC, NBA, and ABET). However, manually reviewing hundreds of unstructured student remarks is laborious, subjective, and vulnerable to generic or fabricated entries. 

**VeritasReview** is a full-stack Natural Language Processing (NLP) pipeline and audit platform designed to analyze educational feedback collected across heterogeneous channels: direct text input, screenshot images (OCR), and tabular survey exports (Google Forms, CSV, and TSV). The system implements an end-to-end NLP workflow comprising text normalization, language detection, multilingual tokenization, sentiment and polarity analysis, statistical feature extraction, and dual-engine inference (Groq Cloud LLM paired with an offline heuristic fallback). Feedback quality is rigorously quantified on a 100-point scale across four distinct educational segments, accompanied by keyword evidence, deduction breakdowns, and concrete recommendations.

---

## 2. Problem Statement & Motivation

### The Challenge
1. **Unstructured & Noisy Data**: Student feedback forms contain irregular formatting, punctuation anomalies, non-standard characters, and varied response lengths.
2. **Personal Identifiable Information (PII)**: Raw Google Form submissions contain student names, roll numbers, email addresses, and timestamps, which must be stripped before evaluation to preserve privacy and prevent grading bias.
3. **Superficial Sentiment Metrics**: Traditional sentiment tools only classify feedback into binary "positive" or "negative" buckets, failing to assess pedagogical value, clarity, and constructive utility.
4. **Authenticity Verification**: Brief or generic statements (e.g., *"Good teacher"*, *"Nice"*) must be categorized properly as *Inconclusive* rather than artificially scored high or falsely penalized as fraudulent.

### The Objective
To design and build an automated NLP pipeline that:
- Ingests text from direct copy-paste, OCR screenshot crops, and survey spreadsheets.
- Preprocesses and sanitizes data while stripping PII columns.
- Performs multilingual lexicon analysis in English, Hindi (हिन्दी), and Marathi (मराठी).
- Computes an objective 4-dimension quality score (0–100) and star rating (1–5 Stars).
- Delivers a real-time web dashboard for students and institutional evaluators.

---

## 3. NLP Pipeline Architecture

The system executes a strictly staged NLP pipeline:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          STAGE 1: DATA INGESTION                       │
│  [Direct Text Input]  │  [Screenshot Image (OCR)]  │  [Google Form CSV]│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   STAGE 2: PREPROCESSING & SANITIZATION                │
│  • PII Isolation (Regex stripping of name, email, roll, timestamp)     │
│  • Unicode sanitization & newline normalization (\r\n -> \n)           │
│  • Delimiter auto-detection (Tab / Comma / Semicolon)                  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   STAGE 3: TOKENIZATION & LEXICAL ANALYSIS             │
│  • Sentence Segmentation & Word Tokenization                           │
│  • Multilingual Stopword and Lexicon Lookup (EN, HI, MR)               │
│  • Vocabulary Diversity Ratio (Unique Words / Total Words)             │
│  • Pedagogical Signal Counting (lab, topic, doubt, lecture, slides)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   STAGE 4: DUAL-ENGINE INFERENCE PIPELINE              │
│  ┌─────────────────────────────────┐   ┌─────────────────────────────┐ │
│  │   Primary: Groq Cloud LLM       │   │  Fallback: Local Heuristic  │ │
│  │   (Structured JSON Output Mode) │   │  NLP Rule-Based Engine      │ │
│  └─────────────────────────────────┘   └─────────────────────────────┘ │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   STAGE 5: SYNTHESIS & OUTPUT VISUALIZATION            │
│  • 4-Tier Segment Scoring (Specificity, Usefulness, Clarity, Authent.) │
│  • Quality Band Classification & Star Rating (1 to 5 Stars)            │
│  • Keyword Evidence Grid, Score Deductions & Recommendations           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Key NLP Tasks Implemented

| NLP Task | Description & Implementation | Module / File |
| :--- | :--- | :--- |
| **1. Optical Character Recognition (OCR)** | Canvas-based image rendering with user-controlled interactive region cropping, processed through Tesseract.js. | `frontend/script.js` |
| **2. Text Preprocessing & Cleaning** | Regex-based removal of control characters, whitespace normalization, and automatic PII detection. | `cleanFeedbackText()` in `backend/services/analyzer.js` |
| **3. Survey Table Preprocessing** | Auto-detection of tabular delimiters, separation of metadata/PII headers from review columns, row aggregation. | `preprocessFeedbackRows()` in `backend/services/analyzer.js` |
| **4. Tokenization & Feature Extraction** | Sentence boundary detection, token extraction, unique vocabulary ratios, and frequency counting. | `tokenize()`, `splitSentences()` in `backend/services/analyzer.js` |
| **5. Multilingual NLP** | Dictionaries and academic terminology support across English, Hindi (`hi`), and Marathi (`mr`). | `multilingualTerms` in `backend/services/analyzer.js` |
| **6. Sentiment & Polarity Mining** | Polarity quantification tracking positive, negative, and generic sentiment distribution. | `countKeywords()`, `positiveTerms`, `negativeTerms` |
| **7. Educational Question Answering / LLM Evaluation** | Structured system prompt instructions querying Groq's high-speed inference engine for rubric-based scoring. | `analyzeFeedbackWithGroq()` in `backend/services/analyzer.js` |
| **8. Authenticity & Anomaly Auditing** | Distinction between short generic reviews and synthetic/bot repetition without false fake accusations. | `determineClassification()` in `backend/services/analyzer.js` |

---

## 5. Segmented Scoring Methodology

Rather than relying on a single vague percentage, VeritasReview assesses each feedback submission across **four independent 25-point dimensions** (Total: 100 Points):

$$\text{Overall Score} = \text{Specificity} + \text{Usefulness} + \text{Clarity} + \text{Authenticity}$$

### Dimension Rubric:
1. **Review Specificity (0 – 25 pts)**:
   Measures references to tangible course topics, lecture concepts, assignments, slides, and laboratory sessions.
2. **Actionable Usefulness (0 – 25 pts)**:
   Evaluates constructive feedback, pedagogical suggestions, and diagnostic recommendations for faculty improvement.
3. **Clarity & Structure (0 – 25 pts)**:
   Assesses sentence cohesion, structural flow, grammar balance, and lexical richness (diversity ratio).
4. **Authenticity & Consistency (0 – 25 pts)**:
   Distinguishes between natural student phrasing and artificial/repetitive patterns. If context is insufficient (< 20 words), it assigns a neutral baseline and flags the review as **Inconclusive**.

---

## 6. Score Bands and Classification Rubric

| Total Score | Quality Band | Star Rating | Interpretation & Criteria |
| :---: | :--- | :---: | :--- |
| **81 – 100** | **High Quality Authentic Review** | ★★★★★ | Comprehensive, balanced feedback citing specific course concepts and clear suggestions. |
| **61 – 80** | **Satisfactory Review** | ★★★★☆ | Relevant feedback with good clarity; minor omissions in specific recommendations. |
| **41 – 60** | **Average Review** | ★★★☆☆ | Moderately informative; partially generic phrasing with limited detail. |
| **21 – 40** | **Weak Review** | ★★☆☆☆ | Low actionable utility; heavily generic keywords (*"good"*, *"ok"*). |
| **0 – 20** | **Low Quality Review** | ★☆☆☆☆ | Lacks meaningful content, spam, or disjointed words. |
| *Borderline* | **Inconclusive** | ★★ / ★★★ | Insufficient context (< 20 words) to verify authenticity with high certainty. |

---

## 7. System Architecture & Tech Stack

- **Client / User Interface**:
  - Semantic HTML5, Vanilla CSS3 (Custom Glassmorphic Dark Dashboard, responsive Flexbox/Grid).
  - Vanilla Modern JavaScript (ES6+), zero heavy runtime overhead.
  - HTML5 Canvas for high-resolution interactive image cropping and OCR preview.
- **Server / Backend**:
  - Node.js runtime environment (v24.x).
  - Express.js REST API server handling single and batch requests.
  - `dotenv` for secure environment variable isolation.
- **Inference Engines**:
  - **Primary**: Groq Cloud LLM API (`openai/gpt-oss-120b`) utilizing hardware LPUs for low-latency inference with strict JSON Schema output.
  - **Fallback**: Local rule-based NLP analyzer for reliable offline execution without network dependencies.

---

## 8. Experimental Results & Verification

### Test Case 1: Detailed & Actionable Feedback (High Quality)
- **Input**:
  > *"The teacher explained database normalization with real-world banking examples. The interactive SQL query exercises in the lab were engaging, although lab session 4 needed more time for indexing concepts."*
- **NLP Output**:
  - **Score**: 88%
  - **Classification**: High Quality Authentic Review (★★★★★)
  - **Specificity**: 23/25 | **Usefulness**: 22/25 | **Clarity**: 21/25 | **Authenticity**: 22/25
  - **Extracted Keywords**: `normalization`, `SQL`, `database`, `lab`, `indexing`, `examples`

### Test Case 2: Short & Ambiguous Feedback (Inconclusive)
- **Input**:
  > *"Good nice okay fine. Good class."*
- **NLP Output**:
  - **Score**: 46%
  - **Classification**: Inconclusive (★★★☆☆)
  - **Specificity**: 5/25 | **Usefulness**: 12/25 | **Clarity**: 17/25 | **Authenticity**: 12/25
  - **Deduction Evidence**: *"Evidence is insufficient: short or general statements cannot confirm authenticity with high certainty."*

### Test Case 3: Google Form Tabular Preprocessing & Batch Evaluation
- **Input**: 5 Student rows containing mixed PII and feedback columns.
- **Preprocess Output**:
  - Ignored Fields: `Timestamp`, `Name`, `Email`, `Roll Number`, `Class`
  - Extracted Fields: `Feedback`, `What should be improved?`, `Overall experience`
  - Overall Dataset Score: 79% (Arithmetic mean across all 5 independent student reviews).

---

## 9. Conclusion & Future Scope

**VeritasReview** successfully demonstrates a practical, end-to-end NLP engineering project. By uniting OCR text recognition, automated survey preprocessing, multilingual lexical analysis, and LLM reasoning, it solves real-world challenges in educational quality evaluation.

### Future Enhancements:
1. **LMS Integration**: Connect via REST APIs directly with Google Classroom, Moodle, and Canvas.
2. **Dense Semantic Embeddings**: Integrate Sentence Transformers (e.g., MiniLM, BERT) for automatic topical clustering across departments.
3. **On-Device SLM Deployment**: Support local quantized SLMs (e.g., Llama-3.2-3B, Phi-3.5) for air-gapped institutional lab environments.

---

### Verification Sign-Off
- **Course**: Natural Language Processing (NLP) Mini Project
- **Application Status**: Active & Deployed at `http://localhost:3003`
- **Report Date**: October 2026
