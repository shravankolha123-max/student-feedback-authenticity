const feedbackText = document.getElementById('feedbackText');
const charCounter = document.getElementById('charCounter');
const wordCounter = document.getElementById('wordCounter');
const analyzeBtn = document.getElementById('analyzeBtn');
const healthStatus = document.getElementById('healthStatus');
const emptyState = document.getElementById('emptyState');
const resultsContent = document.getElementById('resultsContent');
const bandLabel = document.getElementById('bandLabel');
const starRating = document.getElementById('starRating');
const scoreRing = document.getElementById('scoreRing');
const scoreValue = document.getElementById('scoreValue');
const languageSelect = document.getElementById('languageSelect');
const engineInfo = document.getElementById('engineInfo');
const technicalSummary = document.getElementById('technicalSummary');
const segmentList = document.getElementById('segmentList');
const keywordGrid = document.getElementById('keywordGrid');
const deductionList = document.getElementById('deductionList');
const evidenceList = document.getElementById('evidenceList');
const recommendationList = document.getElementById('recommendationList');
const screenshotInput = document.getElementById('screenshotInput');
const dropZone = document.getElementById('dropZone');
const screenshotName = document.getElementById('screenshotName');
const cropper = document.getElementById('cropper');
const imageCanvas = document.getElementById('imageCanvas');
const selectionBox = document.getElementById('selectionBox');
const extractFullBtn = document.getElementById('extractFullBtn');
const extractCropBtn = document.getElementById('extractCropBtn');
const ocrStatus = document.getElementById('ocrStatus');
const formInput = document.getElementById('formInput');
const formPaste = document.getElementById('formPaste');
const preprocessPasteBtn = document.getElementById('preprocessPasteBtn');
const preprocessSummary = document.getElementById('preprocessSummary');
const preprocessWrap = document.getElementById('preprocessWrap');
const preprocessRows = document.getElementById('preprocessRows');

let activeSource = 'manual';
let loadedImage = null;
let imageScale = 1;
let cropSelection = null;
let dragStart = null;
let currentLanguage = 'en';
let lastHealthData = null;
let lastOcrStatus = null;
let lastPreprocessSummaryData = null;
let lastAnalysisResult = null;

