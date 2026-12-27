/* ==========================================================================
   pdf-generator.ts — SRS & Agreement Certificate document model, jsPDF +
   AutoTable renderer (dynamically imported), and print-friendly HTML layout.
   ========================================================================== */
import {
  SRS_CONFIRM_TEXT,
  SRS_NFR,
  SRS_STEPS,
  getSrsStr,
  reqId,
  type SrsSettings,
  type SrsSignatures,
  type SrsSnapshot,
} from "./schema";
import { priorityCounts } from "./validation";

const TBC = "To Be Confirmed";
const val = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : TBC);
const splitLines = (v: unknown) =>
  String(v || "")
    .split(/\n+/)
    .map((s) => s.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);

export function formatSrsDate(v: string | undefined | null): string {
  if (!v) return TBC;
  const d = new Date(v.length === 10 ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime())
    ? v
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

export type SrsBlock =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "note"; text: string }
  | { t: "list"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][]; widths?: Array<number | null> }
  | { t: "kv"; rows: Array<[string, string]>; title?: string }
  | { t: "sign"; parties: Array<[string, string, string]> };

export type SrsDocModel = {
  title: string;
  project: string;
  customer: string;
  company: string;
  docId: string;
  version: string;
  date: string;
  settings: SrsSettings;
  sections: Array<{ title: string; blocks: SrsBlock[] }>;
  control: Array<[string, string]>;
  revisions: string[][];
  confidentiality: string;
};

const H = (text: string): SrsBlock => ({ t: "h", text });
const P = (text: string): SrsBlock => ({ t: "p", text });
const NOTE = (text: string): SrsBlock => ({ t: "note", text });
const LIST = (items: string[]): SrsBlock => (items.length ? { t: "list", items } : P(TBC));
const TABLE = (head: string[], rows: string[][], widths?: Array<number | null>): SrsBlock => ({
  t: "table",
  head,
  rows,
  widths,
});
const KV = (rows: Array<[string, string]>, title?: string): SrsBlock => ({ t: "kv", rows, title });
const statusLabel = (s: string) => (s === "suggested" ? "Suggested (pending confirmation)" : "Confirmed");

