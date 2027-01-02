import { z } from "zod";
import {
  BUDDY_AVATAR_PRESETS,
  BUDDY_LAUNCHER_SIZES,
  BUDDY_POPOUT_FREQUENCIES,
} from "@/lib/chat/buddy-config";
import { FESTIVAL_THEME_IDS } from "@/lib/festivals/themes";

export const uuidSchema = z.string().uuid("Invalid identifier.");
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only.");

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v), "Must be a valid http(s) URL or relative path.")
  .optional()
  .or(z.literal(""));

const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD date format.")
  .optional()
  .or(z.literal(""));

// ── Enquiries ──
export const enquiryStatuses = ["New", "Contacted", "In Discussion", "Proposal Sent", "Converted", "Rejected"] as const;
export const enquiryUpdateSchema = z.object({
  status: z.enum(enquiryStatuses).optional(),
  is_read: z.boolean().optional(),
  is_archived: z.boolean().optional(),
  subject: z.string().trim().max(160).nullable().optional(),
  assigned_to: uuidSchema.nullable().optional(),
});

export const enquiryNoteSchema = z.object({
  note: z.string().trim().min(1, "Note cannot be empty.").max(4000),
});

// ── Shared 7-Stage Pipeline + 4 Inactive Statuses ──
export const mainPipelineStages = [
  { value: "New Enquiry", step: 1, description: "Customer contacts your company." },
  { value: "Requirements & Discussion", step: 2, description: "Understand requirements and discuss pricing." },
  { value: "Model / Prototype", step: 3, description: "Build and present a sample design or prototype." },
  { value: "Quotation & Approval", step: 4, description: "Finalize pricing, scope, and customer confirmation." },
  { value: "Development", step: 5, description: "Design, coding, testing, and revisions." },
  { value: "Deployment & Delivery", step: 6, description: "Publish the product, receive final payment, and hand over." },
  { value: "Maintenance & Support", step: 7, description: "Ongoing support, upgrades, and future business." },
] as const;

export const inactivePipelineStatuses = ["On Hold", "Rejected", "Cancelled", "Archived"] as const;

export const pipelineStatuses = [
  "New Enquiry",
  "Requirements & Discussion",
  "Model / Prototype",
  "Quotation & Approval",
  "Development",
  "Deployment & Delivery",
  "Maintenance & Support",
  "On Hold",
  "Rejected",
  "Cancelled",
  "Archived",
] as const;

// ── Customers ──
export const customerStatuses = pipelineStatuses;
export const customerSchema = z.object({
  full_name: z.string().trim().min(2, "Customer name is required.").max(140),
  company_name: z.string().trim().max(140).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email.").max(254).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  website: optionalUrl,
  address: z.string().trim().max(500).optional().or(z.literal("")),
  status: z.enum(customerStatuses).default("New Enquiry"),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});

// ── Client Projects ──
export const clientProjectStatuses = pipelineStatuses;
export const clientProjectSchema = z.object({
  customer_id: uuidSchema.nullable().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Project title is required.").max(160),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  requirements: z.string().trim().max(10000).optional().or(z.literal("")),
  status: z.enum(clientProjectStatuses).default("New Enquiry"),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  budget: z.union([z.coerce.number().min(0).max(999999999), z.literal(""), z.null()]).optional(),
  currency: z.string().trim().min(3).max(6).default("INR"),
  start_date: optionalDate,
  deadline: optionalDate,
  internal_notes: z.string().trim().max(5000).optional().or(z.literal("")),
  is_archived: z.boolean().optional(),
});

export const milestoneStatuses = ["Pending", "In Progress", "Completed"] as const;
export const milestoneSchema = z.object({
  title: z.string().trim().min(2, "Milestone title is required.").max(160),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  due_date: optionalDate,
  status: z.enum(milestoneStatuses).default("Pending"),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const projectMemberSchema = z.object({
  profile_id: uuidSchema,
  member_role: z.string().trim().min(1).max(80).default("Developer"),
});

// ── Finance (Quotations, Invoices, Payments) ──
export const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Item description is required.").max(300),
  quantity: z.coerce.number().positive("Quantity must be greater than 0.").max(100000),
  unit_price: z.coerce.number().min(0, "Unit price cannot be negative.").max(999999999),
});

