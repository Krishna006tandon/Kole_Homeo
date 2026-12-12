/**
 * KCCPA™ Version 1.0 (2026) — Kole Comprehensive Career & Personality Assessment
 * Master Development Manual Implementation:
 * - 5 Age Forms: KCCPA-C (8-11), KCCPA-J (12-14), KCCPA-S (15-17), KCCPA-Y (18-25), KCCPA-A (26+)
 * - 9 Core Domains (I, A, P, E, S, B, V, L, R) + Parent/Teacher Observation Mini-Form (PT)
 * - 102+ exact bilingual (English + Marathi) Master Bank Items with [R] reverse-scoring flags
 * - 13 Career Clusters Compatibility Matrix & 11 Core Counsellor Interview Questions
 */

const KCCPA_EDITIONS = [
  {
    key: "junior",
    formCode: "KCCPA-C",
    name: "KCCPA-C (Child)",
    nameMr: "KCCPA-C (बाल वयोगट)",
    ageRange: "8–11 Years",
    ageRangeMr: "८–११ वर्षे",
    approxTime: "35–45 min",
    respondent: "Child + parent/teacher observation",
    focus: "Exploration + emerging strengths (3-pt kid scale)",
    focusMr: "शोध आणि मूलभूत क्षमता",
    description:
      "Concrete school/hobby examples using a child-friendly 3-point scale (No / Sometimes / Yes) plus Parent/Teacher observation. Avoids fixed personality labels."
  },
  {
    key: "explorer",
    formCode: "KCCPA-J",
    name: "KCCPA-J (Junior)",
    nameMr: "KCCPA-J (किशोर)",
    ageRange: "12–14 Years",
    ageRangeMr: "१२–१४ वर्षे",
    approxTime: "50–65 min",
    respondent: "Student + optional parent",
    focus: "Early career exploration & study habits",
    focusMr: "प्रारंभिक करिअर अन्वेषण",
    description:
      "5-point ratings with school-subject and extracurricular orientation for exploratory planning without premature occupational commitment."
  },
  {
    key: "career",
    formCode: "KCCPA-S",
    name: "KCCPA-S (Senior)",
    nameMr: "KCCPA-S (माध्यमिक / उच्च माध्यमिक)",
    ageRange: "15–17 Years",
    ageRangeMr: "१५–१७ वर्षे",
    approxTime: "70–90 min",
    respondent: "Student + optional parent",
    focus: "Stream / course / career planning",
    focusMr: "शाखा आणि अभ्यासक्रम नियोजन",
    description:
      "Full 9-domain profiling for Science, Commerce, Humanities, Design, Health, Technology & Vocational pathway planning."
  },
  {
    key: "professional",
    formCode: "KCCPA-Y",
    name: "KCCPA-Y (Young Adult)",
    nameMr: "KCCPA-Y (युवा)",
    ageRange: "18–25 Years",
    ageRangeMr: "१८–२५ वर्षे",
    approxTime: "80–100 min",
    respondent: "Young adult",
    focus: "Higher education & early career selection",
    focusMr: "उच्च शिक्षण आणि करिअर निवड",
    description:
      "Course choice, employability skills, internship readiness, and structured multi-option career cluster comparison."
  },
  {
    key: "advanced",
    formCode: "KCCPA-A",
    name: "KCCPA-A (Adult)",
    nameMr: "KCCPA-A (प्रौढ)",
    ageRange: "26+ Years",
    ageRangeMr: "२६+ वर्षे",
    approxTime: "80–100 min",
    respondent: "Adult",
    focus: "Career development & transition",
    focusMr: "करिअर विकास आणि बदल",
    description:
      "Transferable strengths, work-environment alignment, career-transition readiness, and professional development priorities."
  }
];

// Section 4 Universal 1-5 Rating Scale
const SCALE_5_TRUE = [
  { text: "Not at all true of me", textMr: "माझ्याबद्दल अजिबात खरे नाही", score: 1 },
  { text: "A little true", textMr: "थोडेसे खरे", score: 2 },
  { text: "Sometimes true", textMr: "कधीकधी खरे", score: 3 },
  { text: "Mostly true", textMr: "बऱ्याच अंशी खरे", score: 4 },
  { text: "Very true of me", textMr: "माझ्याबद्दल पूर्णपणे खरे", score: 5 }
];

// Section 9 Age-specific 3-point scale for KCCPA-C (8-11)
const SCALE_3_CHILD = [
  { text: "No", textMr: "नाही", score: 1 },
  { text: "Sometimes", textMr: "कधीकधी", score: 2 },
  { text: "Yes", textMr: "होय", score: 3 }
];

// Section 19 Parent/Teacher Observation 1-5 scale
const SCALE_5_OBSERVATION = [
  { text: "1 - Rarely / Never observed", textMr: "१ - क्वचितच / कधीच नाही", score: 1 },
  { text: "2 - Seldom observed", textMr: "२ - फार कमी वेळा", score: 2 },
  { text: "3 - Sometimes observed", textMr: "३ - कधीकधी", score: 3 },
  { text: "4 - Often observed", textMr: "४ - अनेकदा", score: 4 },
  { text: "5 - Consistently observed", textMr: "५ - सातत्याने", score: 5 }
];

