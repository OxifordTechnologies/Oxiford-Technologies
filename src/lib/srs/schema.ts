/* ==========================================================================
   schema.ts — 12-step SRS Studio schema, types, templates & normalization
   Ported from Oxiford SRS Studio into strict TypeScript.
   ========================================================================== */
import type { SrsStatus } from "@/types/admin";

export const SRS_STATUSES: readonly SrsStatus[] = [
  "Draft",
  "Requirements Collection",
  "Under Review",
  "Approved",
  "In Development",
  "Completed",
];

export const SRS_PROJECT_TYPES: readonly string[] = [
  "Business Website",
  "E-commerce Website",
  "Web Application",
  "Mobile Application",
  "Desktop Software",
  "Management System",
  "SaaS Platform",
  "AI-Based Application",
  "Custom Software",
  "Other",
];

export const SRS_PRIORITY_OPTIONS = ["High", "Medium", "Low"] as const;

export const SRS_CONFIRM_TEXT =
  "I confirm that the information submitted here represents our current project requirements.";

export const SRS_NFR: readonly [string, string, string][] = [
  ["nfrPerformance", "Performance Requirements", "Main pages load within 3 seconds on a 4G connection."],
  ["nfrSecurity", "Security Requirements", "All traffic uses HTTPS; passwords are stored only as salted hashes; access is restricted by role."],
  ["nfrScalability", "Scalability Requirements", "Support at least 500 concurrent users without redesign."],
  ["nfrAvailability", "Availability Requirements", "99.5% monthly uptime, excluding announced maintenance."],
  ["nfrUsability", "Usability Requirements", "A first-time user can complete the main task without training."],
  ["nfrAccessibility", "Accessibility Requirements", "Meet WCAG 2.1 Level AA for public-facing screens."],
  ["nfrBrowser", "Browser Compatibility", "Latest two versions of Chrome, Edge, Firefox and Safari."],
  ["nfrDevice", "Device Compatibility", "Usable on screens from 360 px wide, including phones, tablets and desktops."],
  ["nfrBackup", "Backup Requirements", "Automated daily backups retained for 30 days, with a tested restore procedure."],
  ["nfrPrivacy", "Data Privacy Requirements", "Collect only necessary personal data and comply with applicable data-protection law."],
];

export type SrsFieldType = "text" | "textarea" | "select" | "email" | "tel" | "url" | "date" | "number";

export type SrsFieldDef = {
  k: string;
  label: string;
  type: SrsFieldType;
  required?: boolean;
  ph?: string;
  rows?: number;
  options?: readonly string[];
  list?: readonly string[];
  roleList?: boolean;
  tech?: boolean;
  currency?: boolean;
  min?: string;
  step?: string;
  conditional?: string;
  noProgress?: boolean;
};

export type SrsGroupDef = {
  title?: string;
  hint?: string;
  fields: SrsFieldDef[];
};

export type SrsListKey = "features" | "roles" | "integrations";

export type SrsStepDef = {
  title: string;
  short: string;
  intro: string;
  groups?: SrsGroupDef[];
  list?: SrsListKey;
  nfr?: boolean;
  recommend?: boolean;
  files?: boolean;
  confirm?: boolean;
};

const F = (k: string, label: string, type: SrsFieldType = "text", extra?: Partial<SrsFieldDef>): SrsFieldDef => ({
  k,
  label,
  type,
  ...extra,
});
const T = (k: string, label: string, ph = "", extra?: Partial<SrsFieldDef>): SrsFieldDef =>
  F(k, label, "textarea", { ph, ...extra });
const S = (k: string, label: string, options: readonly string[], extra?: Partial<SrsFieldDef>): SrsFieldDef =>
  F(k, label, "select", { options, ...extra });
const tech = (k: string, label: string, ph: string): SrsFieldDef => F(k, label, "text", { ph, tech: true });

