"use client";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { budgetRanges, contactSchema, projectTypes, type ContactInput } from "@/lib/validation/contact";
import { site } from "@/data/site";

type Errors = Partial<Record<string, string>>;
const field = "mt-1.5 block min-h-12 w-full rounded-xl border border-navy/15 bg-paper/70 px-4 py-2.5 text-base text-charcoal transition placeholder:text-charcoal/40 focus:border-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue/10";

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "opened" | "error" | "limited">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const next: Errors = {};
      parsed.error.issues.forEach((i) => { next[String(i.path[0])] ??= i.message; });
      setErrors(next);
      document.getElementById(Object.keys(next)[0]!)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    const v = parsed.data;
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      if (res.ok) { form.reset(); setStatus("sent"); return; }
      const body = (await res.json().catch(() => ({}))) as { code?: string; errors?: Record<string, string[]> };
      if (body.code === "not_configured") return openEmailApp(v);
      if (res.status === 429) return setStatus("limited");
      if (res.status === 422 && body.errors) {
        setErrors(Object.fromEntries(Object.entries(body.errors).map(([k, m]) => [k, m?.[0] ?? "Check this field."])));
        return setStatus("idle");
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  // Used only while the enquiry database is not configured: never pretends the enquiry was stored.
  function openEmailApp(v: ContactInput) {
    const body = [`Name: ${v.fullName}`, `Email: ${v.email}`, `Phone: ${v.phone || "-"}`, `Company: ${v.company || "-"}`,
      `Project type: ${v.projectType}`, `Budget: ${v.budgetRange || "-"}`, "", v.message].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry: ${v.projectType}`)}&body=${encodeURIComponent(body)}`;
    setTimeout(() => setStatus("opened"), 400);
  }

  const err = (n: string) => errors[n] && <p id={`${n}-error`} className="mt-1 text-sm text-red-700">{errors[n]}</p>;
  const a11y = (n: string) => ({ "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="fullName" className="font-medium">Full name</label>
          <input id="fullName" name="fullName" autoComplete="name" required className={field} {...a11y("fullName")} />{err("fullName")}</div>
        <div><label htmlFor="email" className="font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={field} {...a11y("email")} />{err("email")}</div>
        <div><label htmlFor="phone" className="font-medium">Phone <span className="font-normal text-charcoal/60">(optional)</span></label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} /></div>
        <div><label htmlFor="company" className="font-medium">Company <span className="font-normal text-charcoal/60">(optional)</span></label>
          <input id="company" name="company" autoComplete="organization" className={field} /></div>
        <div><label htmlFor="projectType" className="font-medium">Project type</label>
          <select id="projectType" name="projectType" defaultValue="" required className={field} {...a11y("projectType")}>
            <option value="" disabled>Choose one</option>{projectTypes.map((t) => <option key={t}>{t}</option>)}</select>{err("projectType")}</div>
        <div><label htmlFor="budgetRange" className="font-medium">Budget range <span className="font-normal text-charcoal/60">(optional)</span></label>
          <select id="budgetRange" name="budgetRange" defaultValue="" className={field}>
            <option value="">Prefer not to say</option>{budgetRanges.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="subject" className="font-medium">Subject <span className="font-normal text-charcoal/60">(optional)</span></label>
          <input id="subject" name="subject" maxLength={160} placeholder="Brief summary of your enquiry" className={field} {...a11y("subject")} />{err("subject")}</div>
      </div>
      <div><label htmlFor="message" className="font-medium">Project description</label>
        <textarea id="message" name="message" rows={6} required className={field} {...a11y("message")} />{err("message")}</div>
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Button type="submit" disabled={status === "sending"} className="w-full sm:w-auto">
        {status === "sending" ? <><Loader2 className="mr-2 size-4 animate-spin" aria-hidden />Sending</> : "Send enquiry"}
      </Button>
      <div role="status" aria-live="polite">
        {status === "sent" && (
          <p className="flex items-start gap-2 text-navy"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-blue" aria-hidden />
            Thank you. Your enquiry has been received and we will reply by email.</p>
        )}
        {status === "opened" && (
          <p className="flex items-start gap-2 text-navy"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-blue" aria-hidden />
            Your email app should have opened with your details. Send that message to complete your enquiry, or write to {site.email}.</p>
        )}
        {status === "limited" && <p className="text-red-700">You have sent several enquiries recently. Please try again later or email {site.email}.</p>}
        {status === "error" && <p className="text-red-700">Something went wrong and your enquiry was not sent. Please try again, or email {site.email}.</p>}
      </div>
    </form>
  );
}