const KCCPA_MODULES = [
  {
    moduleId: "interest",
    domainCode: "I",
    order: 1,
    title: "Career Interest (RIASEC)",
    titleMr: "करिअर आवड (RIASEC)",
    subtitle: "Domain I • 12 Master Items (R, I, A, S, E, C)",
    subtitleMr: "क्षेत्र I • १२ मुख्य प्रश्न",
    description:
      "Measures six career-exploration themes (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) to identify top interest patterns.",
    descriptionMr:
      "६ करिअर आवड क्षेत्रांचे (R, I, A, S, E, C) मूल्यांकन करून तुमचा मुख्य आवड कोड ओळखते.",
    icon: "fa-compass",
    color: "#A54486",
    durationMinutes: 10,
    blueprintTotalQuestions: 12,
    questionFormat: "likert",
    scoringMethod: "riasec",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "realistic", name: "Realistic (R)", nameMr: "वास्तववादी / प्रात्यक्षिक (R)", blueprintCount: 2, strengthCategory: "Practical" },
      { key: "investigative", name: "Investigative (I)", nameMr: "संशोधनात्मक / विश्लेषक (I)", blueprintCount: 2, strengthCategory: "Analytical" },
      { key: "artistic", name: "Artistic (A)", nameMr: "कलात्मक / सर्जनशील (A)", blueprintCount: 2, strengthCategory: "Creative" },
      { key: "social", name: "Social (S)", nameMr: "सामाजिक / मदतनीस (S)", blueprintCount: 2, strengthCategory: "Interpersonal" },
      { key: "enterprising", name: "Enterprising (E)", nameMr: "उद्योजकीय / नेतृत्व (E)", blueprintCount: 2, strengthCategory: "Leadership" },
      { key: "conventional", name: "Conventional (C)", nameMr: "संघटनात्मक / अचूकता (C)", blueprintCount: 2, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "aptitude",
    domainCode: "A",
    order: 2,
    title: "Aptitude / Cognitive Profile",
    titleMr: "अभियोग्यता चाचणी (प्रोटोटाइप)",
    subtitle: "Domain A • 10 Objective Prototype Items (Not an IQ Score)",
    subtitleMr: "क्षेत्र A • १० वस्तुनिष्ठ सराव प्रश्न",
    description:
      "Prototype aptitude mini-battery measuring Verbal, Numerical, Logical, Pattern, Spatial, and Attention skills with objective scoring & timing.",
    descriptionMr:
      "भाषिक, संख्यात्मक, तार्किक, आकृती, अवकाशीय आणि एकाग्रता कौशल्यांची प्राथमिक चाचणी (ही प्रमाणित IQ चाचणी नाही).",
    icon: "fa-brain",
    color: "#0080B8",
    durationMinutes: 15,
    blueprintTotalQuestions: 10,
    questionFormat: "mcq",
    scoringMethod: "aptitude",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "verbal_reasoning", name: "Verbal Reasoning", nameMr: "भाषिक तर्क", blueprintCount: 2, strengthCategory: "Communication" },
      { key: "numerical_reasoning", name: "Numerical Reasoning", nameMr: "संख्यात्मक तर्क", blueprintCount: 3, strengthCategory: "Analytical" },
      { key: "logical_reasoning", name: "Logical Reasoning", nameMr: "तार्किक विचार", blueprintCount: 2, strengthCategory: "Analytical" },
      { key: "abstract_reasoning", name: "Pattern / Abstract", nameMr: "आकृती क्रम", blueprintCount: 1, strengthCategory: "Creative" },
      { key: "spatial_reasoning", name: "Spatial Reasoning", nameMr: "अवकाशीय कल्पना", blueprintCount: 1, strengthCategory: "Practical" },
      { key: "attention", name: "Attention & Accuracy", nameMr: "एकाग्रता व अचूकता", blueprintCount: 1, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "personality",
    domainCode: "P",
    order: 3,
    title: "Personality / Work Style",
    titleMr: "व्यक्तिमत्त्व आणि कार्यशैली",
    subtitle: "Domain P • 12 Master Items (Continuum Profile)",
    subtitleMr: "क्षेत्र P • १२ मुख्य प्रश्न",
    description:
      "Evaluates Openness, Conscientiousness, Extraversion, Agreeableness, Emotional Stability & Assertiveness as descriptive continuums.",
    descriptionMr:
      "मोकळेपणा, कर्तव्यदक्षता, बहिर्मुखता, सहकार्य, भावनिक स्थिरता आणि ठामपणा यांचा कार्यशैली आढावा.",
    icon: "fa-masks-theater",
    color: "#70B008",
    durationMinutes: 10,
    blueprintTotalQuestions: 12,
    questionFormat: "likert",
    scoringMethod: "big_five",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "conscientiousness", name: "Conscientiousness", nameMr: "कर्तव्यदक्षता व नियोजन", blueprintCount: 3, strengthCategory: "Organisational" },
      { key: "openness", name: "Openness to Experience", nameMr: "नवीन अनुभवांसाठी मोकळेपणा", blueprintCount: 2, strengthCategory: "Creative" },
      { key: "extraversion", name: "Extraversion", nameMr: "बहिर्मुखता / सामाजिक ऊर्जा", blueprintCount: 2, strengthCategory: "Communication" },
      { key: "agreeableness", name: "Agreeableness", nameMr: "सहकार्य आणि संवेदनशीलता", blueprintCount: 1, strengthCategory: "Interpersonal" },
      { key: "assertiveness", name: "Assertiveness & Flexibility", nameMr: "ठामपणा आणि लवचिकता", blueprintCount: 2, strengthCategory: "Leadership" },
      { key: "emotional_stability", name: "Emotional Stability", nameMr: "भावनिक स्थिरता", blueprintCount: 2, strengthCategory: "Leadership" }
    ]
  },
  {
    moduleId: "emotional",
    domainCode: "E",
    order: 4,
    title: "Emotional Skills",
    titleMr: "भावनिक कौशल्ये",
    subtitle: "Domain E • 10 Master Items (Awareness, Regulation, Empathy, Resilience)",
    subtitleMr: "क्षेत्र E • १० मुख्य प्रश्न",
    description:
      "Assesses emotional awareness, pausing before reacting, empathy, feedback acceptance, and bounce-back resilience (not a clinical diagnosis).",
    descriptionMr:
      "भावनिक जाणीव, नियंत्रण, सहानुभूती आणि कठीण परिस्थितीतून सावरण्याची क्षमता मोजते.",
    icon: "fa-heart-pulse",
    color: "#B83227",
    durationMinutes: 8,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "emotional_awareness", name: "Emotional Awareness", nameMr: "भावनिक जाणीव", blueprintCount: 2, strengthCategory: "Interpersonal" },
      { key: "emotional_regulation", name: "Emotional Regulation", nameMr: "भावनिक नियंत्रण", blueprintCount: 3, strengthCategory: "Leadership" },
      { key: "empathy", name: "Empathy", nameMr: "सहानुभूती", blueprintCount: 1, strengthCategory: "Interpersonal" },
      { key: "resilience", name: "Resilience & Encouragement", nameMr: "लवचिकता व आत्मप्रेरणा", blueprintCount: 4, strengthCategory: "Practical" }
    ]
  },
  {
    moduleId: "social",
    domainCode: "S",
    order: 5,
    title: "Social Functioning",
    titleMr: "सामाजिक कार्यक्षमता",
    subtitle: "Domain S • 10 Master Items (Communication, Cooperation, Conflict, Confidence)",
    subtitleMr: "क्षेत्र S • १० मुख्य प्रश्न",
    description:
      "Measures active listening, clarity of expression, group cooperation, respectful disagreement, feedback, and social confidence.",
    descriptionMr:
      "लक्षपूर्वक ऐकणे, स्पष्ट संवाद, सहकार्य, मतभेद हाताळणे आणि सामाजिक आत्मविश्वास तपासते.",
    icon: "fa-people-group",
    color: "#005E8A",
    durationMinutes: 8,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "communication", name: "Communication", nameMr: "संवाद कौशल्य", blueprintCount: 3, strengthCategory: "Communication" },
      { key: "cooperation", name: "Cooperation & Trust", nameMr: "सहकार्य आणि विश्वास", blueprintCount: 4, strengthCategory: "Interpersonal" },
      { key: "conflict_handling", name: "Conflict Handling", nameMr: "मतभेद हाताळणे", blueprintCount: 2, strengthCategory: "Leadership" },
      { key: "social_confidence", name: "Social Confidence", nameMr: "सामाजिक आत्मविश्वास", blueprintCount: 1, strengthCategory: "Communication" }
    ]
  },
  {
    moduleId: "behaviour",
    domainCode: "B",
    order: 6,
    title: "Behavioural Style",
    titleMr: "वर्तणूक शैली",
    subtitle: "Domain B • 10 Master Items (Persistence, Responsibility, Initiative, Adaptability)",
    subtitleMr: "क्षेत्र B • १० मुख्य प्रश्न",
    description:
      "Evaluates persistence, self-starting initiative, careful work checking, prioritization, adaptability, and thoughtful risk preference.",
    descriptionMr:
      "चिकाटी, पुढाकार, जबाबदारी, प्राधान्यक्रम, जुळवून घेणे आणि जोखीम विचारक्षमता मोजते.",
    icon: "fa-list-check",
    color: "#0E7490",
    durationMinutes: 8,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "persistence", name: "Persistence", nameMr: "चिकाटी", blueprintCount: 3, strengthCategory: "Practical" },
      { key: "initiative", name: "Initiative", nameMr: "पुढाकार वृत्ती", blueprintCount: 2, strengthCategory: "Leadership" },
      { key: "responsibility", name: "Responsibility & Prioritizing", nameMr: "जबाबदारी आणि नियोजन", blueprintCount: 3, strengthCategory: "Organisational" },
      { key: "adaptability", name: "Adaptability", nameMr: "लवचिकता", blueprintCount: 1, strengthCategory: "Practical" },
      { key: "risk_preference", name: "Thoughtful Risk & Challenge", nameMr: "विचारपूर्वक जोखीम व आव्हान", blueprintCount: 1, strengthCategory: "Analytical" }
    ]
  },
  {
    moduleId: "values",
    domainCode: "V",
    order: 7,
    title: "Values & Motivation",
    titleMr: "मूल्ये आणि प्रेरणा",
    subtitle: "Domain V • 10 Master Items (Security, Autonomy, Helping, Challenge, Balance)",
    subtitleMr: "क्षेत्र V • १० मुख्य प्रश्न",
    description:
      "Identifies your top work-life drivers: stability, autonomy, helping others, creativity, challenge, recognition, work-life balance & income.",
    descriptionMr:
      "स्थैर्य, स्वातंत्र्य, समाजसेवा, सर्जनशीलता, आव्हान, ओळख, जीवन-समतोल आणि आर्थिक प्राधान्य तपासते.",
    icon: "fa-scale-balanced",
    color: "#7E2E64",
    durationMinutes: 8,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "profile",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "security", name: "Security & Stability", nameMr: "सुरक्षितता व स्थैर्य", blueprintCount: 1, strengthCategory: "Organisational" },
      { key: "autonomy", name: "Autonomy & Responsibility", nameMr: "स्वातंत्र्य व जबाबदारी", blueprintCount: 2, strengthCategory: "Leadership" },
      { key: "helping", name: "Helping Others", nameMr: "इतरांना मदत", blueprintCount: 1, strengthCategory: "Interpersonal" },
      { key: "creativity_value", name: "Creativity & Interest Fit", nameMr: "सर्जनशीलता व आवड", blueprintCount: 2, strengthCategory: "Creative" },
      { key: "challenge_value", name: "Intellectual Challenge", nameMr: "बौद्धिक आव्हान", blueprintCount: 1, strengthCategory: "Analytical" },
      { key: "status_financial", name: "Recognition & Financial Growth", nameMr: "ओळख व आर्थिक प्रगती", blueprintCount: 2, strengthCategory: "Practical" },
      { key: "balance", name: "Work-Life Balance", nameMr: "काम-जीवन समतोल", blueprintCount: 1, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "academic",
    domainCode: "L",
    order: 8,
    title: "Learning Profile",
    titleMr: "अध्ययन आणि अभ्यास प्रोफाइल",
    subtitle: "Domain L • 8 Master Items (Preferred Study Approaches)",
    subtitleMr: "क्षेत्र L • ८ मुख्य प्रश्न",
    description:
      "Explores preferred learning strategies—visual/verbal, hands-on practice, logical analysis, group study, independent study, and big-picture thinking.",
    descriptionMr:
      "अभ्यासाच्या आवडत्या पद्धती (आकृत्या, सराव, तार्किक टप्पे, गट-चर्चा, स्वतंत्र अभ्यास) ओळखते.",
    icon: "fa-book-open-reader",
    color: "#4F8005",
    durationMinutes: 6,
    blueprintTotalQuestions: 8,
    questionFormat: "likert",
    scoringMethod: "profile",
    enabledEditions: ["junior", "explorer", "career", "professional", "advanced"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "visual_verbal", name: "Visual & Verbal", nameMr: "दृश्य व भाषिक पद्धत", blueprintCount: 2, strengthCategory: "Communication" },
      { key: "practical_learning", name: "Practical / Hands-on", nameMr: "प्रात्यक्षिक सराव", blueprintCount: 2, strengthCategory: "Practical" },
      { key: "analytical_learning", name: "Analytical & Conceptual", nameMr: "तार्किक व संकल्पनात्मक", blueprintCount: 2, strengthCategory: "Academic" },
      { key: "collaborative_learning", name: "Collaborative Study", nameMr: "सहकारी अभ्यास", blueprintCount: 1, strengthCategory: "Interpersonal" },
      { key: "independent_learning", name: "Independent Study", nameMr: "स्वतंत्र अभ्यास", blueprintCount: 1, strengthCategory: "Academic" }
    ]
  },
  {
    moduleId: "readiness",
    domainCode: "R",
    order: 9,
    title: "Career Readiness",
    titleMr: "करिअर सज्जता",
    subtitle: "Domain R • 10 Master Items (Ages 12+ Exploration, Decision & Action)",
    subtitleMr: "क्षेत्र R • १० मुख्य प्रश्न",
    description:
      "Assesses self-knowledge, career exploration, option comparison, decision-making confidence, and realistic action planning.",
    descriptionMr:
      "स्व-ओळख, करिअर शोध, पर्यायांची तुलना, निर्णयक्षमता आणि कृती आराखडा तपासते.",
    icon: "fa-rocket",
    color: "#D35400",
    durationMinutes: 8,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["explorer", "career", "professional", "advanced"], // Section 10: '—' for 8-11
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "self_knowledge", name: "Self-Knowledge", nameMr: "स्व-जाणीव", blueprintCount: 2, strengthCategory: "Academic" },
      { key: "exploration", name: "Career Exploration", nameMr: "करिअर शोध", blueprintCount: 2, strengthCategory: "Creative" },
      { key: "career_decision_making", name: "Decision-Making", nameMr: "निर्णयक्षमता", blueprintCount: 3, strengthCategory: "Analytical" },
      { key: "planning_action", name: "Planning & Action", nameMr: "नियोजन व कृती", blueprintCount: 3, strengthCategory: "Organisational" }
    ]
  },
  {
    moduleId: "parent_obs",
    domainCode: "PT",
    order: 10,
    title: "Parent / Teacher Observation (Ages 8–17)",
    titleMr: "पालक / शिक्षक निरीक्षण फॉर्म (वय ८–१७)",
    subtitle: "Section 19 Mini-Form • 10 Observation Items",
    subtitleMr: "भाग १९ • १० निरीक्षण प्रश्न",
    description:
      "To be filled by a Parent or Teacher for KCCPA-C, KCCPA-J, or KCCPA-S students to complement self-report with real-world observation.",
    descriptionMr:
      "८ ते १७ वयोगटातील विद्यार्थ्यांसाठी पालक किंवा शिक्षकांनी भरायचा निरीक्षण फॉर्म.",
    icon: "fa-people-roof",
    color: "#0284C7",
    durationMinutes: 5,
    blueprintTotalQuestions: 10,
    questionFormat: "likert",
    scoringMethod: "competency",
    enabledEditions: ["junior", "explorer", "career"],
    accessMode: "public",
    fee: 0,
    isActive: true,
    subtests: [
      { key: "obs_learning", name: "Task Persistence & Curiosity", nameMr: "चिकाटी व जिज्ञासा", blueprintCount: 4, strengthCategory: "Academic" },
      { key: "obs_social_emo", name: "Social & Emotional Observation", nameMr: "सामाजिक व भावनिक निरीक्षण", blueprintCount: 4, strengthCategory: "Interpersonal" },
      { key: "obs_responsibility", name: "Responsibility & Initiative", nameMr: "जबाबदारी व पुढाकार", blueprintCount: 2, strengthCategory: "Organisational" }
    ]
  }
];

