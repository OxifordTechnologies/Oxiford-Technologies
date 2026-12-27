"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  adminInputClass,
  apiJson,
} from "@/lib/admin/format";
import {
  getSrsStr,
  normalizeSrsSignatures,
  type SrsSignatures,
  type SrsSnapshot,
} from "@/lib/srs/schema";
import {
  agreementFilename,
  buildAgreementModel,
  formatSrsDate,
  loadImageAsDataUrl,
  renderAgreementPdf,
} from "@/lib/srs/pdf-generator";
import type { SrsDocumentRow } from "@/types/admin";
import { useToast } from "@/components/admin/ui/toast-context";

function SignaturePad({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0B1F4A";

    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = value;
    }
  }, [value]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  }

  function handleDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const p = getPoint(e);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0B1F4A";
    ctx.fillStyle = "#0B1F4A";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function handleMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = getPoint(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function handleUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL("image/png"));
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-charcoal/70 dark:text-zinc-300">{label}</span>
        <button
          type="button"
          onClick={() => {
            const canvas = canvasRef.current;
            canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
            onChange("");
          }}
          className="text-xs font-medium text-blue hover:underline dark:text-cyan"
        >
          Clear
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={600}
        height={150}
        role="img"
        aria-label={`${label} signature area`}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className="h-28 w-full touch-none rounded-xl border border-dashed border-navy/25 bg-white shadow-inner"
      />
    </div>
  );
}

