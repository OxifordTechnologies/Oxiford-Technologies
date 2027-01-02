"use client";
import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Eye,
  Power,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  FESTIVAL_REGION_LABELS,
  FESTIVAL_THEMES,
  getFestivalCssVars,
  getFestivalTheme,
  normalizeFestivalThemeConfig,
  type FestivalIntensity,
  type FestivalRegion,
  type FestivalThemeConfig,
  type FestivalThemeDefinition,
  type FestivalThemeId,
} from "@/lib/festivals/themes";
import { FestivalMotifGlyph, FestivalThemeLayer } from "@/components/festivals/festival-theme-layer";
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

type RegionFilter = "all" | FestivalRegion;

export function FestivalsClient({
  isAdmin,
  initialConfig,
}: {
  isAdmin: boolean;
  initialConfig: FestivalThemeConfig;
}) {
  const { toast } = useToast();
  const [config, setConfig] = useState<FestivalThemeConfig>(() => normalizeFestivalThemeConfig(initialConfig));
  const [previewThemeId, setPreviewThemeId] = useState<FestivalThemeId>(
    initialConfig.activeTheme !== "none" ? initialConfig.activeTheme : "onam",
  );
  const [region, setRegion] = useState<RegionFilter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<FestivalThemeId | "options" | null>(null);
  const [customGreetingDraft, setCustomGreetingDraft] = useState(() => initialConfig.customGreeting ?? "");

  const activeTheme = useMemo(() => getFestivalTheme(config.activeTheme), [config.activeTheme]);
  const previewTheme = useMemo(() => getFestivalTheme(previewThemeId), [previewThemeId]);

  const counts = useMemo(
    () => ({
      all: FESTIVAL_THEMES.length,
      kerala: FESTIVAL_THEMES.filter((t) => t.region === "kerala").length,
      india: FESTIVAL_THEMES.filter((t) => t.region === "india").length,
      global: FESTIVAL_THEMES.filter((t) => t.region === "global").length,
    }),
    [],
  );

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FESTIVAL_THEMES.filter((t) => {
      if (region !== "all" && t.region !== region) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.nativeName.toLowerCase().includes(q) ||
        t.season.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [region, query]);

  async function saveConfig(next: FestivalThemeConfig, busyKey: FestivalThemeId | "options", message: string) {
    if (!isAdmin) return;
    setBusyId(busyKey);
    const res = await apiJson<FestivalThemeConfig>("/api/admin/festivals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    setBusyId(null);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    const normalized = normalizeFestivalThemeConfig(res.data);
    setConfig(normalized);
    setCustomGreetingDraft(normalized.customGreeting);
    toast(message);
  }

  function handleActivate(theme: FestivalThemeDefinition) {
    const isAlreadyActive = config.activeTheme === theme.id;
    setPreviewThemeId(theme.id);
    if (isAlreadyActive) {
      void saveConfig(
        { ...config, activeTheme: "none", customGreeting: "" },
        theme.id,
        `${theme.name} theme turned off. Back to default Oxiford theme.`,
      );
      return;
    }
    // Clear previous festival's custom greeting when switching to a different festival
    const nextGreeting = config.activeTheme === theme.id ? config.customGreeting : "";
    void saveConfig(
      { ...config, activeTheme: theme.id, customGreeting: nextGreeting },
      theme.id,
      `${theme.name} theme is now live across the website!`,
    );
  }

  function handleTurnOff() {
    void saveConfig(
      { ...config, activeTheme: "none", customGreeting: "" },
      "none",
      "Festival theme turned off. Website restored to default Oxiford theme.",
    );
  }

  function handleOptionToggle(
    patch: Partial<Pick<FestivalThemeConfig, "showBanner" | "showEffects" | "applyPalette" | "intensity">>,
  ) {
    const next = { ...config, ...patch };
    setConfig(next);
    if (isAdmin && config.activeTheme !== "none") {
      void saveConfig(next, "options", "Festival display settings updated.");
    }
  }

  function handleSaveGreeting(e: React.FormEvent) {
    e.preventDefault();
    const next = { ...config, customGreeting: customGreetingDraft.trim() };
    setConfig(next);
    if (isAdmin && config.activeTheme !== "none") {
      void saveConfig(next, "options", "Custom festival greeting saved.");
    } else if (isAdmin) {
      toast("Greeting staged — click Activate on any festival to go live.");
    }
  }

  const previewConfig: FestivalThemeConfig = {
    activeTheme: previewThemeId,
    showBanner: config.showBanner,
    showEffects: config.showEffects,
    applyPalette: config.applyPalette,
    intensity: config.intensity,
    customGreeting: previewThemeId === config.activeTheme ? customGreetingDraft : "",
  };
  const previewCssVars = getFestivalCssVars(previewTheme, config.applyPalette);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">
            Appearance &amp; Seasonal Branding
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Festival Themes</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Activate Kerala, Indian, or Global festival themes across your live website in a single click — without
            changing any page content or adding server load.
          </p>
        </div>
        <Link href="/" target="_blank" className={adminBtnSecondary}>
          <ExternalLink className="size-4" /> View Live Website
        </Link>
      </div>

      {/* Zero-load guarantee + active status banner */}
      <div className={cn(adminCardClass, "p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 text-white shadow-sm"
              style={{
                background: activeTheme
                  ? activeTheme.palette.bannerBg
                  : "linear-gradient(135deg, #07132B, #0B57C9)",
              }}
            >
              {activeTheme ? (
                <FestivalMotifGlyph
                  motif={activeTheme.motif}
                  color={activeTheme.palette.accent}
                  secondary={activeTheme.palette.secondary}
                  size={22}
                />
              ) : (
                <Sparkles className="size-5 text-cyan" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-navy dark:text-white">
                  {activeTheme ? `${activeTheme.name} (${activeTheme.nativeName})` : "Default Oxiford Theme"}
                </h2>
                <Badge tone={activeTheme ? "green" : "neutral"}>
                  {activeTheme ? "Live on website" : "No festival active"}
                </Badge>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Zap className="size-3.5 shrink-0 text-emerald-500" />
                Zero extra DB queries (cached via ISR) · Full-site festival palette &amp; CSS art · Zero content changes
              </p>
            </div>
          </div>

          {isAdmin && activeTheme && (
            <button
              type="button"
              disabled={busyId !== null}
              onClick={handleTurnOff}
              className={adminBtnSecondary}
            >
              <Power className="size-4 text-red-500" />
              {busyId === "none" ? "Turning off…" : "Turn Off Theme"}
            </button>
          )}
        </div>
        {!isAdmin && (
          <p className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            View-only mode: Administrator privileges are required to switch live website festival themes.
          </p>
        )}
      </div>

      {/* Live Preview + Display Controls */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Live Mini-Preview */}
        <div className={cn(adminCardClass, "overflow-hidden")}>
          <div className="flex items-center justify-between gap-2 border-b border-mist px-4 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Eye className="size-4 text-blue dark:text-cyan" />
              <span>
                Live Preview:{" "}
                <span className="text-blue dark:text-cyan">
                  {previewTheme ? `${previewTheme.name} (${previewTheme.nativeName})` : "Default"}
                </span>
              </span>
            </div>
            {previewTheme && config.activeTheme === previewTheme.id && (
              <Badge tone="green">Currently Live</Badge>
            )}
          </div>

          {/* Miniature website viewport reflecting full festival palette */}
          <div
            className="relative flex h-64 flex-col overflow-hidden bg-paper text-charcoal transition-colors duration-300"
            style={previewCssVars as CSSProperties | undefined}
          >
            {previewTheme && <FestivalThemeLayer config={previewConfig} preview />}

            {/* Simulated Oxiford Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-mist bg-white/90 px-4 py-2.5 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <span className="size-5 rounded-md bg-gradient-to-br from-navy to-blue" />
                <span className="font-display text-xs font-semibold text-navy">Oxiford Technologies</span>
              </div>
              <div className="hidden items-center gap-3 text-[10px] font-medium text-charcoal/70 sm:flex">
                <span className="font-semibold text-blue">Home</span>
                <span>Services</span>
                <span>Projects</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[9px] font-semibold text-white"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--festival-btn-from,#0B1F4A), var(--festival-btn-via,#0B3D91), var(--festival-btn-to,#0B57C9))",
                  }}
                >
                  Start a project
                </span>
              </div>
            </div>

            {/* Simulated Hero copy (unchanged text, festival-harmonized colors!) */}
            <div className="relative z-10 flex flex-1 flex-col items-start justify-center gap-1.5 px-6">
              <p className="font-display text-sm font-semibold leading-tight text-navy sm:text-base">
                TURN YOUR IDEAS INTO <span className="text-blue">DIGITAL SOLUTIONS.</span>
              </p>
              <p className="max-w-md text-[11px] leading-relaxed text-charcoal/70">
                Your website text stays 100% untouched — colors, corner decor, greeting ribbon, and buttons harmonize
                with the selected festival.
              </p>
              <span
                className="mt-1 inline-flex rounded-full px-3 py-1 text-[10px] font-semibold text-white shadow-xs"
                style={{
                  background:
                    "linear-gradient(90deg, var(--festival-btn-from,#0B1F4A), var(--festival-btn-via,#0B3D91), var(--festival-btn-to,#0B57C9))",
                }}
              >
                Start a project
              </span>
            </div>

            {/* Simulated Dark Projects / Footer Strip */}
            <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-midnight px-5 py-2.5 text-white">
              <span className="text-[10px] font-semibold tracking-wide text-cyan">FEATURED PROJECTS</span>
              <span className="text-[10px] text-white/65">Dark sections adapt automatically</span>
            </div>
          </div>
        </div>

        {/* Display Options */}
        <form onSubmit={handleSaveGreeting} className={cn(adminCardClass, "flex flex-col gap-3.5 p-5")}>
          <div>
            <h2 className="text-sm font-semibold text-navy dark:text-white">Display Options</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fine-tune how lightly the festival overlay appears on the website.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
            <span>Match Website Colors (Full Theme)</span>
            <input
              key="opt-palette"
              type="checkbox"
              checked={config.applyPalette ?? true}
              disabled={!isAdmin}
              onChange={(e) => handleOptionToggle({ applyPalette: e.target.checked })}
              className="size-4 rounded border-mist"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
            <span>Top Greeting Ribbon</span>
            <input
              key="opt-banner"
              type="checkbox"
              checked={config.showBanner ?? true}
              disabled={!isAdmin}
              onChange={(e) => handleOptionToggle({ showBanner: e.target.checked })}
              className="size-4 rounded border-mist"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium dark:bg-white/5">
            <span>Decor &amp; Particles (CSS only)</span>
            <input
              key="opt-effects"
              type="checkbox"
              checked={config.showEffects ?? true}
              disabled={!isAdmin}
              onChange={(e) => handleOptionToggle({ showEffects: e.target.checked })}
              className="size-4 rounded border-mist"
            />
          </label>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-medium dark:bg-white/5">
            <span>Effect Intensity</span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-white/10 dark:bg-zinc-900">
              {(["subtle", "festive"] as FestivalIntensity[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => handleOptionToggle({ intensity: level })}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                    config.intensity === level
                      ? "bg-navy text-white dark:bg-cyan dark:text-midnight"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400",
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="festival-greeting" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Custom Greeting <span className="font-normal text-slate-400">(optional, max 140 chars)</span>
            </label>
            <div className="flex gap-2">
              <input
                id="festival-greeting"
                type="text"
                maxLength={140}
                disabled={!isAdmin}
                value={customGreetingDraft ?? ""}
                onChange={(e) => setCustomGreetingDraft(e.target.value)}
                placeholder={activeTheme ? activeTheme.defaultGreeting : "Leave blank for festival default"}
                className={adminInputClass}
              />
              {isAdmin && (
                <button
                  type="submit"
                  disabled={busyId !== null}
                  className={cn(adminBtnPrimary, "shrink-0 px-3.5")}
                >
                  Save
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter festivals by region" className="flex flex-wrap gap-1.5">
          {([
            ["all", `All (${counts.all})`],
            ["kerala", `Kerala (${counts.kerala})`],
            ["india", `India (${counts.india})`],
            ["global", `Global (${counts.global})`],
          ] as Array<[RegionFilter, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={region === id}
              onClick={() => setRegion(id)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                region === id
                  ? "border-navy bg-navy text-white dark:border-cyan dark:bg-cyan dark:text-midnight"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue hover:text-blue dark:border-white/10 dark:bg-zinc-900 dark:text-slate-300",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Onam, Diwali, Christmas…"
            className={cn(adminInputClass, "pl-9")}
          />
        </div>
      </div>

      {/* Festival Cards Grid */}
      {filteredThemes.length === 0 ? (
        <div className={cn(adminCardClass, "p-10 text-center text-sm text-slate-500")}>
          No festival themes match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredThemes.map((theme) => {
            const isActive = config.activeTheme === theme.id;
            const isPreviewed = previewThemeId === theme.id;
            const isBusy = busyId === theme.id;

            return (
              <article
                key={theme.id}
                className={cn(
                  adminCardClass,
                  "flex flex-col overflow-hidden transition",
                  isActive && "ring-2 ring-emerald-500/70",
                  !isActive && isPreviewed && "ring-1 ring-blue/40 dark:ring-cyan/40",
                )}
              >
                {/* Miniature festive banner swatch */}
                <div
                  className="relative flex h-14 items-center justify-between gap-2 px-4"
                  style={{ background: theme.palette.bannerBg, color: theme.palette.bannerText }}
                >
                  {theme.accentStripe === "tricolour" && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px]"
                      style={{
                        background:
                          "linear-gradient(90deg, #FF9933 0%, #FF9933 33.3%, #FFFFFF 33.3%, #FFFFFF 66.6%, #138808 66.6%, #138808 100%)",
                      }}
                    />
                  )}
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/10 backdrop-blur-xs">
                      <FestivalMotifGlyph
                        motif={theme.motif}
                        color={theme.palette.accent}
                        secondary={theme.palette.secondary}
                        size={17}
                      />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-semibold leading-tight">
                        {theme.name}
                      </h3>
                      <p className="truncate text-[11px] opacity-80">{theme.nativeName}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {theme.palette.particles.slice(0, 3).map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        className="size-2.5 rounded-full ring-1 ring-white/40"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={theme.region === "kerala" ? "green" : theme.region === "india" ? "amber" : "blue"}>
                      {FESTIVAL_REGION_LABELS[theme.region]}
                    </Badge>
                    <Badge tone="neutral">{theme.season}</Badge>
                    {isActive && <Badge tone="green">Active</Badge>}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {theme.description}
                  </p>

                  <p className="line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] italic text-slate-500 dark:bg-white/5 dark:text-slate-400">
                    &ldquo;{theme.defaultGreeting}&rdquo;
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewThemeId(theme.id)}
                      className={cn(adminBtnSecondary, "flex-1 px-3 py-2 text-xs")}
                    >
                      <Eye className="size-3.5" /> Preview
                    </button>
                    <button
                      type="button"
                      disabled={!isAdmin || busyId !== null}
                      onClick={() => handleActivate(theme)}
                      className={cn(
                        isActive ? adminBtnSecondary : adminBtnPrimary,
                        "flex-1 px-3 py-2 text-xs",
                        isActive && "border-emerald-500/50 text-emerald-700 dark:text-emerald-300",
                      )}
                    >
                      {isBusy ? (
                        "Applying…"
                      ) : isActive ? (
                        <>
                          <Check className="size-3.5" /> Turn Off
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-3.5" /> Activate
                        </>
                      )}
                    </button>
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
