import { describe, expect, it } from "vitest";
import { industries } from "@/data/industries";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { faqs, processSteps, reasons, site, technologies } from "@/data/site";
import { answerFromKnowledge, type ChatKnowledge } from "./engine";

const kb: ChatKnowledge = {
  companyName: site.name,
  legalName: site.legalName,
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  phone: "",
  address: "",
  location: { city: site.location.city, region: site.location.region, country: site.location.country },
  services,
  projects,
  industries,
  faqs: [...faqs],
  processSteps,
  technologies,
  reasons,
  posts: [],
};

describe("Oxiford chatbot knowledge engine", () => {
  it("greets users and offers starter suggestions", () => {
    const res = answerFromKnowledge("Hi", kb);
    expect(res.reply).toContain("Oxiford Technologies");
    expect(res.suggestions?.length).toBeGreaterThan(0);
    expect(res.source).toBe("knowledge");
  });

  it("answers specific project queries without exposing GitHub links", () => {
    const res = answerFromKnowledge("Tell me about Skillera", kb);
    expect(res.reply).toContain("Skillera");
    expect(res.reply).not.toMatch(/github\.com/i);
    expect(res.links?.some((l) => l.href === "/projects/skillera")).toBe(true);
    expect(res.links?.some((l) => /github\.com/i.test(l.href))).toBe(false);
  });

  it("answers service, industry, process, tech stack, and quote queries", () => {
    const allServices = answerFromKnowledge("What services do you offer?", kb);
    expect(allServices.reply).toContain("Website Development");
    expect(allServices.reply).toContain("Mobile Application Development");

    const restaurant = answerFromKnowledge("Do you build software for restaurants?", kb);
    expect(restaurant.reply).toContain("Restaurants");
    expect(restaurant.links?.some((l) => l.href === "/solutions")).toBe(true);

    const process = answerFromKnowledge("What is your process?", kb);
    expect(process.reply).toContain("Discover");
    expect(process.reply).toContain("Launch and support");

    const tech = answerFromKnowledge("What tech stack do you use?", kb);
    expect(tech.reply).toContain("Next.js");
    expect(tech.reply).toContain("Supabase");

    const quote = answerFromKnowledge("How much does a website cost?", kb);
    expect(quote.reply).toContain(site.email);
    expect(quote.links?.some((l) => l.href === "/contact")).toBe(true);
  });

  it("replies to jokes, comedy variants, riddles, fun facts, and Malayalam banter", () => {
    const joke1 = answerFromKnowledge("tell me a joke", kb, 0);
    const joke2 = answerFromKnowledge("tell me a joke", kb, 1);
    expect(joke1.suggestions).toContain("Another joke");
    expect(joke1.reply).not.toBe(joke2.reply);

    const spellingVariant = answerFromKnowledge("any jocks or comedy?", kb);
    expect(spellingVariant.suggestions).toContain("Another joke");

    const laugh = answerFromKnowledge("haha nice one", kb);
    expect(laugh.reply.length).toBeGreaterThan(10);

    const malayalam = answerFromKnowledge("namaskaram sughamano", kb);
    expect(malayalam.reply).toContain("Namaskaram");

    const riddle = answerFromKnowledge("give me a riddle", kb);
    expect(riddle.reply).toContain("Answer:");

    const fact = answerFromKnowledge("tell me a fun fact", kb);
    expect(fact.reply).toContain("Fun tech fact:");
  });

  it("answers real-world work, tech, and Thodupuzha office questions", () => {
    expect(answerFromKnowledge("how can I rank on google with SEO?", kb).reply).toContain("Google");
    expect(answerFromKnowledge("WordPress vs custom code?", kb).reply).toContain("Next.js");
    expect(answerFromKnowledge("do you handle domain and hosting?", kb).reply).toContain("Vercel");
    expect(answerFromKnowledge("website vs app what should I build?", kb).reply).toContain("Web App");
    expect(answerFromKnowledge("I have a startup idea for an MVP", kb).reply).toContain("MVP");
    expect(answerFromKnowledge("any internship or job available?", kb).reply).toContain(site.email);
    expect(answerFromKnowledge("where is your office in Thodupuzha?", kb).reply).toContain("Thodupuzha");
  });

  it("does not mention an individual founder name in about or project replies", () => {
    expect(answerFromKnowledge("who is the founder?", kb).reply).not.toMatch(/anwarsha/i);
    expect(answerFromKnowledge("show me your projects", kb).reply).not.toMatch(/anwarsha/i);
  });

  it("returns a helpful fallback for unmatched queries", () => {
    const res = answerFromKnowledge("zxqwkj random question", kb);
    expect(res.reply).toContain("services");
    expect(res.links?.some((l) => l.href === "/contact")).toBe(true);
  });
});