const uiText = {
  en: {
    // Topbar & Shell
    pillTitle: 'Feedback Review Analyzer',
    mainHeading: 'Student Feedback Authenticity Review',
    mainSubtitle: 'Analyze long feedback, screenshots, and Google Form exports with preprocessing, segmentation, word evidence, score bands, and star ratings.',
    languageLabel: 'Language',
    checkingBackend: 'Checking backend...',
    groqConfigured: (model) => `Groq key configured (${model})`,
    localFallbackReady: 'Local fallback ready: add GROQ_API_KEY',
    backendUnreachable: 'Backend not reachable',

    // Tabs
    tabText: 'Text',
    tabScreenshot: 'Screenshot',
    tabGoogleForm: 'Google Form',

    // Text Tab
    feedbackTextLabel: 'Feedback Review Text',
    feedbackTextPlaceholder: 'Paste 100-200 lines of feedback here...',
    characters: 'characters',
    words: 'words',

    // Screenshot Tab
    screenshotLabel: 'Screenshot or Snipping Area',
    dropZoneTitle: 'Upload, drop, or paste a screenshot',
    dropZoneSubtitle: 'After uploading, drag on the image to select the exact review area.',
    noScreenshotSelected: 'No screenshot selected',
    pastedScreenshot: 'Pasted screenshot',
    ocrFullBtn: 'OCR Full Image',
    ocrCropBtn: 'OCR Selected Area',
    ocrLibLoading: 'OCR library is still loading. Try again in a moment.',
    ocrExtracting: 'Extracting text from screenshot...',
    ocrSuccess: 'Text extracted and placed into the feedback box.',
    ocrNoText: 'No readable review text found. Try selecting a tighter area.',
    ocrLoadedPrompt: 'Screenshot loaded. Drag over the exact review area for snipping-style OCR.',

    // Forms Tab
    formFileLabel: 'Google Form CSV/TSV Export',
    formPasteLabel: 'Or Paste Google Form / Sheets Data',
    formPastePlaceholder: 'Copy rows from Google Sheets, including the header row, then paste here...',
    preprocessPasteBtn: 'Preprocess Pasted Data',
    preprocessInitial: 'Upload a form export or paste copied table data to remove personal fields and keep only feedback/review responses.',
    preprocessPastePrompt: 'Paste copied Google Form or Google Sheets response data first.',
    preprocessNotEnoughRows: 'Could not find enough form rows. Include the header row and at least one response row.',
    preprocessSummaryText: ({ reviewRows, totalRows, usedFields, ignoredFields }) =>
      `Preprocessed ${reviewRows}/${totalRows} row(s). Used: ${usedFields || 'auto-detected text'}. Ignored personal fields: ${ignoredFields || 'none detected'}.`,
    tableHeaderRow: 'Row',
    tableHeaderReview: 'Extracted Review',
    tableHeaderScore: 'Score',
    tableHeaderClassification: 'Classification',
    aggregateScoreLabel: 'Overall Combined Score',
    individualScoreLabel: 'Individual Student Score',
    viewRowAnalysis: 'Click any row to load into results panel',

    // Analyze Button
    analyzeBtnText: 'Analyze Feedback',
    analyzingBtnText: 'Analyzing...',

    // Empty State
    emptyStateHeading: 'Ready for analysis',
    emptyStateDesc: 'Add feedback text, OCR a selected screenshot area, or upload Google Form data. The result will show percentage, technical segmentation, star band, and repeated word evidence.',

    // Results Panel
    finalClassificationHeading: 'Classification',
    technicalExplanationHeading: 'Technical Explanation',
    engineGroq: 'Analysis Engine: Groq AI',
    engineFallback: (reason) => `Analysis Engine: Local fallback analyzer${reason ? ` (${reason})` : ''}`,
    engineWaiting: 'Analysis Engine: Waiting',
    engineBatchGroq: (count) => `Analysis Engine: Groq AI (${count} evaluated)`,
    engineBatchLocal: (count) => `Analysis Engine: Local Evaluator (${count} evaluated)`,
    engineBatchMixed: (groq, local) => `Analysis Engine: Mixed Engines (${groq} Groq, ${local} Local)`,
    segmentedAnalysisHeading: 'Segmented Analysis',
    wordEvidenceHeading: 'Word Evidence and Counts',
    deductionHeading: 'Why This Review Is Not 100%',
    repeatedEvidenceHeading: 'Repeated Evidence',
    recommendationsHeading: 'Recommendations',
    noKeywords: 'No strong keyword evidence found.',
    times: 'time(s)',
    analysisFailed: 'Analysis failed.',
    preprocessingFailed: 'Preprocessing failed.',

    // SaaS Navigation & Headings
    navAnalyze: 'Analyze Feedback',
    navDashboard: 'Dashboard',
    navReports: 'CSV Reports',
    navSettings: 'Settings',
    pageTitleAnalyze: 'Analyze Student Feedback',
    pageSubAnalyze: 'Multi-channel authenticity audit across text, OCR screenshots, and Google Form exports.',
    pageTitleDashboard: 'Authenticity Analytics & Metrics',
    pageSubDashboard: 'Real-time session audit metrics, quality distribution, and review logs.',
    pageTitleReports: 'CSV Reports & Student Roster',
    pageSubReports: 'Detailed breakdown of individual student responses, search filters, and batch metrics.',
    pageTitleSettings: 'System & Model Settings',
    pageSubSettings: 'Engine parameters, scoring thresholds, and language configuration.',
    engineStatusLabel: 'AI Service',

    // Dashboard View
    statTotalAnalyzed: 'Submissions Analyzed',
    statAverageQuality: 'Average Quality Score',
    statAuthenticRatio: 'Authentic / Verified',
    statInconclusiveCount: 'Inconclusive Reviews',
    statRealDataOnly: 'Based on real session data',
    dashRecentHeading: 'Session Analysis History',
    tableHeaderTime: 'Timestamp',
    tableHeaderSource: 'Channel',
    noHistoryYet: 'No reviews analyzed in this session yet. Run an analysis from the Analyze tab.',
    noReviewsAnalyzedYet: 'No reviews analyzed yet',
    highEvidenceRatings: 'High-evidence ratings',
    limitedContextNote: 'Limited context / brief text',

    // CSV Reports View
    reportsTitle: 'CSV Feedback Records & Breakdown',
    reportsSubtitle: 'Inspect individual student responses, search entries, and view dataset distributions.',
    searchPlaceholder: 'Search feedback text...',
    totalStudentsLabel: 'Total Students:',
    avgDatasetScoreLabel: 'Dataset Average:',
    validEntriesLabel: 'Usable Reviews:',
    noCsvUploadedYet: 'No Google Form CSV export uploaded yet. Use the Google Form tab in Analyze Feedback to upload rows.',
    viewAnalysisBtn: 'View',

    // Settings View
    settingsTitle: 'Platform & Model Configuration',
    settingsSubtitle: 'Environment parameters, AI provider connection, and review scoring heuristics.'
  },
  hi: {
    // Topbar & Shell
    pillTitle: 'फीडबैक समीक्षा विश्लेषक',
    mainHeading: 'छात्र फीडबैक प्रामाणिकता समीक्षा',
    mainSubtitle: 'प्रीप्रोसेसिंग, सेगमेंटेशन, शब्द प्रमाण, स्कोर बैंड और स्टार रेटिंग के साथ विस्तृत फीडबैक, स्क्रीनशॉट और गूगल फॉर्म डेटा का विश्लेषण करें।',
    languageLabel: 'भाषा',
    checkingBackend: 'बैकएंड की जांच हो रही है...',
    groqConfigured: (model) => `Groq कुंजी सक्रिय (${model})`,
    localFallbackReady: 'स्थानीय फ़ॉलबैक तैयार: GROQ_API_KEY जोड़ें',
    backendUnreachable: 'बैकएंड से संपर्क नहीं हो सका',

    // Tabs
    tabText: 'टेक्स्ट',
    tabScreenshot: 'स्क्रीनशॉट',
    tabGoogleForm: 'गूगल फॉर्म',

    // Text Tab
    feedbackTextLabel: 'फीडबैक समीक्षा टेक्स्ट',
    feedbackTextPlaceholder: 'यहाँ 100-200 पंक्तियों का फीडबैक पेस्ट करें...',
    characters: 'अक्षर',
    words: 'शब्द',

    // Screenshot Tab
    screenshotLabel: 'स्क्रीनशॉट या स्निपिंग क्षेत्र',
    dropZoneTitle: 'स्क्रीनशॉट अपलोड करें, खींचकर लाएं या पेस्ट करें',
    dropZoneSubtitle: 'अपलोड करने के बाद, सटीक समीक्षा क्षेत्र चुनने के लिए छवि पर खींचें।',
    noScreenshotSelected: 'कोई स्क्रीनशॉट नहीं चुना गया',
    pastedScreenshot: 'पेस्ट किया गया स्क्रीनशॉट',
    ocrFullBtn: 'पूरी छवि का OCR करें',
    ocrCropBtn: 'चयनित क्षेत्र का OCR करें',
    ocrLibLoading: 'OCR लाइब्रेरी अभी लोड हो रही है। कृपया थोड़ी देर बाद प्रयास करें।',
    ocrExtracting: 'स्क्रीनशॉट से टेक्स्ट निकाला जा रहा है...',
    ocrSuccess: 'टेक्स्ट सफलतापूर्वक निकाला गया और फीडबैक बॉक्स में रखा गया।',
    ocrNoText: 'कोई पठनीय समीक्षा टेक्स्ट नहीं मिला। कृपया छोटा क्षेत्र चुनें।',
    ocrLoadedPrompt: 'स्क्रीनशॉट लोड हुआ। सटीक OCR के लिए समीक्षा क्षेत्र पर ड्रैग करें।',

    // Forms Tab
    formFileLabel: 'गूगल फॉर्म CSV/TSV फ़ाइल',
    formPasteLabel: 'या गूगल फॉर्म / शीट्स डेटा पेस्ट करें',
    formPastePlaceholder: 'गूगल शीट्स से हेडर पंक्ति सहित डेटा कॉपी करें और यहाँ पेस्ट करें...',
    preprocessPasteBtn: 'पेस्ट किए गए डेटा को प्रीप्रोसेस करें',
    preprocessInitial: 'व्यक्तिगत फ़ील्ड हटाकर केवल फीडबैक/समीक्षा प्रतिक्रियाएँ रखने के लिए फॉर्म फ़ाइल अपलोड करें या तालिका डेटा पेस्ट करें।',
    preprocessPastePrompt: 'पहले कॉपी किया गया गूगल फॉर्म या शीट्स डेटा पेस्ट करें।',
    preprocessNotEnoughRows: 'पर्याप्त फॉर्म पंक्तियाँ नहीं मिलीं। हेडर पंक्ति और कम से कम एक प्रतिक्रिया पंक्ति शामिल करें।',
    preprocessSummaryText: ({ reviewRows, totalRows, usedFields, ignoredFields }) =>
      `${totalRows} में से ${reviewRows} पंक्ति(यों) को प्रीप्रोसेस किया गया। उपयोग किए गए फ़ील्ड: ${usedFields || 'स्वतः पहचानी गई प्रतिक्रिया'}. हटाए गए व्यक्तिगत फ़ील्ड: ${ignoredFields || 'कोई नहीं'}.`,
    tableHeaderRow: 'पंक्ति',
    tableHeaderReview: 'निकाली गई समीक्षा',
    tableHeaderScore: 'स्कोर',
    tableHeaderClassification: 'वर्गीकरण',
    aggregateScoreLabel: 'समग्र संयुक्त स्कोर',
    individualScoreLabel: 'व्यक्तिगत छात्र स्कोर',
    viewRowAnalysis: 'परिणाम देखने के लिए किसी भी पंक्ति पर क्लिक करें',

    // Analyze Button
    analyzeBtnText: 'फीडबैक का विश्लेषण करें',
    analyzingBtnText: 'विश्लेषण जारी है...',

    // Empty State
    emptyStateHeading: 'विश्लेषण के लिए तैयार',
    emptyStateDesc: 'फीडबैक टेक्स्ट जोड़ें, स्क्रीनशॉट क्षेत्र का OCR करें, या गूगल फॉर्म डेटा अपलोड करें। परिणाम में प्रतिशत, तकनीकी विभाजन, स्टार बैंड और दोहराए गए शब्द प्रमाण प्रदर्शित होंगे।',

    // Results Panel
    finalClassificationHeading: 'वर्गीकरण',
    technicalExplanationHeading: 'तकनीकी स्पष्टीकरण',
    engineGroq: 'विश्लेषण इंजन: Groq AI',
    engineFallback: (reason) => `विश्लेषण इंजन: स्थानीय फ़ॉलबैक विश्लेषक${reason ? ` (${reason})` : ''}`,
    engineWaiting: 'विश्लेषण इंजन: प्रतीक्षा में',
    engineBatchGroq: (count) => `विश्लेषण इंजन: Groq AI (${count} मूल्यांकित)`,
    engineBatchLocal: (count) => `विश्लेषण इंजन: स्थानीय विश्लेषक (${count} मूल्यांकित)`,
    engineBatchMixed: (groq, local) => `विश्लेषण इंजन: मिश्रित इंजन (${groq} Groq, ${local} स्थानीय)`,
    segmentedAnalysisHeading: 'खंडित विश्लेषण',
    wordEvidenceHeading: 'शब्द प्रमाण और गणना',
    deductionHeading: 'यह समीक्षा 100% क्यों नहीं है',
    repeatedEvidenceHeading: 'दोहराए गए प्रमाण',
    recommendationsHeading: 'सिफारिशें',
    noKeywords: 'कोई महत्वपूर्ण कीवर्ड प्रमाण नहीं मिला।',
    times: 'बार',
    analysisFailed: 'विश्लेषण विफल रहा।',
    preprocessingFailed: 'प्रीप्रोसेसिंग विफल रही।',

    // SaaS Navigation & Headings
    navAnalyze: 'फीडबैक विश्लेषण',
    navDashboard: 'डैशबोर्ड',
    navReports: 'CSV रिपोर्ट्स',
    navSettings: 'सेटिंग्स',
    pageTitleAnalyze: 'छात्र फीडबैक विश्लेषण',
    pageSubAnalyze: 'टेक्स्ट, स्क्रीनशॉट OCR और गूगल फॉर्म एक्सपोर्ट की प्रामाणिकता जांच।',
    pageTitleDashboard: 'प्रामाणिकता विश्लेषण और आंकड़े',
    pageSubDashboard: 'सत्र के वास्तविक ऑडिट मेट्रिक्स, गुणवत्ता वितरण और समीक्षा लॉग।',
    pageTitleReports: 'CSV रिपोर्ट और छात्र प्रतिक्रियाएँ',
    pageSubReports: 'व्यक्तिगत छात्र प्रतिक्रियाएँ, खोज फ़िल्टर और बैच आंकड़े।',
    pageTitleSettings: 'प्लेटफ़ॉर्म और मॉडल सेटिंग्स',
    pageSubSettings: 'इंजन पैरामीटर, स्कोरिंग थ्रेशोल्ड और बहुभाषी विन्यास।',
    engineStatusLabel: 'AI सेवा',

    // Dashboard View
    statTotalAnalyzed: 'विश्लेषण की गई प्रतिक्रियाएँ',
    statAverageQuality: 'औसत गुणवत्ता स्कोर',
    statAuthenticRatio: 'प्रामाणिक / सत्यापित',
    statInconclusiveCount: 'अस्पष्ट प्रतिक्रियाएँ',
    statRealDataOnly: 'सत्र के वास्तविक डेटा पर आधारित',
    dashRecentHeading: 'सत्र विश्लेषण इतिहास',
    tableHeaderTime: 'समय',
    tableHeaderSource: 'चैनल',
    noHistoryYet: 'इस सत्र में अभी तक किसी समीक्षा का विश्लेषण नहीं किया गया। विश्लेषण टैब से शुरुआत करें।',
    noReviewsAnalyzedYet: 'अभी कोई विश्लेषण नहीं हुआ',
    highEvidenceRatings: 'उच्च-प्रमाण रेटिंग',
    limitedContextNote: 'सीमित संदर्भ / संक्षिप्त टेक्स्ट',

    // CSV Reports View
    reportsTitle: 'CSV फीडबैक रिकॉर्ड और विवरण',
    reportsSubtitle: 'व्यक्तिगत छात्र प्रतिक्रियाओं की जांच करें, प्रविष्टियां खोजें और वितरण देखें।',
    searchPlaceholder: 'फीडबैक टेक्स्ट खोजें...',
    totalStudentsLabel: 'कुल छात्र:',
    avgDatasetScoreLabel: 'डेटासेट औसत:',
    validEntriesLabel: 'उपयोगी समीक्षाएँ:',
    noCsvUploadedYet: 'अभी तक कोई गूगल फॉर्म CSV अपलोड नहीं की गई। फीडबैक विश्लेषण में फॉर्म टैब का उपयोग करें।',
    viewAnalysisBtn: 'देखें',

    // Settings View
    settingsTitle: 'प्लेटफ़ॉर्म और मॉडल विन्यास',
    settingsSubtitle: 'पर्यावरण पैरामीटर, AI प्रदाता कनेक्शन और स्कोरिंग नियम।'
  },
  mr: {
    // Topbar & Shell
    pillTitle: 'अभिप्राय पुनरावलोकन विश्लेषक',
    mainHeading: 'विद्यार्थी अभिप्राय सत्यता पुनरावलोकन',
    mainSubtitle: 'प्रीप्रोसेसिंग, वर्गीकरण, शब्द पुरावा, गुण बँड आणि स्टार रेटिंगसह दीर्घ अभिप्राय, स्क्रीनशॉट आणि गुगल फॉर्म डेटाचे विश्लेषण करा.',
    languageLabel: 'भाषा',
    checkingBackend: 'बॅकएंड तपासत आहे...',
    groqConfigured: (model) => `Groq की सक्रिय (${model})`,
    localFallbackReady: 'स्थानिक फॉलबॅक तयार: GROQ_API_KEY जोडा',
    backendUnreachable: 'बॅकएंडशी संपर्क होऊ शकला नाही',

    // Tabs
    tabText: 'मजकूर',
    tabScreenshot: 'स्क्रीनशॉट',
    tabGoogleForm: 'गुगल फॉर्म',

    // Text Tab
    feedbackTextLabel: 'अभिप्राय पुनरावलोकन मजकूर',
    feedbackTextPlaceholder: 'येथे १००-२०० ओळींचा अभिप्राय पेस्ट करा...',
    characters: 'अक्षरे',
    words: 'शब्द',

    // Screenshot Tab
    screenshotLabel: 'स्क्रीनशॉट किंवा स्निपिंग क्षेत्र',
    dropZoneTitle: 'स्क्रीनशॉट अपलोड करा, ड्रॅग करा किंवा पेस्ट करा',
    dropZoneSubtitle: 'अपलोड केल्यानंतर, अचूक अभिप्राय क्षेत्र निवडण्यासाठी प्रतिमेवर ड्रॅग करा.',
    noScreenshotSelected: 'कोणताही स्क्रीनशॉट निवडलेला नाही',
    pastedScreenshot: 'पेस्ट केलेला स्क्रीनशॉट',
    ocrFullBtn: 'संपूर्ण प्रतिमेचा OCR करा',
    ocrCropBtn: 'निवडलेल्या भागाचा OCR करा',
    ocrLibLoading: 'OCR लायब्ररी अजून लोड होत आहे. कृपया थोड्या वेळाने प्रयत्न करा.',
    ocrExtracting: 'स्क्रीनशॉटमधून मजकूर काढत आहे...',
    ocrSuccess: 'मजकूर यशस्वीरीत्या काढून अभिप्राय पेटीत जोडला गेला.',
    ocrNoText: 'वाचण्यायोग्य अभिप्राय मजकूर सापडला नाही. कृपया लहान क्षेत्र निवडा.',
    ocrLoadedPrompt: 'स्क्रीनशॉट लोड झाला. अचूक OCR साठी अभिप्राय भागावर ड्रॅग करा.',

    // Forms Tab
    formFileLabel: 'गुगल फॉर्म CSV/TSV फाईल',
    formPasteLabel: 'किंवा गुगल फॉर्म / शीट्स डेटा पेस्ट करा',
    formPastePlaceholder: 'गुगल शीट्समधील हेडर ओळीसह डेटा कॉपी करून येथे पेस्ट करा...',
    preprocessPasteBtn: 'पेस्ट केलेला डेटा प्रीप्रोसेस करा',
    preprocessInitial: 'वैयक्तिक माहिती वगळून केवळ अभिप्राय प्रतिसाद ठेवण्यासाठी फॉर्म फाईल अपलोड करा किंवा टेबल डेटा पेस्ट करा.',
    preprocessPastePrompt: 'आधी कॉपी केलेला गुगल फॉर्म किंवा शीट्स डेटा पेस्ट करा.',
    preprocessNotEnoughRows: 'पुरेशा फॉर्म ओळी आढळल्या नाहीत. हेडर ओळ आणि किमान एक प्रतिसाद ओळ समाविष्ट करा.',
    preprocessSummaryText: ({ reviewRows, totalRows, usedFields, ignoredFields }) =>
      `${totalRows} पैकी ${reviewRows} ओळी प्रीप्रोसेस केल्या. वापरलेली फील्ड्स: ${usedFields || 'आपोआप ओळखलेला प्रतिसाद'}. दुर्लक्षित वैयक्तिक फील्ड्स: ${ignoredFields || 'काहीही नाही'}.`,
    tableHeaderRow: 'ओळ',
    tableHeaderReview: 'काढून घेतलेला अभिप्राय',
    tableHeaderScore: 'गुण',
    tableHeaderClassification: 'वर्गीकरण',
    aggregateScoreLabel: 'एकत्रित एकूण गुण',
    individualScoreLabel: 'वैयक्तिक विद्यार्थी गुण',
    viewRowAnalysis: 'परिणाम पाहण्यासाठी कोणत्याही ओळीवर क्लिक करा',

    // Analyze Button
    analyzeBtnText: 'अभिप्रायाचे विश्लेषण करा',
    analyzingBtnText: 'विश्लेषण चालू आहे...',

    // Empty State
    emptyStateHeading: 'विश्लेषणासाठी सज्ज',
    emptyStateDesc: 'अभिप्राय मजकूर जोडा, स्क्रीनशॉट भागाचा OCR करा किंवा गुगल फॉर्म डेटा अपलोड करा. परिणामात टक्केवारी, तांत्रिक वर्गीकरण, स्टार बँड आणि पुनरावृत्ती शब्द पुरावा दिसेल.',

    // Results Panel
    finalClassificationHeading: 'वर्गीकरण',
    technicalExplanationHeading: 'तांत्रिक स्पष्टीकरण',
    engineGroq: 'विश्लेषण इंजिन: Groq AI',
    engineFallback: (reason) => `विश्लेषण इंजिन: स्थानिक फॉलबॅक विश्लेषक${reason ? ` (${reason})` : ''}`,
    engineWaiting: 'विश्लेषण इंजिन: प्रतीक्षेत',
    engineBatchGroq: (count) => `विश्लेषण इंजिन: Groq AI (${count} मूल्यांकित)`,
    engineBatchLocal: (count) => `विश्लेषण इंजिन: स्थानिक विश्लेषक (${count} मूल्यांकित)`,
    engineBatchMixed: (groq, local) => `विश्लेषण इंजिन: मिश्र इंजिन (${groq} Groq, ${local} स्थानिक)`,
    segmentedAnalysisHeading: 'विभागांनुसार विश्लेषण',
    wordEvidenceHeading: 'शब्द पुरावे आणि संख्या',
    deductionHeading: 'हा अभिप्राय १००% का नाही',
    repeatedEvidenceHeading: 'पुनरावृत्ती पुरावे',
    recommendationsHeading: 'शिफारसी',
    noKeywords: 'कोणतेही महत्त्वपूर्ण कीवर्ड पुरावे सापडले नाहीत.',
    times: 'वेळा',
    analysisFailed: 'विश्लेषण अयशस्वी झाले.',
    preprocessingFailed: 'प्रीप्रोसेसिंग अयशस्वी झाले.',

    // SaaS Navigation & Headings
    navAnalyze: 'अभिप्राय विश्लेषण',
    navDashboard: 'डॅशबोर्ड',
    navReports: 'CSV अहवाल',
    navSettings: 'सेटिंग्ज',
    pageTitleAnalyze: 'विद्यार्थी अभिप्राय विश्लेषण',
    pageSubAnalyze: 'मजकूर, स्क्रीनशॉट OCR आणि गुगल फॉर्म एक्सपोर्टची सत्यता पडताळणी.',
    pageTitleDashboard: 'सत्यता विश्लेषण आणि आकडेवारी',
    pageSubDashboard: 'सत्राचे वास्तविक ऑडिट मेट्रिक्स, गुणवत्ता वितरण आणि पुनरावलोकन लॉग.',
    pageTitleReports: 'CSV अहवाल आणि विद्यार्थी प्रतिसाद',
    pageSubReports: 'वैयक्तिक विद्यार्थी प्रतिसाद, शोध फिल्टर्स आणि बॅच आकडेवारी.',
    pageTitleSettings: 'प्लॅटफॉर्म आणि मॉडेल कॉन्फिगरेशन',
    pageSubSettings: 'इंजिन पॅरामीटर्स, स्कोअरिंग नियम आणि बहुभाषिक पर्याय.',
    engineStatusLabel: 'AI सेवा',

    // Dashboard View
    statTotalAnalyzed: 'विश्लेषण केलेले अभिप्राय',
    statAverageQuality: 'सरासरी गुणवत्ता गुण',
    statAuthenticRatio: 'सत्य / प्रमाणित',
    statInconclusiveCount: 'अस्पष्ट अभिप्राय',
    statRealDataOnly: 'सत्राच्या वास्तविक डेटावर आधारित',
    dashRecentHeading: 'सत्र विश्लेषण इतिहास',
    tableHeaderTime: 'वेळ',
    tableHeaderSource: 'माध्यम',
    noHistoryYet: 'या सत्रात अद्याप कोणत्याही अभिप्रायाचे विश्लेषण केलेले नाही. विश्लेषण टॅबवरून सुरुवात करा.',
    noReviewsAnalyzedYet: 'अद्याप कोणतेही विश्लेषण नाही',
    highEvidenceRatings: 'उच्च-पुरावा रेटिंग्ज',
    limitedContextNote: 'मर्यादित संदर्भ / संक्षिप्त मजकूर',

    // CSV Reports View
    reportsTitle: 'CSV अभिप्राय नोंदी आणि तपशील',
    reportsSubtitle: 'वैयक्तिक विद्यार्थी प्रतिसादांचे परीक्षण करा, नोंदी शोधा आणि वितरण पहा.',
    searchPlaceholder: 'अभिप्राय मजकूर शोधा...',
    totalStudentsLabel: 'एकूण विद्यार्थी:',
    avgDatasetScoreLabel: 'डेटासेट सरासरी:',
    validEntriesLabel: 'उपयुक्त अभिप्राय:',
    noCsvUploadedYet: 'अद्याप कोणतीही गुगल फॉर्म CSV अपलोड केलेली नाही. विश्लेषणामधील गुगल फॉर्म टॅब वापरा.',
    viewAnalysisBtn: 'पहा',

    // Settings View
    settingsTitle: 'प्लॅटफॉर्म आणि मॉडेल सेटिंग्ज',
    settingsSubtitle: 'पर्यावरण पॅरामीटर्स, AI जोडणी आणि गुणवत्ता निकष.'
  }
};

