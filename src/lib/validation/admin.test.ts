import { describe, expect, it } from "vitest";
import {
  calculateDocumentTotals,
  clientProjectSchema,
  customerSchema,
  enquiryUpdateSchema,
  invoiceSchema,
  paymentSchema,
  quotationSchema,
  slugSchema,
} from "./admin";

describe("calculateDocumentTotals", () => {
  it("computes subtotal, discount, tax, and grand total accurately", () => {
    const result = calculateDocumentTotals(
      [
        { description: "Web design", quantity: 2, unit_price: 15000 },
        { description: "API integration", quantity: 1, unit_price: 20000 },
      ],
      18,
      5000,
    );
    expect(result.subtotal).toBe(50000);
    expect(result.discount_amount).toBe(5000);
    expect(result.tax_amount).toBe(8100);
    expect(result.total_amount).toBe(53100);
    expect(result.items[0]?.line_total).toBe(30000);
    expect(result.items[1]?.line_total).toBe(20000);
  });

  it("clamps discount so taxable base never goes negative", () => {
    const result = calculateDocumentTotals([{ description: "Item", quantity: 1, unit_price: 100 }], 10, 500);
    expect(result.discount_amount).toBe(100);
    expect(result.tax_amount).toBe(0);
    expect(result.total_amount).toBe(0);
  });
});

describe("admin Zod schemas", () => {
  it("validates slugs", () => {
    expect(slugSchema.safeParse("web-development").success).toBe(true);
    expect(slugSchema.safeParse("Bad Slug!").success).toBe(false);
  });

  it("validates enquiry, customer, and project schemas", () => {
    expect(enquiryUpdateSchema.safeParse({ status: "Converted", is_read: true }).success).toBe(true);
    expect(enquiryUpdateSchema.safeParse({ status: "Invalid" }).success).toBe(false);

    expect(customerSchema.safeParse({ full_name: "Acme Corp", email: "info@acme.com", status: "Requirements & Discussion" }).success).toBe(true);
    expect(customerSchema.safeParse({ full_name: "Acme Corp", status: "OldInvalid" }).success).toBe(false);
    expect(customerSchema.safeParse({ full_name: "A" }).success).toBe(false);

    expect(clientProjectSchema.safeParse({ title: "ERP Portal", status: "Development", progress: 45 }).success).toBe(true);
    expect(clientProjectSchema.safeParse({ title: "ERP Portal", status: "Maintenance & Support", progress: 100 }).success).toBe(true);
    expect(clientProjectSchema.safeParse({ title: "ERP Portal", status: "On Hold", progress: 30 }).success).toBe(true);
    expect(clientProjectSchema.safeParse({ title: "ERP Portal", progress: 150 }).success).toBe(false);
  });

  it("validates quotation, invoice, and payment schemas", () => {
    expect(
      quotationSchema.safeParse({
        title: "Website Quote",
        items: [{ description: "Frontend", quantity: 1, unit_price: 25000 }],
      }).success,
    ).toBe(true);

    expect(invoiceSchema.safeParse({ title: "Empty Invoice", items: [] }).success).toBe(false);
    expect(paymentSchema.safeParse({ amount: 5000, payment_method: "UPI" }).success).toBe(true);
    expect(paymentSchema.safeParse({ amount: -10 }).success).toBe(false);
  });
});
