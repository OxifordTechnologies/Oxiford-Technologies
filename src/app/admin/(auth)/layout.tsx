import Image from "next/image";
import Link from "next/link";
import { CreditCard, Globe, Layers, MessageSquare, ShieldCheck, Users } from "lucide-react";

const workspaceTiles = [
  { icon: MessageSquare, label: "Enquiries" },
  { icon: Layers, label: "Projects" },
  { icon: Users, label: "Clients" },
  { icon: CreditCard, label: "Invoices" },
  { icon: Globe, label: "Website CMS" },
];

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030b1a] text-white">
      {/* ── Ambient CSS & SVG Layered Backdrop (Zero external images) ── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Deep navy → obsidian base wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 46% at 16% 18%, rgba(56, 189, 248, 0.3) 0%, rgba(11, 65, 138, 0.28) 38%, rgba(3, 11, 26, 0) 74%), radial-gradient(45% 45% at 78% 22%, rgba(0, 149, 255, 0.16) 0%, rgba(3, 11, 26, 0) 72%), radial-gradient(50% 40% at 62% 96%, rgba(0, 168, 240, 0.22) 0%, rgba(3, 11, 26, 0) 70%), linear-gradient(128deg, #0b2248 0%, #06142e 42%, #030b1a 100%)",
          }}
        />

        {/* Subtle vertical architectural glass mullions (mid-left depth) */}
        <div className="absolute inset-y-0 left-[32%] hidden w-[26%] -skew-x-6 overflow-hidden opacity-35 lg:block">
          <div className="absolute inset-0 bg-gradient-to-r from-sky-200/15 via-slate-900/40 to-transparent" />
          <div className="grid h-full grid-cols-3 border-x border-sky-200/10">
            <div className="border-r border-sky-200/10 bg-gradient-to-b from-white/5 via-transparent to-cyan/5" />
            <div className="border-r border-sky-200/10 bg-gradient-to-b from-cyan/5 via-transparent to-sky-300/5" />
            <div className="bg-gradient-to-b from-white/5 via-transparent to-transparent" />
          </div>
          {/* Faint warm architectural accent lines */}
          <div className="absolute left-[18%] top-[16%] h-[2px] w-[52%] rotate-[14deg] bg-gradient-to-r from-transparent via-amber-200/40 to-transparent blur-[1px]" />
          <div className="absolute left-[22%] top-[24%] h-[1.5px] w-[48%] rotate-[14deg] bg-gradient-to-r from-transparent via-amber-100/25 to-transparent" />
          {/* Subtle watermarked Oxiford mark on glass */}
          <div className="absolute left-[26%] top-[46%] opacity-15 blur-[0.5px]">
            <Image src="/logo/oxiford-mark.png" alt="" width={72} height={63} className="w-16 brightness-200" />
          </div>
        </div>

        {/* Sweeping luminous cyan light ribbons & subtle dotted wave arcs */}
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 size-full"
        >
          <defs>
            <linearGradient id="ox-ribbon-main" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0b57c9" stopOpacity="0" />
              <stop offset="35%" stopColor="#00a8f0" stopOpacity="0.85" />
              <stop offset="58%" stopColor="#7dd3fc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#00a8f0" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="ox-ribbon-soft" x1="0%" y1="90%" x2="100%" y2="20%">
              <stop offset="0%" stopColor="#00a8f0" stopOpacity="0" />
              <stop offset="48%" stopColor="#0b57c9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="ox-flare" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
              <stop offset="40%" stopColor="#00a8f0" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#00a8f0" stopOpacity="0" />
            </radialGradient>
            <filter id="ox-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft translucent wave body */}
          <path
            d="M-80 860 C240 690, 520 790, 820 580 C1080 395, 1260 220, 1520 40 L1520 960 L-80 960 Z"
            fill="url(#ox-ribbon-soft)"
            opacity="0.35"
          />

          {/* Secondary subtle curve */}
          <path
            d="M-60 760 C280 620, 560 780, 900 540 C1140 370, 1290 210, 1520 -20"
            stroke="url(#ox-ribbon-soft)"
            strokeWidth="2"
          />

          {/* Dotted particle arc */}
          <path
            d="M120 900 C360 740, 620 720, 880 790 C1120 855, 1280 760, 1480 650"
            stroke="#38bdf8"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="1 10"
            strokeLinecap="round"
          />
          <path
            d="M200 920 C480 770, 740 740, 990 800 C1200 850, 1340 790, 1500 700"
            stroke="#7dd3fc"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="1 14"
            strokeLinecap="round"
          />

          {/* Primary glowing wave ribbon */}
          <path
            d="M-40 900 C240 720, 520 680, 780 560 C1040 440, 1220 220, 1480 20"
            stroke="url(#ox-ribbon-main)"
            strokeWidth="3"
            filter="url(#ox-glow)"
          />
          <path
            d="M-40 900 C240 720, 520 680, 780 560 C1040 440, 1220 220, 1480 20"
            stroke="#e0f2fe"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />

          {/* Lower intersecting bright cyan arc */}
          <path
            d="M160 920 C460 660, 760 760, 1080 780 C1260 792, 1390 730, 1500 660"
            stroke="url(#ox-ribbon-main)"
            strokeWidth="2.4"
            filter="url(#ox-glow)"
            opacity="0.85"
          />

          {/* Luminous intersection flare */}
          <ellipse cx="640" cy="755" rx="110" ry="26" fill="url(#ox-flare)" opacity="0.65" />
          <ellipse cx="1180" cy="765" rx="150" ry="30" fill="url(#ox-flare)" opacity="0.4" />
        </svg>
      </div>

      {/* ── Main Split Grid ── */}
      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1320px] items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12 lg:px-12">
        {/* Left Brand & Workspace Showcase */}
        <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* Stacked Brand Lockup over a seamless soft radial light shade (no card box) */}
          <Link href="/" className="group relative inline-flex flex-col items-center lg:mb-12">
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-x-24 -inset-y-16 -z-10 rounded-full blur-2xl"
              style={{
                background:
                  "radial-gradient(ellipse 68% 64% at 50% 52%, rgba(255, 255, 255, 0.98) 0%, rgba(224, 242, 254, 0.88) 38%, rgba(147, 197, 253, 0.34) 64%, rgba(3, 11, 26, 0) 82%)",
              }}
            />
            <Image
              src="/logo/oxiford-mark.png"
              alt="Oxiford Technologies logo"
              width={132}
              height={115}
              preload
              className="relative z-10 h-16 w-auto object-contain transition duration-300 group-hover:scale-[1.03] sm:h-20"
            />
            <Image
              src="/logo/oxiford-wordmark.png"
              alt="Oxiford Technologies"
              width={320}
              height={65}
              preload
              className="relative z-10 mt-2.5 h-8 w-auto object-contain sm:h-10"
            />
            <span className="relative z-10 mt-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-navy/90">
              <span aria-hidden className="h-px w-5 bg-navy/45" />
              Innovate. Develop. Deliver.
              <span aria-hidden className="h-px w-5 bg-navy/45" />
            </span>
          </Link>

          {/* Headline & Subtitle */}
          <div className="mt-8 max-w-xl lg:mt-4">
            <h1 className="font-display text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_18px_rgba(3,11,26,0.5)] sm:text-5xl xl:text-[3.4rem]">
              Admin{" "}
              <span className="bg-gradient-to-r from-[#38bdf8] via-[#00a8f0] to-[#60a5fa] bg-clip-text text-transparent">
                Workspace
              </span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-sky-100/80 sm:text-lg lg:max-w-lg">
              Manage enquiries, clients, projects, payments and website content through one intelligent workspace.
            </p>
          </div>

          {/* 5 Frosted Feature Tiles */}
          <ul className="mt-8 hidden w-full max-w-[540px] grid-cols-5 gap-3 sm:grid">
            {workspaceTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <li
                  key={tile.label}
                  className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-sky-200/20 bg-[#081a38]/55 px-2 py-4 text-center shadow-[0_8px_24px_rgba(3,11,26,0.35),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-cyan/45 hover:bg-[#0b234a]/70"
                >
                  <Icon className="size-5 text-sky-100 transition group-hover:text-cyan" aria-hidden />
                  <span className="text-[11px] font-medium text-sky-100/90">{tile.label}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Right Glowing Frosted-Glass Auth Card */}
        <section className="flex w-full justify-center lg:justify-end">
          <div className="relative w-full max-w-[440px] rounded-[28px] border border-cyan/40 bg-[#07152e]/62 p-7 shadow-[0_0_60px_rgba(0,168,240,0.22),0_24px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:p-9">
            {/* Subtle top-edge neon highlight */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan/90 to-transparent"
            />
            {/* Top-right Secure Login badge */}
            <div className="mb-4 flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/20 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-sky-100/90 backdrop-blur-sm">
                <ShieldCheck className="size-3.5 text-cyan" aria-hidden />
                Secure Login
              </span>
            </div>
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