function t(key, ...args) {
  const dictionary = uiText[currentLanguage] || uiText.en;
  const entry = dictionary[key] !== undefined ? dictionary[key] : (uiText.en[key] !== undefined ? uiText.en[key] : key);
  if (typeof entry === 'function') {
    return entry(...args);
  }
  return entry;
}

function applyLanguage(lang) {
  currentLanguage = lang;
  document.documentElement.lang = currentLanguage;

  // Translate all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    const translated = t(key);
    if (translated) {
      element.textContent = translated;
    }
  });

  // Translate placeholders with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    const key = element.getAttribute('data-i18n-placeholder');
    const translated = t(key);
    if (translated) {
      element.placeholder = translated;
    }
  });

  // Translate screenshot filename if not user-specific
  if (!loadedImage && screenshotName) {
    screenshotName.textContent = t('noScreenshotSelected');
  }

  // Update counters
  updateCounters();

  // Update health status if known
  if (lastHealthData) {
    renderHealthStatus(lastHealthData);
  }

  // Update preprocessing status if active
  if (lastPreprocessSummaryData) {
    preprocessSummary.textContent = t('preprocessSummaryText', lastPreprocessSummaryData);
  } else if (!preprocessRows.children.length) {
    preprocessSummary.textContent = t('preprocessInitial');
  }

  // Re-translate active OCR status if applicable
  if (lastOcrStatus) {
    setStatus(t(lastOcrStatus.key) || lastOcrStatus.fallback, lastOcrStatus.type);
  }

  // If results are currently showing, update engine text and keywords
  if (lastAnalysisResult && !resultsContent.hidden) {
    renderEngineInfo(lastAnalysisResult);
    if (!lastAnalysisResult.keywordCounts || !lastAnalysisResult.keywordCounts.length) {
      keywordGrid.innerHTML = `<p>${t('noKeywords')}</p>`;
    } else {
      keywordGrid.querySelectorAll('.keyword span').forEach((span, index) => {
        const item = lastAnalysisResult.keywordCounts[index];
        if (item) {
          span.textContent = `${item.count} ${t('times')} · ${item.sentiment || 'signal'}`;
        }
      });
    }
  }
}

