"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  apiJson,
} from "@/lib/admin/format";
import {
  normalizeSrsSignatures,
  type SrsSignatures,
  type SrsSnapshot,
} from "@/lib/srs/schema";
import {
  agreementFilename,
  buildAgreementModel,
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
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-navy dark:text-white">{label}</h3>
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
        className="h-32 w-full touch-none rounded-xl border border-dashed border-navy/25 bg-white shadow-inner"
      />
    </div>
  );
}

export function SrsAgreementView({
  doc,
  logoUrl,
  onDocUpdated,
  onBack,
}: {
  doc: SrsDocumentRow;
  logoUrl: string;
  onDocUpdated: (updated: SrsDocumentRow) => void;
  onBack: () => void;
}) {
  const { toast } = useToast();
  const srs = doc.srs as SrsSnapshot | null;
  const [signatures, setSignatures] = useState<SrsSignatures>(() =>
    normalizeSrsSignatures(doc.agreement_signatures),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [logoDataUrl, setLogoDataUrl] = useState<string>("");
  const [saving, setSaving] = useState(false);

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

  async function persistSignatures(next: SrsSignatures) {
    setSignatures(next);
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

  async function handleDownload() {
    const logo = logoDataUrl || (await loadImageAsDataUrl(logoUrl));
    const model = buildAgreementModel(srs!, srs!.settings);
    const result = await renderAgreementPdf(model, logo, signatures);
    result.doc.save(agreementFilename(model));
    toast("Agreement certificate downloaded");
  }

  const signedCount = [signatures.customer, signatures.provider].filter(Boolean).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">Agreement certificate</h1>
          <p className="text-sm text-charcoal/65 dark:text-zinc-400">
            Preview the summary certificate, draw signatures, and download the signed PDF.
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

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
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
            <iframe title="Agreement certificate preview" src={previewUrl} className="h-[680px] w-full border-0" />
          ) : (
            <div className="flex h-[520px] items-center justify-center text-sm text-charcoal/60">
              Rendering certificate preview…
            </div>
          )}
        </div>

        <div className={`${adminCardClass} space-y-5 p-6`}>
          <div>
            <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Electronic signatures</h2>
            <p className="mt-1 text-xs text-charcoal/65 dark:text-zinc-400">
              Draw with a mouse, touch screen, or stylus. Signatures are saved securely with this project in Supabase.
            </p>
          </div>

          <SignaturePad
            label="For the Customer"
            value={signatures.customer}
            onChange={(url) => void persistSignatures({ ...signatures, customer: url })}
          />
          <SignaturePad
            label="For the Service Provider"
            value={signatures.provider}
            onChange={(url) => void persistSignatures({ ...signatures, provider: url })}
          />

          <p className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            A drawn signature image is a visual mark only and not an identity-verified electronic signature. This certificate is a draft summary and does not replace a legally reviewed contract.
          </p>

          <p className="text-xs font-medium text-charcoal/70 dark:text-zinc-300">
            {saving
              ? "Saving signatures…"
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
