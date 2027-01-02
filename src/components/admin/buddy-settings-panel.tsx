"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  Hand,
  ImagePlus,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  BUDDY_LAUNCHER_SIZES,
  BUDDY_POPOUT_FREQUENCIES,
  BUDDY_PRESET_META,
  DEFAULT_BUDDY_CONFIG,
  getLauncherSizeClass,
  normalizeBuddyConfig,
  type BuddyAvatarPreset,
  type BuddyConfig,
  type BuddyLauncherSize,
  type BuddyPopOutFrequency,
} from "@/lib/chat/buddy-config";
import { BotAvatar } from "@/components/chat/bot-avatar";
import { Badge } from "@/components/admin/ui/badge";
import { useToast } from "@/components/admin/ui/toast-context";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  adminInputClass,
  apiJson,
} from "@/lib/admin/format";
import { cn } from "@/lib/utils/cn";

const ORB_SWATCHES = ["#081C48", "#0B47A6", "#064E3B", "#1C1917", "#2E1065", "#4C0519"];
const EYE_SWATCHES = ["#00E5FF", "#38BDF8", "#34D399", "#FACC15", "#FB7185", "#C084FC"];

const FREQ_LABEL: Record<BuddyPopOutFrequency, string> = {
  off: "Off",
  rare: "Rare (30s)",
  normal: "Normal (18s)",
  frequent: "Frequent (10s)",
};

const SIZE_LABEL: Record<BuddyLauncherSize, string> = {
  compact: "Compact",
  normal: "Normal",
  large: "Large",
};