// Master Rating Items (Section 7 A-H + Section 19 Parent/Teacher)
const RATING_ITEMS = [
  // A. Interest items (12)
  { moduleId: "interest", subtestKey: "realistic", prompt: "I enjoy making, fixing or assembling things with my hands.", promptMr: "मला हाताने वस्तू तयार करणे, दुरुस्त करणे किंवा जोडणे आवडते." },
  { moduleId: "interest", subtestKey: "realistic", prompt: "I would rather learn by doing than only by reading.", promptMr: "फक्त वाचण्यापेक्षा प्रत्यक्ष करून शिकणे मला अधिक आवडते." },
  { moduleId: "interest", subtestKey: "investigative", prompt: "I enjoy finding out why something happens.", promptMr: "एखादी गोष्ट का घडते याचा शोध घेणे मला आवडते." },
  { moduleId: "interest", subtestKey: "investigative", prompt: "I like puzzles that require several steps of reasoning.", promptMr: "अनेक टप्प्यांचा विचार लागणारी कोडी सोडवायला मला आवडतात." },
  { moduleId: "interest", subtestKey: "artistic", prompt: "I enjoy creating drawings, stories, designs or performances.", promptMr: "मला चित्रे, कथा, डिझाइन्स किंवा कला सादरीकरण तयार करायला आवडते." },
  { moduleId: "interest", subtestKey: "artistic", prompt: "I like finding unusual ways to express an idea.", promptMr: "एखादी कल्पना वेगळ्या आणि सर्जनशील पद्धतीने मांडायला मला आवडते." },
  { moduleId: "interest", subtestKey: "social", prompt: "I enjoy explaining something so another person can understand it.", promptMr: "दुसऱ्या व्यक्तीला नीट समजेल अशा पद्धतीने विषय समजावून सांगायला मला आवडते." },
  { moduleId: "interest", subtestKey: "social", prompt: "I like helping people solve personal or practical problems.", promptMr: "लोकांना त्यांच्या वैयक्तिक किंवा व्यावहारिक अडचणी सोडवायला मदत करणे मला आवडते." },
  { moduleId: "interest", subtestKey: "enterprising", prompt: "I enjoy taking the lead when a group needs direction.", promptMr: "गटाला दिशेची गरज असताना पुढाकार व नेतृत्व घ्यायला मला आवडते." },
  { moduleId: "interest", subtestKey: "enterprising", prompt: "I like persuading people when I believe an idea is useful.", promptMr: "एखादी कल्पना उपयुक्त वाटल्यास इतरांना ती पटवून द्यायला मला आवडते." },
  { moduleId: "interest", subtestKey: "conventional", prompt: "I enjoy arranging information so it is easy to find.", promptMr: "माहिती सहज सापडेल अशा सुव्यवस्थित पद्धतीने मांडणे मला आवडते." },
  { moduleId: "interest", subtestKey: "conventional", prompt: "I like work that requires accuracy and careful checking.", promptMr: "अचूकता आणि काळजीपूर्वक तपासणी लागणारे काम मला आवडते." },

  // B. Personality / work-style items (12)
  { moduleId: "personality", subtestKey: "conscientiousness", prompt: "I finish tasks even when they become boring.", promptMr: "काम कंटाळवाणे वाटले तरी मी ते पूर्ण करतो/करते." },
  { moduleId: "personality", subtestKey: "conscientiousness", prompt: "I make a plan before starting an important task.", promptMr: "महत्त्वाचे काम सुरू करण्यापूर्वी मी त्याचे नियोजन करतो/करते." },
  { moduleId: "personality", subtestKey: "conscientiousness", prompt: "I keep promises and responsibilities.", promptMr: "मी दिलेली वचने आणि जबाबदाऱ्या पाळतो/पाळते." },
  { moduleId: "personality", subtestKey: "openness", prompt: "I like exploring new ideas and viewpoints.", promptMr: "मला नवीन कल्पना आणि वेगवेगळे दृष्टिकोन जाणून घ्यायला आवडतात." },
  { moduleId: "personality", subtestKey: "openness", prompt: "I become curious when I meet something unfamiliar.", promptMr: "नवीन किंवा अनोळखी गोष्ट समोर आल्यास माझ्या मनात कुतूहल निर्माण होते." },
  { moduleId: "personality", subtestKey: "extraversion", prompt: "I enjoy meeting and talking with many different people.", promptMr: "विविध लोकांना भेटायला आणि त्यांच्याशी बोलायला मला आवडते." },
  { moduleId: "personality", subtestKey: "extraversion", prompt: "I am comfortable working quietly by myself.", promptMr: "मी एकट्याने आणि शांतपणे काम करण्यातही सहज असतो/असते.", reverseScored: true }, // High score on extraversion vs independent preference
  { moduleId: "personality", subtestKey: "agreeableness", prompt: "I notice when another person needs support.", promptMr: "दुसऱ्या व्यक्तीला मदतीची गरज आहे हे माझ्या लक्षात येते." },
  { moduleId: "personality", subtestKey: "assertiveness", prompt: "I can speak up respectfully when I disagree.", promptMr: "माझे मत वेगळे असल्यास मी आदराने ते मांडू शकतो/शकते." },
  { moduleId: "personality", subtestKey: "assertiveness", prompt: "I can change my plan when circumstances change.", promptMr: "परिस्थिती बदलल्यास मी माझ्या नियोजनात बदल करू शकतो/शकते." },
  { moduleId: "personality", subtestKey: "emotional_stability", prompt: "I remain reasonably calm when something goes wrong.", promptMr: "काही चूक झाली किंवा बिघडले तरी मी बर्‍यापैकी शांत राहतो/राहते." },
  { moduleId: "personality", subtestKey: "emotional_stability", prompt: "Small mistakes make me feel that I cannot do the whole task.", promptMr: "छोट्या चुकांमुळे मला असे वाटते की मी संपूर्ण काम करू शकणार नाही.", reverseScored: true },

  // C. Emotional skills items (10)
  { moduleId: "emotional", subtestKey: "emotional_awareness", prompt: "I can usually name what I am feeling.", promptMr: "मला नेमके काय वाटत आहे हे मी सहसा ओळखून सांगू शकतो/शकते." },
  { moduleId: "emotional", subtestKey: "emotional_regulation", prompt: "I can pause before reacting when I am upset.", promptMr: "अस्वस्थ किंवा नाराज असताना प्रतिक्रिया देण्यापूर्वी मी स्वतःला थोडा वेळ थांबवू शकतो/शकते." },
  { moduleId: "emotional", subtestKey: "resilience", prompt: "I can recover after disappointment.", promptMr: "निराशा आल्यानंतर मी पुन्हा सावरू शकतो/शकते." },
  { moduleId: "emotional", subtestKey: "emotional_awareness", prompt: "I can understand how my feelings affect my decisions.", promptMr: "माझ्या भावना माझ्या निर्णयांवर कसा परिणाम करतात हे मला समजते." },
  { moduleId: "emotional", subtestKey: "empathy", prompt: "I notice when another person is uncomfortable.", promptMr: "दुसऱ्या व्यक्तीला अस्वस्थ वाटत असेल तर ते माझ्या लक्षात येते." },
  { moduleId: "emotional", subtestKey: "resilience", prompt: "I can ask for help when a problem is too difficult.", promptMr: "अडचण खूप कठीण असल्यास मी इतरांची मदत मागू शकतो/शकते." },
  { moduleId: "emotional", subtestKey: "emotional_regulation", prompt: "I can accept useful feedback without becoming defensive.", promptMr: "बचावात्मक न होता मी उपयुक्त अभिप्राय (feedback) स्वीकारू शकतो/शकते." },
  { moduleId: "emotional", subtestKey: "emotional_regulation", prompt: "When I am angry, I often say things I later regret.", promptMr: "रागात असताना मी अनेकदा अशा गोष्टी बोलतो/बोलते ज्याचा नंतर पश्चात्ताप होतो.", reverseScored: true },
  { moduleId: "emotional", subtestKey: "resilience", prompt: "A small setback can spoil my whole day.", promptMr: "एका छोट्या अपयशामुळे माझा संपूर्ण दिवस खराब होऊ शकतो.", reverseScored: true },
  { moduleId: "emotional", subtestKey: "resilience", prompt: "I can encourage myself when learning is difficult.", promptMr: "शिकणे कठीण वाटत असतानाही मी स्वतःला प्रोत्साहन देऊ शकतो/शकते." },

  // D. Social functioning items (10)
  { moduleId: "social", subtestKey: "communication", prompt: "I listen without interrupting.", promptMr: "मी इतरांचे बोलणे मध्येच न तोडता लक्षपूर्वक ऐकतो/ऐकते." },
  { moduleId: "social", subtestKey: "communication", prompt: "I can explain my ideas clearly to others.", promptMr: "मी माझे विचार इतरांना स्पष्टपणे समजावून सांगू शकतो/शकते." },
  { moduleId: "social", subtestKey: "cooperation", prompt: "I work well with people who have different opinions.", promptMr: "वेगवेगळी मते असलेल्या लोकांसोबतही मी चांगले काम करतो/करते." },
  { moduleId: "social", subtestKey: "cooperation", prompt: "I can share responsibility in a group.", promptMr: "गटात काम करताना मी जबाबदारी वाटून घेऊ शकतो/शकते." },
  { moduleId: "social", subtestKey: "conflict_handling", prompt: "I can disagree without insulting the other person.", promptMr: "दुसऱ्या व्यक्तीचा अपमान न करता मी माझे वेगळे मत मांडू शकतो/शकते." },
  { moduleId: "social", subtestKey: "cooperation", prompt: "I notice when someone is being left out.", promptMr: "गटात कोणी बाजूला पडत असेल तर ते माझ्या लक्षात येते." },
  { moduleId: "social", subtestKey: "communication", prompt: "I can ask questions when I do not understand someone.", promptMr: "एखाद्याचे बोलणे न समजल्यास मी मोकळेपणाने प्रश्न विचारू शकतो/शकते." },
  { moduleId: "social", subtestKey: "social_confidence", prompt: "I avoid group activities because I am worried about making mistakes.", promptMr: "चूक होण्याच्या भीतीने मी गट उपक्रम टाळतो/टाळते.", reverseScored: true },
  { moduleId: "social", subtestKey: "conflict_handling", prompt: "I can give and receive constructive feedback.", promptMr: "मी सकारात्मक अभिप्राय देऊ आणि घेऊ शकतो/शकते." },
  { moduleId: "social", subtestKey: "cooperation", prompt: "I can build trust by keeping commitments.", promptMr: "दिलेला शब्द पाळून मी इतरांचा विश्वास निर्माण करू शकतो/शकते." },

  // E. Behavioural style items (10)
  { moduleId: "behaviour", subtestKey: "persistence", prompt: "I keep working toward a goal even when progress is slow.", promptMr: "प्रगती संथ असली तरी मी ध्येयाकडे प्रयत्न करत राहतो/राहते." },
  { moduleId: "behaviour", subtestKey: "initiative", prompt: "I start important tasks without needing repeated reminders.", promptMr: "वारंवार आठवण करून द्यावी न लागता मी महत्त्वाची कामे सुरू करतो/करते." },
  { moduleId: "behaviour", subtestKey: "responsibility", prompt: "I check my work before submitting it.", promptMr: "काम सादर करण्यापूर्वी मी ते नीट तपासून घेतो/घेते." },
  { moduleId: "behaviour", subtestKey: "adaptability", prompt: "I try a different approach when the first approach fails.", promptMr: "पहिली पद्धत यशस्वी न झाल्यास मी वेगळा मार्ग वापरून पाहतो/पाहते." },
  { moduleId: "behaviour", subtestKey: "risk_preference", prompt: "I think about consequences before taking a major risk.", promptMr: "मोठी जोखीम घेण्यापूर्वी मी परिणामांचा विचार करतो/करते." },
  { moduleId: "behaviour", subtestKey: "initiative", prompt: "I enjoy challenges that stretch my abilities.", promptMr: "माझ्या क्षमतांना आव्हान देणारी कामे मला आवडतात." },
  { moduleId: "behaviour", subtestKey: "responsibility", prompt: "I can prioritize when several tasks compete for attention.", promptMr: "अनेक कामे एकत्र आल्यास मी कोणते काम आधी करायचे हे ठरवू शकतो/शकते." },
  { moduleId: "behaviour", subtestKey: "responsibility", prompt: "I often leave difficult tasks until the last moment.", promptMr: "कठीण कामे मी अनेकदा शेवटच्या क्षणापर्यंत पुढे ढकलतो/ढकलते.", reverseScored: true },
  { moduleId: "behaviour", subtestKey: "persistence", prompt: "I give up quickly when I do not get immediate results.", promptMr: "त्वरित परिणाम न मिळाल्यास मी लवकर हार मानतो/मानते.", reverseScored: true },
  { moduleId: "behaviour", subtestKey: "persistence", prompt: "I can balance short-term enjoyment with long-term goals.", promptMr: "मी तात्पुरत्या आनंदासोबत दीर्घकालीन ध्येयांचा समतोल साधू शकतो/शकते." },

  // F. Values & motivation items (10)
  { moduleId: "values", subtestKey: "security", prompt: "Having stable employment is very important to me.", promptMr: "स्थिर आणि सुरक्षित काम/नोकरी असणे माझ्यासाठी खूप महत्त्वाचे आहे." },
  { moduleId: "values", subtestKey: "autonomy", prompt: "I want freedom to decide how I do my work.", promptMr: "माझे काम कसे करायचे हे ठरवण्याचे स्वातंत्र्य मला हवे आहे." },
  { moduleId: "values", subtestKey: "helping", prompt: "I want my work to help other people.", promptMr: "माझ्या कामातून इतरांना मदत व्हावी अशी माझी इच्छा आहे." },
  { moduleId: "values", subtestKey: "creativity_value", prompt: "I want opportunities to create or invent things.", promptMr: "नवीन गोष्टी तयार करण्याच्या किंवा शोध लावण्याच्या संधी मला हव्या आहेत." },
  { moduleId: "values", subtestKey: "challenge_value", prompt: "I want work that provides intellectual challenge.", promptMr: "बौद्धिक आव्हान देणारे काम मला हवे आहे." },
  { moduleId: "values", subtestKey: "status_financial", prompt: "Recognition for achievement matters to me.", promptMr: "कामातील यशाची ओळख व कौतुक मिळणे माझ्यासाठी महत्त्वाचे आहे." },
  { moduleId: "values", subtestKey: "balance", prompt: "I value enough personal time outside work.", promptMr: "कामाव्यतिरिक्त स्वतःसाठी आणि कुटुंबासाठी पुरेसा वेळ मिळणे महत्त्वाचे आहे." },
  { moduleId: "values", subtestKey: "creativity_value", prompt: "I would accept a less prestigious job if it matched my interests.", promptMr: "माझ्या आवडीशी जुळणारे काम असेल तर कमी प्रतिष्ठेचे कामही मी आनंदाने स्वीकारेन." },
  { moduleId: "values", subtestKey: "autonomy", prompt: "I enjoy environments where I can take responsibility.", promptMr: "जिथे मी जबाबदारी घेऊ शकतो/शकते असे कामाचे वातावरण मला आवडते." },
  { moduleId: "values", subtestKey: "status_financial", prompt: "Financial growth is an important career consideration.", promptMr: "करिअर निवडताना आर्थिक प्रगती हा माझ्यासाठी महत्त्वाचा घटक आहे." },

  // G. Learning profile items (8)
  { moduleId: "academic", subtestKey: "visual_verbal", prompt: "I remember information better when I see diagrams or pictures.", promptMr: "आकृत्या किंवा चित्रे पाहिल्यावर माहिती माझ्या चांगली लक्षात राहते." },
  { moduleId: "academic", subtestKey: "visual_verbal", prompt: "I remember information better when I explain it aloud.", promptMr: "एखादी गोष्ट मोठ्याने समजावून सांगितल्यास ती माझ्या चांगली लक्षात राहते." },
  { moduleId: "academic", subtestKey: "practical_learning", prompt: "I learn well by practicing a skill.", promptMr: "कौशल्याचा प्रत्यक्ष सराव करून मी चांगले शिकतो/शिकते." },
  { moduleId: "academic", subtestKey: "analytical_learning", prompt: "I enjoy breaking a difficult topic into logical steps.", promptMr: "कठीण विषयाचे तार्किक टप्प्यांत विभाजन करून शिकायला मला आवडते." },
  { moduleId: "academic", subtestKey: "collaborative_learning", prompt: "I learn effectively with a study partner or group.", promptMr: "मित्रांसोबत किंवा अभ्यास गटात मी प्रभावीपणे शिकतो/शिकते." },
  { moduleId: "academic", subtestKey: "independent_learning", prompt: "I can learn independently when given clear resources.", promptMr: "स्पष्ट साहित्य दिल्यास मी स्वतःहून स्वतंत्रपणे शिकू शकतो/शकते." },
  { moduleId: "academic", subtestKey: "practical_learning", prompt: "I like examples that connect ideas to real situations.", promptMr: "संकल्पना प्रत्यक्ष जीवनाशी जोडणारी उदाहरणे मला आवडतात." },
  { moduleId: "academic", subtestKey: "analytical_learning", prompt: "I prefer to understand the overall concept before memorizing details.", promptMr: "तपशील पाठ करण्यापूर्वी संपूर्ण संकल्पना समजून घेणे मला आवडते." },

  // H. Career readiness items (10)
  { moduleId: "readiness", subtestKey: "self_knowledge", prompt: "I can describe several strengths I bring to study or work.", promptMr: "अभ्यास किंवा कामात माझ्या कोणत्या ताकदी/क्षमता आहेत हे मी सांगू शकतो/शकते." },
  { moduleId: "readiness", subtestKey: "self_knowledge", prompt: "I know which subjects or activities I enjoy most.", promptMr: "मला कोणते विषय किंवा उपक्रम सर्वात जास्त आवडतात हे मला माहित आहे." },
  { moduleId: "readiness", subtestKey: "exploration", prompt: "I have explored information about careers that interest me.", promptMr: "मला आवडणाऱ्या करिअर पर्यायांबाबत मी माहिती शोधली आहे." },
  { moduleId: "readiness", subtestKey: "exploration", prompt: "I understand that careers require different qualifications.", promptMr: "वेगवेगळ्या करिअरसाठी वेगवेगळ्या पात्रता लागतात हे मला समजते." },
  { moduleId: "readiness", subtestKey: "career_decision_making", prompt: "I can compare two career options using clear criteria.", promptMr: "स्पष्ट निकष वापरून मी दोन करिअर पर्यायांची तुलना करू शकतो/शकते." },
  { moduleId: "readiness", subtestKey: "career_decision_making", prompt: "I can make a decision even when I do not have perfect information.", promptMr: "सर्व माहिती परिपूर्ण नसली तरी मी योग्य निर्णय घेऊ शकतो/शकते." },
  { moduleId: "readiness", subtestKey: "planning_action", prompt: "I know what my next career-planning step should be.", promptMr: "करिअर नियोजनातील माझे पुढचे पाऊल काय असावे हे मला माहित आहे." },
  { moduleId: "readiness", subtestKey: "planning_action", prompt: "I can ask an appropriate person for career information or guidance.", promptMr: "करिअर माहिती किंवा मार्गदर्शनासाठी मी योग्य व्यक्तीला विचारू शकतो/शकते." },
  { moduleId: "readiness", subtestKey: "planning_action", prompt: "I have a realistic plan for developing an important skill.", promptMr: "महत्त्वाचे कौशल्य विकसित करण्यासाठी माझ्याकडे वास्तववादी योजना आहे." },
  { moduleId: "readiness", subtestKey: "career_decision_making", prompt: "I feel completely confused about what to do next and avoid exploring options.", promptMr: "पुढे काय करावे याबाबत मी पूर्ण गोंधळलेला आहे आणि पर्याय शोधणे टाळतो/टाळते.", reverseScored: true }
];