export function buildSrsModel(srs: SrsSnapshot, settings: SrsSettings): SrsDocModel {
  const d = srs.snapshot;
  const g = (k: string) => getSrsStr(d, k);
  const company = settings.companyName || "Oxiford Technologies";
  const project = val(g("projectName"));
  const customer = val(g("customerName"));
  const sections: Array<{ title: string; blocks: SrsBlock[] }> = [];
  const sec = (title: string, blocks: Array<SrsBlock | null>) =>
    sections.push({ title, blocks: blocks.filter((b): b is SrsBlock => Boolean(b)) });

  const features = d.features.map((f, i) => ({ ...f, rid: reqId(i) }));
  const confirmed = features.filter((f) => f.status !== "suggested");
  const suggested = features.filter((f) => f.status === "suggested");
  const counts = priorityCounts(features);

  const summary =
    `${project} is ${g("projectType") ? `a ${g("projectType")} project` : "a software project"} for ${customer}. ` +
    `This document records ${confirmed.length} confirmed and ${suggested.length} suggested functional requirement(s) ` +
    `(${counts.High ?? 0} high, ${counts.Medium ?? 0} medium, ${counts.Low ?? 0} low priority, ${counts.Unclassified ?? 0} unclassified), ` +
    `${d.roles.length} user role(s) and ${d.integrations.length} integration(s).`;

  sec("Introduction", [
    H("Purpose"),
    P(`This Software Requirements Specification defines the requirements for ${project}. It is the shared reference between ${customer} and ${company} for planning, design, development, testing and acceptance.`),
    H("Scope"),
    P(summary),
    g("description") ? P(g("description")) : P(TBC),
    H("Intended Audience"),
    LIST([
      `Customer stakeholders and approvers at ${customer}`,
      `${company} project managers and business analysts`,
      "Designers, developers and testers",
      "Support and maintenance staff",
    ]),
    H("Definitions and Abbreviations"),
    TABLE(
      ["Term", "Meaning"],
      [
        ["SRS", "Software Requirements Specification"],
        ["FR", "Functional Requirement"],
        ["NFR", "Non-Functional Requirement"],
        ["UI / UX", "User Interface / User Experience"],
        ["API", "Application Programming Interface"],
        ["Confirmed", "Information stated or confirmed by the customer"],
        ["Suggested", "Proposed item that the customer has not yet confirmed; not part of the agreed scope"],
        [TBC, "Information not yet provided"],
      ],
      [40, null],
    ),
  ]);

  sec("Customer and Business Overview", [
    KV([
      ["Customer / Company", customer],
      ["Contact Person", val(g("contactPerson"))],
      ["Email", val(g("email"))],
      ["Phone", val(g("phone"))],
      ["Website", val(g("website"))],
      ["Business Address", val(g("address"))],
      ["Industry", val(g("industry"))],
      ["Preferred Communication", val(g("commMethod"))],
    ]),
  ]);

  sec("Project Overview", [
    KV([
      ["Project Name", project],
      ["Project Type", val(g("projectType"))],
      ["Project Priority", val(g("priority"))],
      ["Target Audience", val(g("audience"))],
    ]),
    H("Background"),
    P(val(g("background"))),
    H("Problem Statement"),
    P(val(g("problem"))),
    H("Proposed Solution"),
    P(val(g("solution"))),
    H("Objectives"),
    LIST(splitLines(g("objectives"))),
    H("Expected Outcomes"),
    LIST(splitLines(g("outcomes"))),
  ]);

  const inScope = confirmed
    .map((f) => `${f.rid}  ${val(f.name)}`)
    .concat(d.integrations.filter((x) => x.status !== "suggested").map((x) => `Integration: ${val(x.name)}`));
  const notYet = suggested
    .map((f) => `${f.rid}  ${val(f.name)}`)
    .concat(d.integrations.filter((x) => x.status === "suggested").map((x) => `Integration: ${val(x.name)}`));

  sec("Project Scope", [
    H("In-Scope Items"),
    LIST(inScope),
    notYet.length ? NOTE("Suggested items below are NOT in the agreed scope until the customer confirms them.") : null,
    notYet.length ? LIST(notYet) : null,
    H("Out-of-Scope Items"),
    LIST(splitLines(g("scopeOut"))),
    H("Assumptions"),
    LIST(splitLines(g("assumptions"))),
    H("Constraints"),
    LIST(splitLines(g("constraints")).concat(splitLines(g("techConstraints")))),
    H("Dependencies"),
    LIST(splitLines(g("dependencies"))),
  ]);

  const frBlocks: SrsBlock[] = [];
  if (!features.length) frBlocks.push(P(TBC));
  else {
    frBlocks.push(
      H("Requirement Summary"),
      TABLE(
        ["ID", "Feature", "Priority", "Status"],
        features.map((f) => [f.rid, val(f.name), val(f.priority), statusLabel(f.status)]),
        [20, null, 24, 42],
      ),
    );
    frBlocks.push(H("Detailed Requirements"));
    for (const f of features) {
      const rows: Array<[string, string]> = [
        ["Requirement ID", f.rid],
        ["Feature Name", val(f.name)],
        ["Detailed Description", val(f.description)],
        ["User Role", val(f.userRole)],
        ["Expected Behaviour", val(f.behaviour)],
        ["Input", val(f.inputs)],
        ["Expected Output", val(f.outputs)],
        ["Priority", val(f.priority)],
        ["Status", statusLabel(f.status)],
      ];
      if (f.notes) rows.push(["Additional Notes", f.notes]);
      frBlocks.push(KV(rows, `${f.rid}  ${val(f.name)}`));
    }
  }
  sec("Functional Requirements", frBlocks);

  sec("User Roles and Permissions", [
    d.roles.length
      ? TABLE(
          ["Role", "Description", "Permissions", "Accessible Modules"],
          d.roles.map((r) => [
            val(r.name) + (r.status === "suggested" ? "\n(Suggested)" : ""),
            val(r.description),
            val(r.permissions),
            val(r.modules),
          ]),
          [32, null, 40, 36],
        )
      : P(TBC),
  ]);

  const nfrBlocks: SrsBlock[] = [];
  let n = 0;
  for (const [k, label] of SRS_NFR) {
    const rows: string[][] = [];
    if (g(k)) splitLines(g(k)).forEach((text) => rows.push([`NFR-${String(++n).padStart(3, "0")}`, text, "Confirmed"]));
    if (d.nfrSuggested[k]) rows.push([`NFR-${String(++n).padStart(3, "0")}`, d.nfrSuggested[k]!, "Suggested (pending confirmation)"]);
    if (!rows.length) rows.push(["—", TBC, "—"]);
    nfrBlocks.push(H(label.replace(" Requirements", "")), TABLE(["ID", "Requirement", "Status"], rows, [22, null, 36]));
  }
  sec("Non-Functional Requirements", nfrBlocks);

  sec("User Interface and Design Requirements", [
    KV([
      ["Design Style", val(g("designStyle"))],
      ["Preferred Colors", val(g("colors"))],
      ["Reference Websites", val(g("referenceSites"))],
      ["Logo Availability", val(g("logoAvail"))],
      ["Brand Guidelines", val(g("brandGuide"))],
      ["Theme", val(g("theme"))],
      ["Mobile Responsive", val(g("mobile"))],
      ["Accessibility Preferences", val(g("a11yPref"))],
      ["Special Instructions", val(g("designNotes"))],
      ["Preferred User Experience", val(g("ux"))],
    ]),
  ]);

  const integrationNames = d.integrations.map((x) => x.name).filter(Boolean).join(", ");
  sec("Technical Architecture Preferences", [
    d.recommendStack
      ? NOTE(`The customer has asked ${company} to recommend the best technology stack. The recommendation will need customer approval.`)
      : null,
    KV([
      ["Frontend", val(g("frontend"))],
      ["Backend", val(g("backend"))],
      ["Database", val(g("database"))],
      ["Hosting", val(g("hosting"))],
      ["Domain", val(g("domain"))],
      ["Authentication", val(g("authMethod"))],
      ["Payment Gateway", val(g("paymentGateway"))],
      ["Third-Party APIs", val(g("apis"))],
      ["External Software", val(g("externalSoftware"))],
      ["Integrations", val(integrationNames)],
      ["Technical Constraints", val(g("techConstraints"))],
    ]),
  ]);

  sec("Data Management Requirements", [
    KV([
      ["Data to Be Stored", val(g("dataTypes"))],
      ["Existing Data", val(g("existingData"))],
      ["Data Migration", val(g("migration"))],
      ["Document Uploads", val(g("docUpload"))],
      ["Images and Video", val(g("media"))],
      ["Content Management", val(g("cms"))],
      ["Expected Data Volume", val(g("volume"))],
      ["Data Export", val(g("dataExport"))],
    ]),
  ]);

  sec("External Integration Requirements", [
    d.integrations.length
      ? TABLE(
          ["Integration", "Purpose", "Requirements", "Priority"],
          d.integrations.map((x) => [
            val(x.name) + (x.status === "suggested" ? "\n(Suggested)" : ""),
            val(x.purpose),
            val(x.requirements),
            val(x.priority),
          ]),
          [36, 50, null, 22],
        )
      : P(TBC),
  ]);

  const ms = splitLines(g("milestones"));
  sec("Project Timeline and Milestones", [
    KV([
      ["Expected Start Date", formatSrsDate(g("startDate"))],
      ["Expected Completion Date", formatSrsDate(g("endDate"))],
      ["Delivery Timeline", val(g("timeline"))],
      ["Urgency", val(g("urgency"))],
    ]),
    H("Important Milestones"),
    ms.length ? TABLE(["#", "Milestone"], ms.map((m, i) => [String(i + 1), m]), [14, null]) : P(TBC),
  ]);

  sec("Budget and Commercial Considerations", [
    KV([
      ["Estimated Budget Range", g("budget") ? `${settings.currency} — ${g("budget")}` : TBC],
      ["Budget Flexibility", val(g("budgetFlex"))],
      ["Advance Payment Requested", val(g("advanceRequested"))],
      [
        "Advance Amount",
        g("advanceRequested") === "No"
          ? "Not applicable"
          : g("advanceRequested") === "Yes" && g("advanceAmount")
            ? `${settings.currency} ${g("advanceAmount")}`
            : TBC,
      ],
      ["Advance Due", g("advanceRequested") === "No" ? "Not applicable" : g("advanceRequested") === "Yes" ? val(g("advanceWhen")) : TBC],
      ["Remaining Payment Schedule / Terms", val(g("paymentTerms"))],
    ]),
    NOTE("The budget and payment details recorded here are not a quotation or a substitute for a signed commercial agreement. Any advance payment and schedule must be reviewed and agreed by both parties."),
  ]);

  sec("Maintenance and Support Requirements", [
    KV([
      ["Maintenance", val(g("maintenance"))],
      ["Technical Support", val(g("support"))],
      ["Support Duration", val(g("supportDuration"))],
      ["Bug Fixing", val(g("bugFix"))],
      ["Future Enhancements", val(g("enhancements"))],
      ["Training", val(g("training"))],
      ["Documentation", val(g("documentation"))],
    ]),
  ]);

  const analystRisks = [
    suggested.length || Object.values(d.nfrSuggested).some(Boolean)
      ? "Unconfirmed suggested items may change scope, effort or cost."
      : null,
    features.some((f) => !f.acceptance)
      ? "Requirements without acceptance criteria may lead to disagreement at delivery."
      : null,
    !g("endDate") ? "No completion date has been agreed, so the schedule cannot yet be validated." : null,
    !g("budget") ? "No budget indication has been given, so scope cannot yet be checked for affordability." : null,
    g("migration") ? "Data migration effort depends on the quality and format of existing data." : null,
    d.integrations.length ? "Third-party services depend on provider access, fees and API changes." : null,
  ].filter((x): x is string => Boolean(x));

  sec("Risks and Dependencies", [
    H("Risks Identified by the Customer"),
    LIST(splitLines(g("risks"))),
    H("Dependencies"),
    LIST(splitLines(g("dependencies"))),
    H("Potential Risks (analyst observations, to be reviewed)"),
    LIST(analystRisks),
  ]);

  sec("Acceptance Criteria", [
    H("Requirement-Specific Criteria"),
    features.length
      ? TABLE(["ID", "Feature", "Acceptance Criteria"], features.map((f) => [f.rid, val(f.name), val(f.acceptance)]), [20, 45, null])
      : P(TBC),
    H("General Criteria (suggested, pending confirmation)"),
    LIST([
      "All confirmed High priority requirements are implemented and pass agreed test cases.",
      "No open critical defects remain at the time of sign-off.",
      "The customer has completed user acceptance testing and recorded approval in writing.",
    ]),
  ]);

  const questions = splitLines(g("openQuestions"));
  const gaps: string[][] = [];
  for (const st of SRS_STEPS) {
    const missing = (st.groups ?? [])
      .flatMap((gr) => gr.fields)
      .filter(
        (f) =>
          !g(f.k) &&
          f.k !== "openQuestions" &&
          !(f.conditional && g(f.conditional) !== "Yes") &&
          !(st.nfr && d.nfrSuggested[f.k]) &&
          !(f.tech && d.recommendStack),
      )
      .map((f) => f.label.replace(" (how users sign in)", ""));
    if (missing.length) gaps.push([st.title, missing.join(", ")]);
  }
  if (!d.roles.length) gaps.push(["User Roles and Permissions", "No user roles defined"]);
  for (const f of features) {
    const miss = (
      [
        ["userRole", "user role"],
        ["behaviour", "expected behaviour"],
        ["priority", "priority"],
        ["acceptance", "acceptance criteria"],
      ] as Array<["userRole" | "behaviour" | "priority" | "acceptance", string]>
    )
      .filter(([k]) => !f[k])
      .map((x) => x[1]);
    if (f.status === "suggested") miss.unshift("customer confirmation");
    if (miss.length) gaps.push([`${f.rid}  ${val(f.name)}`, miss.join(", ")]);
  }

  sec("Open Questions and Pending Clarifications", [
    H("Questions Raised"),
    questions.length ? LIST(questions) : P("No open questions were recorded."),
    H("Pending Clarifications"),
    gaps.length ? TABLE(["Area", "To be confirmed"], gaps, [55, null]) : P("None."),
  ]);

  sec("Customer Approval and Sign-off", [
    P(`By signing below, the parties agree that this document (${srs.docId}, version ${srs.version}) describes the current requirements. Items marked “Suggested” or “${TBC}” are excluded from the agreed scope until confirmed in writing. Later changes will follow a change request process.`),
    d.confirmed
      ? NOTE(`Submission confirmation recorded on ${formatSrsDate(srs.generatedAt)}: “${SRS_CONFIRM_TEXT}” This electronic tick is not a signature.`)
      : null,
    { t: "sign", parties: [["For the Customer", customer, g("contactPerson")], [`For ${company}`, company, ""]] },
  ]);

  sec("Appendix", [
    H("A. Additional Requirements"),
    P(val(g("additional"))),
    H("B. Special Instructions"),
    P(val(g("instructions"))),
    H("C. Existing Documentation"),
    P(val(g("existingDocs"))),
    H("D. Reference Files (names recorded; files shared separately)"),
    LIST(d.refFiles.map((f) => f.name)),
    H("E. Other Important Information"),
    P(val(g("otherInfo"))),
  ]);

  return {
    title: "Software Requirements Specification",
    project,
    customer,
    company,
    docId: srs.docId,
    version: srs.version,
    date: formatSrsDate(srs.generatedAt),
    settings,
    sections,
    control: [
      ["Document ID", srs.docId],
      ["Version", srs.version],
      ["Prepared by", settings.preparedBy || company],
      ["Prepared for", customer],
      ["Status", srs.status || "Issued for customer review"],
      ["Preparation Date", formatSrsDate(srs.generatedAt)],
    ],
    revisions: srs.revisions.map((r) => [r.version, formatSrsDate(r.date), r.by, r.description]),
    confidentiality: `This document contains confidential information belonging to ${customer} and ${company}. It may not be copied or disclosed to third parties without written permission.`,
  };
}

