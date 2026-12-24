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
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  founder: { name: string; title: string };
  location: { region: string; country: string };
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

const SERVICE_KEYWORDS: Record<string, string[]> = {
  "website-development": ["website", "web site", "business site", "landing page", "portfolio site", "web design", "redesign"],
  "custom-software": ["custom software", "tailored software", "bespoke", "internal tool", "erp", "crm", "management system"],
  "web-applications": ["web app", "web application", "dashboard", "portal", "booking system", "platform"],
  "saas-development": ["saas", "subscription", "multi tenant", "multi-tenant", "software product"],
  "backend-api-development": ["backend", "back end", "api", "rest api", "database", "server"],
  "business-automation": ["automation", "automate", "workflow", "manual work", "scheduled report"],
  "ai-applications": ["ai", "artificial intelligence", "chatbot", "assistant", "llm", "document processing"],
  "maintenance-support": ["maintenance", "support", "bug fix", "security update", "update site"],
  "mobile-app-development": ["mobile", "android", "ios", "mobile app", "app development"],
};

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  restaurants: ["restaurant", "cafe", "food", "biriyani", "menu", "kitchen", "catering"],
  hotels: ["hotel", "resort", "stay", "hospitality", "room booking"],
  education: ["education", "school", "college", "e-learning", "course", "student", "lms"],
  healthcare: ["healthcare", "clinic", "hospital", "medical", "doctor", "patient", "appointment"],
  retail: ["retail", "shop", "store", "ecommerce", "e-commerce", "inventory", "clothing"],
  "real-estate": ["real estate", "property", "listing", "broker", "builder"],
  "service-businesses": ["service business", "agency", "invoice", "field service", "repair"],
  startups: ["startup", "founder", "mvp", "first version", "prototype"],
};

export function answerFromKnowledge(rawMessage: string, kb: ChatKnowledge): ChatResponse {
  const norm = normalize(rawMessage);
  const tokens = tokenize(rawMessage);

  // 1. Greetings
  if (!norm || hasAny(norm, ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "namaste", "start", "help"])) {
    if (tokens.length <= 2) {
      return {
        reply: `Hello! I'm the ${kb.companyName} assistant.\nI can help you with:\n- Our services & custom software\n- Projects & live demos\n- Industry solutions\n- Our process, tech stack & how to get a quote\n\nWhat would you like to know?`,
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

  // 2. Specific project match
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

  // 3. Contact / Quote / Pricing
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
    lines.push(`- Location: ${kb.location.region}, ${kb.location.country} (remote worldwide)`);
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

  // 4. All services overview vs specific service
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

  // 5. Industry match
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

  // 6. Portfolio / Projects listing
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

  // 7. Process / Timeline
  if (hasAny(norm, ["process", "how do you work", "how we work", "workflow", "steps", "timeline", "how long", "stages"])) {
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

  // 8. Tech stack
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

  // 9. About / Founder / Location / Why Oxiford
  if (hasAny(norm, ["about", "who", "founder", "anwarsha", "oxiford", "owner", "where", "kerala", "india", "location", "based", "why"])) {
    return {
      reply: [
        `${kb.companyName} — "${kb.tagline}"`,
        kb.description,
        `- Founder: ${kb.founder.name} (${kb.founder.title})`,
        `- Location: ${kb.location.region}, ${kb.location.country} (serving clients across India and remotely worldwide)`,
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

  // 10. Blog / Articles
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

  // 11. Best matching FAQ overlap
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

  // 12. Fallback
  return {
    reply: [
      `I want to give you the most accurate answer about ${kb.companyName}. You can ask me about:`,
      "- Services (websites, custom software, mobile apps, SaaS, AI, automation)",
      "- Portfolio projects & live demos",
      "- Solutions by industry (restaurants, hotels, education, healthcare, startups & more)",
      "- Our 6-step process, tech stack & founder",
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

  return `You are the official helpful website assistant for ${kb.companyName} ("${kb.tagline}").
Answer concisely, clearly, and professionally using ONLY the verified company information below. Never invent prices, fake clients, or unavailable links. Never share GitHub source code links. If a user wants a quote or custom discussion, invite them to use the Contact page (/contact) or email ${kb.email}.

COMPANY:
${kb.description}
Founder: ${kb.founder.name} (${kb.founder.title})
Location: ${kb.location.region}, ${kb.location.country} (remote worldwide)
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