export function BuddySettingsPanel({
  isAdmin,
  initialConfig,
}: {
  isAdmin: boolean;
  initialConfig: BuddyConfig;
}) {
  const { toast } = useToast();
  const [config, setConfig] = useState<BuddyConfig>(() => normalizeBuddyConfig(initialConfig));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewPopped, setPreviewPopped] = useState(false);
  const popTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function triggerPreviewPop() {
    if (popTimerRef.current) clearTimeout(popTimerRef.current);
    setPreviewPopped(true);
    popTimerRef.current = setTimeout(() => setPreviewPopped(false), 3500);
  }

  function handlePresetSelect(preset: BuddyAvatarPreset) {
    const meta = BUDDY_PRESET_META.find((p) => p.id === preset);
    setConfig((prev) => ({
      ...prev,
      avatarPreset: preset,
      orbColor: preset !== "custom-image" && meta ? meta.orbColor : prev.orbColor,
      eyeColor: preset !== "custom-image" && meta ? meta.eyeColor : prev.eyeColor,
    }));
  }

  async function handleImageUpload(file: File | undefined) {
    if (!file || !isAdmin) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("category", "website");
      formData.set("alt_text", `${config.name || "Oxiford Buddy"} avatar`);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        data?: { public_url?: string | null };
      };
      if (!res.ok || !json.ok || !json.data?.public_url) {
        toast(json.error || "Image upload failed.", "error");
        return;
      }
      setConfig((prev) => ({
        ...prev,
        avatarPreset: "custom-image",
        customAvatarUrl: json.data!.public_url!,
      }));
      toast("Custom avatar uploaded! Click Save Changes to go live.");
    } catch {
      toast("Network error during upload.", "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    const res = await apiJson<BuddyConfig>("/api/admin/chatbot/buddy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaving(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setConfig(normalizeBuddyConfig(res.data));
    toast("Oxiford Buddy settings saved and live on the website!");
  }

  function handleReset() {
    setConfig({ ...DEFAULT_BUDDY_CONFIG });
    toast("Reset to default preview — click Save Changes to apply.");
  }

  const avatarProps = {
    preset: config.avatarPreset,
    customAvatarUrl: config.customAvatarUrl,
    orbColor: config.orbColor,
    eyeColor: config.eyeColor,
  };
  const previewSizeCls = getLauncherSizeClass(config.launcherSize);

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Status Bar */}
      <div className={cn(adminCardClass, "flex flex-wrap items-center justify-between gap-4 p-5")}>
        <div className="flex items-center gap-3.5">
          <div className="size-12 shrink-0 overflow-visible">
            <BotAvatar className="size-12" {...avatarProps} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-navy dark:text-white">{config.name || "Oxiford Buddy"}</h2>
              <Badge tone={config.enabled ? "green" : "neutral"}>
                {config.enabled ? "Visible on website" : "Hidden"}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Customize avatar style, colors, name, greeting, size, pop-out &amp; waving animations.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/" target="_blank" className={adminBtnSecondary}>
            <ExternalLink className="size-4" /> View Live Website
          </Link>
          {isAdmin && (
            <button type="submit" disabled={saving || uploading} className={adminBtnPrimary}>
              <Save className="size-4" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          )}
        </div>
      </div>

      {!isAdmin && (
        <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          View-only mode: Administrator privileges are required to update Oxiford Buddy on the live website.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        {/* Left column: Controls */}
        <div className="space-y-6">
          {/* Avatar Preset Picker */}
          <div className={cn(adminCardClass, "space-y-4 p-5")}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-navy dark:text-white">Avatar Style</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose a built-in mascot style or upload your own custom image.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                <input
                  key="buddy-enabled"
                  type="checkbox"
                  checked={config.enabled ?? true}
                  disabled={!isAdmin}
                  onChange={(e) => setConfig((prev) => ({ ...prev, enabled: e.target.checked }))}
                  className="size-4 rounded border-mist"
                />
                Show on Website
              </label>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {BUDDY_PRESET_META.map((preset) => {
                const selected = config.avatarPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => handlePresetSelect(preset.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-blue bg-blue/5 ring-2 ring-blue/20 dark:border-cyan dark:bg-cyan/10 dark:ring-cyan/25"
                        : "border-slate-200 bg-white hover:border-blue/40 dark:border-white/10 dark:bg-zinc-900/60",
                    )}
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-paper">
                      {preset.id === "custom-image" && !config.customAvatarUrl ? (
                        <ImagePlus className="size-5 text-slate-400" />
                      ) : (
                        <BotAvatar
                          className="size-11"
                          preset={preset.id}
                          customAvatarUrl={config.customAvatarUrl}
                          orbColor={preset.orbColor}
                          eyeColor={preset.eyeColor}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-navy dark:text-white">{preset.label}</p>
                      <p className="line-clamp-2 text-[10.5px] leading-snug text-slate-500 dark:text-slate-400">
                        {preset.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Image Uploader OR Color Pickers */}
            {config.avatarPreset === "custom-image" ? (
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
                <p className="text-xs font-semibold text-navy dark:text-white">Custom Avatar Image</p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    key="buddy-custom-url"
                    type="text"
                    disabled={!isAdmin}
                    value={config.customAvatarUrl ?? ""}
                    onChange={(e) => setConfig((prev) => ({ ...prev, customAvatarUrl: e.target.value }))}
                    placeholder="/images/my-robot.png or https://..."
                    className={cn(adminInputClass, "min-w-52 flex-1")}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                  />
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className={adminBtnSecondary}
                    >
                      <Upload className="size-4" />
                      {uploading ? "Uploading…" : "Upload Image"}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Best with square 1:1 PNG, JPEG, WebP, or AVIF (max 5 MB). Saved to your Supabase Media Library.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-white/10 dark:bg-white/5">
                <div className="space-y-2">
                  <label htmlFor="buddy-orb-color" className="block text-xs font-semibold text-navy dark:text-white">
                    Orb Base Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="buddy-orb-color"
                      type="color"
                      disabled={!isAdmin}
                      value={config.orbColor ?? "#081C48"}
                      onChange={(e) => setConfig((prev) => ({ ...prev, orbColor: e.target.value.toUpperCase() }))}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      disabled={!isAdmin}
                      value={config.orbColor ?? "#081C48"}
                      onChange={(e) => setConfig((prev) => ({ ...prev, orbColor: e.target.value }))}
                      className={cn(adminInputClass, "font-mono text-xs uppercase")}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ORB_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => setConfig((prev) => ({ ...prev, orbColor: hex }))}
                        aria-label={`Set orb color ${hex}`}
                        className={cn(
                          "size-5 rounded-full border border-white shadow-xs transition hover:scale-110",
                          config.orbColor.toUpperCase() === hex && "ring-2 ring-blue ring-offset-1",
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="buddy-eye-color" className="block text-xs font-semibold text-navy dark:text-white">
                    Eyes &amp; Glow Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="buddy-eye-color"
                      type="color"
                      disabled={!isAdmin}
                      value={config.eyeColor ?? "#00E5FF"}
                      onChange={(e) => setConfig((prev) => ({ ...prev, eyeColor: e.target.value.toUpperCase() }))}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      maxLength={7}
                      disabled={!isAdmin}
                      value={config.eyeColor ?? "#00E5FF"}
                      onChange={(e) => setConfig((prev) => ({ ...prev, eyeColor: e.target.value }))}
                      className={cn(adminInputClass, "font-mono text-xs uppercase")}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {EYE_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => setConfig((prev) => ({ ...prev, eyeColor: hex }))}
                        aria-label={`Set eye color ${hex}`}
                        className={cn(
                          "size-5 rounded-full border border-white shadow-xs transition hover:scale-110",
                          config.eyeColor.toUpperCase() === hex && "ring-2 ring-blue ring-offset-1",
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Identity & Text */}
          <div className={cn(adminCardClass, "space-y-4 p-5")}>
            <h3 className="text-sm font-semibold text-navy dark:text-white">Identity &amp; Messages</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="buddy-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Buddy Name
                </label>
                <input
                  id="buddy-name"
                  required
                  maxLength={40}
                  disabled={!isAdmin}
                  value={config.name ?? ""}
                  onChange={(e) => setConfig((prev) => ({ ...prev, name: e.target.value }))}
                  className={adminInputClass}
                />
              </div>
              <div>
                <label htmlFor="buddy-badge" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Header Badge <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="buddy-badge"
                  maxLength={16}
                  disabled={!isAdmin}
                  value={config.badgeLabel ?? ""}
                  onChange={(e) => setConfig((prev) => ({ ...prev, badgeLabel: e.target.value }))}
                  placeholder="e.g. AI, Guide"
                  className={adminInputClass}
                />
              </div>
              <div>
                <label htmlFor="buddy-status" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Header Status Line
                </label>
                <input
                  id="buddy-status"
                  maxLength={60}
                  disabled={!isAdmin}
                  value={config.statusText ?? ""}
                  onChange={(e) => setConfig((prev) => ({ ...prev, statusText: e.target.value }))}
                  placeholder="Online · Ready to help"
                  className={adminInputClass}
                />
              </div>
              <div>
                <label htmlFor="buddy-pill" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Floating Pill Text <span className="font-normal text-slate-400">(blank to hide)</span>
                </label>
                <input
                  id="buddy-pill"
                  maxLength={48}
                  disabled={!isAdmin}
                  value={config.pillText ?? ""}
                  onChange={(e) => setConfig((prev) => ({ ...prev, pillText: e.target.value }))}
                  placeholder="Ask Oxiford Buddy"
                  className={adminInputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="buddy-placeholder" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Input Placeholder
              </label>
              <input
                id="buddy-placeholder"
                maxLength={100}
                disabled={!isAdmin}
                value={config.inputPlaceholder ?? ""}
                onChange={(e) => setConfig((prev) => ({ ...prev, inputPlaceholder: e.target.value }))}
                className={adminInputClass}
              />
            </div>

            <div>
              <label htmlFor="buddy-welcome" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Welcome Message
              </label>
              <textarea
                id="buddy-welcome"
                required
                rows={3}
                maxLength={600}
                disabled={!isAdmin}
                value={config.welcomeMessage ?? ""}
                onChange={(e) => setConfig((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
                className={adminInputClass}
              />
            </div>
          </div>

          {/* Size & Animation Controls */}
          <div className={cn(adminCardClass, "space-y-4 p-5")}>
            <h3 className="text-sm font-semibold text-navy dark:text-white">Size &amp; Animations</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Launcher Size
                </label>
                <div className="inline-flex w-full rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-zinc-900">
                  {BUDDY_LAUNCHER_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => setConfig((prev) => ({ ...prev, launcherSize: sz }))}
                      className={cn(
                        "flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                        config.launcherSize === sz
                          ? "bg-navy text-white shadow-xs dark:bg-cyan dark:text-midnight"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400",
                      )}
                    >
                      {SIZE_LABEL[sz]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="buddy-freq" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Pop-out Frequency
                </label>
                <select
                  id="buddy-freq"
                  disabled={!isAdmin || !config.enablePopOut}
                  value={config.popOutFrequency ?? "normal"}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      popOutFrequency: e.target.value as BuddyPopOutFrequency,
                    }))
                  }
                  className={adminInputClass}
                >
                  {BUDDY_POPOUT_FREQUENCIES.map((f) => (
                    <option key={f} value={f}>
                      {FREQ_LABEL[f]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
                <span>Pop-out Effect</span>
                <input
                  key="buddy-popout"
                  type="checkbox"
                  checked={config.enablePopOut ?? true}
                  disabled={!isAdmin}
                  onChange={(e) => setConfig((prev) => ({ ...prev, enablePopOut: e.target.checked }))}
                  className="size-4 rounded border-mist"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
                <span>Waving Hand</span>
                <input
                  key="buddy-wave"
                  type="checkbox"
                  checked={config.enableWave ?? true}
                  disabled={!isAdmin}
                  onChange={(e) => setConfig((prev) => ({ ...prev, enableWave: e.target.checked }))}
                  className="size-4 rounded border-mist"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
                <span>Online Dot</span>
                <input
                  key="buddy-dot"
                  type="checkbox"
                  checked={config.showOnlineDot ?? true}
                  disabled={!isAdmin}
                  onChange={(e) => setConfig((prev) => ({ ...prev, showOnlineDot: e.target.checked }))}
                  className="size-4 rounded border-mist"
                />
              </label>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mist pt-4 dark:border-zinc-800">
                <button type="button" onClick={handleReset} disabled={saving} className={adminBtnSecondary}>
                  <RotateCcw className="size-4" /> Reset to Default
                </button>
                <button type="submit" disabled={saving || uploading} className={adminBtnPrimary}>
                  <Save className="size-4" />
                  {saving ? "Saving…" : "Save Buddy Settings"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Sticky Live Preview */}
        <div className="xl:sticky xl:top-20 xl:self-start">
          <div className={cn(adminCardClass, "overflow-hidden")}>
            <div className="flex items-center justify-between border-b border-mist px-4 py-3 dark:border-zinc-800">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy dark:text-white">
                <Sparkles className="size-4 text-blue dark:text-cyan" /> Live Preview
              </span>
              <button
                type="button"
                onClick={triggerPreviewPop}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue hover:text-blue dark:border-white/10 dark:bg-zinc-900 dark:text-slate-200"
              >
                <Hand className="size-3.5" /> Test Pop-out &amp; Wave
              </button>
            </div>

            {/* Simulated Chat Window + Launcher */}
            <div className="space-y-6 bg-[#F4F7FC] p-5">
              {/* Miniature Chat Header & Welcome Bubble */}
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-[0_14px_34px_rgba(4,11,29,0.14)]">
                <div className="flex items-center gap-3 bg-gradient-to-br from-[#040B1D] via-[#07132B] to-[#0B1F4A] px-4 py-3 text-white">
                  <div className="relative flex size-10 shrink-0 items-center justify-center">
                    <div className="size-10 overflow-hidden rounded-full ring-2 ring-white/80">
                      <BotAvatar className="size-full" {...avatarProps} interactive />
                    </div>
                    {config.showOnlineDot && (
                      <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#061129] bg-[#29D997]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate font-display text-sm font-semibold leading-tight">
                        {config.name || "Oxiford Buddy"}
                      </p>
                      {config.badgeLabel && (
                        <span className="rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                          {config.badgeLabel}
                        </span>
                      )}
                    </div>
                    {config.statusText && (
                      <p className="mt-0.5 truncate text-[10.5px] text-softwhite/70">{config.statusText}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-end gap-2 bg-[#F4F7FC] p-4">
                  <span className="size-6 shrink-0 overflow-hidden rounded-full ring-1 ring-navy/20">
                    <BotAvatar className="size-full" {...avatarProps} />
                  </span>
                  <div className="rounded-2xl rounded-bl-sm border border-navy/[0.08] bg-white px-3 py-2 text-xs leading-relaxed text-charcoal shadow-2xs whitespace-pre-line">
                    {config.welcomeMessage || "Hi! How can I help you today?"}
                  </div>
                </div>

                <div className="border-t border-navy/10 bg-white p-2.5">
                  <div className="rounded-full border border-navy/12 bg-[#F4F7FC] px-3.5 py-1.5 text-[11px] text-charcoal/45">
                    {config.inputPlaceholder || "Type a message…"}
                  </div>
                </div>
              </div>

              {/* Miniature Launcher Stage */}
              <div className="relative flex min-h-[118px] items-end justify-end gap-2.5 rounded-2xl border border-dashed border-navy/15 bg-white/60 p-5">
                <p className="pointer-events-none absolute left-4 top-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Floating Launcher
                </p>

                {config.pillText && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#040B1D]/95 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-lg">
                    {config.showOnlineDot && (
                      <span className="size-1.5 rounded-full bg-[#29D997]" />
                    )}
                    <span>{config.pillText}</span>
                    <ArrowUpRight className="size-3 text-[#93C5FD]" />
                  </div>
                )}

                <div className="relative">
                  <div className={cn("relative", previewSizeCls)}>
                    <BotAvatar
                      className="size-full overflow-visible drop-shadow-[0_10px_20px_rgba(2,8,23,0.45)]"
                      {...avatarProps}
                      interactive
                      allowPopOut={config.enablePopOut}
                      poppedOut={config.enablePopOut && previewPopped}
                      enableWave={config.enableWave}
                    />
                    {config.showOnlineDot && (
                      <span
                        className={cn(
                          "pointer-events-none absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-[#29D997] transition-transform duration-300",
                          config.enablePopOut && previewPopped && "-translate-x-1 translate-y-1.5 scale-90",
                        )}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