export type AgreementModel = {
  project: string;
  customer: string;
  company: string;
  customerContact: string;
  companyContact: string;
  customerContactPerson: string;
  providerRepName: string;
  date: string;
  srsId: string;
  srsVersion: string;
  scope: string[];
  exclusions: string[];
  startDate: string;
  endDate: string;
  timeline: string;
  advanceRequested: string;
  advanceAmount: string;
  advanceWhen: string;
  paymentTerms: string;
  budget: string;
  additionalTerms: string;
  settings: SrsSettings;
};

export function buildAgreementModel(srs: SrsSnapshot, settings: SrsSettings): AgreementModel {
  const d = srs.snapshot;
  const g = (k: string) => getSrsStr(d, k);
  const company = settings.companyName || "Oxiford Technologies";
  const customer = val(g("customerName"));
  const scope = d.features.filter((f) => f.status !== "suggested" && f.name).map((f) => f.name);
  const integrations = d.integrations.filter((x) => x.status !== "suggested" && x.name).map((x) => `Integration: ${x.name}`);
  return {
    project: val(g("projectName")),
    customer,
    company,
    customerContact: [g("contactPerson"), g("email"), g("phone"), g("address")].filter(Boolean).join("\n") || TBC,
    companyContact: [settings.preparedBy || company, settings.email, settings.phone, settings.address].filter(Boolean).join("\n") || TBC,
    customerContactPerson: g("contactPerson") || customer,
    providerRepName: settings.preparedBy || company,
    date: formatSrsDate(srs.generatedAt),
    srsId: srs.docId,
    srsVersion: srs.version,
    scope: scope.concat(integrations),
    exclusions: splitLines(g("scopeOut")),
    startDate: formatSrsDate(g("startDate")),
    endDate: formatSrsDate(g("endDate")),
    timeline: val(g("timeline")),
    advanceRequested: val(g("advanceRequested")),
    advanceAmount:
      g("advanceRequested") === "No"
        ? "Not applicable"
        : g("advanceRequested") === "Yes" && g("advanceAmount")
          ? `${settings.currency} ${g("advanceAmount")}`
          : TBC,
    advanceWhen: g("advanceRequested") === "Yes" ? val(g("advanceWhen")) : TBC,
    paymentTerms: val(g("paymentTerms")),
    budget: g("budget") ? `${settings.currency} ${g("budget")} (customer estimate; not a quotation)` : TBC,
    additionalTerms: val(g("agreementNotes")),
    settings,
  };
}

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => {
  const safe = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#0B1F4A";
  return [
    parseInt(safe.slice(1, 3), 16),
    parseInt(safe.slice(3, 5), 16),
    parseInt(safe.slice(5, 7), 16),
  ];
};
const tint = (c: Rgb, k: number): Rgb => [
  Math.round(c[0] + (255 - c[0]) * k),
  Math.round(c[1] + (255 - c[1]) * k),
  Math.round(c[2] + (255 - c[2]) * k),
];

const EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

function createCleaner() {
  let replaced = 0;
  const clean = (s: unknown): string =>
    String(s == null ? "" : s)
      .replace(/₹\s?/g, "INR ")
      .replace(/→/g, "->")
      .replace(/←/g, "<-")
      .replace(/≥/g, ">=")
      .replace(/≤/g, "<=")
      .replace(/[\u2010-\u2012]/g, "-")
      .replace(/\t/g, " ")
      .replace(/\r/g, "")
      .replace(/[^\n\x20-\x7E\xA0-\xFF]/gu, (ch) => {
        if (EXTRA.includes(ch)) return ch;
        replaced += 1;
        return "?";
      });
  return { clean, getReplaced: () => replaced };
}

/** Browser helper to convert a public image path (e.g. /logo/oxiford-full.jpg) into a data URL for jsPDF. */
export async function loadImageAsDataUrl(url: string): Promise<string> {
  if (typeof window === "undefined" || !url) return "";
  if (url.startsWith("data:image/")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return "";
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

export async function renderSrsPdf(model: SrsDocModel, logoDataUrl = "") {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const { clean, getReplaced } = createCleaner();
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });

  const W = 210, HH = 297, M = 18, CW = W - M * 2, TOP = 24, BOTTOM = HH - 22;
  const primary = rgb(model.settings.primaryColor);
  const accent = rgb(model.settings.accentColor);
  const ink: Rgb = [35, 39, 47];
  const grey: Rgb = [110, 116, 128];
  const line: Rgb = [220, 223, 230];
  let y = TOP;

  const font = (size: number, style = "normal", color: Rgb = ink) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };
  const wrap = (text: string, width: number): string[] => doc.splitTextToSize(clean(text), width);
  const newPage = () => {
    doc.addPage();
    y = TOP;
  };
  const ensure = (h: number) => {
    if (y + h > BOTTOM) newPage();
  };
  const addLogo = (x: number, yy: number, size: number) => {
    if (!logoDataUrl) return false;
    try {
      const props = doc.getImageProperties(logoDataUrl);
      const k = size / Math.max(props.width, props.height);
      doc.addImage(logoDataUrl, props.fileType, x, yy, props.width * k, props.height * k, "ox-logo", "FAST");
      return true;
    } catch {
      return false;
    }
  };

  // Cover page
  doc.setFillColor(...primary);
  doc.rect(0, 0, 8, HH, "F");
  doc.setFillColor(...accent);
  doc.rect(8, 0, 1.6, HH, "F");
  if (!addLogo(24, 20, 34)) {
    doc.setDrawColor(...line);
    doc.rect(24, 20, 34, 34);
    font(8, "normal", grey);
    doc.text("Company logo", 41, 38, { align: "center" });
  }
  font(13, "bold", primary);
  doc.text(wrap(model.company.toUpperCase(), 118), 64, 35);
  font(9, "normal", grey);
  doc.text(wrap(model.settings.tagline, 118), 64, 42);
  y = 92;
  font(27, "bold", primary);
  for (const t of wrap(model.title, 150)) {
    doc.text(t, 24, y);
    y += 11.5;
  }
  doc.setFillColor(...accent);
  doc.rect(24, y - 4, 30, 1.2, "F");
  y += 10;
  let size = 19;
  font(size, "normal", ink);
  while (wrap(model.project, 164).length > 3 && size > 12) {
    size -= 1;
    font(size, "normal", ink);
  }
  for (const t of wrap(model.project, 164).slice(0, 5)) {
    doc.text(t, 24, y);
    y += size * 0.45;
  }
  y = Math.max(y + 14, 180);
  for (const [k, v] of [
    ["PREPARED FOR", model.customer],
    ["DOCUMENT VERSION", model.version],
    ["PREPARATION DATE", model.date],
    ["DOCUMENT ID", model.docId],
  ] as const) {
    font(7.5, "bold", grey);
    doc.text(k, 24, y);
    font(11, "normal", ink);
    const t = wrap(v, 120).slice(0, 2);
    doc.text(t, 72, y);
    y += 5 + t.length * 4.5;
  }
  doc.setDrawColor(...line);
  doc.line(24, 252, W - M, 252);
  font(8, "bold", primary);
  doc.text("CONFIDENTIAL", 24, 259);
  font(8, "normal", grey);
  doc.text(wrap(model.confidentiality, CW - 6).slice(0, 4), 24, 264);
  const contact = [model.settings.website, model.settings.email, model.settings.phone].filter(Boolean).join("   |   ");
  if (contact) doc.text(wrap(contact, CW - 6).slice(0, 1), 24, 283);

  const widthStyles = (widths?: Array<number | null>) => {
    const o: Record<number, { cellWidth: number }> = {};
    (widths ?? []).forEach((w, i) => {
      if (w) o[i] = { cellWidth: w };
    });
    return o;
  };

  function table(opts: Record<string, unknown>) {
    if (y > BOTTOM - 28) newPage();
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: TOP, bottom: HH - BOTTOM },
      theme: "grid",
      showHead: "everyPage",
      rowPageBreak: "auto",
      styles: {
        font: "helvetica",
        fontSize: 8.8,
        cellPadding: 2.4,
        textColor: ink,
        lineColor: line,
        lineWidth: 0.15,
        overflow: "linebreak",
        valign: "top",
      },
      headStyles: { fillColor: primary, textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 246, 249] },
      didParseCell: (h) => {
        const text = h.cell.text.join(" ");
        if (h.section === "body" && (text === TBC || text.startsWith("Suggested") || text.includes("(Suggested)"))) {
          h.cell.styles.textColor = [146, 108, 30];
          h.cell.styles.fontStyle = "italic";
        }
      },
      ...opts,
    });
    const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? y;
    y = finalY + 6;
  }

  function paragraph(text: string, o?: { indent?: number; size?: number; italic?: boolean; color?: Rgb; gap?: number }) {
    const indent = o?.indent ?? 0;
    const isTbc = text === TBC;
    const sz = o?.size ?? 10;
    const st = isTbc || o?.italic ? "italic" : "normal";
    const col: Rgb = isTbc ? [146, 108, 30] : (o?.color ?? ink);
    font(sz, st, col);
    for (const t of wrap(text, CW - indent)) {
      if (y + 5 > BOTTOM) {
        newPage();
        font(sz, st, col);
      }
      doc.text(t, M + indent, y);
      y += 5;
    }
    y += o?.gap ?? 2.5;
  }

  function estimate(b?: SrsBlock): number {
    if (!b) return 0;
    font(8.8);
    if (b.t === "kv") {
      const h = b.rows.reduce((sum, r) => sum + wrap(r[1], CW - 51).length * 3.6 + 4.9, b.title ? 8.5 : 0) + 3;
      return h > BOTTOM - TOP - 30 ? 40 : h;
    }
    if (b.t === "table") return 28;
    if (b.t === "sign") return 68;
    return 14;
  }

  function need(blocks: SrsBlock[]): number {
    let h = 0;
    for (const b of blocks) {
      if (b.t === "h") {
        h += 10;
        continue;
      }
      return h + estimate(b);
    }
    return h;
  }

  function sectionTitle(text: string, num?: number, keep = 14) {
    if (y > TOP) y += 4;
    ensure(Math.min(18 + keep, BOTTOM - TOP));
    font(15, "bold", primary);
    const t = wrap(`${num ? `${num}.  ` : ""}${text}`, CW);
    doc.text(t, M, y + 2);
    y += t.length * 6.5 + 1;
    doc.setDrawColor(...accent);
    doc.setLineWidth(0.7);
    doc.line(M, y, M + 22, y);
    doc.setLineWidth(0.15);
    y += 8;
  }

  // Document Control
  newPage();
  sectionTitle("Document Control");
  table({ body: model.control.map((r) => r.map(clean)), columnStyles: { 0: { cellWidth: 45, fontStyle: "bold" } } });
  y += 4;
  font(11, "bold", primary);
  doc.text("Revision History", M, y);
  y += 4;
  table({
    head: [["Version", "Date", "Author", "Description"]],
    body: model.revisions.map((r) => r.map(clean)),
    columnStyles: widthStyles([20, 34, 40]),
  });

  // Reserved TOC page
  newPage();
  const tocPage = doc.getNumberOfPages();

  // Body
  newPage();
  const toc: Array<{ num: number; title: string; page: number }> = [];
  model.sections.forEach((s, si) => {
    const num = si + 1;
    let sub = 0;
    if (s.blocks.some((b) => b.t === "sign") && y > 140) newPage();
    sectionTitle(s.title, num, need(s.blocks));
    toc.push({ num, title: s.title, page: doc.getNumberOfPages() });

    s.blocks.forEach((b, bi) => {
      if (b.t === "h") {
        sub += 1;
        ensure(Math.min(need(s.blocks.slice(bi)) + 4, BOTTOM - TOP));
        y += 1.5;
        font(11.2, "bold", primary);
        const t = wrap(`${num}.${sub}  ${b.text}`, CW);
        doc.text(t, M, y);
        y += t.length * 5 + 2;
      } else if (b.t === "p") {
        paragraph(b.text);
      } else if (b.t === "note") {
        paragraph(b.text, { size: 9, italic: true, color: grey });
      } else if (b.t === "list") {
        for (const item of b.items) {
          ensure(6);
          font(10);
          doc.setFillColor(...accent);
          doc.circle(M + 2, y - 1.2, 0.7, "F");
          paragraph(item, { indent: 6, gap: 1 });
        }
        y += 2;
      } else if (b.t === "table") {
        table({ head: [b.head], body: b.rows.map((r) => r.map(clean)), columnStyles: widthStyles(b.widths) });
      } else if (b.t === "kv") {
        const opts: Record<string, unknown> = {
          body: b.rows.map((r) => r.map(clean)),
          columnStyles: { 0: { cellWidth: 46, fontStyle: "bold", textColor: primary } },
          pageBreak: "avoid",
        };
        if (b.title) {
          opts.head = [[{ content: clean(b.title), colSpan: 2 }]];
          opts.headStyles = { fillColor: tint(primary, 0.9), textColor: primary, fontStyle: "bold" };
        }
        table(opts);
      } else if (b.t === "sign") {
        ensure(68);
        y += 4;
        const bw = (CW - 8) / 2;
        b.parties.forEach(([label, org, person], i) => {
          const x = M + i * (bw + 8);
          doc.setDrawColor(...line);
          doc.roundedRect(x, y, bw, 58, 2, 2);
          font(10, "bold", primary);
          doc.text(wrap(label, bw - 8).slice(0, 1), x + 4, y + 7);
          font(9, "normal", grey);
          doc.text(wrap(org, bw - 8).slice(0, 2), x + 4, y + 12.5);
          (
            [
              ["Name", person],
              ["Designation", ""],
              ["Signature", ""],
              ["Date", ""],
            ] as const
          ).forEach(([k, v], j) => {
            const yy = y + 27 + j * 9;
            font(8.5, "normal", grey);
            doc.text(k, x + 4, yy);
            doc.line(x + 26, yy + 1, x + bw - 4, yy + 1);
            if (v) {
              font(9);
              doc.text(wrap(v, bw - 32).slice(0, 1), x + 27, yy);
            }
          });
        });
        y += 64;
      }
    });
  });

  // Table of Contents
  doc.setPage(tocPage);
  y = TOP;
  sectionTitle("Table of Contents");
  for (const e of toc) {
    font(10.5);
    const label = `${e.num}.  ${e.title}`;
    doc.text(label, M, y);
    const page = String(e.page);
    doc.text(page, W - M, y, { align: "right" });
    doc.setDrawColor(190, 194, 204);
    doc.setLineDashPattern([0.3, 1.4], 0);
    doc.line(M + doc.getTextWidth(label) + 3, y, W - M - doc.getTextWidth(page) - 3, y);
    doc.setLineDashPattern([], 0);
    doc.link(M, y - 5, CW, 7, { pageNumber: e.page });
    y += 9;
  }

  // Running headers and footers
  const total = doc.getNumberOfPages();
  for (let i = 2; i <= total; i += 1) {
    doc.setPage(i);
    let hx = M;
    if (addLogo(M, 7, 9)) hx += 12;
    font(8, "bold", primary);
    doc.text(wrap(model.company, 70).slice(0, 1), hx, 13);
    font(8, "normal", grey);
    doc.text(wrap(`${model.project}  |  ${model.docId} v${model.version}`, 100).slice(0, 1), W - M, 13, {
      align: "right",
    });
    doc.setDrawColor(...line);
    doc.line(M, 17.5, W - M, 17.5);
    doc.line(M, HH - 15, W - M, HH - 15);
    font(7.5, "normal", grey);
    doc.text(wrap(model.settings.footer, CW - 32).slice(0, 2), M, HH - 10.5);
    doc.text(`Page ${i} of ${total}`, W - M, HH - 10.5, { align: "right" });
  }

  doc.setProperties({ title: clean(`SRS - ${model.project}`), author: clean(model.company), subject: model.docId });
  return { doc, pages: total, replaced: getReplaced() };
}

