import Image from "next/image";
import Link from "next/link";

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-midnight px-4 py-12 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-blue/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-cyan/20 blur-3xl"
      />
      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white p-2 shadow-xl shadow-black/25">
            <Image src="/logo/oxiford-mark.png" alt="Oxiford Technologies" width={48} height={42} className="size-10 object-contain" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold tracking-tight text-white">Oxiford Technologies</p>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan">Admin Control Center</p>
          </div>
        </Link>
        <div className="rounded-3xl border border-white/10 bg-navy/85 p-7 shadow-2xl backdrop-blur-xl sm:p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-softwhite/50">
          <Link href="/" className="transition hover:text-cyan">← Back to public website</Link>
        </p>
      </div>
    </div>
  );
}
