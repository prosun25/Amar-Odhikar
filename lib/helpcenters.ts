export type HelpCenter = {
  id: string;
  name: string;
  type: "Legal Aid" | "Social Services" | "Women & Children" | "Disability" | "NGO";
  district: string;
  address: string;
  phone: string;
  hours: string;
};

// Sample directory (simulated data for demo — to be moved to MongoDB).
export const helpCenters: HelpCenter[] = [
  { id: "h1", name: "District Legal Aid Office, Dhaka", type: "Legal Aid", district: "Dhaka", address: "Judge Court Building, Old Dhaka", phone: "16430", hours: "Sun–Thu, 9am–5pm" },
  { id: "h2", name: "Upazila Social Services Office, Savar", type: "Social Services", district: "Dhaka", address: "Upazila Parishad Complex, Savar", phone: "+880 2-7745123", hours: "Sun–Thu, 9am–5pm" },
  { id: "h3", name: "One-Stop Crisis Centre, DMCH", type: "Women & Children", district: "Dhaka", address: "Dhaka Medical College Hospital", phone: "109", hours: "24/7" },
  { id: "h4", name: "Protibondhi Sheba O Sahajjo Kendro, Mirpur", type: "Disability", district: "Dhaka", address: "Section 14, Mirpur", phone: "+880 1700-000111", hours: "Sat–Thu, 9am–4pm" },
  { id: "h5", name: "District Legal Aid Office, Chattogram", type: "Legal Aid", district: "Chattogram", address: "Court Building, Kotwali", phone: "16430", hours: "Sun–Thu, 9am–5pm" },
  { id: "h6", name: "District Social Services Office, Chattogram", type: "Social Services", district: "Chattogram", address: "Agrabad Commercial Area", phone: "+880 31-710234", hours: "Sun–Thu, 9am–5pm" },
  { id: "h7", name: "Tea Workers Welfare Desk, Sreemangal", type: "NGO", district: "Moulvibazar", address: "Sreemangal Bazar Road", phone: "+880 1700-000222", hours: "Sat–Thu, 10am–5pm" },
  { id: "h8", name: "District Legal Aid Office, Sylhet", type: "Legal Aid", district: "Sylhet", address: "Judge Court, Sylhet", phone: "16430", hours: "Sun–Thu, 9am–5pm" },
  { id: "h9", name: "Women Affairs Office, Rajshahi", type: "Women & Children", district: "Rajshahi", address: "Shaheb Bazar", phone: "+880 721-775566", hours: "Sun–Thu, 9am–5pm" },
  { id: "h10", name: "Upazila Social Services Office, Khulna Sadar", type: "Social Services", district: "Khulna", address: "Upazila Complex, Khulna", phone: "+880 41-720011", hours: "Sun–Thu, 9am–5pm" },
  { id: "h11", name: "CRP Disability Support Centre", type: "Disability", district: "Dhaka", address: "Chapain, Savar", phone: "+880 2-7745464", hours: "Sat–Thu, 8am–4pm" },
  { id: "h12", name: "Bandhu Social Welfare Society", type: "NGO", district: "Dhaka", address: "Mohammadpur, Dhaka", phone: "+880 1700-000333", hours: "Sat–Thu, 10am–6pm" },
];

export const hotlines = [
  { number: "999", label: "National Emergency" },
  { number: "109", label: "Violence against Women & Children" },
  { number: "16430", label: "Govt. Free Legal Aid" },
  { number: "333", label: "Govt. Info & Services" },
  { number: "1098", label: "Child Helpline" },
];

export const districts = Array.from(new Set(helpCenters.map((h) => h.district))).sort();
