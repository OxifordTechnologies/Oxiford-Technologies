// Local content. When the database is connected later, these files are replaced by Supabase queries.
export const site = {
  name: "Oxiford Technologies",
  legalName: "Oxiford Technologies Private Limited",
  shortLegalName: "Oxiford Technologies Pvt Ltd",
  tagline: "Innovate. Develop. Deliver.",
  message: "Turn your ideas into digital solutions.",
  description:
    "Oxiford Technologies (Oxiford Technologies Private Limited) is a web development and custom software company in Thodupuzha, Kerala, building websites, web applications, mobile apps and business automation across India.",
  email: "oxifordtechnologies@gmail.com",
  phone: "+91 9188228991",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.oxifordtechnologies.in").replace(/\/+$/, ""),
  location: { city: "Thodupuzha", district: "Idukki", region: "Kerala", country: "India", countryCode: "IN" },
  googleMapsUrl: "",
  // Add real profile URLs here; empty entries are not displayed.
  social: {
    linkedin: "",
    instagram: "https://www.instagram.com/oxifordtechnologies",
    github: "",
    x: "",
    facebook: "",
  } as Record<string, string>,
};

export function toTelHref(phone: string): string {
  const cleaned = phone.trim().replace(/(?!^\+)[^\d]/g, "");
  return /\d/.test(cleaned) ? `tel:${cleaned}` : "";
}

export function toWhatsAppHref(
  phone: string,
  message = "Hello Oxiford Technologies, I would like to discuss a project.",
): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : "";
}

export const faqs = [
  {
    question: "What services does Oxiford Technologies offer?",
    answer:
      "Oxiford Technologies provides website development, custom software, web applications, mobile application development, SaaS development, backend and API development, business automation, AI applications, and ongoing maintenance and support.",
  },
  {
    question: "Where is Oxiford Technologies based and who do you work with?",
    answer:
      "Oxiford Technologies (Oxiford Technologies Pvt Ltd) is based in Thodupuzha, Kerala, India and works with startups, entrepreneurs, and businesses across Thodupuzha, Idukki, Kerala, India, and remotely with teams worldwide.",
  },
  {
    question: "How does Oxiford Technologies run a project?",
    answer:
      "Every project follows six clear steps: Discover, Plan, Design, Build, Test, and Launch and support. You speak directly with the people building your product and see working progress early.",
  },
  {
    question: "How can I start a project with Oxiford Technologies?",
    answer:
      "Use the enquiry form on our Contact page, email oxifordtechnologies@gmail.com, or call or WhatsApp +91 9188228991 with a short summary of what you want to build, who will use it, and any target timeline.",
  },
] as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/solutions", label: "Solutions" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
];

export const technologies = [
  { group: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { group: "Backend", items: ["Node.js", "REST APIs", "Server Actions", "Zod validation"] },
  { group: "Data", items: ["PostgreSQL", "Supabase", "Row Level Security", "File storage"] },
  { group: "3D and delivery", items: ["Three.js", "React Three Fiber", "Git and GitHub", "Vercel"] },
];

export const processSteps = [
  { title: "Discover", text: "We learn your goals, users and constraints, and agree what success looks like." },
  { title: "Plan", text: "We define scope, priorities and a realistic roadmap before any code is written." },
  { title: "Design", text: "We shape the interface and key user flows, and review them with you." },
  { title: "Build", text: "We develop in small steps so you can see working software early." },
  { title: "Test", text: "We check the product on real devices and real scenarios, including security basics." },
  { title: "Launch and support", text: "We deploy, hand over, and stay available for fixes and improvements." },
];

export const reasons = [
  { title: "Built around your workflow", text: "We start from how your business works, not from a template." },
  { title: "Honest scope and communication", text: "Clear plans, plain language, and no surprises about what is included." },
  { title: "Secure by default", text: "Authentication, validation and access control are part of every build, not an add-on." },
  { title: "Modern, maintainable stack", text: "Current, well-supported tools so your software is easy to extend later." },
  { title: "Room to grow", text: "We begin with a focused first release and build on it as your needs change." },
];
