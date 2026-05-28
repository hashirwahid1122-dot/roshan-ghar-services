import {
  Wrench, Zap, Hammer, Snowflake, PaintBucket, Sparkles, Drill,
  Bug, Tv, Refrigerator, ShowerHead, Wind,
} from "lucide-react";

export type Category = {
  id: string;
  name: string;
  urdu: string;
  icon: any;
  color: string;
  basePrice: number;
  description: string;
};

export const categories: Category[] = [
  { id: "electrician", name: "Electrician", urdu: "الیکٹریشن", icon: Zap, color: "#f59e0b", basePrice: 800, description: "Wiring, switches, fans, lights, inverters." },
  { id: "plumber", name: "Plumber", urdu: "پلمبر", icon: Wrench, color: "#0ea5e9", basePrice: 700, description: "Leaks, taps, drainage, water tanks." },
  { id: "carpenter", name: "Carpenter", urdu: "بڑھئی", icon: Hammer, color: "#a16207", basePrice: 900, description: "Furniture repair, doors, polishing." },
  { id: "ac-tech", name: "AC Technician", urdu: "اے سی ٹیکنیشن", icon: Snowflake, color: "#06b6d4", basePrice: 1500, description: "AC service, gas refill, installation." },
  { id: "painter", name: "Painter", urdu: "پینٹر", icon: PaintBucket, color: "#ef4444", basePrice: 1200, description: "Interior, exterior, polish, distemper." },
  { id: "cleaner", name: "Cleaner", urdu: "صفائی", icon: Sparkles, color: "#10b981", basePrice: 1800, description: "Home deep clean, sofa, kitchen." },
  { id: "handyman", name: "Handyman", urdu: "ہینڈی مین", icon: Drill, color: "#8b5cf6", basePrice: 600, description: "Small fixes, mounting, assembly." },
  { id: "pest", name: "Pest Control", urdu: "کیڑے مار", icon: Bug, color: "#84cc16", basePrice: 2500, description: "Cockroaches, termites, mosquitoes." },
  { id: "appliance", name: "Appliance Repair", urdu: "اپلائنس", icon: Tv, color: "#6366f1", basePrice: 1100, description: "TV, microwave, washing machine." },
  { id: "fridge", name: "Refrigerator", urdu: "فریج", icon: Refrigerator, color: "#3b82f6", basePrice: 1300, description: "Cooling issues, gas, compressor." },
  { id: "geyser", name: "Geyser Service", urdu: "گیزر", icon: ShowerHead, color: "#f43f5e", basePrice: 1000, description: "Geyser install, repair, cleaning." },
  { id: "ro", name: "Water Filter", urdu: "واٹر فلٹر", icon: Wind, color: "#0d9488", basePrice: 1400, description: "RO install, filter change." },
];

export type Provider = {
  id: string;
  name: string;
  categoryId: string;
  rating: number;
  reviews: number;
  jobs: number;
  experience: number;
  priceFrom: number;
  city: string;
  area: string;
  etaMin: number;
  verified: boolean;
  bio: string;
};

const firstNames = ["Imran", "Asif", "Bilal", "Rehan", "Adeel", "Kashif", "Faisal", "Wasim", "Tariq", "Salman", "Hamza", "Usman", "Zubair", "Naveed", "Junaid"];
const lastNames = ["Khan", "Ahmed", "Malik", "Hussain", "Raza", "Iqbal", "Butt", "Cheema", "Shah", "Qureshi"];
const areas = ["Gulberg, Lahore", "DHA, Karachi", "F-10, Islamabad", "Bahria Town, Rwp", "Johar Town, Lahore", "Clifton, Karachi", "G-9, Islamabad", "Saddar, Rwp"];

let seed = 1;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

export const providers: Provider[] = categories.flatMap((c, ci) =>
  Array.from({ length: 5 }).map((_, i): Provider => {
    const r = rnd();
    return {
      id: `${c.id}-${i}`,
      name: `${firstNames[(ci * 5 + i) % firstNames.length]} ${lastNames[(ci + i) % lastNames.length]}`,
      categoryId: c.id,
      rating: +(4.2 + r * 0.8).toFixed(1),
      reviews: 30 + Math.floor(r * 400),
      jobs: 50 + Math.floor(r * 900),
      experience: 2 + Math.floor(r * 12),
      priceFrom: c.basePrice + Math.floor(r * 400),
      city: areas[i % areas.length].split(",")[1]?.trim() ?? "Lahore",
      area: areas[i % areas.length],
      etaMin: 20 + Math.floor(r * 40),
      verified: r > 0.2,
      bio: `${c.name} with hands-on experience. Punctual, neat, and CNIC verified by KaamConnect.`,
    };
  })
);

export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const getProvider = (id: string) => providers.find((p) => p.id === id);
export const providersByCategory = (id: string) => providers.filter((p) => p.categoryId === id);

// Convert a registered worker (from the store) into a Provider-shaped object
// so the existing provider/book pages can render and book them.
export function workerToProvider(w: {
  id: string; name: string; categoryId: string; city: string; area: string;
  experience: number; bio?: string; hourlyRate: number;
  rating: number; ratingCount: number;
}): Provider {
  const cat = getCategory(w.categoryId);
  return {
    id: w.id,
    name: w.name,
    categoryId: w.categoryId,
    rating: w.rating > 0 ? w.rating : 5.0,
    reviews: w.ratingCount,
    jobs: w.ratingCount,
    experience: w.experience,
    priceFrom: w.hourlyRate || cat?.basePrice || 500,
    city: w.city,
    area: `${w.area}, ${w.city}`,
    etaMin: 30,
    verified: true,
    bio: w.bio || `${cat?.name ?? "Professional"} on KaamConnect.`,
  };
}

export const popularServices = ["AC Service", "Deep Cleaning", "Leak Repair", "Wiring Fix", "Geyser Install", "Pest Control"];

export const promos = [
  { code: "FIRST200", label: "Rs 200 off first booking" },
  { code: "AC15", label: "15% off AC services" },
  { code: "CLEAN500", label: "Rs 500 off deep cleaning" },
];
