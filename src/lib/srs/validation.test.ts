import { describe, expect, it } from "vitest";
import { DEFAULT_SRS_SETTINGS, normalizeSrsData, type SrsSnapshot } from "./schema";
import {
  calcCompletion,
  checkFeatureQuality,
  findDuplicateFeatures,
  priorityCounts,
  validateAll,
  validateStep,
} from "./validation";
import { buildAgreementModel, buildSrsModel } from "./pdf-generator";

describe("SRS Studio validation & document model", () => {
  it("flags required fields on empty Step 1 and Step 3", () => {
    const empty = normalizeSrsData({});
    const step1 = validateStep(empty, 1);
    expect(step1.length).toBeGreaterThanOrEqual(4);
    expect(step1.some((e) => e.key === "customerName")).toBe(true);

    const step3 = validateStep(empty, 3);
    expect(step3.some((e) => e.key === "features")).toBe(true);
    expect(calcCompletion(empty)).toBe(0);
  });

  it("validates conditional advance payment fields on Step 10", () => {
    const yesNoAmount = normalizeSrsData({ advanceRequested: "Yes" });
    const errs = validateStep(yesNoAmount, 10);
    expect(errs.some((e) => e.key === "advanceAmount")).toBe(true);
    expect(errs.some((e) => e.key === "advanceWhen")).toBe(true);

    const noAdvance = normalizeSrsData({ advanceRequested: "No" });
    expect(validateStep(noAdvance, 10)).toEqual([]);
  });

  it("detects duplicate features and scores requirement quality", () => {
    const data = normalizeSrsData({
      features: [
        {
          id: "f1",
          name: "User Login Authentication",
          description: "Registered users sign in with email and password and receive a session token within 2 seconds.",
          behaviour: "Redirect to dashboard within 2 seconds.",
          acceptance: "Valid credentials succeed; invalid credentials show an error.",
          priority: "High",
          status: "confirmed",
        },
        {
          id: "f2",
          name: "User Login Authentication System",
          description: "Easy login page for users.",
          behaviour: "",
          acceptance: "",
          priority: "",
          status: "suggested",
        },
      ],
    });

    const dupes = findDuplicateFeatures(data.features);
    expect(dupes.length).toBe(1);
    expect(dupes[0]?.score).toBeGreaterThanOrEqual(65);

    const quality = checkFeatureQuality(data.features);
    expect(quality[0]?.checks.clear).toBe(true);
    expect(quality[0]?.checks.measurable).toBe(true);
    expect(quality[0]?.checks.priority).toBe(true);
    expect(quality[0]?.checks.acceptance).toBe(true);
    expect(quality[1]?.checks.clear).toBe(false);

    expect(priorityCounts(data.features)).toEqual({
      High: 1,
      Medium: 0,
      Low: 0,
      Unclassified: 1,
    });
  });

  it("builds valid SRS and Agreement Certificate models from a complete snapshot", () => {
    const complete = normalizeSrsData({
      customerName: "Acme Corp",
      contactPerson: "Arun",
      email: "arun@acme.com",
      phone: "+91 9876543210",
      projectName: "Acme Booking Portal",
      projectType: "Web Application",
      description: "An online appointment and booking portal for Acme customers.",
      advanceRequested: "Yes",
      advanceAmount: "25000",
      advanceWhen: "At project kickoff",
      confirmed: true,
      features: [
        {
          id: "fea_1",
          name: "Appointment Booking",
          description: "Customers select a service, date, and available time slot and receive confirmation within 5 seconds.",
          priority: "High",
          status: "confirmed",
        },
      ],
    });

    expect(validateAll(complete)).toEqual([]);

    const snapshot: SrsSnapshot = {
      docId: "OX-SRS-2026-001",
      version: "1.0",
      generatedAt: "2026-12-27T07:00:00.000Z",
      revisions: [{ version: "1.0", date: "2026-12-27T07:00:00.000Z", by: "Admin", description: "Initial issue" }],
      snapshot: complete,
      settings: DEFAULT_SRS_SETTINGS,
    };

    const srsModel = buildSrsModel(snapshot, DEFAULT_SRS_SETTINGS);
    expect(srsModel.docId).toBe("OX-SRS-2026-001");
    expect(srsModel.sections.length).toBeGreaterThanOrEqual(15);

    const agrModel = buildAgreementModel(snapshot, DEFAULT_SRS_SETTINGS);
    expect(agrModel.advanceAmount).toBe("INR 25000");
    expect(agrModel.scope).toContain("Appointment Booking");
  });
});
