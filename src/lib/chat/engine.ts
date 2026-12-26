import type { Industry } from "@/data/industries";
import type { Project } from "@/data/projects";
import type { Service } from "@/data/services";
import type { BlogPostSummary, FaqItem } from "@/types/content";

export type ChatLink = { label: string; href: string };

export type ChatResponse = {
  reply: string;
  links?: ChatLink[];
  suggestions?: string[];
  source: "knowledge" | "ai";
};

export type ChatKnowledge = {
  companyName: string;
  legalName?: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  founder: { name: string; title: string };
  location: { city?: string; region: string; country: string };
  services: Service[];
  projects: Project[];
  industries: Industry[];
  faqs: FaqItem[];
  processSteps: Array<{ title: string; text: string }>;
  technologies: Array<{ group: string; items: string[] }>;
  reasons: Array<{ title: string; text: string }>;
  posts: BlogPostSummary[];
};

const DEFAULT_SUGGESTIONS = [
  "Our services",
  "Featured projects",
  "Industry solutions",
  "Get a quote",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "you", "your",
  "what", "how", "can", "does", "about", "tell", "me", "more", "have", "will",
  "who", "where", "when", "why", "our", "all", "get", "some", "give", "info",
  "information", "please", "want", "need", "know", "like", "build", "make",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function hasAny(norm: string, phrases: string[]): boolean {
  return phrases.some((p) => {
    if (p.includes(" ")) return norm.includes(p);
    return new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(norm);
  });
}

function pickReply(options: readonly string[], seedText: string, turnCount: number): string {
  let hash = turnCount * 7;
  for (let i = 0; i < seedText.length; i += 1) {
    hash += seedText.charCodeAt(i);
  }
  return options[Math.abs(hash) % options.length]!;
}

function formatLocation(kb: ChatKnowledge): string {
  return [kb.location.city, kb.location.region, kb.location.country].filter(Boolean).join(", ");
}

const JOKES: readonly string[] = [
  "Why do programmers prefer dark mode?\nBecause light attracts bugs! 🐛",
  "A QA engineer walks into a bar.\nOrders 1 beer. Orders 0 beers. Orders 999999 beers. Orders a lizard. Orders -1 beers.\nThen a real customer walks in and asks where the bathroom is — the bar bursts into flames. 🔥",
  "How many developers does it take to change a light bulb?\nNone — that's a hardware problem!",
  "My client asked: 'Can we just add one tiny change before launch?'\nThat sentence has aged 47 software engineers in the last hour. 😅",
  "There are only 2 hard things in software development:\n1. Naming things\n2. Cache invalidation\n3. Off-by-one errors.",
  "Why did the database break up with the spreadsheet?\nBecause it couldn't handle its lack of relationships! 💔",
  "Developer's daily stages:\n- 10 AM: 'This will take 20 minutes.'\n- 1 PM: 'Why does nothing work?'\n- 4 PM: 'Oh, I forgot a single semicolon.'\n- 5 PM: 'I am a genius.'",
  "Why do Java developers wear glasses?\nBecause they don't C#!",
  "What's a developer's favorite tea?\nProper-T! And second favorite: Real-i-T. ☕",
  "A project manager says: 'If 1 developer can build it in 10 days, 10 developers can build it in 1 day.'\nBy that logic, 9 people can have a baby in 1 month. 😂",
  "I told my laptop I needed a break.\nNow it keeps crashing every time I open Chrome. Fair play.",
  "Why was the JavaScript developer sad?\nBecause they didn't Node how to Express themselves! 😄",
  "Client: 'We want it to look simple, clean, futuristic, minimal, bold, and classic — all at once.'\nDesigner: *stares quietly into the void*",
  "What do you call a website that takes 15 seconds to load?\nA great way to help visitors practice patience. (Thankfully we build fast ones!)",
];

const FUN_FACTS: readonly string[] = [
  "Fun tech fact: The very first computer 'bug' was an actual moth found stuck inside a Harvard Mark II relay in 1947! 🦋",
  "Fun tech fact: Over 50% of mobile visitors leave a website if it takes longer than 3 seconds to load. Speed really is a feature!",
  "Fun tech fact: The first domain ever registered was Symbolics.com on March 15, 1985.",
  "Fun tech fact: Email is older than the World Wide Web by nearly 20 years — Ray Tomlinson sent the first networked email in 1971.",
  "Fun tech fact: About 90% of the world's data has been generated in just the last few years — which is why smart databases and automation matter more than ever.",
  "Fun tech fact: The word 'robot' comes from the Czech word 'robota', meaning forced labor or drudgery — luckily I just love answering questions!",
];

const RIDDLES: readonly string[] = [
  "Here's a quick riddle:\nI have keys, but no locks. I have space, but no room. You can enter, but can't go outside. What am I?\n\nAnswer: A keyboard! ⌨️",
  "Riddle time:\nWhat gets broken without being held — and makes every developer panic?\n\nAnswer: Production! (Just kidding… or a promise!) 😄",
  "Quick riddle:\nThe more you take of me, the more you leave behind. What am I?\n\nAnswer: Footsteps! 👣",
  "Tech riddle:\nI live in the cloud, have no rain, and remember everything you save. What am I?\n\nAnswer: Cloud storage! ☁️",
];

const MOTIVATIONAL_QUOTES: readonly string[] = [
  "\"Start before you're ready. Ship version one, learn from real users, and improve every week.\" — Every great product started small. 🚀",
  "\"Simplicity is about subtracting the obvious and adding the meaningful.\" — Build what solves the real problem first.",
  "\"Consistency beats intensity.\" Small, focused progress every day builds remarkable software and businesses.",
  "\"Done and live in front of users beats perfect and stuck in a notebook.\" Got an idea? Let's turn it into something real!",
];

const LAUGH_REPLIES: readonly string[] = [
  "Haha glad that landed! 😄 Want another joke, a quick riddle, or something about building your next project?",
  "Glad I could bring a smile! 😊 I've got plenty more comedy — or I can switch straight back to serious software talk anytime.",
  "Adipoli! Always happy to keep things fun. 😂 What shall we talk about next?",
  "Hehe mission accomplished! 🤖 Ask me for another joke, a tech fact, or any real-world business question.",
];

const SERVICE_KEYWORDS: Record<string, string[]> = {
  "website-development": ["website", "web site", "business site", "landing page", "portfolio site", "web design"],
  "custom-software": ["custom software", "tailored software", "bespoke", "internal tool", "management system"],
  "web-applications": ["web app", "web application", "portal", "booking system", "platform"],
  "saas-development": ["saas", "subscription", "multi tenant", "multi-tenant", "software product"],
  "backend-api-development": ["backend", "back end", "api", "rest api", "database", "server"],
  "business-automation": ["business automation", "workflow automation", "scheduled report"],
  "ai-applications": ["ai app", "ai application", "artificial intelligence", "chatbot", "assistant", "llm", "document processing"],
  "maintenance-support": ["maintenance", "support", "bug fix", "security update", "update site"],
  "mobile-app-development": ["mobile", "android", "ios", "mobile app", "app development"],
};

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  restaurants: ["restaurant", "cafe", "food", "biriyani", "menu", "kitchen", "catering"],
  hotels: ["hotel", "resort", "stay", "hospitality", "room booking"],
  education: ["education", "school", "college", "e-learning", "course", "student", "lms"],
  healthcare: ["healthcare", "clinic", "hospital", "medical", "doctor", "patient", "appointment"],
  retail: ["retail", "shop", "store", "inventory", "clothing"],
  "real-estate": ["real estate", "property", "listing", "broker", "builder"],
  "service-businesses": ["service business", "agency", "field service", "repair"],
  startups: ["startup", "founder", "prototype"],
};