function updateCounters() {
  const text = feedbackText.value;
  const words = text.trim().match(/\S+/g) || [];
  charCounter.textContent = `${text.length} ${t('characters')}`;
  wordCounter.textContent = `${words.length} ${t('words')}`;
}

function setStatus(message, type = 'info', key = null) {
  if (!message) {
    ocrStatus.hidden = true;
    ocrStatus.textContent = '';
    lastOcrStatus = null;
    return;
  }
  if (key) {
    lastOcrStatus = { key, fallback: message, type };
  }
  ocrStatus.hidden = false;
  ocrStatus.textContent = message;
  ocrStatus.className = `status ${type}`;
}

function setLoading(isLoading) {
  analyzeBtn.disabled = isLoading;
  analyzeBtn.classList.toggle('loading', isLoading);
  const btnText = document.getElementById('analyzeBtnText');
  if (btnText) {
    btnText.textContent = isLoading ? t('analyzingBtnText') : t('analyzeBtnText');
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

document.querySelectorAll('.source-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.source-tab').forEach((item) => item.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById(`${tab.dataset.tab}Panel`);
    if (panel) panel.classList.add('active');
    activeSource = tab.dataset.tab === 'forms' ? 'google-form' : tab.dataset.tab;
  });
});

feedbackText.addEventListener('input', updateCounters);
languageSelect.addEventListener('change', (event) => {
  applyLanguage(event.target.value);
});