export async function renderAgreementPdf(model: AgreementModel, logoDataUrl = "", signatures?: SrsSignatures) {
  const { jsPDF } = await import("jspdf");
  const { clean } = createCleaner();
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });

  const W = 210, H = 297, M = 18, CW = W - M * 2, BOTTOM = 266;
  const primary = rgb(model.settings.primaryColor);
  const accent = rgb(model.settings.accentColor);
  const ink: Rgb = [35, 39, 47];
  const grey: Rgb = [110, 116, 128];
  const line: Rgb = [220, 223, 230];
  let y = 28;

  const font = (size: number, style = "normal", color: Rgb = ink) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };
  const wrap = (text: string, width: number): string[] => doc.splitTextToSize(clean(text), width);
  const addLogo = () => {
    if (!logoDataUrl) return;
    try {
      const p = doc.getImageProperties(logoDataUrl);
      const k = 12 / Math.max(p.width, p.height);
      doc.addImage(logoDataUrl, p.fileType, M, 7, p.width * k, p.height * k, "ox-logo", "FAST");
    } catch {
      // Ignore missing logo
    }
  };
  const newPage = () => {
    doc.addPage();
    y = 28;
  };
  const ensure = (height: number) => {
    if (y + height > BOTTOM) newPage();
  };
  const paragraph = (text: string, o?: { size?: number; style?: string; color?: Rgb; indent?: number; leading?: number; gap?: number }) => {
    font(o?.size ?? 9.5, o?.style ?? "normal", o?.color ?? ink);
    for (const row of wrap(text, CW - (o?.indent ?? 0))) {
      ensure(5);
      doc.text(row, M + (o?.indent ?? 0), y);
      y += o?.leading ?? 4.7;
    }
    y += o?.gap ?? 2;
  };
  const heading = (text: string) => {
    ensure(14);
    y += 2;
    font(12, "bold", primary);
    doc.text(clean(text), M, y);
    y += 7;
    doc.setDrawColor(...accent);
    doc.setLineWidth(0.5);
    doc.line(M, y, M + 20, y);
    y += 5;
  };
  const field = (label: string, value: string) => {
    ensure(10);
    font(9, "bold", primary);
    doc.text(`${clean(label)}:`, M, y);
    const labelWidth = Math.min(53, doc.getTextWidth(`${clean(label)}:`) + 3);
    font(9, "normal", ink);
    const rows = wrap(value || TBC, CW - labelWidth);
    doc.text(rows, M + labelWidth, y);
    y += Math.max(rows.length * 4.5, 4.5) + 2;
  };
  const list = (items: string[], fallback?: string) => {
    for (const item of items.length ? items : [fallback || TBC]) {
      paragraph(`• ${item}`, { indent: 3, gap: 1 });
    }
  };

  doc.setFillColor(...primary);
  doc.rect(0, 0, W, 18, "F");
  addLogo();
  font(9, "bold", [255, 255, 255]);
  doc.text(wrap(model.company, 145).slice(0, 1), W - M, 12, { align: "right" });
  font(22, "bold", primary);
  doc.text("PROJECT AGREEMENT CERTIFICATE", M, y);
  y += 10;
  paragraph("Draft agreement summary for review and signature", { size: 10, style: "italic", color: grey });
  field("Project", model.project);
  field("Customer", model.customer);
  field("Service provider", model.company);
  field("Prepared on", model.date);
  field("Related SRS", `${model.srsId} · Version ${model.srsVersion}`);

  heading("1. Parties and purpose");
  paragraph(`This document records the project understanding between ${model.customer} (the Customer) and ${model.company} (the Service Provider) for the software project identified above.`);
  field("Customer contact", model.customerContact);
  field("Service provider contact", model.companyContact);

  heading("2. Project scope and deliverables");
  paragraph("The issued Software Requirements Specification identified above describes the detailed requirements. The confirmed items recorded in that specification form the current scope summary below; suggested or unconfirmed items are not included unless both parties later agree in writing.");
  list(model.scope, "No confirmed feature or integration names were recorded; refer to the issued SRS for scope details.");
  if (model.exclusions.length) {
    paragraph("Recorded exclusions:", { style: "bold", gap: 1 });
    list(model.exclusions);
  }

  heading("3. Schedule and acceptance");
  field("Expected start date", model.startDate);
  field("Expected completion date", model.endDate);
  field("Preferred delivery timeline", model.timeline);
  paragraph("The parties should review the schedule and dependencies before signing. Delivery and acceptance criteria are described in the related SRS and remain subject to written agreement by both parties.");

  heading("4. Commercial and payment details");
  field("Advance payment requested", model.advanceRequested);
  if (model.advanceRequested === "Yes") {
    field("Advance amount", model.advanceAmount);
    field("Advance due", model.advanceWhen);
  }
  field("Remaining payment schedule / terms", model.paymentTerms);
  field("Estimated budget", model.budget);

  heading("5. Changes and additional terms");
  paragraph("Any change to the agreed scope, schedule or payment details should be recorded and accepted in writing by both parties before it is treated as part of this agreement.");
  field("Additional terms supplied by the parties", model.additionalTerms);
  paragraph("This certificate is a draft summary generated from the project information and SRS snapshot. It is not legal advice or a substitute for a complete contract. The parties should review and agree all terms, including any missing commercial or legal terms, before signing.", { size: 8.5, style: "italic", color: grey });

  ensure(120);
  heading("6. Signatures");
  paragraph("By signing, each representative confirms that they are authorised to sign and that the parties have reviewed and agreed the terms above.", { gap: 5 });
  const boxW = (CW - 8) / 2;
  const boxH = 70;
  const parties: Array<{
    x: number;
    label: string;
    party: string;
    signature?: string;
    repName: string;
    designation: string;
    dateText: string;
  }> = [
    {
      x: M,
      label: "For the Customer",
      party: model.customer,
      signature: signatures?.customer,
      repName: signatures?.customerName ?? model.customerContactPerson,
      designation: signatures?.customerDesignation ?? "",
      dateText: signatures?.customerDate ?? "",
    },
    {
      x: M + boxW + 8,
      label: "For the Service Provider",
      party: model.company,
      signature: signatures?.provider,
      repName: signatures?.providerName ?? model.providerRepName,
      designation: signatures?.providerDesignation ?? "",
      dateText: signatures?.providerDate ?? "",
    },
  ];
  for (const { x, label, party, signature, repName, designation, dateText } of parties) {
    doc.setDrawColor(...line);
    doc.roundedRect(x, y, boxW, boxH, 2, 2);
    font(9, "bold", primary);
    doc.text(wrap(label, boxW - 8).slice(0, 1), x + 4, y + 7);
    font(8.5, "normal", ink);
    doc.text(wrap(party, boxW - 8).slice(0, 2), x + 4, y + 13);
    if (typeof signature === "string" && signature.startsWith("data:image/png;base64,")) {
      doc.addImage(signature, "PNG", x + 32, y + 41, boxW - 36, 8, undefined, "FAST");
    }
    const lineValues: Record<string, string> = {
      Name: repName,
      Designation: designation,
      Date: dateText,
    };
    for (const [labelText, offset] of [
      ["Name", 25],
      ["Designation", 37],
      ["Electronic signature", 50],
      ["Date", 63],
    ] as const) {
      font(7.5, "normal", grey);
      doc.text(labelText, x + 4, y + offset);
      const valText = lineValues[labelText];
      if (valText) {
        font(8.5, "normal", ink);
        doc.text(wrap(valText, boxW - 37).slice(0, 1), x + 33, y + offset - 0.5);
      }
      doc.setDrawColor(...line);
      doc.line(x + 32, y + offset + 1, x + boxW - 4, y + offset + 1);
    }
  }

  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i);
    if (i > 1) {
      doc.setFillColor(...primary);
      doc.rect(0, 0, W, 18, "F");
      addLogo();
      font(8.5, "bold", [255, 255, 255]);
      doc.text(wrap(model.company, 145).slice(0, 1), W - M, 12, { align: "right" });
    }
    doc.setDrawColor(...line);
    doc.line(M, H - 15, W - M, H - 15);
    font(7.5, "normal", grey);
    doc.text(clean(`${model.project} · Draft agreement summary · ${model.srsId}`), M, H - 9);
    doc.text(`Page ${i} of ${total}`, W - M, H - 9, { align: "right" });
  }

  doc.setProperties({ title: clean(`Agreement Certificate - ${model.project}`), author: clean(model.company), subject: model.srsId });
  return { doc, pages: total };
}