export const SRS_STEPS: readonly SrsStepDef[] = [
  {
    title: "Customer Information",
    short: "Customer",
    intro: "Who the project is for and how to reach them.",
    groups: [
      {
        fields: [
          F("customerName", "Customer / Company Name", "text", { required: true }),
          F("contactPerson", "Contact Person", "text", { required: true }),
          F("email", "Email Address", "email", { required: true }),
          F("phone", "Phone Number", "tel", { required: true }),
          F("website", "Company Website", "url", { ph: "www.example.com" }),
          F("industry", "Industry / Business Category", "text", {
            list: [
              "Retail",
              "Healthcare",
              "Education",
              "Finance",
              "Manufacturing",
              "Logistics",
              "Real Estate",
              "Hospitality",
              "Technology",
              "Government / NGO",
            ],
          }),
          S("commMethod", "Preferred Communication Method", [
            "Email",
            "Phone call",
            "WhatsApp",
            "Video meeting",
            "In-person meeting",
          ]),
          T("address", "Business Address", "", { rows: 2 }),
        ],
      },
    ],
  },
  {
    title: "Project Overview",
    short: "Overview",
    intro: "Describe the idea in your own words. No technical language needed.",
    groups: [
      {
        fields: [
          F("projectName", "Project Name", "text", { required: true }),
          S("projectType", "Project Type", SRS_PROJECT_TYPES, { required: true }),
          T("description", "Project Description", "What should this product do?", { required: true }),
          T("background", "Business Background", "What does the business do today?"),
          T("problem", "Current Problem", "What is not working, slow or costly right now?"),
          T("solution", "Proposed Solution", "How do you imagine software solving it?"),
          T("objectives", "Project Objectives", "One objective per line"),
          T("audience", "Target Audience", "Who will use it?"),
          T("outcomes", "Expected Business Outcomes", "e.g. Reduce order processing time from 2 days to 4 hours"),
          S("priority", "Project Priority", ["Critical", "High", "Medium", "Low"]),
        ],
      },
      {
        title: "Scope boundaries",
        hint: "Optional, but they prevent misunderstandings later. One item per line.",
        fields: [
          T("scopeOut", "Out-of-Scope Items", "What should NOT be built in this project?"),
          T("assumptions", "Assumptions", "e.g. Customer will supply product photos"),
          T("constraints", "Business Constraints", "Legal, budget, staffing or timing limits"),
          T("dependencies", "Dependencies", "Things the project waits on: approvals, third parties, content"),
          T("risks", "Known Risks", "Anything that could delay or derail the project"),
          T("openQuestions", "Open Questions", "Points still to be decided"),
        ],
      },
    ],
  },
  {
    title: "Functional Requirements",
    short: "Features",
    intro: "Every feature the product must offer. Each one gets an ID such as FR-001.",
    list: "features",
  },
  {
    title: "User Roles and Permissions",
    short: "Roles",
    intro: "Who uses the system, and what each person may do.",
    list: "roles",
  },
  {
    title: "Non-Functional Requirements",
    short: "Quality",
    intro: "How well the system should work. Suggestions stay marked as unconfirmed until the customer confirms them.",
    nfr: true,
    groups: [{ fields: SRS_NFR.map(([k, label]) => T(k, label, "")) }],
  },
  {
    title: "UI/UX and Design Preferences",
    short: "Design",
    intro: "How the product should look and feel.",
    groups: [
      {
        fields: [
          S("designStyle", "Preferred Design Style", [
            "Minimal and clean",
            "Corporate / professional",
            "Bold and vibrant",
            "Playful",
            "Premium / luxury",
            "No preference",
          ]),
          F("colors", "Preferred Colors", "text", { ph: "e.g. Navy blue and white" }),
          T("referenceSites", "Reference Websites", "Sites you like, and why"),
          S("logoAvail", "Logo Availability", ["Yes, ready to share", "Needs refresh", "No, needs to be designed"]),
          S("brandGuide", "Existing Brand Guidelines", ["Yes", "Partial", "No"]),
          S("theme", "Light / Dark Theme Preference", ["Light", "Dark", "Both with a toggle", "No preference"]),
          S("mobile", "Mobile Responsive Requirement", ["Required", "Preferred", "Not required"]),
          T("a11yPref", "Accessibility Preferences", "e.g. Large text option, high contrast"),
          T("designNotes", "Special Design Instructions", ""),
          T("ux", "Preferred User Experience", "Describe how it should feel to use the product"),
        ],
      },
    ],
  },
  {
    title: "Technical Requirements",
    short: "Technical",
    intro: "Leave anything blank if unsure. We can recommend the best option.",
    recommend: true,
    groups: [
      {
        fields: [
          tech("frontend", "Preferred Frontend Technology", "Optional"),
          tech("backend", "Preferred Backend Technology", "Optional"),
          tech("database", "Preferred Database", "Optional"),
          tech("hosting", "Hosting Preference", "e.g. Cloud, shared hosting, own server"),
          S("domain", "Domain Availability", ["Already owned", "Needs to be purchased", "Not applicable"]),
          F("authMethod", "Authentication Method (how users sign in)", "text", {
            list: ["Email and password", "Mobile OTP", "Google / social login", "Single sign-on", "No login needed"],
          }),
          F("paymentGateway", "Payment Gateway", "text", {
            list: ["Razorpay", "Stripe", "PayPal", "PayU", "Not required"],
          }),
          T("apis", "Third-Party API Integrations", ""),
          T("externalSoftware", "External Software Integrations", "e.g. Tally, existing CRM"),
          T("techConstraints", "Technical Constraints", ""),
        ],
      },
    ],
  },
  {
    title: "Data and Content Requirements",
    short: "Data",
    intro: "What information the system will hold.",
    groups: [
      {
        fields: [
          T("dataTypes", "Types of Data to Be Stored", "e.g. Customers, orders, invoices"),
          T("existingData", "Existing Data Availability", "Spreadsheets, old software, paper records…"),
          T("migration", "Data Migration Requirements", ""),
          T("docUpload", "Document Upload Requirements", ""),
          T("media", "Image and Video Requirements", ""),
          T("cms", "Content Management Requirements", "What should your team be able to edit themselves?"),
          F("volume", "Expected Data Volume", "text", { ph: "e.g. 10,000 records per year" }),
          T("dataExport", "Data Export Requirements", "e.g. Excel and PDF reports"),
        ],
      },
    ],
  },
  {
    title: "Integrations and Special Features",
    short: "Integrations",
    intro: "Services to connect with, and the purpose of each.",
    list: "integrations",
  },
  {
    title: "Project Timeline and Budget",
    short: "Timeline",
    intro: "Expectations for schedule and investment.",
    groups: [
      {
        fields: [
          F("startDate", "Expected Start Date", "date"),
          F("endDate", "Expected Completion Date", "date"),
          S("timeline", "Preferred Delivery Timeline", [
            "Under 1 month",
            "1–3 months",
            "3–6 months",
            "6–12 months",
            "More than 12 months",
            "Flexible",
          ]),
          F("budget", "Estimated Budget Range", "text", { ph: "Amount or range", currency: true }),
          S("budgetFlex", "Budget Flexibility", ["Fixed", "Somewhat flexible", "Flexible", "To be discussed"]),
          S("advanceRequested", "Advance Payment Requested?", ["Yes", "No"]),
          F("advanceAmount", "Advance Amount", "number", {
            required: true,
            ph: "Enter amount",
            currency: true,
            min: "0.01",
            step: "0.01",
            conditional: "advanceRequested",
          }),
          S(
            "advanceWhen",
            "When Is the Advance Due?",
            ["When the agreement is signed", "At project kickoff", "At a named milestone", "Other / to be agreed"],
            { required: true, conditional: "advanceRequested" },
          ),
          T("paymentTerms", "Remaining Payment Schedule / Terms", "Describe when any remaining payments are due", {
            rows: 3,
          }),
          T("agreementNotes", "Additional Agreement Terms", "Optional terms agreed by both parties", { rows: 3 }),
          S("urgency", "Urgency Level", ["Critical", "High", "Normal", "Low"]),
          T("milestones", "Important Milestones", "One per line, e.g. 15 March – First demo"),
        ],
      },
    ],
  },
  {
    title: "Maintenance and Support",
    short: "Support",
    intro: "What happens after launch.",
    groups: [
      {
        fields: [
          T("maintenance", "Maintenance Requirements", ""),
          T("support", "Technical Support Requirements", ""),
          F("supportDuration", "Expected Support Duration", "text", { ph: "e.g. 12 months" }),
          T("bugFix", "Bug Fixing Expectations", "e.g. Critical bugs fixed within 24 hours"),
          T("enhancements", "Future Enhancement Plans", ""),
          T("training", "Training Requirements", ""),
          T("documentation", "Documentation Requirements", "e.g. User manual, admin guide"),
        ],
      },
    ],
  },
  {
    title: "Additional Information",
    short: "Finish",
    intro: "Anything else we should know, then confirm.",
    files: true,
    confirm: true,
    groups: [
      {
        fields: [
          T("additional", "Additional Requirements", ""),
          T("instructions", "Special Instructions", ""),
          T("existingDocs", "Existing Documentation", ""),
          T("otherInfo", "Other Important Information", ""),
        ],
      },
    ],
  },
];