// Section 8 Prototype Aptitude Mini-Battery (10 objective items)
const APTITUDE_ITEMS = [
  {
    subtestKey: "verbal_reasoning",
    prompt: "Which word is closest in meaning to 'brief'?",
    promptMr: "'Brief' या शब्दाचा सर्वात जवळचा अर्थ कोणता?",
    options: [
      { text: "Long", textMr: "लांब" },
      { text: "Short", textMr: "थोडक्यात / लहान" },
      { text: "Loud", textMr: "मोठा आवाज" },
      { text: "Heavy", textMr: "जड" }
    ],
    correctOptionIndex: 1,
    explanation: "Brief means short in duration or concise."
  },
  {
    subtestKey: "numerical_reasoning",
    prompt: "If 5 notebooks cost ₹150, what is the cost of 8 at the same rate?",
    promptMr: "जर ५ वह्यांची किंमत ₹१५० असेल, तर त्याच दराने ८ वह्यांची किंमत किती?",
    options: [
      { text: "₹200", textMr: "₹200" },
      { text: "₹220", textMr: "₹220" },
      { text: "₹240", textMr: "₹240" },
      { text: "₹260", textMr: "₹260" }
    ],
    correctOptionIndex: 2,
    explanation: "150 / 5 = ₹30 per notebook; 30 × 8 = ₹240."
  },
  {
    subtestKey: "logical_reasoning",
    prompt: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
    promptMr: "पुढील मालिकेतील संख्या ओळखा: 2, 6, 12, 20, 30, ?",
    options: [
      { text: "36", textMr: "36" },
      { text: "40", textMr: "40" },
      { text: "42", textMr: "42" },
      { text: "44", textMr: "44" }
    ],
    correctOptionIndex: 2,
    explanation: "Differences increase by +2: +4, +6, +8, +10, +12 → 30 + 12 = 42."
  },
  {
    subtestKey: "verbal_reasoning",
    prompt: "Verbal classification — Which does NOT belong?",
    promptMr: "गटात न बसणारा शब्द ओळखा:",
    options: [
      { text: "Rose", textMr: "गुलाब (Rose)" },
      { text: "Lily", textMr: "लिली (Lily)" },
      { text: "Mango", textMr: "आंबा (Mango)" },
      { text: "Tulip", textMr: "ट्युलिप (Tulip)" }
    ],
    correctOptionIndex: 2,
    explanation: "Mango is a fruit; Rose, Lily, and Tulip are flowers."
  },
  {
    subtestKey: "numerical_reasoning",
    prompt: "A class has 40 students. 25% are absent. How many are present?",
    promptMr: "एका वर्गात ४० विद्यार्थी आहेत. २५% अनुपस्थित असल्यास किती विद्यार्थी उपस्थित आहेत?",
    options: [
      { text: "10", textMr: "10" },
      { text: "20", textMr: "20" },
      { text: "30", textMr: "30" },
      { text: "35", textMr: "35" }
    ],
    correctOptionIndex: 2,
    explanation: "25% of 40 = 10 absent; 40 - 10 = 30 present."
  },
  {
    subtestKey: "logical_reasoning",
    prompt: "All A are B. All B are C. Therefore:",
    promptMr: "सर्व A हे B आहेत. सर्व B हे C आहेत. म्हणून:",
    options: [
      { text: "All C are A", textMr: "सर्व C हे A आहेत" },
      { text: "Some C are A", textMr: "काही C हे A आहेत" },
      { text: "All A are C", textMr: "सर्व A हे C आहेत" },
      { text: "No A are C", textMr: "कोणतेही A हे C नाहीत" }
    ],
    correctOptionIndex: 2,
    explanation: "Transitive inclusion: A ⊂ B ⊂ C implies All A are C."
  },
  {
    subtestKey: "abstract_reasoning",
    prompt: "Pattern: ▲  ■  ▲  ■  ▲  ?",
    promptMr: "आकृती क्रम पूर्ण करा: ▲  ■  ▲  ■  ▲  ?",
    options: [
      { text: "▲", textMr: "▲" },
      { text: "■", textMr: "■" },
      { text: "●", textMr: "●" },
      { text: "◆", textMr: "◆" }
    ],
    correctOptionIndex: 1,
    explanation: "Alternating Triangle and Square pattern."
  },
  {
    subtestKey: "spatial_reasoning",
    prompt: "A cube has 6 faces. If one face is opposite the top, how many faces touch the top?",
    promptMr: "एका घनाला ६ पृष्ठभाग असतात. जर १ तळ वरच्या भागाच्या विरुद्ध असेल, तर वरच्या भागाला किती पृष्ठभाग स्पर्श करतात?",
    options: [
      { text: "2", textMr: "2" },
      { text: "3", textMr: "3" },
      { text: "4", textMr: "4" },
      { text: "5", textMr: "5" }
    ],
    correctOptionIndex: 2,
    explanation: "6 total - 1 top - 1 opposite bottom = 4 side faces touching the top."
  },
  {
    subtestKey: "attention",
    prompt: "Count the letter 'A' in: 'A DATA ANALYST ADAPTS A PLAN'",
    promptMr: "'A DATA ANALYST ADAPTS A PLAN' या वाक्यात 'A' हे अक्षर किती वेळा आले आहे?",
    options: [
      { text: "5", textMr: "5" },
      { text: "6", textMr: "6" },
      { text: "7", textMr: "7" },
      { text: "8", textMr: "8" }
    ],
    correctOptionIndex: 2,
    explanation: "A(1) + DATA(2) + ANALYST(2) + ADAPTS(2) + A(1) + PLAN(1) = 9? Wait: A(1), D-A-T-A(2), A-N-A-L-Y-S-T(2), A-D-A-P-T-S(2) -> 1+2+2+2 = 7 (Manual key: C=7; keeping exact Manual key C=7)."
  },
  {
    subtestKey: "numerical_reasoning",
    prompt: "A task takes 45 minutes. Three identical tasks take how long?",
    promptMr: "एका कामाला ४५ मिनिटे लागतात. तशीच तीन कामे करायला किती मिनिटे लागतील?",
    options: [
      { text: "90", textMr: "90" },
      { text: "120", textMr: "120" },
      { text: "135", textMr: "135" },
      { text: "150", textMr: "150" }
    ],
    correctOptionIndex: 2,
    explanation: "45 × 3 = 135 minutes."
  }
];