export function srsFilename(model: SrsDocModel): string {
  const slug =
    model.project
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 60)
      .toUpperCase() || "PROJECT";
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `OXIFORD_SRS_${slug}_${date}.pdf`;
}

export function agreementFilename(model: AgreementModel): string {
  const slug =
    model.project
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 60)
      .toUpperCase() || "PROJECT";
  return `OXIFORD_AGREEMENT_${slug}_${model.srsId}.pdf`;
}

const escHtml = (s: unknown): string =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export function renderSrsHtml(model: SrsDocModel, logoDataUrl = ""): string {
  const cell = (c: string) =>
    `<td style="border:1px solid #d5dbe6;padding:6px 8px;vertical-align:top;${c === TBC || /^Suggested|\(Suggested\)/.test(c) ? "color:#926c1e;font-style:italic;" : ""}">${escHtml(c)}</td>`;
  const table = (head: string, rows: string[][]) =>
    `<table style="width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:12px;">${head ? `<thead><tr>${head}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table>`;
  const ths = (h: string[]) =>
    h.map((x) => `<th style="border:1px solid #d5dbe6;padding:6px 8px;background:${model.settings.primaryColor};color:#fff;text-align:left;">${escHtml(x)}</th>`).join("");
  const block = (b: SrsBlock, num: number, sub: number): string => {
    if (b.t === "h") return `<h3 style="margin:14px 0 6px;color:${model.settings.primaryColor};font-size:14px;">${num}.${sub}&nbsp; ${escHtml(b.text)}</h3>`;
    if (b.t === "p") return `<p style="margin:6px 0;font-size:13px;line-height:1.55;${b.text === TBC ? "color:#926c1e;font-style:italic;" : ""}">${escHtml(b.text)}</p>`;
    if (b.t === "note") return `<p style="margin:6px 0;font-size:12px;color:#64748b;font-style:italic;">${escHtml(b.text)}</p>`;
    if (b.t === "list") return `<ul style="margin:6px 0 10px 18px;font-size:13px;line-height:1.55;">${b.items.map((i) => `<li>${escHtml(i)}</li>`).join("")}</ul>`;
    if (b.t === "table") return table(ths(b.head), b.rows);
    if (b.t === "kv")
      return table(
        b.title ? `<th colspan="2" style="border:1px solid #d5dbe6;padding:6px 8px;background:#eef3fb;color:${model.settings.primaryColor};text-align:left;">${escHtml(b.title)}</th>` : "",
        b.rows,
      );
    return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px;">${b.parties
      .map(
        ([l, o, p]) =>
          `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;"><b>${escHtml(l)}</b><div style="font-size:12px;color:#475569;margin-bottom:10px;">${escHtml(o)}</div><p style="font-size:12px;margin:8px 0;">Name: ${escHtml(p || "")}</p><p style="font-size:12px;margin:8px 0;">Designation: ____________</p><p style="font-size:12px;margin:8px 0;">Signature: ______________</p><p style="font-size:12px;margin:8px 0;">Date: ___________________</p></div>`,
      )
      .join("")}</div>`;
  };

  return `<div style="background:#fff;color:#1c2433;padding:28px;border-radius:16px;border:1px solid #e4e9f2;font-family:system-ui,-apple-system,Segoe UI,sans-serif;">
    <section style="padding-bottom:20px;border-bottom:3px solid ${model.settings.accentColor};margin-bottom:20px;">
      <header style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
        ${logoDataUrl ? `<img src="${logoDataUrl}" alt="" style="height:56px;width:auto;object-fit:contain;">` : ""}
        <div><b style="color:${model.settings.primaryColor};font-size:16px;">${escHtml(model.company)}</b><div style="font-size:12px;color:#64748b;">${escHtml(model.settings.tagline)}</div></div>
      </header>
      <h1 style="margin:0;color:${model.settings.primaryColor};font-size:26px;">${escHtml(model.title)}</h1>
      <h2 style="margin:6px 0 12px;font-size:18px;font-weight:500;">${escHtml(model.project)}</h2>
      <div style="font-size:12.5px;display:grid;grid-template-columns:140px 1fr;gap:4px 12px;">
        <b>Prepared for</b><span>${escHtml(model.customer)}</span>
        <b>Version</b><span>${escHtml(model.version)}</span>
        <b>Date</b><span>${escHtml(model.date)}</span>
        <b>Document ID</b><span>${escHtml(model.docId)}</span>
      </div>
    </section>
    <section style="margin-bottom:20px;">
      <h2 style="color:${model.settings.primaryColor};font-size:17px;border-bottom:1px solid #e4e9f2;padding-bottom:4px;">Document Control</h2>
      ${table("", model.control)}
      <h3 style="color:${model.settings.primaryColor};font-size:14px;margin-top:12px;">Revision History</h3>
      ${table(ths(["Version", "Date", "Author", "Description"]), model.revisions)}
    </section>
    <section style="margin-bottom:20px;">
      <h2 style="color:${model.settings.primaryColor};font-size:17px;border-bottom:1px solid #e4e9f2;padding-bottom:4px;">Table of Contents</h2>
      <ol style="margin:8px 0 0 20px;font-size:13px;line-height:1.7;">${model.sections.map((s) => `<li>${escHtml(s.title)}</li>`).join("")}</ol>
    </section>
    <section>
      ${model.sections
        .map((s, i) => {
          let sub = 0;
          return `<div style="margin-bottom:22px;"><h2 style="color:${model.settings.primaryColor};font-size:17px;border-bottom:2px solid ${model.settings.accentColor};padding-bottom:4px;margin-bottom:8px;">${i + 1}.&nbsp; ${escHtml(s.title)}</h2>${s.blocks
            .map((b) => {
              if (b.t === "h") sub += 1;
              return block(b, i + 1, sub);
            })
            .join("")}</div>`;
        })
        .join("")}
      <p style="font-size:11px;color:#64748b;border-top:1px solid #e4e9f2;padding-top:10px;">${escHtml(model.settings.footer)}</p>
    </section>
  </div>`;
}
