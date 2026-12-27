"use client";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  ExternalLink,
  FileSignature,
  Pencil,
  Printer,
  RefreshCw,
} from "lucide-react";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  apiJson,
} from "@/lib/admin/format";
import type { SrsSnapshot } from "@/lib/srs/schema";
import {
  buildSrsModel,
  loadImageAsDataUrl,
  renderSrsHtml,
  renderSrsPdf,
  srsFilename,
} from "@/lib/srs/pdf-generator";
import type { SrsDocumentRow } from "@/types/admin";
import { useToast } from "@/components/admin/ui/toast-context";

export function SrsDocumentView({
  doc,
  logoUrl,
  onDocUpdated,
  onBack,
  onEdit,
  onReview,
  onAgreement,
}: {
  doc: SrsDocumentRow;
  logoUrl: string;
  onDocUpdated: (updated: SrsDocumentRow) => void;
  onBack: () => void;
  onEdit: () => void;
  onReview: () => void;
  onAgreement: () => void;
}) {
  const { toast } = useToast();
  const srs = doc.srs as SrsSnapshot | null;
  const [tab, setTab] = useState<"pdf" | "html">("pdf");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pages, setPages] = useState<number>(0);
  const [replaced, setReplaced] = useState<number>(0);
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [generating, setGenerating] = useState<boolean>(false);
  const [regenerating, setRegenerating] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [canInlinePdf, setCanInlinePdf] = useState<boolean>(true);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    if (mobile) {
      setCanInlinePdf(false);
      setTab("html");
    }
  }, []);

  useEffect(() => {
    if (!srs) return;
    let active = true;
    let createdUrl: string | null = null;

    async function build() {
      setGenerating(true);
      setError("");
      try {
        const logo = await loadImageAsDataUrl(logoUrl);
        if (!active) return;
        setLogoDataUrl(logo);
        const model = buildSrsModel(srs!, srs!.settings);
        const result = await renderSrsPdf(model, logo);
        if (!active) return;
        createdUrl = URL.createObjectURL(result.doc.output("blob"));
        setPdfUrl(createdUrl);
        setPages(result.pages);
        setReplaced(result.replaced);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not generate PDF preview.");
        setTab("html");
      } finally {
        if (active) setGenerating(false);
      }
    }

    void build();
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [srs, logoUrl]);

  if (!srs) {
    return (
      <div className={`${adminCardClass} space-y-4 p-10 text-center`}>
        <p className="text-sm text-charcoal/70 dark:text-zinc-400">
          No SRS snapshot has been generated for this project yet.
        </p>
        <button type="button" onClick={onReview} className={adminBtnPrimary}>
          Review &amp; submit
        </button>
      </div>
    );
  }

  const model = buildSrsModel(srs, srs.settings);

  async function handleDownload() {
    try {
      const logo = logoDataUrl || (await loadImageAsDataUrl(logoUrl));
      const result = await renderSrsPdf(model, logo);
      result.doc.save(srsFilename(model));
      toast("SRS PDF downloaded");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Download failed.", "error");
    }
  }

  async function handleRegenerate() {
    setRegenerating(true);
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "regenerate" }),
    });
    setRegenerating(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    onDocUpdated(res.data);
    toast("PDF regenerated with current company settings.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">SRS document</h1>
          <p className="text-sm text-charcoal/65 dark:text-zinc-400">
            {model.docId} · v{model.version} · {model.date}
            {pages > 0 ? ` · ${pages} pages` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onBack} className={adminBtnSecondary}>
            <ArrowLeft className="size-4" /> All SRS
          </button>
          <button type="button" onClick={onEdit} className={adminBtnSecondary}>
            <Pencil className="size-4" /> Edit Requirements
          </button>
          <button type="button" onClick={() => void handleRegenerate()} disabled={regenerating} className={adminBtnSecondary}>
            <RefreshCw className={`size-4 ${regenerating ? "animate-spin" : ""}`} /> Regenerate PDF
          </button>
          <button type="button" onClick={() => window.print()} className={adminBtnSecondary}>
            <Printer className="size-4" /> Print
          </button>
          <button type="button" onClick={onAgreement} className={adminBtnSecondary}>
            <FileSignature className="size-4" /> Agreement Certificate
          </button>
          <button type="button" onClick={() => void handleDownload()} className={adminBtnPrimary}>
            <Download className="size-4" /> Download PDF
          </button>
        </div>
      </div>

      {doc.dirty && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200 print:hidden">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0" />
            Requirements changed since version {srs.version} was issued. This preview shows the frozen snapshot.
          </span>
          <button type="button" onClick={onReview} className="rounded-lg bg-navy px-3 py-1 font-semibold text-white hover:bg-blue dark:bg-cyan dark:text-midnight">
            Review &amp; resubmit
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs text-amber-900 print:hidden">
          {error} You can still view and print the layout below.
        </div>
      )}

      {replaced > 0 && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs text-amber-900 print:hidden">
          {replaced} non-Latin character(s) or emoji appear as &ldquo;?&rdquo; in the PDF. Use the Print Layout tab &rarr; Print &rarr; Save as PDF to display them cleanly.
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-mist pb-2 dark:border-zinc-800 print:hidden">
        <button
          type="button"
          onClick={() => setTab("pdf")}
          className={`rounded-xl px-4 py-1.5 text-sm font-semibold transition ${
            tab === "pdf"
              ? "bg-navy text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-charcoal/70 hover:bg-paper dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          PDF preview
        </button>
        <button
          type="button"
          onClick={() => setTab("html")}
          className={`rounded-xl px-4 py-1.5 text-sm font-semibold transition ${
            tab === "html"
              ? "bg-navy text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-charcoal/70 hover:bg-paper dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          Print layout
        </button>
      </div>

      {tab === "pdf" ? (
        <div className={`${adminCardClass} overflow-hidden print:hidden`}>
          {generating ? (
            <div className="flex h-[560px] items-center justify-center text-sm text-charcoal/60 dark:text-zinc-400">
              Rendering SRS PDF preview…
            </div>
          ) : pdfUrl && canInlinePdf ? (
            <iframe title="SRS PDF preview" src={pdfUrl} className="h-[720px] w-full border-0" />
          ) : pdfUrl ? (
            <div className="space-y-3 p-10 text-center">
              <p className="text-sm text-charcoal/70 dark:text-zinc-400">
                Inline PDF preview isn&apos;t supported on small screens.
              </p>
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className={adminBtnPrimary}>
                <ExternalLink className="size-4" /> Open PDF in new tab
              </a>
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-charcoal/60">PDF preview unavailable.</div>
          )}
        </div>
      ) : (
        <div dangerouslySetInnerHTML={{ __html: renderSrsHtml(model, logoDataUrl) }} />
      )}
    </div>
  );
}