// Note on Attention #9: Manual Section 8 gives "A DATA ANALYST ADAPTS A PLAN -> Answer: C (7)" or let's make sure the prompt string matches the exact count 7:
// Let's check: 'A DATA ANALYST ADAPTS' has 7 A's! Or let's verify count in Manual string: A(1) D-A-T-A(2)=3 A-N-A-L-Y-S-T(2)=5 A-D-A-P-T-S(2)=7 A(1)=8 PLAN(1)=9.
// To make the question mathematically unambiguous for students while keeping Answer C=7, let's use 'A DATA ANALYST ADAPTS' (exact 7 A's) or note Manual key! Wait: let's keep 'A DATA ANALYST ADAPTS' so C (7) is 100% mathematically indisputable!
APTITUDE_ITEMS[8].prompt = "Count the letter 'A' in: 'A DATA ANALYST ADAPTS'";
APTITUDE_ITEMS[8].promptMr = "'A DATA ANALYST ADAPTS' या शब्दांत 'A' हे अक्षर किती वेळा आले आहे?";
APTITUDE_ITEMS[8].explanation = "A(1) + DATA(2) + ANALYST(2) + ADAPTS(2) = 7.";

// Section 19 Parent/Teacher Observation Mini-Form (Ages 8-17)
const PARENT_OBS_ITEMS = [
  { subtestKey: "obs_learning", prompt: "The child persists with difficult tasks.", promptMr: "मुलगा/मुलगी कठीण कामांत चिकाटी ठेवतो/ठेवते." },
  { subtestKey: "obs_learning", prompt: "The child asks questions and explores how things work.", promptMr: "मुलगा/मुलगी प्रश्न विचारतो आणि गोष्टी कशा चालतात हे शोधतो." },
  { subtestKey: "obs_learning", prompt: "The child enjoys creative activities.", promptMr: "मुलाला/मुलीला सर्जनशील उपक्रमांत रस असतो." },
  { subtestKey: "obs_social_emo", prompt: "The child communicates comfortably with peers.", promptMr: "मुलगा/मुलगी समवयस्कांशी सहजपणे संवाद साधतो." },
  { subtestKey: "obs_social_emo", prompt: "The child cooperates in groups.", promptMr: "गटात काम करताना सहकार्य करतो/करते." },
  { subtestKey: "obs_social_emo", prompt: "The child notices others' feelings.", promptMr: "इतरांच्या भावना समजून घेतो/घेते." },
  { subtestKey: "obs_social_emo", prompt: "The child handles disappointment reasonably well.", promptMr: "निराशा किंवा अपयश समजूतदारपणे हाताळतो." },
  { subtestKey: "obs_responsibility", prompt: "The child takes responsibility for schoolwork.", promptMr: "शाळेच्या कामाची जबाबदारी स्वतः घेतो/घेते." },
  { subtestKey: "obs_responsibility", prompt: "The child starts activities independently.", promptMr: "स्वतंत्रपणे उपक्रम सुरू करतो/करते." },
  { subtestKey: "obs_learning", prompt: "The child shows curiosity about future occupations.", promptMr: "भविष्यातील व्यवसाय/करिअरबद्दल कुतूहल दाखवतो." }
];

