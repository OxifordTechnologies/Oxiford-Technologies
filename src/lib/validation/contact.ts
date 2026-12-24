import { z } from "zod";

export const projectTypes = [
  "Website Development",
  "Web Application",
  "Custom Software",
  "Mobile Application",
  "SaaS Product",
  "Backend/API",
  "Business Automation",
  "Other",
] as const;

export const budgetRanges = ["Not sure yet", "Small project", "Medium project", "Large project", "Ongoing support"] as const;

// Shared by the browser form and by the server route handler when the database is connected.
export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.string().trim().max(160).optional().or(z.literal("")),
  projectType: z.enum(projectTypes, { errorMap: () => ({ message: "Choose a project type." }) }),
  budgetRange: z.enum(budgetRanges).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Describe your project in at least 10 characters.").max(5000),
  website: z.string().max(0).optional().or(z.literal("")), // honeypot: must stay empty
});
export type ContactInput = z.infer<typeof contactSchema>;
