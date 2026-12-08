export const CLINIC_INFO = {
  clinicShortName: "Dr. Harsha's Clinic",
  clinicName: "Dr. Harsha's Homoeopathic Speciality Clinic & Counselling Center",
  marathiTitle: "होमिओपॅथिक दवाखाना",
  doctorName: "Dr. Harshalata Kole",
  doctorMarathiName: "डॉ. हर्षलता कोले",
  qualifications: "BHMS, CGO, MA (Psychology)",
  credentialsFull: "BHMS | CGO | MA (Psychology) | AYUSH Registered | Counseling Psychology Specialist",
  academicRole: "Associate Professor, Homoeopathic Medical College, Akola (18 Years)",
  associationRole: "Secretary, Maharashtra Homoeopathic Female Doctor Association",
  addressLine: "Krishnachhaya, Bhagwat Plots, Akola, Maharashtra",
  marathiAddress: "कृष्णछाया भागवत प्लॉट्स, अकोला.",
  city: "Akola",
  state: "Maharashtra",
  phoneDisplay: "+91 9420838593",
  phoneRaw: "9420838593",
  whatsappDisplay: "+91 94056 77862",
  whatsappNumber: "919405677862",
  tagline: "Holistic Healing for Mind & Body",
  logoUrl: "/images/logo.jpg",
  signboardUrl: "/images/clinic-board.jpg",
  mapQueryUrl: "https://www.google.com/maps/search/Krishnachhaya+Bhagwat+Plots+Akola+Maharashtra"
};

export const TIME_SLOTS = [
  "10:00 AM - 10:30 AM",
  "10:30 AM - 11:00 AM",
  "11:00 AM - 11:30 AM",
  "11:30 AM - 12:00 PM",
  "12:00 PM - 12:30 PM",
  "05:00 PM - 05:30 PM",
  "05:30 PM - 06:00 PM",
  "06:00 PM - 06:30 PM",
  "06:30 PM - 07:00 PM",
  "07:00 PM - 07:30 PM"
];

export const SERVICE_OPTIONS = [
  {
    group: "Homeopathic Treatment",
    items: [
      { value: "General Consultation", label: "General Homeopathic Consultation" },
      { value: "Chronic Disease Management", label: "Chronic Disease Management" },
      { value: "Skin & Hair Care", label: "Skin & Hair Care" },
      { value: "Women's Healthcare", label: "Women's Healthcare" },
      { value: "Pediatric Care", label: "Pediatric Care" },
      { value: "Obesity Management", label: "Obesity Management" }
    ]
  },
  {
    group: "Psychological Counseling",
    items: [
      { value: "Individual Emotional Well-being", label: "Individual Emotional Well-being" },
      { value: "Relationship & Family Counseling", label: "Relationship & Family Counseling" },
      { value: "Career & Life Counseling", label: "Career & Life Counseling" },
      { value: "Stress, Anxiety & Habits", label: "Stress, Anxiety & Habits" },
      { value: "Mindfulness & Emotional Resilience", label: "Mindfulness & Emotional Resilience" },
      { value: "Parenting & Child Psychology", label: "Parenting & Child Psychology" }
    ]
  },
  {
    group: "Remote Care",
    items: [{ value: "Online Consultation", label: "Online Consultation (Video / Phone)" }]
  }
];

export const DEFAULT_PRODUCTS = [
  {
    id: "prod-stress-drops",
    title: "Harsha's Stress Ease & Calming Drops",
    category: "Stress & Anxiety",
    price: 380,
    originalPrice: 450,
    stockStatus: "in_stock",
    badge: "Doctor's Choice",
    image: "/images/logo.jpg",
    description:
      "Holistic homeopathic formulation for daily nervous tension, restlessness, mental fatigue, and stress-induced stiffness.",
    usage: "15 drops in half a cup of warm water, twice daily or as advised by Dr. Harshalata Kole."
  },
  {
    id: "prod-sleep-tonic",
    title: "Zenith Rhythm Sleep & Nervous Rest Drops",
    category: "Sleep & Mind",
    price: 420,
    originalPrice: 500,
    stockStatus: "in_stock",
    badge: "Bestseller",
    image: "/images/logo.jpg",
    description: "Formulated to soothe racing thoughts and support restorative sleep without habit formation.",
    usage: "20 drops in lukewarm water 30 minutes before bedtime."
  }
];