function renderHealthStatus(data) {
  healthStatus.textContent = data.aiEnabled
    ? t('groqConfigured', data.model)
    : t('localFallbackReady');
}

async function checkHealth() {
  try {
    const response = await fetch('/api/health');
    const data = await response.json();
    lastHealthData = data;
    renderHealthStatus(data);
  } catch {
    lastHealthData = null;
    healthStatus.textContent = t('backendUnreachable');
  }
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }

  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function rowsToObjects(rows) {
  const headers = rows[0].map((header, index) => header.trim() || `Column ${index + 1}`);
  return rows.slice(1).map((row) => {
    const object = {};
    headers.forEach((header, index) => {
      object[header] = row[index] || '';
    });
    return object;
  });
}

function detectDelimiter(text, fileName = '') {
  if (fileName.toLowerCase().endsWith('.tsv')) return '\t';
  const firstLine = String(text || '').split(/\r?\n/, 1)[0] || '';
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;

  if (tabCount > commaCount && tabCount > semiCount) return '\t';
  if (semiCount > commaCount && semiCount > tabCount) return ';';
  return ',';
}

formInput.addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const text = await file.text();
  const delimiter = detectDelimiter(text, file.name);
  await preprocessDelimitedText(text, delimiter);
});

preprocessPasteBtn.addEventListener('click', async () => {
  const text = formPaste.value.trim();
  if (!text) {
    preprocessSummary.textContent = t('preprocessPastePrompt');
    return;
  }

  const delimiter = detectDelimiter(text);
  await preprocessDelimitedText(text, delimiter);
});