export function SrsAgreementView({
  doc,
  logoUrl,
  signerDefaults,
  onDocUpdated,
  onBack,
}: {
  doc: SrsDocumentRow;
  logoUrl: string;
  signerDefaults?: { name: string; designation: string };
  onDocUpdated: (updated: SrsDocumentRow) => void;
  onBack: () => void;
}) {
  const { toast } = useToast();
  const srs = doc.srs as SrsSnapshot | null;

  const [signatures, setSignatures] = useState<SrsSignatures>(() => {
    const raw = normalizeSrsSignatures(doc.agreement_signatures);
    const today = formatSrsDate(new Date().toISOString());
    const contactPerson = srs ? getSrsStr(srs.snapshot, "contactPerson") : "";
    const customerOrg = srs ? getSrsStr(srs.snapshot, "customerName") : "";
    return {
      ...raw,
      customerName: raw.customerName ?? (contactPerson || customerOrg),
      customerDesignation: raw.customerDesignation ?? "Authorized Representative",
      customerDate: raw.customerDate ?? today,
      providerName: raw.providerName ?? (signerDefaults?.name || srs?.settings.preparedBy || srs?.settings.companyName || ""),
      providerDesignation: raw.providerDesignation ?? (signerDefaults?.designation || "Authorized Signatory"),
      providerDate: raw.providerDate ?? today,
    };
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!srs) return;
    let active = true;
    let createdUrl: string | null = null;

    async function render() {
      const logo = logoDataUrl || (await loadImageAsDataUrl(logoUrl));
      if (!active) return;
      if (!logoDataUrl && logo) setLogoDataUrl(logo);
      const model = buildAgreementModel(srs!, srs!.settings);
      const result = await renderAgreementPdf(model, logo, signatures);
      if (!active) return;
      createdUrl = URL.createObjectURL(result.doc.output("blob"));
      setPreviewUrl(createdUrl);
    }

    void render();
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [srs, logoUrl, logoDataUrl, signatures]);

  if (!srs) {
    return (
      <div className={`${adminCardClass} space-y-4 p-10 text-center`}>
        <p className="text-sm text-charcoal/70 dark:text-zinc-400">
          Generate the SRS document first before previewing or signing the agreement certificate.
        </p>
        <button type="button" onClick={onBack} className={adminBtnPrimary}>
          Go back
        </button>
      </div>
    );
  }

  async function saveToServer(next: SrsSignatures) {
    setSaving(true);
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", agreement_signatures: next }),
    });
    setSaving(false);
    if (res.ok) onDocUpdated(res.data);
    else toast(res.error, "error");
  }

  function updateImmediate(next: SrsSignatures) {
    setSignatures(next);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    void saveToServer(next);
  }

  function updateFieldDebounced(key: keyof SrsSignatures, value: string) {
    const next = { ...signatures, [key]: value };
    setSignatures(next);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => void saveToServer(next), 500);
  }

  async function handleDownload() {
    const logo = logoDataUrl || (await loadImageAsDataUrl(logoUrl));
    const model = buildAgreementModel(srs!, srs!.settings);
    const result = await renderAgreementPdf(model, logo, signatures);
    result.doc.save(agreementFilename(model));
    toast("Agreement certificate downloaded");
  }

  const signedCount = [signatures.customer, signatures.provider].filter(Boolean).length;
  const compactInput = `${adminInputClass} py-1.5 text-xs`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">Agreement certificate</h1>
          <p className="text-sm text-charcoal/65 dark:text-zinc-400">
            Preview the summary certificate, confirm signer details, draw signatures, and download the signed PDF.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onBack} className={adminBtnSecondary}>
            <ArrowLeft className="size-4" /> Back to SRS
          </button>
          <button
            type="button"
            disabled={signedCount === 0}
            onClick={() => void handleDownload()}
            className={adminBtnPrimary}
          >
            <Download className="size-4" /> Download signed certificate
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className={`${adminCardClass} overflow-hidden`}>
          <div className="flex items-center justify-between gap-3 border-b border-mist px-4 py-3 dark:border-zinc-800">
            <h2 className="text-sm font-semibold text-navy dark:text-white">
              Certificate preview · {srs.docId} v{srs.version}
            </h2>
            {previewUrl && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue hover:underline dark:text-cyan"
              >
                Open <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
          {previewUrl ? (
            <iframe title="Agreement certificate preview" src={previewUrl} className="h-[740px] w-full border-0" />
          ) : (
            <div className="flex h-[520px] items-center justify-center text-sm text-charcoal/60">
              Rendering certificate preview…
            </div>
          )}
        </div>

        <div className={`${adminCardClass} space-y-5 p-5`}>
          <div>
            <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Signer details &amp; signatures</h2>
            <p className="mt-1 text-xs text-charcoal/65 dark:text-zinc-400">
              Name, designation, and date are auto-filled and update the PDF live. Draw with a mouse, touch screen, or stylus.
            </p>
          </div>

          {/* Customer Block */}
          <div className="space-y-3 rounded-2xl border border-mist bg-paper/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <h3 className="text-sm font-semibold text-navy dark:text-white">For the Customer</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Name</label>
                <input
                  type="text"
                  value={signatures.customerName ?? ""}
                  onChange={(e) => updateFieldDebounced("customerName", e.target.value)}
                  placeholder="Customer full name"
                  className={compactInput}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Designation</label>
                <input
                  type="text"
                  value={signatures.customerDesignation ?? ""}
                  onChange={(e) => updateFieldDebounced("customerDesignation", e.target.value)}
                  placeholder="e.g. Owner / Manager"
                  className={compactInput}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Date</label>
                <input
                  type="text"
                  value={signatures.customerDate ?? ""}
                  onChange={(e) => updateFieldDebounced("customerDate", e.target.value)}
                  placeholder="DD Month YYYY"
                  className={compactInput}
                />
              </div>
            </div>
            <SignaturePad
              label="Customer signature"
              value={signatures.customer}
              onChange={(url) => updateImmediate({ ...signatures, customer: url })}
            />
          </div>

          {/* Provider Block */}
          <div className="space-y-3 rounded-2xl border border-mist bg-paper/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <h3 className="text-sm font-semibold text-navy dark:text-white">For the Service Provider</h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Name</label>
                <input
                  type="text"
                  value={signatures.providerName ?? ""}
                  onChange={(e) => updateFieldDebounced("providerName", e.target.value)}
                  placeholder="Authorized person name"
                  className={compactInput}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Designation</label>
                <input
                  type="text"
                  value={signatures.providerDesignation ?? ""}
                  onChange={(e) => updateFieldDebounced("providerDesignation", e.target.value)}
                  placeholder="e.g. Authorized Signatory"
                  className={compactInput}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-charcoal/70 dark:text-zinc-400">Date</label>
                <input
                  type="text"
                  value={signatures.providerDate ?? ""}
                  onChange={(e) => updateFieldDebounced("providerDate", e.target.value)}
                  placeholder="DD Month YYYY"
                  className={compactInput}
                />
              </div>
            </div>
            <SignaturePad
              label="Service provider signature"
              value={signatures.provider}
              onChange={(url) => updateImmediate({ ...signatures, provider: url })}
            />
          </div>

          <p className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            A drawn signature image is a visual mark only and not an identity-verified electronic signature. This certificate is a draft summary and does not replace a legally reviewed contract.
          </p>

          <p className="text-xs font-medium text-charcoal/70 dark:text-zinc-300">
            {saving
              ? "Saving details & signatures…"
              : signedCount === 2
                ? "Both parties have signed. Review the preview before downloading."
                : signedCount === 1
                  ? "One party has signed. Add the other signature if needed."
                  : "Draw at least one signature to enable downloading."}
          </p>
        </div>
      </div>
    </div>
  );
}