export function calculateDocumentTotals(
  items: Array<{ description: string; quantity: number; unit_price: number }>,
  taxRate = 0,
  discountAmount = 0,
) {
  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  const computedItems = items.map((item, idx) => {
    const qty = round2(Number(item.quantity));
    const price = round2(Number(item.unit_price));
    return {
      description: item.description.trim(),
      quantity: qty,
      unit_price: price,
      line_total: round2(qty * price),
      display_order: idx,
    };
  });
  const subtotal = round2(computedItems.reduce((sum, item) => sum + item.line_total, 0));
  const safeDiscount = Math.min(round2(Math.max(0, Number(discountAmount) || 0)), subtotal);
  const taxableBase = Math.max(0, round2(subtotal - safeDiscount));
  const safeTaxRate = Math.min(100, Math.max(0, Number(taxRate) || 0));
  const tax_amount = round2(taxableBase * (safeTaxRate / 100));
  const total_amount = round2(taxableBase + tax_amount);
  return {
    items: computedItems,
    subtotal,
    discount_amount: safeDiscount,
    tax_rate: safeTaxRate,
    tax_amount,
    total_amount,
  };
}

export const quotationStatuses = ["Draft", "Sent", "Approved", "Rejected", "Expired", "Converted"] as const;
export const quotationSchema = z.object({
  customer_id: uuidSchema.nullable().optional().or(z.literal("")),
  client_project_id: uuidSchema.nullable().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Title is required.").max(180),
  status: z.enum(quotationStatuses).default("Draft"),
  currency: z.string().trim().min(3).max(6).default("INR"),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  discount_amount: z.coerce.number().min(0).default(0),
  valid_until: optionalDate,
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
  items: z.array(lineItemSchema).min(1, "Add at least one line item.").max(100),
});

export const invoiceStatuses = ["Draft", "Sent", "Partially Paid", "Paid", "Overdue", "Cancelled"] as const;
export const invoiceSchema = z.object({
  customer_id: uuidSchema.nullable().optional().or(z.literal("")),
  client_project_id: uuidSchema.nullable().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Title is required.").max(180),
  status: z.enum(invoiceStatuses).default("Draft"),
  currency: z.string().trim().min(3).max(6).default("INR"),
  tax_rate: z.coerce.number().min(0).max(100).default(0),
  discount_amount: z.coerce.number().min(0).default(0),
  issued_date: optionalDate,
  due_date: optionalDate,
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
  items: z.array(lineItemSchema).min(1, "Add at least one line item.").max(100),
});

export const paymentMethods = ["Bank Transfer", "UPI", "Cash", "Card", "Cheque", "Other"] as const;
export const paymentSchema = z.object({
  amount: z.coerce.number().positive("Payment amount must be greater than 0.").max(999999999),
  payment_date: optionalDate,
  payment_method: z.enum(paymentMethods).default("Bank Transfer"),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

// ── Website Content Management ──
export const serviceContentSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(120),
  short_description: z.string().trim().min(2).max(300),
  description: z.string().trim().max(4000).default(""),
  problems_solved: z.array(z.string().trim().min(1)).default([]),
  key_features: z.array(z.string().trim().min(1)).default([]),
  approach: z.string().trim().max(2000).default(""),
  icon: z.string().trim().max(50).default("Globe"),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const portfolioProjectSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(2).max(300),
  description: z.string().trim().max(5000).default(""),
  key_features: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1).max(60)).default([]),
  project_status: z.enum(["concept", "demo", "live", "client_work"]).default("demo"),
  cover_image_url: optionalUrl,
  gallery_urls: z.array(z.string().trim().min(1)).default([]),
  project_url: optionalUrl,
  repository_url: optionalUrl,
  demo_url: optionalUrl,
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const testimonialContentSchema = z.object({
  author_name: z.string().trim().min(2).max(120),
  author_role: z.string().trim().max(120).optional().or(z.literal("")),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  quote: z.string().trim().min(10).max(1000),
  avatar_url: optionalUrl,
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const faqContentSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_published: z.boolean().default(true),
});

export const blogPostContentSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().max(400).optional().or(z.literal("")),
  content: z.string().trim().max(50000).default(""),
  cover_image_url: optionalUrl,
  category_id: uuidSchema.nullable().optional().or(z.literal("")),
  status: z.enum(["draft", "published"]).default("draft"),
  published_at: z.string().trim().optional().or(z.literal("")),
  seo_title: z.string().trim().max(70).optional().or(z.literal("")),
  seo_description: z.string().trim().max(170).optional().or(z.literal("")),
});

// ── Profile & Settings ──
export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1).max(120).optional(),
  job_title: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  theme_preference: z.enum(["system", "light", "dark"]).optional(),
  notification_preferences: z
    .object({
      enquiries: z.boolean(),
      projects: z.boolean(),
      deadlines: z.boolean(),
      payments: z.boolean(),
      email: z.boolean(),
    })
    .optional(),
});

export const userRoleUpdateSchema = z.object({
  role: z.enum(["viewer", "staff", "editor", "admin"]).optional(),
  is_active: z.boolean().optional(),
  full_name: z.string().trim().min(1, "Full name is required.").max(120).optional(),
  email: z.string().trim().email("Enter a valid email address.").max(254).optional(),
  job_title: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  password: z
    .union([z.string().min(8, "New password must be at least 8 characters.").max(128), z.literal("")])
    .optional(),
});