async function preprocessDelimitedText(text, delimiter) {
  const rows = parseDelimited(text, delimiter);
  if (rows.length < 2) {
    preprocessSummary.textContent = t('preprocessNotEnoughRows');
    return;
  }

  try {
    const response = await fetch('/api/preprocess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: rowsToObjects(rows) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t('preprocessingFailed'));

    feedbackText.value = data.combinedFeedback;
    updateCounters();
    activeSource = 'google-form';
    lastPreprocessSummaryData = {
      reviewRows: data.reviewRows,
      totalRows: data.totalRows,
      usedFields: data.usedFields.join(', '),
      ignoredFields: data.ignoredFields.join(', ')
    };
    preprocessSummary.textContent = t('preprocessSummaryText', lastPreprocessSummaryData);
    preprocessRows.innerHTML = data.reviews.slice(0, 50).map((item) => `
      <tr>
        <td>${item.rowNumber}</td>
        <td>${escapeHtml(item.review)}</td>
      </tr>
    `).join('');
    preprocessWrap.hidden = !data.reviews.length;

    // Update CSV Reports View data
    setCsvReportsData(data.reviews, data.totalRows);
  } catch (error) {
    preprocessSummary.textContent = error.message;
  }
}

dropZone.addEventListener('click', () => screenshotInput.click());
dropZone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    screenshotInput.click();
  }
});
dropZone.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropZone.classList.add('dragging');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragging'));
dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('dragging');
  loadScreenshot(event.dataTransfer.files[0]);
});
screenshotInput.addEventListener('change', (event) => loadScreenshot(event.target.files[0]));

document.addEventListener('paste', (event) => {
  const file = [...(event.clipboardData?.files || [])].find((item) => item.type.startsWith('image/'));
  if (file) loadScreenshot(file);
});

function loadScreenshot(file) {
  if (!file || !file.type.startsWith('image/')) return;
  screenshotName.textContent = file.name || t('pastedScreenshot');
  const image = new Image();
  image.onload = () => {
    loadedImage = image;
    cropper.hidden = false;
    cropSelection = null;
    selectionBox.hidden = true;
    drawImageToCanvas();
    extractFullBtn.disabled = false;
    extractCropBtn.disabled = true;
    setStatus(t('ocrLoadedPrompt'), 'success', 'ocrLoadedPrompt');
  };
  image.src = URL.createObjectURL(file);
}

function drawImageToCanvas() {
  // Render canvas at 100% full original native resolution to avoid any quality loss or blur
  imageCanvas.width = loadedImage.naturalWidth;
  imageCanvas.height = loadedImage.naturalHeight;
  const context = imageCanvas.getContext('2d');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(loadedImage, 0, 0, imageCanvas.width, imageCanvas.height);
}

function canvasPoint(event) {
  const rect = imageCanvas.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(rect.width, event.clientX - rect.left)),
    y: Math.max(0, Math.min(rect.height, event.clientY - rect.top))
  };
}

imageCanvas.addEventListener('pointerdown', (event) => {
  if (!loadedImage) return;
  dragStart = canvasPoint(event);
  cropSelection = null;
  selectionBox.hidden = false;
  updateSelectionBox(dragStart, dragStart);
});

imageCanvas.addEventListener('pointermove', (event) => {
  if (!dragStart) return;
  updateSelectionBox(dragStart, canvasPoint(event));
});

imageCanvas.addEventListener('pointerup', (event) => {
  if (!dragStart) return;
  const end = canvasPoint(event);
  cropSelection = normalizeSelection(dragStart, end);
  dragStart = null;
  extractCropBtn.disabled = cropSelection.width < 10 || cropSelection.height < 10;
});

function normalizeSelection(start, end) {
  return {
    left: Math.min(start.x, end.x),
    top: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y)
  };
}

function updateSelectionBox(start, end) {
  const selection = normalizeSelection(start, end);
  selectionBox.style.left = `${selection.left}px`;
  selectionBox.style.top = `${selection.top}px`;
  selectionBox.style.width = `${selection.width}px`;
  selectionBox.style.height = `${selection.height}px`;
}

function selectedCanvas() {
  const source = document.createElement('canvas');
  const context = source.getContext('2d');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  if (!cropSelection) {
    source.width = imageCanvas.width;
    source.height = imageCanvas.height;
    context.drawImage(imageCanvas, 0, 0);
    return source;
  }

  // Map DOM-display coordinates back to native canvas pixel resolution
  const rect = imageCanvas.getBoundingClientRect();
  const scaleX = imageCanvas.width / (rect.width || 1);
  const scaleY = imageCanvas.height / (rect.height || 1);

  const nativeLeft = Math.round(cropSelection.left * scaleX);
  const nativeTop = Math.round(cropSelection.top * scaleY);
  const nativeWidth = Math.round(cropSelection.width * scaleX);
  const nativeHeight = Math.round(cropSelection.height * scaleY);

  source.width = Math.max(1, nativeWidth);
  source.height = Math.max(1, nativeHeight);

  context.drawImage(
    imageCanvas,
    nativeLeft,
    nativeTop,
    nativeWidth,
    nativeHeight,
    0,
    0,
    source.width,
    source.height
  );
  return source;
}

async function runOcr(useCrop) {
  if (!window.Tesseract) {
    setStatus(t('ocrLibLoading'), 'error', 'ocrLibLoading');
    return;
  }
  if (!loadedImage) return;

  setStatus(t('ocrExtracting'), 'info', 'ocrExtracting');
  const canvas = useCrop ? selectedCanvas() : (() => {
    const full = document.createElement('canvas');
    full.width = imageCanvas.width;
    full.height = imageCanvas.height;
    full.getContext('2d').drawImage(imageCanvas, 0, 0);
    return full;
  })();
  const ocrLanguage = currentLanguage === 'hi' ? 'hin' : currentLanguage === 'mr' ? 'mar' : 'eng';
  try {
    const { data } = await window.Tesseract.recognize(canvas, ocrLanguage);
    const cleaned = cleanOcrText(data.text);
    if (!cleaned) {
      setStatus(t('ocrNoText'), 'error', 'ocrNoText');
      return;
    }
    feedbackText.value = cleaned;
    updateCounters();
    activeSource = 'screenshot';
    setStatus(t('ocrSuccess'), 'success', 'ocrSuccess');
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

function cleanOcrText(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 2)
    .filter((line) => !/^(name|email|roll|phone|timestamp|submit|next|back)$/i.test(line))
    .join('\n')
    .trim();
}

extractFullBtn.addEventListener('click', () => runOcr(false));
extractCropBtn.addEventListener('click', () => runOcr(true));

analyzeBtn.addEventListener('click', async () => {
  const feedback = feedbackText.value.trim();
  if (!feedback) {
    feedbackText.focus();
    return;
  }

  setLoading(true);
  try {
    // If activeSource is google-form and we have preprocessed individual reviews, analyze each response individually!
    if (activeSource === 'google-form' && Array.isArray(currentCsvReviews) && currentCsvReviews.length > 0) {
      const response = await fetch('/api/analyze-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviews: currentCsvReviews, language: currentLanguage })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('analysisFailed'));

      // Attach individual scores back to currentCsvReviews
      if (Array.isArray(data.individualResults)) {
        currentCsvReviews = data.individualResults.map((item) => ({
          rowNumber: item.rowNumber,
          review: item.review,
          score: item.score,
          bandLabel: item.bandLabel,
          starRating: item.starRating,
          source: item.source,
          segments: item.segments
        }));
      }

      // Update CSV Reports view with real scores & arithmetic dataset mean
      setCsvReportsData(currentCsvReviews, data.totalEvaluated, data.overallScore);

      lastAnalysisResult = {
        score: data.overallScore,
        starRating: data.starRating,
        bandLabel: data.bandLabel,
        technicalSummary: data.technicalSummary,
        segments: data.segments,
        keywordCounts: data.keywordCounts,
        repeatedEvidence: data.repeatedEvidence,
        deductionEvidence: data.deductionEvidence,
        recommendations: data.recommendations,
        source: 'batch-evaluated',
        engineSummary: data.engineSummary
      };

      recordAnalysisHistory(lastAnalysisResult, `Dataset of ${data.totalEvaluated} student reviews`, activeSource);
      renderResults(lastAnalysisResult);
    } else {
      // Standard single-feedback workflow (Text or OCR Screenshot)
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback, source: activeSource, language: currentLanguage })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('analysisFailed'));
      lastAnalysisResult = data;
      recordAnalysisHistory(data, feedback, activeSource);
      renderResults(data);
    }
  } catch (error) {
    alert(error.message);
  } finally {
    setLoading(false);
  }
});