export type SrsItemBase = {
  id: string;
  name: string;
  status: "confirmed" | "suggested";
  [key: string]: string;
};

export type SrsFeatureItem = SrsItemBase & {
  description: string;
  userRole: string;
  behaviour: string;
  inputs: string;
  outputs: string;
  acceptance: string;
  priority: string;
  notes: string;
};

export type SrsRoleItem = SrsItemBase & {
  description: string;
  permissions: string;
  modules: string;
};

export type SrsIntegrationItem = SrsItemBase & {
  purpose: string;
  requirements: string;
  priority: string;
};

export type SrsRefFile = {
  name: string;
  size: number;
  type: string;
};

export type SrsData = {
  features: SrsFeatureItem[];
  roles: SrsRoleItem[];
  integrations: SrsIntegrationItem[];
  refFiles: SrsRefFile[];
  nfrSuggested: Record<string, string>;
  confirmed: boolean;
  recommendStack: boolean;
  [key: string]: unknown;
};

export type SrsSettings = {
  companyName: string;
  logo?: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  tagline: string;
  footer: string;
  preparedBy: string;
  defaultVersion: string;
  currency: string;
  primaryColor: string;
  accentColor: string;
};

export type SrsRevision = {
  version: string;
  date: string;
  by: string;
  description: string;
};