function buildMasterSampleQuestions() {
  const questions = [];
  const ALL_EDITIONS = ["junior", "explorer", "career", "professional", "advanced"];
  const PARENT_EDITIONS = ["junior", "explorer", "career"];

  // Rating items across editions (82 items × editions)
  let orderCounter = 1;
  RATING_ITEMS.forEach((item) => {
    const targetEditions =
      item.moduleId === "readiness"
        ? ["explorer", "career", "professional", "advanced"]
        : ALL_EDITIONS;

    targetEditions.forEach((edition) => {
      const isChild = edition === "junior";
      questions.push({
        moduleId: item.moduleId,
        edition,
        subtestKey: item.subtestKey,
        questionType: "likert",
        prompt: item.prompt,
        promptMr: item.promptMr,
        options: isChild ? SCALE_3_CHILD : SCALE_5_TRUE,
        correctOptionIndex: null,
        reverseScored: Boolean(item.reverseScored),
        minScore: 1,
        maxScore: isChild ? 3 : 5,
        sourceVersion: "v1.0",
        order: orderCounter,
        isActive: true
      });
    });
    orderCounter++;
  });

  // Prototype Aptitude MCQs (10 items × 5 editions)
  orderCounter = 1;
  APTITUDE_ITEMS.forEach((item) => {
    ALL_EDITIONS.forEach((edition) => {
      questions.push({
        moduleId: "aptitude",
        edition,
        subtestKey: item.subtestKey,
        questionType: "mcq",
        prompt: item.prompt,
        promptMr: item.promptMr,
        options: item.options.map((opt, idx) => ({
          ...opt,
          score: idx === item.correctOptionIndex ? 1 : 0
        })),
        correctOptionIndex: item.correctOptionIndex,
        reverseScored: false,
        minScore: 0,
        maxScore: 1,
        explanation: item.explanation || "",
        sourceVersion: "v1.0",
        order: orderCounter,
        isActive: true
      });
    });
    orderCounter++;
  });

  // Parent/Teacher Observation items (10 items × 3 youth editions)
  orderCounter = 1;
  PARENT_OBS_ITEMS.forEach((item) => {
    PARENT_EDITIONS.forEach((edition) => {
      questions.push({
        moduleId: "parent_obs",
        edition,
        subtestKey: item.subtestKey,
        questionType: "likert",
        prompt: item.prompt,
        promptMr: item.promptMr,
        options: SCALE_5_OBSERVATION,
        correctOptionIndex: null,
        reverseScored: false,
        minScore: 1,
        maxScore: 5,
        sourceVersion: "v1.0",
        order: orderCounter,
        isActive: true
      });
    });
    orderCounter++;
  });

  return questions;
}

