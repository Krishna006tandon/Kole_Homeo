/**
 * KCCPA (Kole Career & Personality Assessment) — Master Blueprint & Structured Bilingual Sample Question Bank
 * Covers all 8 modules, 48 subtests, and all 5 age-specific editions (English + Marathi).
 */

const KCCPA_EDITIONS = [
  {
    key: "junior",
    name: "KCCPA Junior",
    nameMr: "KCCPA ज्युनियर",
    ageRange: "8–11 Years",
    ageRangeMr: "८–११ वर्षे",
    focus: "Foundation & Discovery",
    focusMr: "पायाभरणी आणि शोध",
    description: "Activity-style, simple picture/situation items focusing on basic aptitude, curiosity, strengths & behaviour."
  },
  {
    key: "explorer",
    name: "KCCPA Explorer",
    nameMr: "KCCPA एक्सप्लोरर",
    ageRange: "12–14 Years",
    ageRangeMr: "१२–१४ वर्षे",
    focus: "Self-awareness & Exploration",
    focusMr: "स्व-जाणीव आणि अन्वेषण",
    description: "Middle-school assessment for emerging aptitude, study habits, interests, and developing personality."
  },
  {
    key: "career",
    name: "KCCPA Career",
    nameMr: "KCCPA करिअर",
    ageRange: "15–17 Years",
    ageRangeMr: "१५–१७ वर्षे",
    focus: "Stream & Career Identification",
    focusMr: "शाखा आणि करिअर निवड",
    description: "Stream selection (Science/Commerce/Arts/Vocational), subject mapping, detailed aptitude, personality & values."
  },
  {
    key: "professional",
    name: "KCCPA Professional",
    nameMr: "KCCPA प्रोफेशनल",
    ageRange: "18–25 Years",
    ageRangeMr: "१८–२५ वर्षे",
    focus: "Career Selection & Development",
    focusMr: "करिअर निवड आणि विकास",
    description: "College-to-career mapping, professional aptitude, employability readiness, leadership & workplace values."
  },
  {
    key: "advanced",
    name: "KCCPA Advanced",
    nameMr: "KCCPA अ‍ॅडव्हान्स्ड",
    ageRange: "26+ Years",
    ageRangeMr: "२६+ वर्षे",
    focus: "Career Growth & Transition",
    focusMr: "करिअर प्रगती आणि बदल",
    description: "Adult career transition, leadership strengths, work satisfaction, resilience & strategic growth."
  }
];

const LIKERT_AGREE_OPTIONS = [
  { text: "Strongly Disagree", textMr: "पूर्णपणे असहमत", score: 1 },
  { text: "Disagree", textMr: "असहमत", score: 2 },
  { text: "Neutral", textMr: "तटस्थ", score: 3 },
  { text: "Agree", textMr: "सहमत", score: 4 },
  { text: "Strongly Agree", textMr: "पूर्णपणे सहमत", score: 5 }
];

const LIKERT_INTEREST_OPTIONS = [
  { text: "Strongly Dislike", textMr: "अजिबात आवडत नाही", score: 1 },
  { text: "Dislike", textMr: "आवडत नाही", score: 2 },
  { text: "Neutral", textMr: "तटस्थ", score: 3 },
  { text: "Like", textMr: "आवडते", score: 4 },
  { text: "Strongly Like", textMr: "खूप आवडते", score: 5 }
];

const LIKERT_FREQ_OPTIONS = [
  { text: "Never", textMr: "कधीच नाही", score: 1 },
  { text: "Rarely", textMr: "क्वचितच", score: 2 },
  { text: "Sometimes", textMr: "कधीकधी", score: 3 },
  { text: "Often", textMr: "अनेकदा", score: 4 },
  { text: "Always", textMr: "नेहमी", score: 5 }
];

const LIKERT_VALUE_OPTIONS = [
  { text: "Not Important", textMr: "महत्त्वाचे नाही", score: 1 },
  { text: "Slightly Important", textMr: "थोडे महत्त्वाचे", score: 2 },
  { text: "Moderately Important", textMr: "मध्यम महत्त्वाचे", score: 3 },
  { text: "Very Important", textMr: "खूप महत्त्वाचे", score: 4 },
  { text: "Essential", textMr: "अत्यंत आवश्यक", score: 5 }
];