export const inviteUserSchema = z.object({
  email: z.string().trim().email().max(254),
  full_name: z.string().trim().min(2).max(120),
  role: z.enum(["staff", "admin"]).default("staff"),
  password: z.string().min(8, "Temporary password must be at least 8 characters.").max(128),
});

export const siteSettingKeySchema = z.enum([
  "company",
  "contact",
  "social",
  "seo",
  "home",
  "home_cta",
  "footer",
  "festival_theme",
  "chatbot_buddy",
]);

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Use a valid 6-digit hex color (e.g. #081C48).");

export const buddyConfigSchema = z.object({
  enabled: z.boolean().default(true),
  name: z.string().trim().min(1, "Name is required.").max(40, "Name must be 40 characters or fewer."),
  badgeLabel: z.string().trim().max(16, "Badge must be 16 characters or fewer.").default("AI"),
  statusText: z.string().trim().max(60, "Status text must be 60 characters or fewer.").default(""),
  pillText: z.string().trim().max(48, "Pill text must be 48 characters or fewer.").default(""),
  welcomeMessage: z
    .string()
    .trim()
    .min(4, "Welcome message must be at least 4 characters.")
    .max(600, "Welcome message must be 600 characters or fewer."),
  inputPlaceholder: z.string().trim().max(100, "Placeholder must be 100 characters or fewer.").default(""),
  avatarPreset: z.enum(BUDDY_AVATAR_PRESETS).default("midnight-bot"),
  customAvatarUrl: optionalUrl,
  orbColor: hexColorSchema.default("#081C48"),
  eyeColor: hexColorSchema.default("#00E5FF"),
  enablePopOut: z.boolean().default(true),
  enableWave: z.boolean().default(true),
  popOutFrequency: z.enum(BUDDY_POPOUT_FREQUENCIES).default("normal"),
  showOnlineDot: z.boolean().default(true),
  launcherSize: z.enum(BUDDY_LAUNCHER_SIZES).default("normal"),
});

export const festivalThemeConfigSchema = z.object({
  activeTheme: z.enum(FESTIVAL_THEME_IDS),
  showBanner: z.boolean().default(true),
  showEffects: z.boolean().default(true),
  applyPalette: z.boolean().default(true),
  intensity: z.enum(["subtle", "festive"]).default("subtle"),
  customGreeting: z.string().trim().max(140, "Greeting must be 140 characters or fewer.").default(""),
});

export const mediaMetaUpdateSchema = z.object({
  alt_text: z.string().trim().max(300).nullable().optional(),
  category: z.enum(["website", "portfolio", "project_document", "customer_attachment"]).optional(),
});

// ── Chatbot Knowledge Base ──
export const chatbotCategories = [
  "Greetings & General",
  "Company Information",
  "Website Development",
  "Pricing & Quotations",
  "Software Development",
  "Web Apps & SaaS",
  "Mobile Applications",
  "Technical Questions",
  "SEO & Google",
  "Project Process",
  "Maintenance & Support",
  "Objections & Complaints",
  "Malayalam & Manglish",
  "Casual & Entertainment",
] as const;

export const chatbotLanguages = ["en", "ml", "manglish", "all"] as const;

export const chatbotLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  href: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => v.startsWith("/") || /^https?:\/\//i.test(v), "Link must start with / or https://."),
});

export const chatbotKnowledgeSchema = z.object({
  category: z.enum(chatbotCategories),
  intent: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Intent key is required.")
    .max(80)
    .regex(/^[a-z0-9][a-z0-9_-]*$/, "Use lowercase letters, numbers, hyphens, or underscores."),
  question: z.string().trim().min(2, "Primary question is required.").max(400),
  variations: z.array(z.string().trim().min(1).max(300)).max(50).default([]),
  answer: z.string().trim().min(2, "Answer is required.").max(3000),
  keywords: z.array(z.string().trim().min(1).max(80)).max(60).default([]),
  language: z.enum(chatbotLanguages).default("all"),
  priority: z.coerce.number().int().min(0).max(1000).default(100),
  links: z.array(chatbotLinkSchema).max(6).default([]),
  suggestions: z.array(z.string().trim().min(1).max(60)).max(6).default([]),
  is_active: z.boolean().default(true),
  resolve_unanswered_id: uuidSchema.optional(),
});

export const chatbotUnansweredUpdateSchema = z.object({
  id: uuidSchema,
  status: z.enum(["open", "resolved", "ignored"]),
  resolved_knowledge_id: uuidSchema.nullable().optional(),
});
