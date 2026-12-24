import { describe, expect, it } from "vitest";
import { industries } from "@/data/industries";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { faqs, processSteps, reasons, site, technologies } from "@/data/site";
import { answerFromKnowledge, type ChatKnowledge } from "./engine";

const kb: ChatKnowledge = {
  companyName: site.name,
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  phone: "",
  address: "",
  founder: site.founder,
  location: { region: site.location.region, country: site.location.country },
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

  it("returns a helpful fallback for unmatched queries", () => {
    const res = answerFromKnowledge("zxqwkj random question", kb);
    expect(res.reply).toContain("Services");
    expect(res.links?.some((l) => l.href === "/contact")).toBe(true);
  });
});