const KCCPA_MODULES = [
  {
    moduleId: "aptitude",
    order: 1,
    title: "Aptitude Test",
    titleMr: "अभियोग्यता चाचणी (Aptitude)",
    subtitle: "8 Cognitive & Reasoning Subtests (Blueprint: 100 Qs)",
    subtitleMr: "८ बौद्धिक आणि तार्किक उपचाचण्या",
    description:
      "Measures Verbal, Numerical, Logical, Abstract, Spatial, Mechanical reasoning, Memory, and Attention with domain-wise scoring.",
    descriptionMr:
      "भाषिक, संख्यात्मक, तार्किक, अमूर्त, अवकाशीय, यांत्रिक तर्कशक्ती, स्मरणशक्ती आणि एकाग्रता यांचे मोजमाप करते.",
    icon: "fa-brain",
    color: "#0080B8",
    durationMinutes: 25,
    blueprintTotalQuestions: 100,
    questionFormat: "mcq",
    scoringMethod: "aptitude",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "verbal_reasoning", name: "Verbal Reasoning", nameMr: "भाषिक तर्क", blueprintCount: 15, strengthCategory: "Communication" },
      { key: "numerical_reasoning", name: "Numerical Reasoning", nameMr: "संख्यात्मक तर्क", blueprintCount: 15, strengthCategory: "Analytical" },
      { key: "logical_reasoning", name: "Logical Reasoning", nameMr: "तार्किक विचार", blueprintCount: 15, strengthCategory: "Analytical" },
      { key: "abstract_reasoning", name: "Abstract Reasoning", nameMr: "अमूर्त तर्क", blueprintCount: 15, strengthCategory: "Creative" },
      { key: "spatial_reasoning", name: "Spatial Reasoning", nameMr: "अवकाशीय कल्पना", blueprintCount: 15, strengthCategory: "Creative" },
      { key: "mechanical_reasoning", name: "Mechanical Reasoning", nameMr: "यांत्रिक तर्क", blueprintCount: 10, strengthCategory: "Practical" },
      { key: "memory", name: "Memory", nameMr: "स्मरणशक्ती", blueprintCount: 10, strengthCategory: "Academic" },
      { key: "attention", name: "Attention & Accuracy", nameMr: "एकाग्रता आणि अचूकता", blueprintCount: 5, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "interest",
    order: 2,
    title: "Career Interest Test (RIASEC)",
    titleMr: "करिअर आवड चाचणी (RIASEC)",
    subtitle: "Holland RIASEC 6-Domain Profiling (Blueprint: 60 Qs)",
    subtitleMr: "हॉलंड RIASEC ६-क्षेत्र आवड चाचणी",
    description:
      "Identifies your dominant interest code (Top-3 RIASEC letters, e.g., SIA, Investigative-Artistic-Social) across 6 career themes.",
    descriptionMr:
      "६ करिअर क्षेत्रांपैकी तुमचा मुख्य आवड कोड (उदा. SIA) ओळखते.",
    icon: "fa-compass",
    color: "#A54486",
    durationMinutes: 15,
    blueprintTotalQuestions: 60,
    questionFormat: "likert",
    scoringMethod: "riasec",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "realistic", name: "Realistic (Doers)", nameMr: "वास्तववादी / प्रात्यक्षिक (R)", blueprintCount: 10, strengthCategory: "Practical" },
      { key: "investigative", name: "Investigative (Thinkers)", nameMr: "संशोधनात्मक / विश्लेषक (I)", blueprintCount: 10, strengthCategory: "Analytical" },
      { key: "artistic", name: "Artistic (Creators)", nameMr: "कलात्मक / सर्जनशील (A)", blueprintCount: 10, strengthCategory: "Creative" },
      { key: "social", name: "Social (Helpers)", nameMr: "सामाजिक / मदतनीस (S)", blueprintCount: 10, strengthCategory: "Interpersonal" },
      { key: "enterprising", name: "Enterprising (Persuaders)", nameMr: "उद्योजकीय / नेतृत्वशील (E)", blueprintCount: 10, strengthCategory: "Leadership" },
      { key: "conventional", name: "Conventional (Organizers)", nameMr: "संघटनात्मक / नियोजनबद्ध (C)", blueprintCount: 10, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "personality",
    order: 3,
    title: "Personality Test (Big Five)",
    titleMr: "व्यक्तिमत्त्व चाचणी (Big Five)",
    subtitle: "5 Core Personality Traits (Blueprint: 60 Qs)",
    subtitleMr: "व्यक्तिमत्त्वाचे ५ प्रमुख पैलू",
    description:
      "Evaluates Openness, Conscientiousness, Extraversion, Agreeableness, and Emotional Stability to match work environments.",
    descriptionMr:
      "मोकळेपणा, कर्तव्यदक्षता, बहिर्मुखता, सहकार्यवृत्ती आणि भावनिक स्थिरता यांचे मूल्यांकन करते.",
    icon: "fa-masks-theater",
    color: "#70B008",
    durationMinutes: 15,
    blueprintTotalQuestions: 60,
    questionFormat: "likert",
    scoringMethod: "big_five",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "openness", name: "Openness to Experience", nameMr: "नवीन अनुभवांसाठी मोकळेपणा", blueprintCount: 12, strengthCategory: "Creative" },
      { key: "conscientiousness", name: "Conscientiousness", nameMr: "कर्तव्यदक्षता व शिस्त", blueprintCount: 12, strengthCategory: "Organisational" },
      { key: "extraversion", name: "Extraversion", nameMr: "बहिर्मुखता", blueprintCount: 12, strengthCategory: "Communication" },
      { key: "agreeableness", name: "Agreeableness", nameMr: "सहकार्य आणि सौहार्द", blueprintCount: 12, strengthCategory: "Interpersonal" },
      { key: "emotional_stability", name: "Emotional Stability", nameMr: "भावनिक स्थिरता", blueprintCount: 12, strengthCategory: "Leadership" }
    ]
  },
  {
    moduleId: "emotional",
    order: 4,
    title: "Emotional Competency Assessment",
    titleMr: "भावनिक क्षमता मूल्यांकन (EI)",
    subtitle: "Emotional Intelligence & Resilience (Blueprint: 40 Qs)",
    subtitleMr: "भावनिक बुद्धिमत्ता आणि लवचिकता",
    description:
      "Combines situational judgement and self-report items across awareness, regulation, empathy, motivation, and coping.",
    descriptionMr:
      "भावनिक जाणीव, नियंत्रण, सहानुभूती, प्रेरणा आणि तणाव व्यवस्थापन यांचे मोजमाप करते.",
    icon: "fa-heart-pulse",
    color: "#B83227",
    durationMinutes: 12,
    blueprintTotalQuestions: 40,
    questionFormat: "mixed",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "emotional_awareness", name: "Emotional Awareness", nameMr: "भावनिक जाणीव", blueprintCount: 8, strengthCategory: "Interpersonal" },
      { key: "emotional_regulation", name: "Emotional Regulation", nameMr: "भावनिक नियंत्रण", blueprintCount: 8, strengthCategory: "Leadership" },
      { key: "empathy", name: "Empathy", nameMr: "सहानुभूती", blueprintCount: 8, strengthCategory: "Interpersonal" },
      { key: "motivation", name: "Self-Motivation", nameMr: "स्व-प्रेरणा", blueprintCount: 8, strengthCategory: "Leadership" },
      { key: "resilience_coping", name: "Resilience & Coping", nameMr: "तणाव सहनशक्ती", blueprintCount: 8, strengthCategory: "Practical" }
    ]
  },
  {
    moduleId: "social",
    order: 5,
    title: "Social & Behavioural Assessment",
    titleMr: "सामाजिक आणि वर्तणूक चाचणी",
    subtitle: "Interpersonal & Leadership Skills (Blueprint: 30 Qs)",
    subtitleMr: "संवाद, संघकार्य आणि नेतृत्व कौशल्ये",
    description:
      "Evaluates Communication, Teamwork, Leadership, Decision-making, Adaptability, and Responsibility in real-life situations.",
    descriptionMr:
      "संवाद, सांघिक काम, नेतृत्व, निर्णयक्षमता, जुळवून घेणे आणि जबाबदारी यांचे मूल्यांकन करते.",
    icon: "fa-people-group",
    color: "#005E8A",
    durationMinutes: 10,
    blueprintTotalQuestions: 30,
    questionFormat: "mixed",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "communication", name: "Communication", nameMr: "संवाद कौशल्य", blueprintCount: 5, strengthCategory: "Communication" },
      { key: "teamwork", name: "Teamwork", nameMr: "सांघिक कार्य", blueprintCount: 5, strengthCategory: "Interpersonal" },
      { key: "leadership", name: "Leadership", nameMr: "नेतृत्व", blueprintCount: 5, strengthCategory: "Leadership" },
      { key: "decision_making", name: "Decision-Making", nameMr: "निर्णयक्षमता", blueprintCount: 5, strengthCategory: "Analytical" },
      { key: "adaptability", name: "Adaptability", nameMr: "परिस्थितीशी जुळवून घेणे", blueprintCount: 5, strengthCategory: "Practical" },
      { key: "responsibility", name: "Responsibility", nameMr: "जबाबदारीची जाणीव", blueprintCount: 5, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "values",
    order: 6,
    title: "Values & Motivation",
    titleMr: "मूल्ये आणि प्रेरणा चाचणी",
    subtitle: "Core Work & Life Priorities (Blueprint: 30 Qs)",
    subtitleMr: "कार्यमूल्ये आणि जीवन प्राधान्यक्रम",
    description:
      "Clarifies what drives long-term career satisfaction: Achievement, Independence, Finances, Security, Service, or Recognition.",
    descriptionMr:
      "दीर्घकालीन करिअर समाधानासाठी तुमचे प्राधान्यक्रम (यश, स्वातंत्र्य, सुरक्षितता, समाजसेवा इ.) तपासते.",
    icon: "fa-scale-balanced",
    color: "#7E2E64",
    durationMinutes: 10,
    blueprintTotalQuestions: 30,
    questionFormat: "likert",
    scoringMethod: "profile",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "achievement", name: "Achievement", nameMr: "यश आणि उत्कृष्टता", blueprintCount: 5, strengthCategory: "Leadership" },
      { key: "independence", name: "Independence", nameMr: "स्वातंत्र्य", blueprintCount: 5, strengthCategory: "Creative" },
      { key: "financial_priorities", name: "Financial Priorities", nameMr: "आर्थिक प्राधान्य", blueprintCount: 5, strengthCategory: "Practical" },
      { key: "security", name: "Job & Life Security", nameMr: "सुरक्षितता व स्थैर्य", blueprintCount: 5, strengthCategory: "Organisational" },
      { key: "social_contribution", name: "Social Contribution", nameMr: "सामाजिक योगदान", blueprintCount: 5, strengthCategory: "Interpersonal" },
      { key: "recognition_lifestyle", name: "Recognition & Lifestyle", nameMr: "ओळख आणि जीवनशैली", blueprintCount: 5, strengthCategory: "Communication" }
    ]
  },
  {
    moduleId: "academic",
    order: 7,
    title: "Academic & Learning Profile",
    titleMr: "शैक्षणिक आणि अध्ययन प्रोफाइल",
    subtitle: "Subject Readiness & Study Habits (Blueprint: 30 Qs)",
    subtitleMr: "विषय समज आणि अभ्यास सवयी",
    description:
      "Assesses Language proficiency, Numerical understanding, Scientific reasoning, General knowledge, Study habits & Learning strategies.",
    descriptionMr:
      "भाषिक कौशल्य, गणितीय समज, वैज्ञानिक दृष्टिकोन, सामान्य ज्ञान आणि अभ्यासाच्या सवयी तपासते.",
    icon: "fa-book-open-reader",
    color: "#4F8005",
    durationMinutes: 12,
    blueprintTotalQuestions: 30,
    questionFormat: "mixed",
    scoringMethod: "profile",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "language_proficiency", name: "Language Proficiency", nameMr: "भाषिक प्राविण्य", blueprintCount: 5, strengthCategory: "Communication" },
      { key: "numerical_understanding", name: "Numerical Understanding", nameMr: "संख्यात्मक समज", blueprintCount: 5, strengthCategory: "Analytical" },
      { key: "scientific_reasoning", name: "Scientific Reasoning", nameMr: "वैज्ञानिक तर्क", blueprintCount: 5, strengthCategory: "Academic" },
      { key: "general_knowledge", name: "General Knowledge Application", nameMr: "सामान्य ज्ञान उपयोजन", blueprintCount: 5, strengthCategory: "Academic" },
      { key: "study_habits", name: "Study Habits", nameMr: "अभ्यासाच्या सवयी", blueprintCount: 5, strengthCategory: "Organisational" },
      { key: "learning_strategies", name: "Learning Strategies", nameMr: "शिकण्याच्या पद्धती", blueprintCount: 5, strengthCategory: "Academic" }
    ]
  },
  {
    moduleId: "readiness",
    order: 8,
    title: "Career Readiness & Opportunities",
    titleMr: "करिअर सज्जता आणि संधी",
    subtitle: "Planning, Goals & Employability (Blueprint: 30 Qs)",
    subtitleMr: "नियोजन, ध्येयनिश्चिती आणि संधींची जाणीव",
    description:
      "Evaluates Career awareness, Exploration, Goal setting, Decision-making, Planning, and Opportunity awareness.",
    descriptionMr:
      "करिअर जागरूकता, शोध, ध्येयनिश्चिती, निर्णयक्षमता, नियोजन आणि नवीन संधींची जाणीव यांचे मोजमाप करते.",
    icon: "fa-rocket",
    color: "#D35400",
    durationMinutes: 10,
    blueprintTotalQuestions: 30,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "career_awareness", name: "Career Awareness", nameMr: "करिअर जागरूकता", blueprintCount: 5, strengthCategory: "Academic" },
      { key: "career_exploration", name: "Career Exploration", nameMr: "करिअर शोध", blueprintCount: 5, strengthCategory: "Creative" },
      { key: "goal_setting", name: "Goal Setting", nameMr: "ध्येय निश्चिती", blueprintCount: 5, strengthCategory: "Leadership" },
      { key: "career_decision_making", name: "Decision-Making", nameMr: "करिअर निर्णयक्षमता", blueprintCount: 5, strengthCategory: "Analytical" },
      { key: "planning", name: "Planning", nameMr: "नियोजन कौशल्य", blueprintCount: 5, strengthCategory: "Organisational" },
      { key: "opportunity_awareness", name: "Opportunity Awareness", nameMr: "संधींची जाणीव", blueprintCount: 5, strengthCategory: "Practical" }
    ]
  }
];