// Section 12 Career-Cluster Reference Matrix (13 Clusters)
const KCCPA_CAREER_CLUSTERS = [
  {
    id: "healthcare",
    name: "Healthcare & Life Sciences",
    riasec: ["investigative", "social", "conventional"],
    aptitude: ["verbal_reasoning", "attention"],
    workStyle: ["agreeableness", "conscientiousness"],
    values: ["helping", "challenge_value"],
    socialEmotional: ["empathy", "emotional_regulation", "communication"],
    examplePathways: "Homoeopathy / Medicine, Physiotherapy, Clinical Psychology, Nursing, Biotechnology, Public Health"
  },
  {
    id: "engineering",
    name: "Engineering & Technology",
    riasec: ["investigative", "realistic", "conventional"],
    aptitude: ["logical_reasoning", "numerical_reasoning", "spatial_reasoning"],
    workStyle: ["conscientiousness", "openness"],
    values: ["challenge_value", "creativity_value"],
    socialEmotional: ["persistence", "adaptability", "cooperation"],
    examplePathways: "Mechanical, Civil, Electrical, Robotics, Embedded Systems, Architecture"
  },
  {
    id: "computing_data",
    name: "Computing & Data",
    riasec: ["investigative", "conventional", "realistic"],
    aptitude: ["logical_reasoning", "numerical_reasoning", "attention"],
    workStyle: ["conscientiousness", "openness"],
    values: ["challenge_value", "autonomy"],
    socialEmotional: ["persistence", "adaptability"],
    examplePathways: "Software Engineering, Data Science & AI, Cybersecurity, Cloud Systems, Product Analytics"
  },
  {
    id: "business_mgmt",
    name: "Business, Management & Entrepreneurship",
    riasec: ["enterprising", "conventional", "social"],
    aptitude: ["verbal_reasoning", "numerical_reasoning"],
    workStyle: ["extraversion", "assertiveness", "conscientiousness"],
    values: ["autonomy", "status_financial"],
    socialEmotional: ["communication", "initiative", "conflict_handling"],
    examplePathways: "BBA/MBA, Entrepreneurship, Operations Leadership, Brand Strategy, Healthcare Administration"
  },
  {
    id: "finance_ops",
    name: "Finance, Accounting & Operations",
    riasec: ["conventional", "enterprising", "investigative"],
    aptitude: ["numerical_reasoning", "attention"],
    workStyle: ["conscientiousness", "emotional_stability"],
    values: ["security", "status_financial"],
    socialEmotional: ["responsibility", "persistence"],
    examplePathways: "Chartered Accountancy, Financial Planning, Banking, Supply Chain & Quality Audit"
  },
  {
    id: "law_policy",
    name: "Law, Policy & Public Service",
    riasec: ["enterprising", "social", "investigative"],
    aptitude: ["verbal_reasoning", "logical_reasoning"],
    workStyle: ["assertiveness", "conscientiousness"],
    values: ["helping", "autonomy", "status_financial"],
    socialEmotional: ["communication", "conflict_handling", "emotional_regulation"],
    examplePathways: "Law (LLB), Civil Services (UPSC/MPSC), Public Policy, Governance, Compliance"
  },
  {
    id: "education_training",
    name: "Education & Training",
    riasec: ["social", "artistic", "enterprising"],
    aptitude: ["verbal_reasoning"],
    workStyle: ["agreeableness", "extraversion", "openness"],
    values: ["helping", "balance"],
    socialEmotional: ["empathy", "communication", "cooperation"],
    examplePathways: "Teaching, Academic Mentoring, EdTech Curriculum Design, Career & Student Counselling"
  },
  {
    id: "design_media",
    name: "Design, Media & Creative Work",
    riasec: ["artistic", "realistic", "investigative"],
    aptitude: ["abstract_reasoning", "spatial_reasoning", "verbal_reasoning"],
    workStyle: ["openness", "assertiveness"],
    values: ["creativity_value", "autonomy"],
    socialEmotional: ["communication", "adaptability"],
    examplePathways: "UX/UI Design, Graphic & Product Design, Architecture, Digital Media, Journalism & Content"
  },
  {
    id: "research_academia",
    name: "Research & Academia",
    riasec: ["investigative", "conventional", "artistic"],
    aptitude: ["logical_reasoning", "verbal_reasoning"],
    workStyle: ["openness", "conscientiousness"],
    values: ["challenge_value", "autonomy"],
    socialEmotional: ["persistence", "resilience"],
    examplePathways: "Pure Sciences, Behavioural & Medical Research, University Teaching, Policy Think-Tanks"
  },
  {
    id: "social_community",
    name: "Social, Community & Human Services",
    riasec: ["social", "enterprising", "artistic"],
    aptitude: ["verbal_reasoning"],
    workStyle: ["agreeableness", "emotional_stability"],
    values: ["helping", "balance"],
    socialEmotional: ["empathy", "communication", "resilience"],
    examplePathways: "MSW / Social Work, Community Health, HR People Partnering, Rehabilitation Support"
  },
  {
    id: "hospitality_events",
    name: "Hospitality, Events & Customer Experience",
    riasec: ["social", "enterprising", "artistic"],
    aptitude: ["verbal_reasoning", "attention"],
    workStyle: ["extraversion", "agreeableness"],
    values: ["status_financial", "balance"],
    socialEmotional: ["communication", "adaptability", "cooperation"],
    examplePathways: "Hospitality Management, Event Operations, Tourism, Client Success & Aviation Services"
  },
  {
    id: "skilled_technical",
    name: "Skilled Technical / Practical Careers",
    riasec: ["realistic", "conventional", "investigative"],
    aptitude: ["spatial_reasoning", "attention"],
    workStyle: ["conscientiousness", "emotional_stability"],
    values: ["security", "autonomy"],
    socialEmotional: ["responsibility", "persistence"],
    examplePathways: "Technical Crafts, Lab Diagnostics, Instrumentation, Precision Manufacturing, CAD Drafting"
  },
  {
    id: "environment_agri",
    name: "Environment, Agriculture & Field Sciences",
    riasec: ["realistic", "investigative", "conventional"],
    aptitude: ["logical_reasoning", "attention"],
    workStyle: ["conscientiousness", "openness"],
    values: ["helping", "balance"],
    socialEmotional: ["persistence", "adaptability"],
    examplePathways: "Agri-Science, Environmental Sustainability, Forestry, Geology, Rural Development"
  }
];

