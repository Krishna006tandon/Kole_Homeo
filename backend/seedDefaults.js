const DEFAULT_PRODUCTS = [
  {
    customId: "prod-stress-drops",
    title: "Harsha's Stress Ease & Calming Drops",
    category: "Stress & Anxiety",
    price: 380,
    originalPrice: 450,
    stockStatus: "in_stock",
    badge: "Doctor's Choice",
    image: "/images/logo.jpg",
    description:
      "Holistic homeopathic formulation for daily nervous tension, restlessness, mental fatigue, and stress-induced muscle stiffness.",
    usage: "15 drops in half a cup of warm water, twice daily or as advised by Dr. Harshalata Kole."
  },
  {
    customId: "prod-sleep-tonic",
    title: "Zenith Rhythm Sleep & Nervous Rest Drops",
    category: "Sleep & Mind",
    price: 420,
    originalPrice: 500,
    stockStatus: "in_stock",
    badge: "Bestseller",
    image: "/images/logo.jpg",
    description:
      "Formulated to soothe racing thoughts, support natural circadian rhythm, and enable deep restorative sleep without habit formation.",
    usage: "20 drops in lukewarm water 30 minutes before bedtime."
  },
  {
    customId: "prod-student-brain",
    title: "Student Focus & Memory Enhancement Tonic",
    category: "Students & Focus",
    price: 350,
    originalPrice: 420,
    stockStatus: "in_stock",
    badge: "Recommended for Students",
    image: "/images/logo.jpg",
    description:
      "AYUSH compliant homeopathic blend for student cognitive stamina, mental alertness, exam anxiety calm, and memory retention.",
    usage: "10 ml morning and evening after food."
  },
  {
    customId: "prod-teen-vitality",
    title: "Adolescent Emotional Balance & Vitality Pack",
    category: "Teens & Adolescents",
    price: 550,
    originalPrice: 650,
    stockStatus: "in_stock",
    badge: "Teen Care",
    image: "/images/logo.jpg",
    description:
      "Supportive homeopathic therapy addressing hormonal fluctuations, mood volatility, and energy crashes in growing teenagers.",
    usage: "Take as directed during adolescent consultation."
  },
  {
    customId: "prod-journal-guide",
    title: "Inner Rhythm Reflection Journal & Guide",
    category: "Therapy Tools",
    price: 299,
    originalPrice: 399,
    stockStatus: "in_stock",
    badge: "Exclusive",
    image: "/images/logo.jpg",
    description:
      "A 60-day guided therapeutic reflection journal with daily grounding prompts, 4-7-8 & box breathing guides, and cognitive reframing templates.",
    usage: "5 minutes morning grounding and 5 minutes night review."
  }
];

const DEFAULT_COUPONS = [
  {
    code: "WELCOME10",
    description: "10% off on your first consultation or wellness store order",
    discountType: "percentage",
    discountValue: 10,
    maxDiscount: 150,
    minOrderAmount: 0,
    applicableTo: "all",
    isActive: true,
    isPublic: true
  },
  {
    code: "CARE100",
    description: "Flat ₹100 off on online consultation bookings",
    discountType: "flat",
    discountValue: 100,
    maxDiscount: null,
    minOrderAmount: 400,
    applicableTo: "appointments",
    isActive: true,
    isPublic: true
  }
];

module.exports = { DEFAULT_PRODUCTS, DEFAULT_COUPONS };