export type SrsSnapshot = {
  docId: string;
  version: string;
  generatedAt: string;
  status?: string;
  revisions: SrsRevision[];
  snapshot: SrsData;
  settings: SrsSettings;
};

export type SrsSignatures = {
  customer: string;
  provider: string;
  customerName?: string;
  customerDesignation?: string;
  customerDate?: string;
  providerName?: string;
  providerDesignation?: string;
  providerDate?: string;
};

export const DEFAULT_SRS_SETTINGS: SrsSettings = {
  companyName: "Oxiford Technologies",
  logo: "",
  address: "",
  email: "oxifordtechnologies@gmail.com",
  phone: "+91 9188228991",
  website: "https://oxifordtechnologies.in",
  tagline: "Innovate. Develop. Deliver.",
  footer: "Confidential. Prepared by Oxiford Technologies for the named customer only.",
  preparedBy: "Oxiford Technologies",
  defaultVersion: "1.0",
  currency: "INR",
  primaryColor: "#0B1F4A",
  accentColor: "#00A8F0",
};

export const SRS_ITEM_KEYS: Record<SrsListKey, readonly string[]> = {
  features: ["name", "description", "userRole", "behaviour", "inputs", "outputs", "acceptance", "priority", "notes"],
  roles: ["name", "description", "permissions", "modules"],
  integrations: ["name", "purpose", "requirements", "priority"],
};

export type SrsListDef = {
  noun: string;
  add: string;
  fields: SrsFieldDef[];
  examples: Array<Record<string, string>>;
};

export const SRS_LISTS: Record<SrsListKey, SrsListDef> = {
  features: {
    noun: "feature",
    add: "Add custom feature",
    fields: [
      F("name", "Feature Name", "text", { required: true }),
      S("priority", "Priority", SRS_PRIORITY_OPTIONS),
      T("description", "Detailed Description", "", { required: true }),
      F("userRole", "User Role", "text", { roleList: true }),
      T("behaviour", "Expected Behaviour", "What should happen, step by step?"),
      T("inputs", "Input Requirements", "What the user provides"),
      T("outputs", "Output Requirements", "What the system shows or produces"),
      T("acceptance", "Acceptance Criteria", "How will we know it works? Include numbers where possible."),
      T("notes", "Additional Notes", ""),
    ],
    examples: [
      { name: "User Registration", description: "New users can create an account with their basic details and verify ownership of their email or phone." },
      { name: "Login and Authentication", description: "Registered users can sign in securely, sign out, and reset a forgotten password." },
      { name: "User Dashboard", description: "Signed-in users see a summary of their own activity, records and pending actions." },
      { name: "Admin Dashboard", description: "Administrators can view key figures and manage users, content and records." },
      { name: "Payment Integration", description: "Customers can pay online and receive a payment confirmation and receipt." },
      { name: "Notifications", description: "The system informs users about important events through in-app, email or SMS messages." },
      { name: "Search and Filtering", description: "Users can search records by keyword and narrow results with filters." },
      { name: "Reports and Analytics", description: "Authorised users can view and export reports for a chosen date range." },
      { name: "Profile Management", description: "Users can view and update their own profile details and password." },
    ],
  },
  roles: {
    noun: "role",
    add: "Add custom role",
    fields: [
      F("name", "Role Name", "text", { required: true }),
      T("description", "Description", ""),
      T("permissions", "Permissions", "e.g. Create, view, edit, delete, approve"),
      T("modules", "Accessible Modules", "e.g. Orders, Reports"),
    ],
    examples: [
      { name: "Super Admin", description: "Full control of the system, including administrators and configuration." },
      { name: "Administrator", description: "Manages users, content and day-to-day operations." },
      { name: "Manager", description: "Oversees a team or department and approves actions." },
      { name: "Customer", description: "Uses the services and manages their own records." },
      { name: "Staff", description: "Performs daily operational tasks." },
      { name: "Guest", description: "Browses public content without signing in." },
    ],
  },
  integrations: {
    noun: "integration",
    add: "Add other integration",
    fields: [
      F("name", "Integration / Special Feature", "text", { required: true }),
      S("priority", "Priority", SRS_PRIORITY_OPTIONS),
      T("purpose", "Purpose", "Why is it needed?"),
      T("requirements", "Requirements", "What data is exchanged, and when?"),
    ],
    examples: [
      "WhatsApp",
      "Email Services",
      "SMS Gateway",
      "Google Maps",
      "Payment Gateways",
      "AI Integrations",
      "CRM",
      "ERP",
      "Social Media",
      "Other APIs",
    ].map((name) => ({ name })),
  },
};