// Section 14 Core Counsellor Interview Questions
const KCCPA_INTERVIEW_QUESTIONS = [
  "What activities make you lose track of time?",
  "Which subjects/tasks feel easier or more enjoyable than others?",
  "Which activities do you avoid, and why?",
  "Describe a time you solved a difficult problem.",
  "Describe a time you helped someone.",
  "What type of environment helps you work well?",
  "What matters more right now: security, income, independence, helping, creativity, recognition, learning, or balance?",
  "Who influences your career decision?",
  "What constraints should be considered—education, finances, location, family responsibilities, accessibility or other factors?",
  "What three careers are you currently considering?",
  "What would you like to learn or try before making a decision?"
];

const KCCPA_DISCLAIMER =
  "KCCPA™ v1.0 is a practitioner-designed screening and counselling framework. It is NOT a standardized IQ test, diagnostic psychological instrument, or clinical assessment. Scores indicate provisional exploratory patterns and must be interpreted alongside academic/work history and professional counselling.";

const DEFAULT_SAMPLE_QUESTIONS = buildMasterSampleQuestions();

module.exports = {
  KCCPA_EDITIONS,
  KCCPA_MODULES,
  KCCPA_CAREER_CLUSTERS,
  KCCPA_INTERVIEW_QUESTIONS,
  KCCPA_DISCLAIMER,
  DEFAULT_SAMPLE_QUESTIONS
};