// Age-specific context prefixes/adaptations for non-MCQ attitude items so all 5 editions have genuinely tailored wording
const EDITION_STYLE = {
  junior: { enPrefix: "In school or play, ", mrPrefix: "शाळेत किंवा खेळताना, ", label: "Junior (8–11)" },
  explorer: { enPrefix: "In middle school & activities, ", mrPrefix: "शाळा आणि छंदांमध्ये, ", label: "Explorer (12–14)" },
  career: { enPrefix: "While choosing subjects & streams, ", mrPrefix: "विषय आणि शाखा निवडताना, ", label: "Career (15–17)" },
  professional: { enPrefix: "In college, projects or early work, ", mrPrefix: "कॉलेज किंवा सुरुवातीच्या कामात, ", label: "Professional (18–25)" },
  advanced: { enPrefix: "In your career and workplace life, ", mrPrefix: "तुमच्या करिअर आणि कामाच्या जीवनात, ", label: "Advanced (26+)" }
};

function buildSampleQuestions() {
  const questions = [];

  // 1. APTITUDE (8 subtests × 5 editions = 40 objective MCQ questions with verified answers)
  const aptitudeBank = {
    verbal_reasoning: {
      junior: {
        prompt: "BOOK is to READ as FORK is to ____?",
        promptMr: "पुस्तक : वाचणे तर काटा (Fork) : ____?",
        options: [
          { text: "Eat", textMr: "खाणे" },
          { text: "Sleep", textMr: "झोपणे" },
          { text: "Drive", textMr: "चालवणे" },
          { text: "Swim", textMr: "पोहणे" }
        ],
        correctOptionIndex: 0,
        explanation: "A book is used to read; a fork is used to eat."
      },
      explorer: {
        prompt: "Choose the word that is OPPOSITE in meaning to 'GENEROUS':",
        promptMr: "'उदार' (Generous) या शब्दाचा विरुद्धार्थी शब्द निवडा:",
        options: [
          { text: "Kind", textMr: "दयाळू" },
          { text: "Selfish", textMr: "स्वार्थी" },
          { text: "Brave", textMr: "शूर" },
          { text: "Cheerful", textMr: "आनंदी" }
        ],
        correctOptionIndex: 1,
        explanation: "Selfish is the antonym of generous."
      },
      career: {
        prompt: "HYPOTHESIS is to EXPERIMENT as BLUEPRINT is to ____?",
        promptMr: "गृहीतक (Hypothesis) : प्रयोग तर आराखडा (Blueprint) : ____?",
        options: [
          { text: "Construction", textMr: "बांधकाम" },
          { text: "Conclusion", textMr: "निष्कर्ष" },
          { text: "Eraser", textMr: "खोडरबर" },
          { text: "Decoration", textMr: "सजावट" }
        ],
        correctOptionIndex: 0,
        explanation: "A hypothesis guides an experiment just as a blueprint guides construction."
      },
      professional: {
        prompt: "Which word best completes the sentence: 'Her argument was ____, supported by clear clinical evidence.'",
        promptMr: "योग्य शब्द निवडा: 'तिचा युक्तिवाद पुराव्यांवर आधारित आणि अत्यंत ____ होता.'",
        options: [
          { text: "Vague", textMr: "अस्पष्ट" },
          { text: "Cogent", textMr: "प्रभावी व तर्कशुद्ध" },
          { text: "Hasty", textMr: "घाईघाईचा" },
          { text: "Trivial", textMr: "किरकोळ" }
        ],
        correctOptionIndex: 1,
        explanation: "Cogent means clear, logical, and convincing."
      },
      advanced: {
        prompt: "MITIGATE is to SEVERITY as ____ is to COMPLEXITY:",
        promptMr: "तीव्रता कमी करणे (Mitigate) : तीव्रता तर ____ : गुंतागुंत:",
        options: [
          { text: "Complicate", textMr: "गुंतागुंत वाढवणे" },
          { text: "Simplify", textMr: "सोपे करणे" },
          { text: "Magnify", textMr: "मोठे करणे" },
          { text: "Ignore", textMr: "दुर्लक्ष करणे" }
        ],
        correctOptionIndex: 1,
        explanation: "Mitigate reduces severity; simplify reduces complexity."
      }
    },
    numerical_reasoning: {
      junior: {
        prompt: "What comes next in the number series: 4, 8, 12, 16, ____?",
        promptMr: "पुढील संख्या मालिकेत कोणती संख्या येईल: 4, 8, 12, 16, ____?",
        options: [
          { text: "18", textMr: "18" },
          { text: "20", textMr: "20" },
          { text: "22", textMr: "22" },
          { text: "24", textMr: "24" }
        ],
        correctOptionIndex: 1,
        explanation: "Add 4 each step: 16 + 4 = 20."
      },
      explorer: {
        prompt: "Find the missing number: 3, 6, 12, 24, ____?",
        promptMr: "रिकाम्या जागी योग्य संख्या लिहा: 3, 6, 12, 24, ____?",
        options: [
          { text: "36", textMr: "36" },
          { text: "42", textMr: "42" },
          { text: "48", textMr: "48" },
          { text: "30", textMr: "30" }
        ],
        correctOptionIndex: 2,
        explanation: "Each number doubles: 24 × 2 = 48."
      },
      career: {
        prompt: "If a student scores 420 out of 500 marks, what is the percentage?",
        promptMr: "जर एका विद्यार्थ्याला ५०० पैकी ४२० गुण मिळाले, तर टक्केवारी किती?",
        options: [
          { text: "80%", textMr: "80%" },
          { text: "82%", textMr: "82%" },
          { text: "84%", textMr: "84%" },
          { text: "86%", textMr: "86%" }
        ],
        correctOptionIndex: 2,
        explanation: "(420 / 500) × 100 = 84%."
      },
      professional: {
        prompt: "A project budget of ₹40,000 increases by 15% and then decreases by 10%. What is the final budget?",
        promptMr: "₹40,000 चे बजेट 15% वाढवून नंतर 10% कमी केल्यास अंतिम रक्कम किती होईल?",
        options: [
          { text: "₹41,400", textMr: "₹41,400" },
          { text: "₹42,000", textMr: "₹42,000" },
          { text: "₹40,500", textMr: "₹40,500" },
          { text: "₹41,000", textMr: "₹41,000" }
        ],
        correctOptionIndex: 0,
        explanation: "40000 × 1.15 = 46000; 46000 × 0.90 = 41400."
      },
      advanced: {
        prompt: "Monthly revenue grew from ₹2,50,000 to ₹3,12,500. What is the percentage growth?",
        promptMr: "मासिक उत्पन्न ₹2,50,000 वरून ₹3,12,500 झाले. ही वाढ किती टक्के आहे?",
        options: [
          { text: "20%", textMr: "20%" },
          { text: "25%", textMr: "25%" },
          { text: "30%", textMr: "30%" },
          { text: "22.5%", textMr: "22.5%" }
        ],
        correctOptionIndex: 1,
        explanation: "Increase is 62,500; (62,500 / 2,50,000) × 100 = 25%."
      }
    },
    logical_reasoning: {
      junior: {
        prompt: "All apples are fruits. A mango is also a fruit. Which statement is definitely true?",
        promptMr: "सर्व सफरचंद फळे आहेत. आंबा सुद्धा एक फळ आहे. यावरून कोणते विधान नक्की खरे आहे?",
        options: [
          { text: "All fruits are apples", textMr: "सर्व फळे सफरचंद आहेत" },
          { text: "Both apples and mangoes are fruits", textMr: "सफरचंद आणि आंबा दोन्ही फळे आहेत" },
          { text: "Mangoes are apples", textMr: "आंबे म्हणजेच सफरचंद" },
          { text: "Apples are vegetables", textMr: "सफरचंद भाजी आहे" }
        ],
        correctOptionIndex: 1
      },
      explorer: {
        prompt: "Aarav is taller than Kabir. Kabir is taller than Rohan. Who is the shortest?",
        promptMr: "आरव कबीरपेक्षा उंच आहे. कबीर रोहनपेक्षा उंच आहे. सर्वात ठेंगणा कोण?",
        options: [
          { text: "Aarav", textMr: "आरव" },
          { text: "Kabir", textMr: "कबीर" },
          { text: "Rohan", textMr: "रोहन" },
          { text: "Cannot say", textMr: "सांगता येत नाही" }
        ],
        correctOptionIndex: 2
      },
      career: {
        prompt: "If 'Every lab test requires calibration' and 'Test X is a lab test', what follows logically?",
        promptMr: "जर 'प्रत्येक लॅब चाचणीला कॅलिब्रेशन लागते' आणि 'चाचणी X ही लॅब चाचणी आहे', तर निष्कर्ष काय?",
        options: [
          { text: "Test X requires calibration", textMr: "चाचणी X ला कॅलिब्रेशन लागते" },
          { text: "Only Test X needs calibration", textMr: "फक्त चाचणी X ला कॅलिब्रेशन लागते" },
          { text: "Calibration is optional", textMr: "कॅलिब्रेशन ऐच्छिक आहे" },
          { text: "Test X cannot be run", textMr: "चाचणी X करता येणार नाही" }
        ],
        correctOptionIndex: 0
      },
      professional: {
        prompt: "If all Data Analysts know SQL, and some SQL users work in Healthcare, which MUST be true?",
        promptMr: "सर्व Data Analysts ला SQL येते, आणि काही SQL वापरणारे Healthcare मध्ये काम करतात. कोणते विधान नक्की खरे आहे?",
        options: [
          { text: "All Data Analysts work in Healthcare", textMr: "सर्व Data Analysts Healthcare मध्ये काम करतात" },
          { text: "Every Data Analyst has SQL skill", textMr: "प्रत्येक Data Analyst कडे SQL कौशल्य आहे" },
          { text: "No Healthcare worker knows SQL", textMr: "कोणत्याही Healthcare कर्मचाऱ्याला SQL येत नाही" },
          { text: "Healthcare only hires analysts", textMr: "Healthcare फक्त analysts ची भरती करते" }
        ],
        correctOptionIndex: 1
      },
      advanced: {
        prompt: "Statement: Remote teams cut office rent by 40%, provided communication tools are standardized. If tools are NOT standardized:",
        promptMr: "विधान: संवादाची साधने प्रमाणित असल्यास रिमोट टीममुळे ऑफिस भाडे 40% वाचते. जर साधने प्रमाणित नसतील तर:",
        options: [
          { text: "40% savings are still guaranteed", textMr: "40% बचत तरीही निश्चित आहे" },
          { text: "The stated condition for 40% savings is not met", textMr: "40% बचतीची अट पूर्ण होत नाही" },
          { text: "Office rent doubles", textMr: "ऑफिस भाडे दुप्पट होते" },
          { text: "Teams must quit", textMr: "टीमने काम सोडावे" }
        ],
        correctOptionIndex: 1
      }
    },
    abstract_reasoning: {
      junior: {
        prompt: "Pattern: ▲, ●, ▲, ●, ▲, ____. Which shape comes next?",
        promptMr: "आकृती क्रम: ▲, ●, ▲, ●, ▲, ____. पुढे कोणती आकृती येईल?",
        options: [
          { text: "▲ Triangle", textMr: "▲ त्रिकोण" },
          { text: "● Circle", textMr: "● वर्तुळ" },
          { text: "■ Square", textMr: "■ चौरस" },
          { text: "★ Star", textMr: "★ तारा" }
        ],
        correctOptionIndex: 1
      },
      explorer: {
        prompt: "Pattern: 1 line, 3 lines (Triangle), 4 lines (Square), 5 lines (Pentagon) — which shape has 6 lines next?",
        promptMr: "क्रम: 3 रेषा (त्रिकोण), 4 रेषा (चौरस), 5 रेषा (पंचकोन) — पुढे 6 रेषांची आकृती कोणती?",
        options: [
          { text: "Hexagon", textMr: "षटकोन (Hexagon)" },
          { text: "Octagon", textMr: "अष्टकोन" },
          { text: "Circle", textMr: "वर्तुळ" },
          { text: "Triangle", textMr: "त्रिकोण" }
        ],
        correctOptionIndex: 0
      },
      career: {
        prompt: "Letter-shape code: A1, C3, F6, J10, ____. What comes next?",
        promptMr: "अक्षर-संख्या क्रम: A1, C3, F6, J10, ____. पुढे काय येईल?",
        options: [
          { text: "N14", textMr: "N14" },
          { text: "O15", textMr: "O15" },
          { text: "M13", textMr: "M13" },
          { text: "P16", textMr: "P16" }
        ],
        correctOptionIndex: 1,
        explanation: "Positions increase by +2, +3, +4, +5 -> 10 + 5 = 15 (O)."
      },
      professional: {
        prompt: "Matrix rule: Row 1 has (2 dots, 4 dots, 6 dots). Row 2 has (3, 6, 9). Row 3 has (5, 10, ?).",
        promptMr: "मॅट्रिक्स नियम: ओळ 1 (2, 4, 6), ओळ 2 (3, 6, 9), ओळ 3 (5, 10, ?).",
        options: [
          { text: "12", textMr: "12" },
          { text: "15", textMr: "15" },
          { text: "20", textMr: "20" },
          { text: "14", textMr: "14" }
        ],
        correctOptionIndex: 1
      },
      advanced: {
        prompt: "Sequence of rotations: ↑ (0°), → (90° CW), ↓ (180° CW), ← (270° CW), next 90° CW is:",
        promptMr: "घड्याळाच्या दिशेने फिरणारा क्रम: ↑, →, ↓, ←, पुढील 90° दिशा कोणती?",
        options: [
          { text: "↑ Up", textMr: "↑ वर" },
          { text: "→ Right", textMr: "→ उजवीकडे" },
          { text: "↓ Down", textMr: "↓ खाली" },
          { text: "↖ Up-Left", textMr: "↖ वर-डावीकडे" }
        ],
        correctOptionIndex: 0
      }
    },
    spatial_reasoning: {
      junior: {
        prompt: "If you fold a square paper exactly in half once, how many equal parts do you get?",
        promptMr: "एक चौरस कागद मधोमध एकदा दुमडल्यास त्याचे किती समान भाग होतील?",
        options: [
          { text: "2", textMr: "2" },
          { text: "3", textMr: "3" },
          { text: "4", textMr: "4" },
          { text: "6", textMr: "6" }
        ],
        correctOptionIndex: 0
      },
      explorer: {
        prompt: "A standard dice has 6 faces. How many edges does a cube have?",
        promptMr: "एका घनाला (Cube) एकूण किती कडा (Edges) असतात?",
        options: [
          { text: "6", textMr: "6" },
          { text: "8", textMr: "8" },
          { text: "12", textMr: "12" },
          { text: "10", textMr: "10" }
        ],
        correctOptionIndex: 2
      },
      career: {
        prompt: "You face North, turn 90° clockwise, then 180° anticlockwise. Which direction are you facing now?",
        promptMr: "तुम्ही उत्तरेकडे तोंड करून आहात, 90° उजवीकडे वळलात आणि नंतर 180° उलट दिशेने वळलात. आता तुमचे तोंड कोणत्या दिशेला आहे?",
        options: [
          { text: "East", textMr: "पूर्व" },
          { text: "West", textMr: "पश्चिम" },
          { text: "South", textMr: "दक्षिण" },
          { text: "North", textMr: "उत्तर" }
        ],
        correctOptionIndex: 1
      },
      professional: {
        prompt: "A 3×3×3 painted cube is cut into 27 unit cubes. How many small cubes have ZERO painted faces?",
        promptMr: "3×3×3 रंगवलेल्या मोठ्या घनाचे 27 छोटे घन केले. त्यापैकी किती घनांना एकही रंग लागलेला नसेल?",
        options: [
          { text: "0", textMr: "0" },
          { text: "1", textMr: "1" },
          { text: "6", textMr: "6" },
          { text: "8", textMr: "8" }
        ],
        correctOptionIndex: 1
      },
      advanced: {
        prompt: "In mirror reflection across a vertical line, how does the letter 'b' appear?",
        promptMr: "उभ्या आरशात 'b' हे अक्षर कसे दिसेल?",
        options: [
          { text: "d", textMr: "d" },
          { text: "p", textMr: "p" },
          { text: "q", textMr: "q" },
          { text: "b", textMr: "b" }
        ],
        correctOptionIndex: 0
      }
    },
    mechanical_reasoning: {
      junior: {
        prompt: "On a see-saw, if a heavier friend sits near the middle and you sit far at the end, it helps balance because of:",
        promptMr: "सी-सॉवर जड मित्र मध्यभागी आणि तुम्ही टोकाला बसल्यास समतोल साधला जातो कारण:",
        options: [
          { text: "Leverage / Distance from center", textMr: "तराजूचे अंतर (Leverage)" },
          { text: "Color of the see-saw", textMr: "रंगामुळे" },
          { text: "Wind speed", textMr: "वाऱ्यामुळे" },
          { text: "Gravity stops", textMr: "गुरुत्वाकर्षण थांबते" }
        ],
        correctOptionIndex: 0
      },
      explorer: {
        prompt: "Which simple machine is used in a bicycle wheel & pedal chain to transfer motion?",
        promptMr: "सायकलच्या पेडल आणि चाकामध्ये गती पोहोचवण्यासाठी कशाचा वापर होतो?",
        options: [
          { text: "Gears & Chain drive", textMr: "गियर्स आणि चेन ड्राईव्ह" },
          { text: "Magnet", textMr: "चुंबक" },
          { text: "Spring only", textMr: "फक्त स्प्रिंग" },
          { text: "Pendulum", textMr: "लोलक" }
        ],
        correctOptionIndex: 0
      },
      career: {
        prompt: "Gear A has 20 teeth and drives Gear B with 40 teeth. If Gear A makes 2 full turns, how many turns does Gear B make?",
        promptMr: "गियर A ला 20 दात आहेत आणि तो 40 दात असलेल्या गियर B ला फिरवतो. A चे 2 फेरे झाल्यास B चे किती फेरे होतील?",
        options: [
          { text: "1 turn", textMr: "1 फेरा" },
          { text: "2 turns", textMr: "2 फेरे" },
          { text: "4 turns", textMr: "4 फेरे" },
          { text: "0.5 turn", textMr: "अर्धा फेरा" }
        ],
        correctOptionIndex: 0
      },
      professional: {
        prompt: "Why does a sharp knife cut better than a blunt knife with the same applied force?",
        promptMr: "समान बल लावूनही धारदार सुरी बोथट सुरीपेक्षा चांगले का कापते?",
        options: [
          { text: "Smaller contact area creates higher pressure", textMr: "कमी क्षेत्रफळामुळे दाब जास्त निर्माण होतो" },
          { text: "Sharp knives weigh more", textMr: "धारदार सुरी जड असते" },
          { text: "Friction becomes zero", textMr: "घर्षण शून्य होते" },
          { text: "Blade temperature rises", textMr: "पात्याचे तापमान वाढते" }
        ],
        correctOptionIndex: 0
      },
      advanced: {
        prompt: "To lift a 100 kg load easily using a fixed + movable pulley system (2 supporting ropes), ideal effort force is about:",
        promptMr: "दोन आधार असलेल्या पुली प्रणालीने 100 kg वजन उचलण्यासाठी अंदाजे किती प्रयत्न (effort) लागतो?",
        options: [
          { text: "50 kg equivalent", textMr: "50 kg समतुल्य" },
          { text: "100 kg equivalent", textMr: "100 kg समतुल्य" },
          { text: "200 kg equivalent", textMr: "200 kg समतुल्य" },
          { text: "10 kg equivalent", textMr: "10 kg समतुल्य" }
        ],
        correctOptionIndex: 0
      }
    },
    memory: {
      junior: {
        prompt: "Read & recall without writing: 'Blue bird, 7 stars, Green tree.' What number was with stars?",
        promptMr: "वाचा आणि आठवा: 'निळा पक्षी, 7 तारे, हिरवे झाड.' ताऱ्यांसोबत कोणती संख्या होती?",
        options: [
          { text: "5", textMr: "5" },
          { text: "7", textMr: "7" },
          { text: "9", textMr: "9" },
          { text: "3", textMr: "3" }
        ],
        correctOptionIndex: 1
      },
      explorer: {
        prompt: "Recall the sequence: 'River - Mountain - Cloud - Sun'. Which item was 3rd?",
        promptMr: "क्रम आठवा: 'नदी - पर्वत - ढग - सूर्य'. तिसऱ्या क्रमांकावर काय होते?",
        options: [
          { text: "River", textMr: "नदी" },
          { text: "Mountain", textMr: "पर्वत" },
          { text: "Cloud", textMr: "ढग" },
          { text: "Sun", textMr: "सूर्य" }
        ],
        correctOptionIndex: 2
      },
      career: {
        prompt: "Paired association: 'Code R4 = Chemistry, Code B9 = Biology, Code M2 = Maths'. Which code is Biology?",
        promptMr: "जोडी आठवा: 'R4 = रसायनशास्त्र, B9 = जीवशास्त्र, M2 = गणित'. जीवशास्त्राचा कोड कोणता?",
        options: [
          { text: "R4", textMr: "R4" },
          { text: "B9", textMr: "B9" },
          { text: "M2", textMr: "M2" },
          { text: "B4", textMr: "B4" }
        ],
        correctOptionIndex: 1
      },
      professional: {
        prompt: "Recall the clinic file tag: 'Case-408-West-Priority'. Which region tag was included?",
        promptMr: "फाइल टॅग आठवा: 'Case-408-West-Priority'. यात कोणती दिशा होती?",
        options: [
          { text: "East", textMr: "East" },
          { text: "West", textMr: "West" },
          { text: "North", textMr: "North" },
          { text: "South", textMr: "South" }
        ],
        correctOptionIndex: 1
      },
      advanced: {
        prompt: "Recall the meeting schedule: '9:30 Ops, 11:00 Client, 14:15 Review'. When is the Client slot?",
        promptMr: "वेळापत्रक आठवा: '9:30 Ops, 11:00 Client, 14:15 Review'. Client मीटिंग कधी आहे?",
        options: [
          { text: "9:30", textMr: "9:30" },
          { text: "11:00", textMr: "11:00" },
          { text: "14:15", textMr: "14:15" },
          { text: "15:00", textMr: "15:00" }
        ],
        correctOptionIndex: 1
      }
    },
    attention: {
      junior: {
        prompt: "Count how many times the letter 'A' appears in: B A N A N A S",
        promptMr: "B A N A N A S या शब्दात 'A' हे अक्षर किती वेळा आले आहे?",
        options: [
          { text: "2", textMr: "2" },
          { text: "3", textMr: "3" },
          { text: "4", textMr: "4" },
          { text: "1", textMr: "1" }
        ],
        correctOptionIndex: 1
      },
      explorer: {
        prompt: "Which pair is IDENTICAL?",
        promptMr: "कोणती जोडी अगदी सारखी (Identical) आहे?",
        options: [
          { text: "78492 — 78429", textMr: "78492 — 78429" },
          { text: "51903 — 51903", textMr: "51903 — 51903" },
          { text: "64018 — 64108", textMr: "64018 — 64108" },
          { text: "33912 — 33921", textMr: "33912 — 33921" }
        ],
        correctOptionIndex: 1
      },
      career: {
        prompt: "Spot the exact match for code 'KCCPA-2026-B8':",
        promptMr: "'KCCPA-2026-B8' या कोडशी तंतोतंत जुळणारा पर्याय निवडा:",
        options: [
          { text: "KCCPA-2026-8B", textMr: "KCCPA-2026-8B" },
          { text: "KCCPA-2026-B8", textMr: "KCCPA-2026-B8" },
          { text: "KCPPA-2026-B8", textMr: "KCPPA-2026-B8" },
          { text: "KCCPA-2025-B8", textMr: "KCCPA-2025-B8" }
        ],
        correctOptionIndex: 1
      },
      professional: {
        prompt: "In the string '884-AX9-772-AX8-884-AX9', how many times does 'AX9' appear?",
        promptMr: "'884-AX9-772-AX8-884-AX9' मध्ये 'AX9' किती वेळा आले आहे?",
        options: [
          { text: "1", textMr: "1" },
          { text: "2", textMr: "2" },
          { text: "3", textMr: "3" },
          { text: "4", textMr: "4" }
        ],
        correctOptionIndex: 1
      },
      advanced: {
        prompt: "Verify invoice code 'INV-9045-AKL'. Which option has NO typo?",
        promptMr: "'INV-9045-AKL' या इनव्हॉइस कोडची अचूक प्रत निवडा:",
        options: [
          { text: "INV-9054-AKL", textMr: "INV-9054-AKL" },
          { text: "INV-9045-ALK", textMr: "INV-9045-ALK" },
          { text: "INV-9045-AKL", textMr: "INV-9045-AKL" },
          { text: "INV-9405-AKL", textMr: "INV-9405-AKL" }
        ],
        correctOptionIndex: 2
      }
    }
  };

  let orderCounter = 1;
  for (const [subtestKey, editionsObj] of Object.entries(aptitudeBank)) {
    for (const [edition, q] of Object.entries(editionsObj)) {
      questions.push({
        moduleId: "aptitude",
        edition,
        subtestKey,
        questionType: "mcq",
        prompt: q.prompt,
        promptMr: q.promptMr,
        options: q.options.map((opt, idx) => ({
          ...opt,
          score: idx === q.correctOptionIndex ? 1 : 0
        })),
        correctOptionIndex: q.correctOptionIndex,
        reverseScored: false,
        maxScore: 1,
        explanation: q.explanation || "",
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 2. CAREER INTEREST (RIASEC) — 6 subtests × 5 editions = 30 questions
  const riasecTemplates = {
    realistic: {
      en: "building, repairing, or working hands-on with tools, machines, or nature.",
      mr: "हाताने वस्तू तयार करणे, दुरुस्त करणे, यंत्रे किंवा निसर्गासोबत काम करणे आवडते."
    },
    investigative: {
      en: "investigating science puzzles, analyzing data, and discovering how things work.",
      mr: "वैज्ञानिक कोडी सोडवणे, माहितीचे विश्लेषण करणे आणि गोष्टी कशा चालतात हे शोधणे आवडते."
    },
    artistic: {
      en: "expressing ideas through art, design, writing, music, or creative storytelling.",
      mr: "कला, डिझाइन, लेखन, संगीत किंवा सर्जनशील पद्धतीने विचार मांडणे आवडते."
    },
    social: {
      en: "helping, teaching, counselling, or supporting people with their challenges.",
      mr: "लोकांना मदत करणे, शिकवणे, समुपदेशन करणे किंवा इतरांना आधार देणे आवडते."
    },
    enterprising: {
      en: "leading teams, persuading people, pitching ideas, or organizing ventures.",
      mr: "टीमचे नेतृत्व करणे, नवीन उपक्रम सुरू करणे किंवा इतरांना प्रेरित करणे आवडते."
    },
    conventional: {
      en: "organizing records, following structured plans, checking details, and managing data.",
      mr: "नोंदी व्यवस्थित ठेवणे, नियोजनबद्ध काम करणे आणि तपशील तपासणे आवडते."
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(riasecTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "interest",
        edition,
        subtestKey,
        questionType: "likert",
        prompt: `${style.enPrefix}I enjoy ${tpl.en}`,
        promptMr: `${style.mrPrefix}मला ${tpl.mr}`,
        options: LIKERT_INTEREST_OPTIONS,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: 5,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 3. PERSONALITY (BIG FIVE) — 5 subtests × 5 editions = 25 questions
  const bigFiveTemplates = {
    openness: {
      en: "I am curious about new ideas, creative methods, and unfamiliar topics.",
      mr: "मला नवीन कल्पना, सर्जनशील पद्धती आणि नवीन विषय जाणून घेण्याची उत्सुकता असते."
    },
    conscientiousness: {
      en: "I finish my tasks carefully on time and keep my commitments organized.",
      mr: "मी दिलेली कामे वेळेवर, काळजीपूर्वक आणि नियोजनबद्ध पूर्ण करतो/करते."
    },
    extraversion: {
      en: "I feel energized when interacting with groups and sharing thoughts openly.",
      mr: "समूहात मिसळताना आणि मोकळेपणाने संवाद साधताना मला उत्साह वाटतो."
    },
    agreeableness: {
      en: "I stay patient, cooperative, and considerate even when others disagree.",
      mr: "इतरांचे मत वेगळे असले तरी मी संयमी, सहकार्यशील आणि समजूतदार राहतो/राहते."
    },
    emotional_stability: {
      en: "I remain calm and balanced under pressure or unexpected setbacks.",
      mr: "दबावाखाली किंवा अनपेक्षित अडचणी आल्यास मी शांत आणि संतुलित राहतो/राहते."
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(bigFiveTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "personality",
        edition,
        subtestKey,
        questionType: "likert",
        prompt: `${style.enPrefix}${tpl.en}`,
        promptMr: `${style.mrPrefix}${tpl.mr}`,
        options: LIKERT_AGREE_OPTIONS,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: 5,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 4. EMOTIONAL COMPETENCY — 5 subtests × 5 editions = 25 questions (mix of SJT + Likert)
  const emotionalTemplates = {
    emotional_awareness: {
      type: "likert",
      en: "I can quickly recognize what emotion I am feeling and why it came up.",
      mr: "मला आत्ता कोणती भावना वाटते आहे आणि ती का आली हे मला पटकन समजते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    emotional_regulation: {
      type: "sjt",
      en: "When sudden frustration or criticism hits, what is your most natural response?",
      mr: "अचानक राग आला किंवा कोणी टीका केली, तर तुमची स्वाभाविक प्रतिक्रिया काय असते?",
      options: [
        { text: "Pause, breathe deeply, and respond constructively", textMr: "थांबून श्वास घेणे आणि शांतपणे सकारात्मक उत्तर देणे", score: 4 },
        { text: "Stay quiet temporarily until emotions settle", textMr: "भावना शांत होईपर्यंत थोडा वेळ गप्प राहणे", score: 3 },
        { text: "Feel upset for hours and withdraw", textMr: "तासन्‌तास नाराज राहणे आणि बोलणे टाळणे", score: 2 },
        { text: "React impulsively on the spot", textMr: "लगेच रागाने प्रतिक्रिया देणे", score: 1 }
      ],
      maxScore: 4
    },
    empathy: {
      type: "likert",
      en: "I notice when someone around me is silently stressed or upset and try to understand their view.",
      mr: "माझ्या आजूबाजूला कोणी तणावात किंवा दुःखी असेल तर मला ते जाणवते आणि मी त्यांची बाजू समजून घेतो/घेते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    motivation: {
      type: "likert",
      en: "Even when a task gets difficult, I keep pushing myself toward my goal without giving up easily.",
      mr: "काम कठीण वाटले तरी मी हार न मानता ध्येयाकडे प्रयत्न करत राहतो/राहते.",
      options: LIKERT_AGREE_OPTIONS,
      maxScore: 5
    },
    resilience_coping: {
      type: "sjt",
      en: "After facing a disappointing result or setback, how do you handle it?",
      mr: "एखाद्या अपयशामुळे किंवा अपेक्षित यश न मिळाल्यास तुम्ही परिस्थिती कशी हाताळता?",
      options: [
        { text: "Review what happened, learn from it, and plan the next step", textMr: "चुकांमधून शिकून पुढची योजना आखणे", score: 4 },
        { text: "Talk to a mentor/family member for perspective", textMr: "मार्गदर्शक किंवा कुटुंबाशी बोलून सल्ला घेणे", score: 3 },
        { text: "Ignore it and avoid similar challenges", textMr: "दुर्लक्ष करून तसे आव्हान टाळणे", score: 2 },
        { text: "Blame myself harshly and lose confidence", textMr: "स्वतःला दोष देत आत्मविश्वास गमावणे", score: 1 }
      ],
      maxScore: 4
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(emotionalTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "emotional",
        edition,
        subtestKey,
        questionType: tpl.type,
        prompt: `${style.enPrefix}${tpl.en}`,
        promptMr: `${style.mrPrefix}${tpl.mr}`,
        options: tpl.options,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: tpl.maxScore,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 5. SOCIAL & BEHAVIOURAL — 6 subtests × 5 editions = 30 questions
  const socialTemplates = {
    communication: {
      type: "likert",
      en: "I express my thoughts clearly and listen attentively when others are speaking.",
      mr: "मी माझे विचार स्पष्टपणे मांडतो/मांडते आणि इतरांचे बोलणे लक्षपूर्वक ऐकतो/ऐकते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    teamwork: {
      type: "sjt",
      en: "A teammate falls behind on their part before a deadline. What do you do?",
      mr: "डेडलाइनपूर्वी टीममधील एक सदस्य कामात मागे पडला आहे. तुम्ही काय कराल?",
      options: [
        { text: "Check what help they need and coordinate tasks together", textMr: "त्यांना काय मदत हवी आहे ते पाहून एकत्र काम पूर्ण करणे", score: 4 },
        { text: "Finish only my part and inform the supervisor", textMr: "फक्त माझे काम करून वरिष्ठांना सांगणे", score: 3 },
        { text: "Complain about them to others", textMr: "इतरांकडे त्यांची तक्रार करणे", score: 1 },
        { text: "Wait silently and hope it resolves", textMr: "काहीही न करता शांत बसून राहणे", score: 2 }
      ],
      maxScore: 4
    },
    leadership: {
      type: "likert",
      en: "I willingly take initiative to guide a group and keep everyone aligned.",
      mr: "मी पुढाकार घेऊन गटाला दिशा देण्यास आणि सर्वांना एकत्र ठेवण्यास तयार असतो/असते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    decision_making: {
      type: "likert",
      en: "Before making an important choice, I weigh pros, cons, and consequences calmly.",
      mr: "महत्त्वाचा निर्णय घेण्यापूर्वी मी फायदे-तोटे आणि परिणामांचा शांतपणे विचार करतो/करते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    adaptability: {
      type: "likert",
      en: "When plans change unexpectedly, I adjust smoothly without getting stuck.",
      mr: "नियोजन अचानक बदलल्यास मी अडकून न राहता नवीन परिस्थितीशी जुळवून घेतो/घेते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    },
    responsibility: {
      type: "likert",
      en: "If I make a mistake, I own up to it honestly and work to fix it.",
      mr: "माझ्याकडून चूक झाल्यास मी ती प्रामाणिकपणे मान्य करतो/करते आणि ती सुधारतो/सुधारते.",
      options: LIKERT_FREQ_OPTIONS,
      maxScore: 5
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(socialTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "social",
        edition,
        subtestKey,
        questionType: tpl.type,
        prompt: `${style.enPrefix}${tpl.en}`,
        promptMr: `${style.mrPrefix}${tpl.mr}`,
        options: tpl.options,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: tpl.maxScore,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 6. VALUES & MOTIVATION — 6 subtests × 5 editions = 30 questions
  const valuesTemplates = {
    achievement: {
      en: "Achieving excellence and mastering challenging standards matters to me.",
      mr: "उत्कृष्ट कामगिरी करणे आणि आव्हानात्मक ध्येये गाठणे माझ्यासाठी महत्त्वाचे आहे."
    },
    independence: {
      en: "Having freedom to make my own decisions and work autonomously matters to me.",
      mr: "स्वतःचे निर्णय घेण्याचे स्वातंत्र्य आणि स्वतंत्रपणे काम करण्याची मोकळीक माझ्यासाठी महत्त्वाची आहे."
    },
    financial_priorities: {
      en: "High earning potential and strong financial growth are top priorities for me.",
      mr: "चांगले उत्पन्न आणि आर्थिक प्रगती हे माझ्यासाठी प्रमुख प्राधान्य आहे."
    },
    security: {
      en: "Having long-term stability, predictability, and job security matters to me.",
      mr: "दीर्घकालीन स्थैर्य आणि सुरक्षित नोकरी/करिअर माझ्यासाठी महत्त्वाचे आहे."
    },
    social_contribution: {
      en: "Doing work that directly improves society or helps people's wellbeing matters to me.",
      mr: "समाजाच्या हिताचे किंवा लोकांच्या कल्याणाचे काम करणे माझ्यासाठी महत्त्वाचे आहे."
    },
    recognition_lifestyle: {
      en: "Social respect, recognition for my work, and healthy work-life balance matter to me.",
      mr: "कामाची ओळख, आदर आणि काम-जीवन समतोल माझ्यासाठी महत्त्वाचे आहे."
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(valuesTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "values",
        edition,
        subtestKey,
        questionType: "likert",
        prompt: `${style.enPrefix}${tpl.en}`,
        promptMr: `${style.mrPrefix}${tpl.mr}`,
        options: LIKERT_VALUE_OPTIONS,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: 5,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 7. ACADEMIC & LEARNING PROFILE — 6 subtests × 5 editions = 30 questions
  const academicTemplates = {
    language_proficiency: {
      type: "mcq",
      en: "Which sentence is grammatically most accurate?",
      mr: "खालीलपैकी व्याकरणदृष्ट्या सर्वात अचूक वाक्य कोणते?",
      options: [
        { text: "She doesn't have enough time to finish the report.", textMr: "She doesn't have enough time to finish the report.", score: 1 },
        { text: "She don't has enough time to finish the report.", textMr: "She don't has enough time to finish the report.", score: 0 },
        { text: "She doesn't has enough time for finish report.", textMr: "She doesn't has enough time for finish report.", score: 0 },
        { text: "She not having enough time finish report.", textMr: "She not having enough time finish report.", score: 0 }
      ],
      correctOptionIndex: 0,
      maxScore: 1
    },
    numerical_understanding: {
      type: "mcq",
      en: "If 3 notebooks cost ₹120, how much do 5 notebooks cost at the same rate?",
      mr: "जर 3 वह्यांची किंमत ₹120 असेल, तर त्याच दराने 5 वह्यांची किंमत किती?",
      options: [
        { text: "₹180", textMr: "₹180", score: 0 },
        { text: "₹200", textMr: "₹200", score: 1 },
        { text: "₹220", textMr: "₹220", score: 0 },
        { text: "₹150", textMr: "₹150", score: 0 }
      ],
      correctOptionIndex: 1,
      maxScore: 1
    },
    scientific_reasoning: {
      type: "mcq",
      en: "To test if sunlight helps a plant grow faster, what must stay the SAME between two test plants?",
      mr: "सूर्यप्रकाशामुळे रोप वेगाने वाढते का हे तपासताना दोन्ही रोपांसाठी कोणती गोष्ट सारखी ठेवली पाहिजे?",
      options: [
        { text: "Water, soil type, and pot size", textMr: "पाणी, मातीचा प्रकार आणि कुंडीचा आकार", score: 1 },
        { text: "Nothing needs to match", textMr: "काहीच सारखे ठेवण्याची गरज नाही", score: 0 },
        { text: "Use different plant species", textMr: "वेगवेगळ्या प्रजातींची रोपे घ्यावीत", score: 0 },
        { text: "Change sunlight randomly every hour", textMr: "दर तासाला सूर्यप्रकाश बदलावा", score: 0 }
      ],
      correctOptionIndex: 0,
      maxScore: 1
    },
    general_knowledge: {
      type: "mcq",
      en: "Which organ in the human body primarily pumps blood throughout the circulatory system?",
      mr: "मानवी शरीरात रक्ताभिसरण संस्थेत रक्त पंप करण्याचे मुख्य कार्य कोणता अवयव करतो?",
      options: [
        { text: "Lungs", textMr: "फुफ्फुसे", score: 0 },
        { text: "Heart", textMr: "हृदय", score: 1 },
        { text: "Kidney", textMr: "मूत्रपिंड", score: 0 },
        { text: "Stomach", textMr: "जठर", score: 0 }
      ],
      correctOptionIndex: 1,
      maxScore: 1
    },
    study_habits: {
      type: "likert",
      en: "I follow a regular study/learning routine and revise notes before deadlines or exams.",
      mr: "मी नियमित अभ्यासाचे वेळापत्रक पाळतो/पाळते आणि परीक्षा/डेडलाइनपूर्वी उजळणी करतो/करते.",
      options: LIKERT_FREQ_OPTIONS,
      correctOptionIndex: null,
      maxScore: 5
    },
    learning_strategies: {
      type: "likert",
      en: "When learning a complex topic, I break it into summaries, diagrams, or practice questions.",
      mr: "कठीण विषय शिकताना मी त्याचे सारांश, आकृत्या किंवा सराव प्रश्न तयार करून समजून घेतो/घेते.",
      options: LIKERT_FREQ_OPTIONS,
      correctOptionIndex: null,
      maxScore: 5
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(academicTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "academic",
        edition,
        subtestKey,
        questionType: tpl.type,
        prompt: tpl.type === "mcq" ? tpl.en : `${style.enPrefix}${tpl.en}`,
        promptMr: tpl.type === "mcq" ? tpl.mr : `${style.mrPrefix}${tpl.mr}`,
        options: tpl.options,
        correctOptionIndex: tpl.correctOptionIndex,
        reverseScored: false,
        maxScore: tpl.maxScore,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  // 8. CAREER READINESS & OPPORTUNITIES — 6 subtests × 5 editions = 30 questions
  const readinessTemplates = {
    career_awareness: {
      en: "I understand what skills, qualifications, and daily work are involved in careers that interest me.",
      mr: "माझ्या आवडीच्या करिअरसाठी कोणती कौशल्ये, पात्रता आणि दैनंदिन काम असते याची मला जाणीव आहे."
    },
    career_exploration: {
      en: "I actively explore multiple career paths, talk to professionals, or read about emerging fields.",
      mr: "मी विविध करिअर पर्यायांचा शोध घेतो/घेते आणि अनुभवी लोकांशी संवाद साधतो/साधते."
    },
    goal_setting: {
      en: "I have clear short-term and long-term goals for my studies or professional growth.",
      mr: "माझ्या शिक्षण किंवा करिअर प्रगतीसाठी माझी अल्पकालीन आणि दीर्घकालीन ध्येये स्पष्ट आहेत."
    },
    career_decision_making: {
      en: "I feel confident weighing my strengths and market reality to make a well-informed career choice.",
      mr: "माझ्या क्षमता आणि बाजारातील संधी यांचा विचार करून योग्य करिअर निर्णय घेण्याचा मला आत्मविश्वास आहे."
    },
    planning: {
      en: "I break my career goals into concrete monthly steps, certifications, or skill-building milestones.",
      mr: "मी माझ्या करिअर ध्येयांचे मासिक टप्पे आणि कौशल्य विकासाचे नियोजन करतो/करते."
    },
    opportunity_awareness: {
      en: "I stay alert to scholarships, internships, workshops, or new professional opportunities around me.",
      mr: "शिष्यवृत्ती, इंटर्नशिप, कार्यशाळा किंवा नवीन करिअर संधींबाबत मी जागरूक राहतो/राहते."
    }
  };

  orderCounter = 1;
  for (const [subtestKey, tpl] of Object.entries(readinessTemplates)) {
    for (const edition of Object.keys(EDITION_STYLE)) {
      const style = EDITION_STYLE[edition];
      questions.push({
        moduleId: "readiness",
        edition,
        subtestKey,
        questionType: "likert",
        prompt: `${style.enPrefix}${tpl.en}`,
        promptMr: `${style.mrPrefix}${tpl.mr}`,
        options: LIKERT_AGREE_OPTIONS,
        correctOptionIndex: null,
        reverseScored: false,
        maxScore: 5,
        order: orderCounter++,
        isActive: true
      });
    }
  }

  return questions;
}

const DEFAULT_SAMPLE_QUESTIONS = buildSampleQuestions();

module.exports = {
  KCCPA_EDITIONS,
  KCCPA_MODULES,
  DEFAULT_SAMPLE_QUESTIONS
};