export function reqId(index: number): string {
  return `FR-${String(index + 1).padStart(3, "0")}`;
}

export function createSrsUid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

const str = (v: unknown): string => (typeof v === "string" ? v : v === 0 || (typeof v === "number" && Number.isFinite(v)) ? String(v) : "");
const safeId = (v: unknown, prefix: string): string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{1,60}$/.test(v) ? v : createSrsUid(prefix);
export const safeSignatureImage = (v: unknown): string =>
  typeof v === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "";

function normalizeListItem(raw: unknown, keys: readonly string[], prefix: string): SrsItemBase {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out: Record<string, string> = { id: safeId(obj.id, prefix) };
  for (const k of keys) out[k] = str(obj[k]);
  out.status = obj.status === "suggested" ? "suggested" : "confirmed";
  return out as SrsItemBase;
}

export function getSrsStr(data: SrsData, key: string): string {
  const val = data[key];
  return typeof val === "string" ? val : "";
}

export function normalizeSrsData(raw: unknown): SrsData {
  const d = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(d)) {
    if (/^[A-Za-z0-9_]{1,40}$/.test(k) && typeof v === "string") {
      out[k] = v;
    }
  }

  out.confirmed = d.confirmed === true;
  out.recommendStack = d.recommendStack === true;

  const nfrSuggested: Record<string, string> = {};
  if (d.nfrSuggested && typeof d.nfrSuggested === "object") {
    for (const [k, v] of Object.entries(d.nfrSuggested as Record<string, unknown>)) {
      if (/^[A-Za-z0-9_]{1,40}$/.test(k) && str(v)) nfrSuggested[k] = str(v);
    }
  }
  out.nfrSuggested = nfrSuggested;

  out.features = (Array.isArray(d.features) ? d.features : []).map((i) =>
    normalizeListItem(i, SRS_ITEM_KEYS.features, "fea"),
  );
  out.roles = (Array.isArray(d.roles) ? d.roles : []).map((i) =>
    normalizeListItem(i, SRS_ITEM_KEYS.roles, "rol"),
  );
  out.integrations = (Array.isArray(d.integrations) ? d.integrations : []).map((i) =>
    normalizeListItem(i, SRS_ITEM_KEYS.integrations, "int"),
  );
  out.refFiles = (Array.isArray(d.refFiles) ? d.refFiles : []).map((f) => {
    const fileObj = f && typeof f === "object" ? (f as Record<string, unknown>) : {};
    return {
      name: str(fileObj.name),
      size: Number(fileObj.size) || 0,
      type: str(fileObj.type),
    };
  });

  return out as SrsData;
}

export function normalizeSrsSignatures(raw: unknown): SrsSignatures {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const cleanText = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 120) : undefined);
  return {
    customer: safeSignatureImage(obj.customer),
    provider: safeSignatureImage(obj.provider),
    customerName: cleanText(obj.customerName),
    customerDesignation: cleanText(obj.customerDesignation),
    customerDate: cleanText(obj.customerDate),
    providerName: cleanText(obj.providerName),
    providerDesignation: cleanText(obj.providerDesignation),
    providerDate: cleanText(obj.providerDate),
  };
}