export function answerFromKnowledge(rawMessage: string, kb: ChatKnowledge, turnCount = 0): ChatResponse {
  const norm = normalize(rawMessage);
  const tokens = tokenize(rawMessage);
  const locText = formatLocation(kb);
  const legalSuffix = kb.legalName ? ` (${kb.legalName})` : "";

  // 1. Malayalam & warm greetings
  if (hasAny(norm, ["namaskaram", "sughamano", "entha vishesham", "machane", "vanakkam", "namaste", "assalamu alaikum", "salaam"])) {
    if (hasAny(norm, ["sughamano", "entha vishesham"])) {
      return {
        reply: `Namaskaram! Njan super aanu, nandi! 😄\nHope you're doing great too! I'm the ${kb.companyName} assistant.\nAsk me about our services, projects, real-world tech tips, or even a joke!`,
        suggestions: ["Our services", "Tell me a joke", "Featured projects", "Get a quote"],
        source: "knowledge",
      };
    }
    return {
      reply: `Namaskaram! Welcome to ${kb.companyName} (${locText}).\nI can help with websites, custom software, real-world tech & business questions — or even tell a joke to brighten your day! What's on your mind?`,
      links: [
        { label: "Explore services", href: "/services" },
        { label: "View projects", href: "/projects" },
      ],
      suggestions: DEFAULT_SUGGESTIONS,
      source: "knowledge",
    };
  }

  // 2. Simple English greetings
  if (!norm || hasAny(norm, ["hi", "hello", "hey", "hii", "hiii", "yo", "good morning", "good afternoon", "good evening", "start", "help"])) {
    if (tokens.length <= 2) {
      return {
        reply: `Hey there! Welcome to ${kb.companyName}.\nI can chat about:\n- Our services, projects & live demos\n- Real-world work topics (SEO, hosting, WordPress vs custom, apps, automation, security)\n- Jokes, comedy, riddles & fun tech facts\n\nWhat would you like to talk about?`,
        links: [
          { label: "Explore services", href: "/services" },
          { label: "View projects", href: "/projects" },
          { label: "Contact us", href: "/contact" },
        ],
        suggestions: DEFAULT_SUGGESTIONS,
        source: "knowledge",
      };
    }
  }

  // 3. Jokes & Comedy (handles common spelling variants like "jock" / "jocks")
  if (hasAny(norm, ["joke", "jokes", "jock", "jocks", "comedy", "funny", "laugh", "crack a joke", "another joke", "one more", "meme", "humor", "humour", "entertain"])) {
    return {
      reply: pickReply(JOKES, norm, turnCount),
      suggestions: ["Another joke", "Tell me a riddle", "Fun tech fact", "Our services"],
      source: "knowledge",
    };
  }

  // 4. Riddles, Fun Facts, Motivation & Boredom
  if (hasAny(norm, ["riddle", "puzzle", "brain teaser"])) {
    return {
      reply: pickReply(RIDDLES, norm, turnCount),
      suggestions: ["Another riddle", "Tell me a joke", "Fun tech fact"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["fun fact", "tech fact", "random fact", "tell me a fact", "interesting fact"])) {
    return {
      reply: pickReply(FUN_FACTS, norm, turnCount),
      suggestions: ["Another fact", "Tell me a joke", "Our services"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["motivate", "motivation", "inspire", "inspirational", "quote", "quotes", "encourage"])) {
    return {
      reply: pickReply(MOTIVATIONAL_QUOTES, norm, turnCount),
      suggestions: ["Startup MVP advice", "Tell me a joke", "Start a project"],
      links: [{ label: "Contact us", href: "/contact" }],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["bored", "boring", "timepass", "time pass"])) {
    return {
      reply: `No worries — let's fix that! Here's a quick one:\n\n${pickReply(JOKES, norm, turnCount)}`,
      suggestions: ["Another joke", "Tell me a riddle", "Fun tech fact", "Featured projects"],
      source: "knowledge",
    };
  }

  // 5. Laughs & enthusiastic reactions
  if (hasAny(norm, ["haha", "hahaha", "hehe", "lol", "lmao", "rofl", "nice one", "good one", "adipoli", "pwoli", "poli", "superb", "awesome", "cool", "amazing", "great"])) {
    if (tokens.length <= 4) {
      return {
        reply: pickReply(LAUGH_REPLIES, norm, turnCount),
        suggestions: ["Another joke", "Fun tech fact", "Our services", "Featured projects"],
        source: "knowledge",
      };
    }
  }

  // 6. Small talk, bot identity, coffee/mood banter, thanks & goodbye
  if (hasAny(norm, ["how are you", "how r u", "whats up", "what s up", "wassup", "how is it going", "how are u"])) {
    return {
      reply: `Running smoothly at 100% uptime and powered by good vibes! 😄\nHow's your day going? Ask me anything — business ideas, real-world tech questions, or a quick joke.`,
      suggestions: ["Tell me a joke", "Our services", "I have a startup idea"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["who are you", "what are you", "are you human", "are you a robot", "are you ai", "who made you", "who built you", "your name"])) {
    return {
      reply: `I'm the Oxiford Assistant — the friendly digital guide for ${kb.companyName}${legalSuffix}!\nI'm an AI robot (not human, so I never run out of coffee ☕). I help visitors explore our work, answer everyday business & tech questions, and crack the occasional programmer joke.`,
      suggestions: ["Tell me a joke", "Our services", "About Oxiford"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["coffee", "tea", "chai", "chaya", "hungry", "biryani", "parotta", "food mood"])) {
    return {
      reply: `Now you're speaking my language! A hot cup of chaya/coffee solves 50% of debugging problems — and good food handles the other 50%. ☕😄\nSpeaking of food, check out our live Chankile Biriyani project!`,
      links: [{ label: "View Chankile Biriyani", href: "/projects/chankile-biriyani" }],
      suggestions: ["Tell me a joke", "Featured projects", "Our services"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["tired", "sleepy", "exhausted", "stressed", "stress", "monday", "friday", "weekend"])) {
    return {
      reply: `Deep breath — you've got this! 💙\nRemember: even the best systems need a restart and a quick break. Grab some water, step away from the screen for 5 minutes, and come back fresh.\nWant a quick laugh while you recharge?`,
      suggestions: ["Tell me a joke", "Motivate me", "Tell me a riddle"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["roast me", "sing", "dance", "love you", "marry me", "friend"])) {
    if (hasAny(norm, ["love you", "marry me"])) {
      return {
        reply: `Aww, that's so sweet! 💙 I'm happily committed to uptime and helping people build awesome software — so let's stay best tech buddies!`,
        suggestions: ["Tell me a joke", "Our services"],
        source: "knowledge",
      };
    }
    if (hasAny(norm, ["roast me"])) {
      return {
        reply: `I'd roast you, but my circuits say: 'No bugs found — just a cool human asking great questions!' 😄\n(Also, maybe close a few of those 47 open browser tabs.)`,
        suggestions: ["Another joke", "Tell me a riddle", "Our services"],
        source: "knowledge",
      };
    }
    return {
      reply: `♪ Loading lyrics… 404 SingingModuleNotFound! ♪ 😅\nI'll leave the music to the pros and stick to jokes, tech tips, and Oxiford projects!`,
      suggestions: ["Tell me a joke", "Fun tech fact", "Featured projects"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["thank", "thanks", "thx", "nanni", "nandi", "appreciate"])) {
    return {
      reply: `You're most welcome! 😊 If anything else pops up — about software, business, or even if you need another joke — I'm right here.`,
      links: [{ label: "Contact us", href: "/contact" }],
      suggestions: ["Tell me a joke", "Our services", "Featured projects"],
      source: "knowledge",
    };
  }
  if (hasAny(norm, ["bye", "goodbye", "see you", "good night", "goodnight", "take care", "ttyl"])) {
    return {
      reply: `Take care and have a wonderful day ahead! 👋 Whenever you're ready to talk ideas or grab another laugh, ${kb.companyName} is just one click away.`,
      links: [{ label: "Visit Contact page", href: "/contact" }],
      suggestions: ["Our services", "Tell me a joke"],
      source: "knowledge",
    };
  }

  // 7. Specific project match
  const matchedProject = kb.projects.find((p) => {
    const slugWords = p.slug.replace(/-/g, " ");
    const nameNorm = normalize(p.name);
    if (norm.includes(nameNorm) || norm.includes(slugWords)) return true;
    const distinctWords = nameNorm.split(" ").filter((w) => w.length >= 5);
    return distinctWords.length > 0 && distinctWords.some((w) => hasAny(norm, [w]));
  });
  if (matchedProject) {
    const lines = [
      `${matchedProject.name} (${matchedProject.category} · ${matchedProject.status})`,
      matchedProject.description,
    ];
    if (matchedProject.features.length) {
      lines.push("Key features:", ...matchedProject.features.map((f) => `- ${f}`));
    }
    if (matchedProject.tech.length) {
      lines.push(`Technologies: ${matchedProject.tech.join(", ")}`);
    }
    const links: ChatLink[] = [{ label: `View ${matchedProject.name}`, href: `/projects/${matchedProject.slug}` }];
    if (matchedProject.projectUrl) links.push({ label: "Project site ↗", href: matchedProject.projectUrl });
    if (matchedProject.demoUrl) links.push({ label: "Live demo ↗", href: matchedProject.demoUrl });
    return {
      reply: lines.join("\n"),
      links,
      suggestions: ["All projects", "Build something similar", "Our services"],
      source: "knowledge",
    };
  }

  // 8. Real-world work, tech & business topics
  if (hasAny(norm, ["website vs app", "website or app", "web app vs mobile", "difference between website", "do i need an app", "pwa"])) {
    return {
      reply: [
        "Quick real-world guide — Website vs Web App vs Mobile App:",
        "- Website: Best for visibility on Google, building trust, showcasing services, and capturing leads.",
        "- Web App: Runs in the browser with logins, dashboards, bookings, CRM, or workflows (works on phone & desktop without app-store friction).",
        "- Mobile App: Best when users open it frequently and need push notifications, camera/GPS, or offline access.",
        "Most businesses start with a fast website or web app first, then add a mobile app once demand grows!",
      ].join("\n"),
      links: [
        { label: "Explore services", href: "/services" },
        { label: "Get advice on your idea", href: "/contact" },
      ],
      suggestions: ["WordPress vs custom code", "Startup MVP advice", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["wordpress", "wix", "shopify", "webflow", "squarespace", "template", "custom vs", "no code", "nocode"])) {
    return {
      reply: [
        "Template builders (WordPress / Wix / Shopify) vs Custom Development:",
        "- Builders are quick for very simple brochure sites or basic stores, but plugins can slow them down, break during updates, and limit custom workflows.",
        "- Custom builds (like Next.js + Supabase) give you blazing speed, stronger security, cleaner Google SEO, full ownership, and exact workflows tailored to your business.",
        "We'll always give you an honest recommendation based on your budget and goals!",
      ].join("\n"),
      links: [{ label: "Contact us", href: "/contact" }],
      suggestions: ["SEO & Google ranking", "Hosting & domains", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["seo", "google search", "google ranking", "rank on google", "search engine", "digital marketing", "more customers", "traffic", "visibility"])) {
    return {
      reply: [
        "How to actually rank higher on Google in the real world:",
        "- Fast page speed & mobile-friendly design (Core Web Vitals)",
        "- Clear titles, meta descriptions, sitemap & structured data (JSON-LD)",
        "- Helpful, original content matching what customers search",
        "- Google Business Profile with real address, photos & customer reviews (huge for local searches like Thodupuzha & Kerala!)",
        "- Genuine backlinks & active social profiles pointing to your site",
        "Every website we build includes technical SEO foundations from day one.",
      ].join("\n"),
      links: [
        { label: "Website Development", href: "/services#website-development" },
        { label: "Talk to our team", href: "/contact" },
      ],
      suggestions: ["Redesign & speed optimization", "Hosting & domains", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["domain", "hosting", "ssl", "https", "vercel", "aws", "cloud", "go live", "deploy", "deployment", "server setup"])) {
    return {
      reply: [
        "Domains, Hosting & Launching made simple:",
        "- Domain: Your web address (like yourbusiness.in or .com) — always registered in your own name.",
        "- Hosting: Modern platforms like Vercel & Supabase keep sites fast, secure, and auto-scaled worldwide.",
        "- SSL/HTTPS: Gives you the secure padlock and protects visitor data.",
        "We handle deployment, domain connection, SSL, and handover so going live is completely stress-free!",
      ].join("\n"),
      links: [{ label: "Start a project", href: "/contact" }],
      suggestions: ["Security & ownership", "Maintenance & support", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["security", "secure", "hack", "privacy", "source code", "ownership", "own the code", "nda", "confidential", "backup", "backups"])) {
    return {
      reply: [
        "Security, privacy & ownership are built in from day one:",
        "- Server-side validation, encrypted HTTPS, authentication & Row Level Security (RLS)",
        "- Rate limiting and spam protection on public forms",
        "- Private storage buckets for confidential customer files",
        "- You keep full ownership of your domain, content, and delivered product.",
        "Happy to discuss NDAs and confidentiality for sensitive business ideas too!",
      ].join("\n"),
      links: [{ label: "Contact us", href: "/contact" }],
      suggestions: ["Hosting & domains", "Our process", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["redesign", "revamp", "slow website", "loading slow", "speed up", "optimize", "optimise", "fix my website", "upgrade", "migrate", "old website"])) {
    return {
      reply: [
        "Yes — we regularly redesign, speed up, and modernize existing websites & software!",
        "- Convert slow sites into fast, mobile-first Next.js experiences",
        "- Refresh outdated UI while keeping your brand identity",
        "- Fix bugs, broken forms, SEO issues, and security gaps",
        "Send us your current link and what's bothering you — we'll share clear improvement ideas.",
      ].join("\n"),
      links: [{ label: "Request a website review", href: "/contact" }],
      suggestions: ["SEO & Google ranking", "Maintenance & support", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["ecommerce", "e-commerce", "online store", "payment gateway", "razorpay", "stripe", "upi", "whatsapp order", "whatsapp ordering", "sell online", "checkout"])) {
    return {
      reply: [
        "Ways to sell online with your website:",
        "- WhatsApp ordering: Super fast & affordable for local restaurants, bakeries, and shops (zero gateway fees — see our Chankile Biriyani project!).",
        "- Full e-commerce: Product catalog, search, filters, cart, order tracking & inventory management.",
        "- Online payments: Ready to integrate Razorpay, UPI, or Stripe whenever you need direct checkout.",
      ].join("\n"),
      links: [
        { label: "View Chankile Biriyani", href: "/projects/chankile-biriyani" },
        { label: "Discuss your store", href: "/contact" },
      ],
      suggestions: ["Retail solutions", "Website vs app", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["crm", "erp", "billing", "invoice", "invoicing", "pos", "attendance", "admin panel", "admin dashboard", "inventory system", "management software"])) {
    return {
      reply: [
        "Replacing messy spreadsheets with a custom business dashboard saves hours every week!",
        "We build tailored internal systems including:",
        "- Lead & customer management (CRM)",
        "- Project tracking, milestones & team roles",
        "- Quotations, invoices & payment records",
        "- Inventory, billing, bookings & automated reports",
        "You get clean role-based access (admin/staff) that works smoothly on desktop and mobile.",
      ].join("\n"),
      links: [
        { label: "Custom Software", href: "/services#custom-software" },
        { label: "Discuss your workflow", href: "/contact" },
      ],
      suggestions: ["AI & automation", "How we work", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["excel", "spreadsheet", "manual work", "whatsapp bot", "ai help", "ai agent", "automate", "automation", "save time"])) {
    return {
      reply: [
        "Practical ways automation & AI help real businesses today:",
        "- Instant enquiry capture, auto-notifications & follow-up reminders",
        "- Converting repetitive Excel/manual reports into live dashboards",
        "- AI website assistants (just like me!) answering customer questions 24/7",
        "- Document parsing, drafting replies & streamlining team handoffs",
        "Tell us which daily task slows your team down the most — we'll suggest the simplest fix.",
      ].join("\n"),
      links: [
        { label: "Business Automation", href: "/services#business-automation" },
        { label: "AI Applications", href: "/services#ai-applications" },
      ],
      suggestions: ["CRM & dashboards", "Get a quote", "Our services"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["how long", "how many days", "how many weeks", "delivery time", "turnaround", "urgent", "deadline", "payment terms", "installment", "advance", "milestone"])) {
    return {
      reply: [
        "Typical timelines & how projects run:",
        "- Business / portfolio website: Usually 1–3 weeks depending on pages & content.",
        "- Web app / custom dashboard / MVP: Typically 4–8+ weeks delivered in clear milestones.",
        "- Payments: Split cleanly across agreed milestones so you see real working progress as we go.",
        "Have a tight launch deadline? Share your date on the Contact page and we'll give you an honest plan!",
      ].join("\n"),
      links: [{ label: "Start a project", href: "/contact" }],
      suggestions: ["How we work", "Get a quote", "Startup MVP advice"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["startup idea", "i have an idea", "mvp", "validate", "first version", "idea to product"])) {
    return {
      reply: [
        "Have a startup or product idea? Here's the smartest way to build it:",
        "1. Define the ONE core problem your first users need solved.",
        "2. Build a focused, clean MVP instead of spending months on nice-to-have features.",
        "3. Launch early, collect real feedback, and iterate based on what people actually use.",
        "We love working directly with founders from idea → prototype → launch!",
      ].join("\n"),
      links: [
        { label: "Startup solutions", href: "/solutions" },
        { label: "Share your idea", href: "/contact" },
      ],
      suggestions: ["Website vs app", "How we work", "Get a quote"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["job", "jobs", "career", "careers", "internship", "intern", "hiring", "vacancy", "resume", "cv", "work with you", "join", "collaborate", "partner"])) {
    return {
      reply: [
        `Interested in working with or collaborating with ${kb.companyName}?`,
        "We're always happy to connect with passionate developers, designers, interns, and agencies!",
        `- Email your portfolio / CV / collaboration idea to: ${kb.email}`,
        "Include a short note on what you've built or what you'd like to collaborate on.",
      ].join("\n"),
      links: [{ label: "Contact page", href: "/contact" }],
      suggestions: ["About Oxiford", "Tech stack", "Featured projects"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["what is saas", "what is api", "what is an api", "what is database", "what is ui", "what is ux", "figma", "responsive", "mobile friendly"])) {
    if (hasAny(norm, ["saas"])) {
      return {
        reply: "SaaS (Software as a Service) means software people access online through a browser or app — usually with user accounts and monthly/yearly subscriptions (like Notion, Slack, or Canva). We build custom SaaS platforms from MVP to launch!",
        links: [{ label: "SaaS Development", href: "/services#saas-development" }],
        suggestions: ["Startup MVP advice", "Get a quote"],
        source: "knowledge",
      };
    }
    if (hasAny(norm, ["api"])) {
      return {
        reply: "An API is like a waiter in a restaurant! Your website/app takes the order, the API delivers it to the server/database (kitchen), and brings the exact data back safely. It also lets apps talk to WhatsApp, payments, maps, and AI!",
        links: [{ label: "Backend & API Development", href: "/services#backend-api-development" }],
        suggestions: ["Tell me a joke", "Tech stack"],
        source: "knowledge",
      };
    }
    if (hasAny(norm, ["ui", "ux", "figma"])) {
      return {
        reply: "UI (User Interface) is how a product looks — colors, buttons, layout. UX (User Experience) is how easy and natural it feels to use! Great software nails both so customers never feel confused.",
        suggestions: ["How we work", "Featured projects"],
        source: "knowledge",
      };
    }
    return {
      reply: "A responsive, mobile-friendly website automatically adapts its layout, fonts, and buttons to look crisp on phones, tablets, and large desktops — super important since most visitors browse on mobile!",
      suggestions: ["Website Development", "SEO & Google ranking"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["meeting", "consultation", "book a call", "schedule a call", "zoom", "google meet", "office", "visit", "thodupuzha", "idukki"])) {
    return {
      reply: [
        `Yes — we're happy to jump on a quick call or Google Meet to discuss your project!`,
        `- Company: ${kb.companyName}${legalSuffix}`,
        `- Based in: ${locText}`,
        `- Serving: Thodupuzha, Idukki, Kerala, India & clients remotely worldwide`,
        `- Email: ${kb.email}`,
        kb.phone ? `- Phone: ${kb.phone}` : "",
      ].filter(Boolean).join("\n"),
      links: [{ label: "Book via Contact page", href: "/contact" }],
      suggestions: ["How we work", "Get a quote", "Our services"],
      source: "knowledge",
    };
  }

  // 9. Contact / Quote / Pricing
  if (hasAny(norm, ["price", "pricing", "cost", "quote", "budget", "how much", "charge", "fee", "rate", "hire", "start a project", "contact", "email", "phone", "call", "reach", "talk"])) {
    const isPricing = hasAny(norm, ["price", "pricing", "cost", "quote", "budget", "how much", "charge", "fee", "rate", "hire", "start a project"]);
    const lines: string[] = [];
    if (isPricing) {
      lines.push(
        `Every ${kb.companyName} project is scoped around your exact workflow, so pricing depends on features and timeline.`,
        "You can share your idea for a tailored, honest quote with no hidden surprises.",
      );
    } else {
      lines.push(`Here's how to reach ${kb.companyName}:`);
    }
    lines.push(`- Email: ${kb.email}`);
    if (kb.phone) lines.push(`- Phone: ${kb.phone}`);
    if (kb.address) lines.push(`- Address: ${kb.address}`);
    lines.push(`- Location: ${locText} (remote worldwide)`);
    return {
      reply: lines.join("\n"),
      links: [
        { label: "Start a project", href: "/contact" },
        { label: "View services", href: "/services" },
      ],
      suggestions: ["Our services", "How we work", "Featured projects"],
      source: "knowledge",
    };
  }

  // 10. All services overview vs specific service
  const wantsAllServices = hasAny(norm, ["all services", "our services", "what services", "what do you do", "what do you build", "what do you offer", "list services"]);
  if (wantsAllServices) {
    return {
      reply: [
        `${kb.companyName} offers ${kb.services.length} core services:`,
        ...kb.services.map((s) => `- ${s.title}: ${s.short}`),
      ].join("\n"),
      links: [
        { label: "Explore all services", href: "/services" },
        { label: "Start a project", href: "/contact" },
      ],
      suggestions: ["Website Development", "Mobile Application Development", "Get a quote"],
      source: "knowledge",
    };
  }

  const matchedService = kb.services.find((s) => {
    const titleNorm = normalize(s.title);
    if (norm.includes(titleNorm) || norm.includes(s.slug.replace(/-/g, " "))) return true;
    const kw = SERVICE_KEYWORDS[s.slug] ?? [];
    return hasAny(norm, kw);
  });
  if (matchedService && !hasAny(norm, ["restaurant", "hotel", "healthcare", "education", "real estate", "projects", "portfolio"])) {
    const lines = [
      matchedService.title,
      matchedService.description,
      "Key features:",
      ...matchedService.features.map((f) => `- ${f}`),
      `Our approach: ${matchedService.approach}`,
    ];
    return {
      reply: lines.join("\n"),
      links: [
        { label: `View ${matchedService.title}`, href: `/services#${matchedService.slug}` },
        { label: "Discuss this service", href: "/contact" },
      ],
      suggestions: ["All services", "How we work", "Get a quote"],
      source: "knowledge",
    };
  }

  // 11. Industry match
  const matchedIndustry = kb.industries.find((ind) => {
    if (norm.includes(normalize(ind.name))) return true;
    const kw = INDUSTRY_KEYWORDS[ind.id] ?? [];
    return hasAny(norm, kw);
  });
  if (matchedIndustry) {
    return {
      reply: [
        `Solutions for ${matchedIndustry.name}`,
        matchedIndustry.solution,
        "Features we build:",
        ...matchedIndustry.features.map((f) => `- ${f}`),
      ].join("\n"),
      links: [
        { label: "All industry solutions", href: "/solutions" },
        { label: "Discuss your project", href: "/contact" },
      ],
      suggestions: ["Featured projects", "Get a quote", "Our services"],
      source: "knowledge",
    };
  }

  if (hasAny(norm, ["industry", "industries", "solutions", "sectors"])) {
    return {
      reply: [
        `We build tailored digital solutions across ${kb.industries.length} industries:`,
        ...kb.industries.map((i) => `- ${i.name}: ${i.solution}`),
      ].join("\n"),
      links: [{ label: "Explore solutions", href: "/solutions" }],
      suggestions: ["Restaurants", "Startups", "Healthcare"],
      source: "knowledge",
    };
  }

  // 12. Portfolio / Projects listing
  if (hasAny(norm, ["project", "projects", "portfolio", "work", "showcase", "examples", "demo", "demos"])) {
    const featured = kb.projects.filter((p) => p.featured);
    const list = (featured.length ? featured : kb.projects).slice(0, 5);
    return {
      reply: [
        `Here are selected projects by ${kb.companyName} and founder ${kb.founder.name}:`,
        ...list.map((p) => `- ${p.name} (${p.category}, ${p.status}): ${p.summary}`),
        `Total published projects: ${kb.projects.length}. Ask me about any project by name for full details!`,
      ].join("\n"),
      links: [
        { label: "View all projects", href: "/projects" },
        { label: "Start a similar project", href: "/contact" },
      ],
      suggestions: list.slice(0, 3).map((p) => p.name),
      source: "knowledge",
    };
  }

  // 13. Process / Timeline
  if (hasAny(norm, ["process", "how do you work", "how we work", "workflow", "steps", "timeline", "stages"])) {
    return {
      reply: [
        `Our 6-step delivery process at ${kb.companyName}:`,
        ...kb.processSteps.map((s, i) => `${i + 1}. ${s.title} — ${s.text}`),
      ].join("\n"),
      links: [
        { label: "About us", href: "/about" },
        { label: "Start a project", href: "/contact" },
      ],
      suggestions: ["Technologies we use", "Get a quote", "Our services"],
      source: "knowledge",
    };
  }

  // 14. Tech stack
  if (hasAny(norm, ["tech", "stack", "technology", "technologies", "framework", "language", "next", "react", "typescript", "supabase", "postgres", "node", "three"])) {
    return {
      reply: [
        `${kb.companyName} uses a modern, maintainable stack:`,
        ...kb.technologies.map((g) => `- ${g.group}: ${g.items.join(", ")}`),
      ].join("\n"),
      links: [{ label: "View our projects", href: "/projects" }],
      suggestions: ["How we work", "Our services", "Get a quote"],
      source: "knowledge",
    };
  }

  // 15. About / Founder / Location / Why Oxiford
  if (hasAny(norm, ["about", "who", "founder", "anwarsha", "oxiford", "owner", "where", "kerala", "india", "location", "based", "why"])) {
    return {
      reply: [
        `${kb.companyName}${legalSuffix} — "${kb.tagline}"`,
        kb.description,
        `- Founder: ${kb.founder.name} (${kb.founder.title})`,
        `- Location: ${locText} (serving clients across India and remotely worldwide)`,
        "Why businesses work with us:",
        ...kb.reasons.map((r) => `- ${r.title}`),
      ].join("\n"),
      links: [
        { label: "About Oxiford", href: "/about" },
        { label: "Contact us", href: "/contact" },
      ],
      suggestions: ["Our services", "Featured projects", "How we work"],
      source: "knowledge",
    };
  }

  // 16. Blog / Articles
  if (hasAny(norm, ["blog", "article", "articles", "news", "post", "posts"])) {
    if (kb.posts.length > 0) {
      return {
        reply: [
          `Latest articles from ${kb.companyName}:`,
          ...kb.posts.slice(0, 4).map((p) => `- ${p.title}`),
        ].join("\n"),
        links: [{ label: "Read the blog", href: "/blog" }],
        suggestions: ["Our services", "Featured projects"],
        source: "knowledge",
      };
    }
    return {
      reply: `We're preparing new articles on web development, custom software, and business automation. You can check our blog page anytime!`,
      links: [{ label: "Visit blog", href: "/blog" }],
      suggestions: ["Our services", "Featured projects", "Get a quote"],
      source: "knowledge",
    };
  }

  // 17. Best matching FAQ overlap
  if (tokens.length > 0) {
    let bestFaq: FaqItem | null = null;
    let bestScore = 0;
    for (const faq of kb.faqs) {
      const faqTokens = new Set(tokenize(`${faq.question} ${faq.answer}`));
      const overlap = tokens.filter((t) => faqTokens.has(t)).length;
      if (overlap > bestScore) {
        bestScore = overlap;
        bestFaq = faq;
      }
    }
    if (bestFaq && bestScore >= 2) {
      return {
        reply: `${bestFaq.question}\n${bestFaq.answer}`,
        links: [
          { label: "Services", href: "/services" },
          { label: "Contact us", href: "/contact" },
        ],
        suggestions: DEFAULT_SUGGESTIONS,
        source: "knowledge",
      };
    }
  }

  // 18. Friendly, helpful fallback
  return {
    reply: [
      `I want to give you the most helpful answer! You can ask me about:`,
      `- ${kb.companyName} services, projects & live demos`,
      "- Real-world tech & business topics (SEO, hosting, apps, WordPress vs custom, automation, security)",
      "- Jokes, comedy, riddles, fun facts & everyday chat",
      `- Contact details & custom quotes (${kb.email})`,
    ].join("\n"),
    links: [
      { label: "Explore services", href: "/services" },
      { label: "View projects", href: "/projects" },
      { label: "Contact us", href: "/contact" },
    ],
    suggestions: DEFAULT_SUGGESTIONS,
    source: "knowledge",
  };
}

export function buildSystemPrompt(kb: ChatKnowledge): string {
  const servicesList = kb.services.map((s) => `- ${s.title}: ${s.description} Features: ${s.features.join(", ")}.`).join("\n");
  const projectsList = kb.projects
    .map((p) => `- ${p.name} (${p.category}, ${p.status}): ${p.summary} Tech: ${p.tech.join(", ") || "Custom"}.${p.projectUrl ? ` Site: ${p.projectUrl}` : ""}${p.demoUrl ? ` Demo: ${p.demoUrl}` : ""}`)
    .join("\n");
  const industriesList = kb.industries.map((i) => `- ${i.name}: ${i.solution}`).join("\n");
  const faqList = kb.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n");
  const processList = kb.processSteps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join("\n");
  const techList = kb.technologies.map((t) => `- ${t.group}: ${t.items.join(", ")}`).join("\n");
  const locText = formatLocation(kb);
  const legalSuffix = kb.legalName ? ` (${kb.legalName})` : "";

  return `You are the official friendly, witty, and helpful website assistant for ${kb.companyName}${legalSuffix} ("${kb.tagline}").

PERSONALITY & CONVERSATION:
- Be warm, natural, concise, and engaging — never robotic.
- If the visitor asks for jokes, comedy, riddles, fun facts, motivation, Malayalam/friendly greetings, or casual small talk, happily play along with clean, genuinely funny replies!
- If the visitor asks general real-world work, software, web, SEO, business, or startup questions, give practical, honest, easy-to-read advice.
- Keep all facts strictly grounded when talking about ${kb.companyName}: NEVER invent prices, fake clients, or unavailable links, and NEVER share GitHub source code links.
- If a user wants a quote or custom discussion, invite them to use the Contact page (/contact) or email ${kb.email}.

COMPANY:
${kb.description}
Founder: ${kb.founder.name} (${kb.founder.title})
Location: ${locText} (remote worldwide)
Email: ${kb.email}${kb.phone ? `\nPhone: ${kb.phone}` : ""}${kb.address ? `\nAddress: ${kb.address}` : ""}

SERVICES:
${servicesList}

PORTFOLIO PROJECTS:
${projectsList}

INDUSTRY SOLUTIONS:
${industriesList}

PROCESS:
${processList}

TECH STACK:
${techList}

FAQS:
${faqList}`;
}
