"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, ExternalLink, FileText, FolderOpen, Lock, Search, Trash2, Upload } from "lucide-react";
import { apiJson, adminBtnPrimary, adminCardClass, adminInputClass, formatFileSize, formatShortDate } from "@/lib/admin/format";
import type { MediaAssetRow, MediaCategory } from "@/types/admin";
import { Badge } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

export function MediaClient({
  isAdmin,
  initialItems,
}: {
  isAdmin: boolean;
  initialItems?: MediaAssetRow[];
}) {
  const { toast, confirm } = useToast();
  const [items, setItems] = useState<MediaAssetRow[]>(initialItems ?? []);
  const [loading, setLoading] = useState(!initialItems);
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>("website");
  const [uploading, setUploading] = useState(false);
  const loadedKeyRef = useRef<string | null>(initialItems ? "|" : null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async (force = false) => {
    const queryKey = `${category}|${debouncedQ}`;
    if (!force && loadedKeyRef.current === queryKey) return;
    loadedKeyRef.current = queryKey;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (debouncedQ) params.set("q", debouncedQ);
    const res = await apiJson<MediaAssetRow[]>(`/api/admin/media?${params}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (res.ok) setItems(res.data);
    else toast(res.error, "error");
    setLoading(false);
  }, [category, debouncedQ, toast]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", uploadCategory);
    const res = await apiJson<MediaAssetRow>("/api/admin/media", { method: "POST", body: fd });
    setUploading(false);
    e.target.value = "";
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("File uploaded");
    void load(true);
  }

  async function openAsset(asset: MediaAssetRow) {
    if (asset.public_url) {
      window.open(asset.public_url, "_blank", "noopener,noreferrer");
      return;
    }
    const res = await apiJson<{ url: string }>(`/api/admin/media/${asset.id}/signed-url`);
    if (res.ok) window.open(res.data.url, "_blank", "noopener,noreferrer");
    else toast(res.error, "error");
  }

  async function deleteAsset(asset: MediaAssetRow) {
    const ok = await confirm({
      title: "Delete file?",
      message: `Remove "${asset.file_name}" permanently from Supabase Storage and the media library?`,
      confirmLabel: "Delete file",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/media/${asset.id}`, { method: "DELETE" });
    if (res.ok) { toast("File deleted"); setItems((prev) => prev.filter((x) => x.id !== asset.id)); }
    else toast(res.error, "error");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Storage</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Media Library</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Public website images (5 MB max) and private encrypted documents (15 MB max).</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value as MediaCategory)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="website">Public: Website Image</option>
            <option value="portfolio">Public: Portfolio Image</option>
            <option value="project_document">Private: Project Document</option>
            <option value="customer_attachment">Private: Customer Attachment</option>
          </select>
          <label className={`${adminBtnPrimary} cursor-pointer`}>
            <Upload className="size-4" /> {uploading ? "Uploading…" : "Upload File"}
            <input type="file" onChange={handleUpload} disabled={uploading} className="hidden" />
          </label>
        </div>
      </div>

      <div className={`${adminCardClass} grid gap-3 p-4 sm:grid-cols-3`}>
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search file name or alt text…" className={`${adminInputClass} pl-9`} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={adminInputClass}>
          <option value="">All categories</option>
          <option value="website">Website Images</option>
          <option value="portfolio">Portfolio Images</option>
          <option value="project_document">Project Documents</option>
          <option value="customer_attachment">Customer Attachments</option>
        </select>
      </div>

      {loading ? (
        <div className={adminCardClass}><TableSkeleton /></div>
      ) : items.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No uploaded files yet" description="Upload images or confidential documents using the button above." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((asset) => {
            const isImage = asset.mime_type.startsWith("image/") && Boolean(asset.public_url);
            return (
              <article key={asset.id} className={`${adminCardClass} flex flex-col overflow-hidden`}>
                <div className="relative flex aspect-video items-center justify-center bg-slate-100 dark:bg-midnight/60">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset.public_url!} alt={asset.alt_text || asset.file_name} className="size-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400">
                      {asset.is_private ? <Lock className="size-7 text-amber-500" /> : <FileText className="size-7" />}
                      <span className="text-[10px] font-semibold uppercase">{asset.is_private ? "Private" : "File"}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white" title={asset.file_name}>{asset.file_name}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <Badge tone={asset.is_private ? "amber" : "cyan"}>{asset.category.replace(/_/g, " ")}</Badge>
                    <span>{formatFileSize(asset.size_bytes)}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">{formatShortDate(asset.created_at)}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/5">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => void openAsset(asset)} className="inline-flex size-8 items-center justify-center rounded-lg text-blue hover:bg-blue/10 dark:text-cyan" title="Open file"><ExternalLink className="size-4" /></button>
                      {asset.public_url && (
                        <button type="button" onClick={() => { void navigator.clipboard.writeText(asset.public_url!); toast("URL copied"); }} className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10" title="Copy public URL"><Copy className="size-4" /></button>
                      )}
                    </div>
                    {isAdmin && (
                      <button type="button" onClick={() => void deleteAsset(asset)} className="inline-flex size-8 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10" title="Delete file"><Trash2 className="size-4" /></button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