function renderEngineInfo(data) {
  if (data.source === 'batch-evaluated') {
    const summary = data.engineSummary || {};
    const groqCount = Number(summary.groqCount) || 0;
    const localCount = Number(summary.localCount) || 0;
    const total = Number(summary.total) || (groqCount + localCount);

    if (groqCount > 0 && localCount === 0) {
      engineInfo.textContent = t('engineBatchGroq', groqCount || total);
    } else if (localCount > 0 && groqCount === 0) {
      engineInfo.textContent = t('engineBatchLocal', localCount || total);
    } else if (groqCount > 0 && localCount > 0) {
      engineInfo.textContent = t('engineBatchMixed', groqCount, localCount);
    } else {
      engineInfo.textContent = t('engineBatchLocal', total);
    }
    return;
  }

  if (data.source === 'groq') {
    engineInfo.textContent = t('engineGroq');
  } else if (data.source === 'local-fallback') {
    engineInfo.textContent = t('engineFallback', data.fallbackReason);
  } else {
    engineInfo.textContent = t('engineWaiting');
  }
}

function renderResults(data) {
  emptyState.hidden = true;
  resultsContent.hidden = false;
  const score = Number(data.score || 0);
  const stars = Number(data.starRating || 1);
  bandLabel.textContent = data.bandLabel || 'Feedback Review';
  starRating.textContent = `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`;
  renderEngineInfo(data);
  scoreValue.textContent = `${score}%`;
  scoreRing.style.setProperty('--score', score);
  scoreRing.className = `score-ring ${score <= 40 ? 'danger' : score <= 80 ? 'warning' : ''}`;
  technicalSummary.textContent = data.technicalSummary || '';
  segmentList.innerHTML = (data.segments || []).map((segment) => {
    const width = Math.round((Number(segment.score || 0) / Number(segment.max || 1)) * 100);
    return `
      <li>
        <div class="segment-top">
          <span>${escapeHtml(segment.label)}</span>
          <strong>${segment.score}/${segment.max}</strong>
        </div>
        <div class="track"><div class="fill" style="width:${width}%"></div></div>
        <p>${escapeHtml(segment.explanation)}</p>
      </li>
    `;
  }).join('');
  keywordGrid.innerHTML = (data.keywordCounts || []).map((item) => `
    <div class="keyword">
      <strong>${escapeHtml(item.term)}</strong>
      <span>${item.count} ${t('times')} · ${escapeHtml(item.sentiment || 'signal')}</span>
    </div>
  `).join('') || `<p>${t('noKeywords')}</p>`;
  deductionList.innerHTML = (data.deductionEvidence || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  evidenceList.innerHTML = (data.repeatedEvidence || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  recommendationList.innerHTML = (data.recommendations || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

// ==========================================
// Session Statistics & Analysis History
// ==========================================
const sessionHistory = [];

function recordAnalysisHistory(analysisData, rawText, source) {
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const snippet = rawText.trim().slice(0, 75) + (rawText.trim().length > 75 ? '...' : '');
  const entry = {
    id: sessionHistory.length + 1,
    time: timestamp,
    source: source === 'google-form' ? 'Google Form CSV' : source === 'screenshot' ? 'OCR Screenshot' : 'Manual Text',
    snippet,
    score: analysisData.score || 0,
    bandLabel: analysisData.bandLabel || 'Inconclusive',
    classification: analysisData.bandLabel || 'Inconclusive'
  };
  sessionHistory.unshift(entry);
  updateDashboardView();
}

function updateDashboardView() {
  const totalAnalyzed = sessionHistory.length;
  const dashTotalAnalyzed = document.getElementById('dashTotalAnalyzed');
  const dashAvgScore = document.getElementById('dashAvgScore');
  const dashAvgScoreHelper = document.getElementById('dashAvgScoreHelper');
  const dashAuthenticCount = document.getElementById('dashAuthenticCount');
  const dashInconclusiveCount = document.getElementById('dashInconclusiveCount');
  const dashHistoryCount = document.getElementById('dashHistoryCount');
  const dashboardHistoryRows = document.getElementById('dashboardHistoryRows');

  if (dashTotalAnalyzed) dashTotalAnalyzed.textContent = totalAnalyzed;

  if (totalAnalyzed === 0) {
    if (dashAvgScore) dashAvgScore.textContent = '--';
    if (dashAvgScoreHelper) dashAvgScoreHelper.textContent = t('noReviewsAnalyzedYet');
    if (dashAuthenticCount) dashAuthenticCount.textContent = '0';
    if (dashInconclusiveCount) dashInconclusiveCount.textContent = '0';
    if (dashHistoryCount) dashHistoryCount.textContent = '0 entries';
    if (dashboardHistoryRows) {
      dashboardHistoryRows.innerHTML = `
        <tr>
          <td colspan="6" class="text-center-muted">${t('noHistoryYet')}</td>
        </tr>
      `;
    }
    return;
  }

  const sumScore = sessionHistory.reduce((acc, curr) => acc + Number(curr.score || 0), 0);
  const avg = Math.round(sumScore / totalAnalyzed);
  const authenticCount = sessionHistory.filter((item) => /authentic|verified|genuine/i.test(item.bandLabel)).length;
  const inconclusiveCount = sessionHistory.filter((item) => /inconclusive|uncertain|insufficient/i.test(item.bandLabel)).length;

  if (dashAvgScore) dashAvgScore.textContent = `${avg}%`;
  if (dashAvgScoreHelper) dashAvgScoreHelper.textContent = `${totalAnalyzed} audit${totalAnalyzed > 1 ? 's' : ''} recorded`;
  if (dashAuthenticCount) dashAuthenticCount.textContent = `${authenticCount}`;
  if (dashInconclusiveCount) dashInconclusiveCount.textContent = `${inconclusiveCount}`;
  if (dashHistoryCount) dashHistoryCount.textContent = `${totalAnalyzed} ${totalAnalyzed === 1 ? 'entry' : 'entries'}`;

  if (dashboardHistoryRows) {
    dashboardHistoryRows.innerHTML = sessionHistory.slice(0, 30).map((item) => {
      const isAuthentic = /authentic|verified/i.test(item.bandLabel);
      const isFake = /fake|suspicious|unauthentic/i.test(item.bandLabel);
      const badgeClass = isAuthentic ? 'badge-verified' : isFake ? 'badge-suspicious' : 'badge-neutral';
      return `
        <tr>
          <td><strong>#${item.id}</strong></td>
          <td>${item.time}</td>
          <td><span class="badge-source">${item.source}</span></td>
          <td class="table-snippet" title="${escapeHtml(item.snippet)}">${escapeHtml(item.snippet)}</td>
          <td><strong>${item.score}%</strong></td>
          <td><span class="${badgeClass}">${escapeHtml(item.classification)}</span></td>
        </tr>
      `;
    }).join('');
  }
}

// ==========================================
// CSV Reports View Management
// ==========================================
let currentCsvReviews = [];
const reportSearch = document.getElementById('reportSearch');
const reportsTableBody = document.getElementById('reportsTableBody');
const reportsSummaryBar = document.getElementById('reportsSummaryBar');
const reportsBadge = document.getElementById('reportsBadge');

function setCsvReportsData(reviews, totalRows, datasetMeanScore = null) {
  currentCsvReviews = Array.isArray(reviews) ? reviews : [];
  if (reportsBadge) {
    reportsBadge.textContent = currentCsvReviews.length;
    reportsBadge.hidden = currentCsvReviews.length === 0;
  }

  const totalStudents = totalRows || currentCsvReviews.length;
  const reportsTotalStudents = document.getElementById('reportsTotalStudents');
  const reportsUsableReviews = document.getElementById('reportsUsableReviews');
  const reportsAvgDatasetScore = document.getElementById('reportsAvgDatasetScore');

  if (reportsTotalStudents) reportsTotalStudents.textContent = totalStudents;
  if (reportsUsableReviews) reportsUsableReviews.textContent = currentCsvReviews.length;

  if (reportsAvgDatasetScore) {
    if (datasetMeanScore !== null && datasetMeanScore !== undefined) {
      reportsAvgDatasetScore.textContent = `${datasetMeanScore}%`;
    } else {
      // Calculate mean from individual scores if available
      const scoredItems = currentCsvReviews.filter((r) => r.score !== undefined && r.score !== null);
      if (scoredItems.length > 0) {
        const mean = Math.round(scoredItems.reduce((sum, r) => sum + Number(r.score), 0) / scoredItems.length);
        reportsAvgDatasetScore.textContent = `${mean}%`;
      } else {
        reportsAvgDatasetScore.textContent = 'Ready to Analyze';
      }
    }
  }

  if (reportsSummaryBar) {
    reportsSummaryBar.hidden = currentCsvReviews.length === 0;
  }

  renderCsvReportsTable();
}

function renderCsvReportsTable(query = '') {
  if (!reportsTableBody) return;

  if (!currentCsvReviews || currentCsvReviews.length === 0) {
    reportsTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center-muted">${t('noCsvUploadedYet')}</td>
      </tr>
    `;
    return;
  }

  const normalized = query.toLowerCase().trim();
  const filtered = currentCsvReviews.filter((item) =>
    !normalized || String(item.review || '').toLowerCase().includes(normalized) || String(item.rowNumber).includes(normalized)
  );

  if (!filtered.length) {
    reportsTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center-muted">No student reviews matched "${escapeHtml(query)}"</td>
      </tr>
    `;
    return;
  }

  reportsTableBody.innerHTML = filtered.map((item) => {
    const text = String(item.review || '');
    const hasScore = item.score !== undefined && item.score !== null;
    const scoreVal = hasScore ? `${item.score}%` : '--';
    const classificationVal = item.bandLabel || 'Ready for Audit';
    
    // Choose appropriate badge style
    let badgeClass = 'badge-neutral';
    if (hasScore) {
      if (item.score >= 70) badgeClass = 'badge-verified';
      else if (item.score <= 35) badgeClass = 'badge-danger';
      else badgeClass = 'badge-indigo';
    }

    return `
      <tr class="csv-report-row" data-row="${item.rowNumber}">
        <td><strong>#${item.rowNumber}</strong></td>
        <td>
          <div class="report-text-cell">${escapeHtml(text)}</div>
        </td>
        <td><strong>${scoreVal}</strong></td>
        <td><span class="${badgeClass}">${escapeHtml(classificationVal)}</span></td>
        <td>
          <button class="btn btn-secondary btn-sm row-audit-btn" type="button" data-row="${item.rowNumber}">${t('viewAnalysisBtn')}</button>
        </td>
      </tr>
    `;
  }).join('');

  // Wire row click to load into feedback box & switch to analyze tab
  reportsTableBody.querySelectorAll('.row-audit-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rowNum = Number(btn.getAttribute('data-row'));
      const targetItem = currentCsvReviews.find((r) => r.rowNumber === rowNum);
      if (targetItem) {
        feedbackText.value = targetItem.review;
        updateCounters();
        activeSource = 'google-form';
        switchView('analyze');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

if (reportSearch) {
  reportSearch.addEventListener('input', (e) => {
    renderCsvReportsTable(e.target.value);
  });
}

// ==========================================
// SaaS Sidebar Navigation & Mobile Drawer
// ==========================================
const viewTitles = {
  analyze: { title: 'pageTitleAnalyze', sub: 'pageSubAnalyze' },
  dashboard: { title: 'pageTitleDashboard', sub: 'pageSubDashboard' },
  reports: { title: 'pageTitleReports', sub: 'pageSubReports' },
  settings: { title: 'pageTitleSettings', sub: 'pageSubSettings' }
};

function switchView(viewName) {
  const views = ['analyze', 'dashboard', 'reports', 'settings'];
  views.forEach((v) => {
    const el = document.getElementById(`view${v.charAt(0).toUpperCase() + v.slice(1)}`);
    if (el) el.hidden = (v !== viewName);
  });

  document.querySelectorAll('.sidebar-nav .nav-item').forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-view') === viewName);
  });

  const pageTitle = document.getElementById('pageTitle');
  const pageSubtitle = document.getElementById('pageSubtitle');
  const viewInfo = viewTitles[viewName];
  if (viewInfo && pageTitle && pageSubtitle) {
    pageTitle.textContent = t(viewInfo.title);
    pageSubtitle.textContent = t(viewInfo.sub);
  }

  // Close mobile sidebar if open
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('mobile-open')) {
    sidebar.classList.remove('mobile-open');
  }
}

document.querySelectorAll('.sidebar-nav .nav-item').forEach((item) => {
  item.addEventListener('click', () => {
    const targetView = item.getAttribute('data-view');
    if (targetView) switchView(targetView);
  });
});

const menuToggle = document.getElementById('menuToggle');
if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.toggle('mobile-open');
  });
}

applyLanguage('en');
checkHealth();
updateDashboardView();
