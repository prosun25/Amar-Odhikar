// Social-protection programmes data + rule-based eligibility engine.
// NOTE: Amounts/criteria are indicative (based on public DSS / MoWCA info) and
// should be verified with the local office. This file is also the seed source
// for the MongoDB `schemes` collection later.

export type Category =
  | "Elderly"
  | "Disability"
  | "Women"
  | "Children & Education"
  | "Marginalised Communities"
  | "Food & Livelihood"
  | "Legal Aid";

export type Gender = "male" | "female" | "third";

export type Profile = {
  age: number;
  gender: Gender;
  disability: boolean;
  maritalStatus: "single" | "married" | "widowed" | "deserted";
  pregnant: boolean;
  student: boolean;
  annualIncome: number; // BDT / year (household)
  community: "none" | "hijra" | "bede" | "dalit" | "tea" | "ethnic";
  area: "rural" | "urban";
};

export type Scheme = {
  id: string;
  name: string;
  nameBn: string;
  category: Category;
  ministry: string;
  benefit: string;
  amountMonthly?: number;
  summary: string;
  criteria: string[];
  documents: string[];
  howToApply: string[];
  applyUrl?: string;
  check: (p: Profile) => { eligible: boolean; reason: string };
};

export const schemes: Scheme[] = [
  {
    id: "old-age-allowance",
    name: "Old Age Allowance",
    nameBn: "বয়স্ক ভাতা",
    category: "Elderly",
    ministry: "Department of Social Services (DSS)",
    benefit: "৳700 / month",
    amountMonthly: 700,
    summary: "Monthly cash support for low-income elderly citizens.",
    criteria: ["Men aged 65+, women aged 62+", "Annual income ≤ ৳45,000", "Permanent resident of the area"],
    documents: ["National ID (NID)", "Passport-size photo", "Mobile number (for Nagad/bKash payment)"],
    howToApply: ["Apply online at mis.bhata.gov.bd", "Or visit Upazila / City Social Services Office", "Verification by Union / Ward committee"],
    applyUrl: "https://mis.bhata.gov.bd",
    check: (p) => {
      const ageOk = p.gender === "female" ? p.age >= 62 : p.age >= 65;
      if (!ageOk) return { eligible: false, reason: "Minimum age is 65 (men) / 62 (women)." };
      if (p.annualIncome > 45000) return { eligible: false, reason: "Annual income must be ≤ ৳45,000." };
      return { eligible: true, reason: "You meet the age and income requirements." };
    },
  },
  {
    id: "widow-allowance",
    name: "Widow & Husband-Deserted Women Allowance",
    nameBn: "বিধবা ও স্বামী নিগৃহীতা ভাতা",
    category: "Women",
    ministry: "Department of Social Services (DSS)",
    benefit: "৳700 / month",
    amountMonthly: 700,
    summary: "Cash support for widowed or deserted women with low income.",
    criteria: ["Woman aged 18+", "Widowed or husband-deserted", "Annual income ≤ ৳45,000"],
    documents: ["NID", "Husband's death certificate or desertion proof", "Photo", "Mobile number"],
    howToApply: ["Apply at mis.bhata.gov.bd", "Or visit Upazila Social Services Office"],
    applyUrl: "https://mis.bhata.gov.bd",
    check: (p) => {
      if (p.gender !== "female") return { eligible: false, reason: "Only for women." };
      if (p.age < 18) return { eligible: false, reason: "Must be 18 or older." };
      if (!["widowed", "deserted"].includes(p.maritalStatus)) return { eligible: false, reason: "Must be widowed or husband-deserted." };
      if (p.annualIncome > 45000) return { eligible: false, reason: "Annual income must be ≤ ৳45,000." };
      return { eligible: true, reason: "You meet the marital status and income requirements." };
    },
  },
  {
    id: "disability-allowance",
    name: "Allowance for Persons with Disabilities",
    nameBn: "প্রতিবন্ধী ভাতা",
    category: "Disability",
    ministry: "Department of Social Services (DSS)",
    benefit: "৳900 – ৳1,000 / month",
    amountMonthly: 900,
    summary: "Monthly allowance for persons with disabilities registered in the Disability Information System.",
    criteria: ["Registered person with disability (Suborno Nagorik card)", "Annual income ≤ ৳36,000"],
    documents: ["Disability ID (Suborno Nagorik card)", "NID / Birth certificate", "Photo", "Mobile number"],
    howToApply: ["Get disability survey/ID from Upazila Social Services Office", "Apply at mis.bhata.gov.bd"],
    applyUrl: "https://mis.bhata.gov.bd",
    check: (p) => {
      if (!p.disability) return { eligible: false, reason: "Only for persons with disabilities." };
      if (p.annualIncome > 36000) return { eligible: false, reason: "Annual income must be ≤ ৳36,000." };
      return { eligible: true, reason: "You meet the disability and income requirements." };
    },
  },
  {
    id: "disability-stipend",
    name: "Education Stipend for Students with Disabilities",
    nameBn: "প্রতিবন্ধী শিক্ষার্থীদের শিক্ষা উপবৃত্তি",
    category: "Children & Education",
    ministry: "Department of Social Services (DSS)",
    benefit: "৳950 – ৳1,350 / month",
    amountMonthly: 950,
    summary: "Stipend for students with disabilities from primary to higher education.",
    criteria: ["Student with a disability", "Enrolled in an educational institution", "Aged 5+"],
    documents: ["Disability ID", "Student ID / institution certificate", "Birth certificate"],
    howToApply: ["Apply through your institution or Upazila Social Services Office"],
    check: (p) => {
      if (!p.disability) return { eligible: false, reason: "Only for students with disabilities." };
      if (!p.student) return { eligible: false, reason: "Must be currently enrolled as a student." };
      if (p.age < 5) return { eligible: false, reason: "Must be at least 5 years old." };
      return { eligible: true, reason: "You are a student with a disability." };
    },
  },
  {
    id: "mother-child-benefit",
    name: "Mother & Child Benefit Programme",
    nameBn: "মা ও শিশু সহায়তা কর্মসূচি",
    category: "Women",
    ministry: "Ministry of Women and Children Affairs (MoWCA)",
    benefit: "৳850 / month (up to 36 months)",
    amountMonthly: 850,
    summary: "Cash support for poor pregnant mothers to improve child nutrition.",
    criteria: ["Pregnant woman aged 20+", "Low-income household (≤ ৳96,000/yr)"],
    documents: ["NID", "Pregnancy certificate from health centre", "Mobile number"],
    howToApply: ["Apply online at imds.gov.bd", "Or contact Upazila Women Affairs Office"],
    applyUrl: "https://imds.gov.bd",
    check: (p) => {
      if (p.gender !== "female" || !p.pregnant) return { eligible: false, reason: "Only for pregnant women." };
      if (p.age < 20) return { eligible: false, reason: "Must be 20 or older." };
      if (p.annualIncome > 96000) return { eligible: false, reason: "Household income must be ≤ ৳96,000/yr." };
      return { eligible: true, reason: "You meet the pregnancy and income requirements." };
    },
  },
  {
    id: "vwb",
    name: "Vulnerable Women Benefit (VWB)",
    nameBn: "ভিডব্লিউবি কর্মসূচি",
    category: "Women",
    ministry: "Ministry of Women and Children Affairs (MoWCA)",
    benefit: "30 kg rice / month + skills training",
    summary: "Food support and livelihood training for poor and vulnerable rural women.",
    criteria: ["Woman aged 20–50", "Rural, ultra-poor household", "Widowed, deserted or household head preferred"],
    documents: ["NID", "Union Parishad certificate"],
    howToApply: ["Contact Union Parishad / Upazila Women Affairs Office"],
    check: (p) => {
      if (p.gender !== "female") return { eligible: false, reason: "Only for women." };
      if (p.age < 20 || p.age > 50) return { eligible: false, reason: "Age must be between 20 and 50." };
      if (p.area !== "rural") return { eligible: false, reason: "Only for rural households." };
      if (p.annualIncome > 60000) return { eligible: false, reason: "For ultra-poor households only." };
      return { eligible: true, reason: "You meet the age, area and income requirements." };
    },
  },
  {
    id: "hijra-livelihood",
    name: "Hijra Community Livelihood Programme",
    nameBn: "হিজড়া জনগোষ্ঠীর জীবনমান উন্নয়ন কর্মসূচি",
    category: "Marginalised Communities",
    ministry: "Department of Social Services (DSS)",
    benefit: "Allowance (50+) / stipend / skills training",
    amountMonthly: 700,
    summary: "Special allowance, education stipend and training for the Hijra / third-gender community.",
    criteria: ["Belongs to Hijra / third-gender community", "Allowance for 50+, stipend for students, training for others"],
    documents: ["NID or Birth certificate", "Community / UP certificate"],
    howToApply: ["Visit Upazila Social Services Office"],
    check: (p) => {
      if (p.gender !== "third" && p.community !== "hijra") return { eligible: false, reason: "Only for the Hijra / third-gender community." };
      return { eligible: true, reason: "You belong to the Hijra / third-gender community." };
    },
  },
  {
    id: "bede-livelihood",
    name: "Bede & Disadvantaged Community Programme",
    nameBn: "বেদে ও অনগ্রসর জনগোষ্ঠীর জীবনমান উন্নয়ন",
    category: "Marginalised Communities",
    ministry: "Department of Social Services (DSS)",
    benefit: "Allowance / stipend / training",
    amountMonthly: 700,
    summary: "Support for Bede, Dalit, Harijan and other disadvantaged communities.",
    criteria: ["Member of Bede, Dalit, Harijan or other disadvantaged community"],
    documents: ["NID / Birth certificate", "Community certificate"],
    howToApply: ["Visit Upazila Social Services Office"],
    check: (p) => {
      if (!["bede", "dalit"].includes(p.community)) return { eligible: false, reason: "Only for Bede / Dalit / disadvantaged communities." };
      return { eligible: true, reason: "You belong to an eligible community." };
    },
  },
  {
    id: "tea-worker",
    name: "Tea Garden Workers Livelihood Support",
    nameBn: "চা শ্রমিকদের জীবনমান উন্নয়ন কর্মসূচি",
    category: "Marginalised Communities",
    ministry: "Department of Social Services (DSS)",
    benefit: "৳5,000 one-time / year",
    summary: "Annual cash support for poor tea garden workers and families.",
    criteria: ["Tea garden worker or family member", "Low-income household"],
    documents: ["NID", "Garden worker certificate"],
    howToApply: ["Apply through garden management / Upazila Social Services Office"],
    check: (p) => {
      if (p.community !== "tea") return { eligible: false, reason: "Only for tea garden worker families." };
      return { eligible: true, reason: "You are from a tea garden worker family." };
    },
  },
  {
    id: "food-friendly",
    name: "Food Friendly Programme",
    nameBn: "খাদ্যবান্ধব কর্মসূচি",
    category: "Food & Livelihood",
    ministry: "Ministry of Food",
    benefit: "30 kg rice at ৳15/kg (lean months)",
    summary: "Subsidised rice for ultra-poor rural households during lean seasons.",
    criteria: ["Rural, ultra-poor household", "Not receiving another food-based programme"],
    documents: ["NID", "Union Parishad listing"],
    howToApply: ["Contact your Union Parishad chairman / member"],
    check: (p) => {
      if (p.area !== "rural") return { eligible: false, reason: "Only for rural households." };
      if (p.annualIncome > 60000) return { eligible: false, reason: "For ultra-poor households only." };
      return { eligible: true, reason: "You are a low-income rural household." };
    },
  },
  {
    id: "legal-aid",
    name: "Government Free Legal Aid",
    nameBn: "সরকারি আইনগত সহায়তা",
    category: "Legal Aid",
    ministry: "National Legal Aid Services Organization (NLASO)",
    benefit: "Free lawyer, mediation & legal advice",
    summary: "Free legal help for people who cannot afford a lawyer — hotline 16430.",
    criteria: ["Low-income person (≤ ৳1,50,000/yr)", "Or: women, children, persons with disabilities, elderly, victims of trafficking/violence"],
    documents: ["NID / any ID", "Case-related documents (if any)"],
    howToApply: ["Call 16430 (toll-free)", "Visit District Legal Aid Office at the Judge Court"],
    applyUrl: "https://nlaso.gov.bd",
    check: (p) => {
      const priority = p.gender !== "male" || p.disability || p.age >= 60 || p.age < 18 || p.community !== "none";
      if (p.annualIncome <= 150000 || priority) return { eligible: true, reason: "You qualify by income or priority group." };
      return { eligible: false, reason: "Income above ৳1,50,000 and not in a priority group." };
    },
  },
];

export const categories: Category[] = [
  "Elderly",
  "Disability",
  "Women",
  "Children & Education",
  "Marginalised Communities",
  "Food & Livelihood",
  "Legal Aid",
];

export function evaluate(profile: Profile) {
  return schemes.map((s) => ({ scheme: s, ...s.check(profile) }));
}

export function getScheme(id: string) {
  return schemes.find((s) => s.id === id);
}

/** A person can normally hold only one of these regular government allowances at a time. */
const ONE_AT_A_TIME = ["old-age-allowance", "widow-allowance", "disability-allowance", "hijra-livelihood", "bede-livelihood"];

/** Estimated monthly cash. The Hijra allowance is paid only from age 50 (stipend/training below that). */
export function monthlyCash(profile: Profile) {
  let regular = 0;
  let other = 0;
  for (const { scheme, eligible } of evaluate(profile)) {
    if (!eligible || (scheme.id === "hijra-livelihood" && profile.age < 50)) continue;
    const amount = scheme.amountMonthly ?? 0;
    if (ONE_AT_A_TIME.includes(scheme.id)) regular = Math.max(regular, amount);
    else other += amount;
  }
  return regular + other;
}
