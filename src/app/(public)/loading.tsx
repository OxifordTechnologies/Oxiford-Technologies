import Image from "next/image";

export default function PublicLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Oxiford Technologies"
      className="relative flex min-h-[65svh] w-full flex-col items-center justify-center overflow-hidden bg-white px-6 py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute size-80 rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.12),rgb(11_87_201/0.05)_50%,transparent_75%)] blur-2xl"
      />

      <div className="relative flex size-24 items-center justify-center">
        <div
          aria-hidden
          className="absolute inset-0 animate-spin rounded-full border-2 border-mist border-t-cyan border-r-blue motion-reduce:animate-none"
        />
        <div className="relative flex size-18 items-center justify-center rounded-full bg-white shadow-[0_10px_30px_rgba(11,31,74,0.08)] ring-1 ring-mist/80">
          <Image
            src="/logo/oxiford-mark.png"
            alt="Oxiford Technologies"
            width={657}
            height={574}
            sizes="48px"
            preload
            className="h-10 w-auto object-contain"
          />
        </div>
      </div>

      <p className="mt-7 font-display text-lg font-semibold tracking-tight text-navy">
        Oxiford Technologies
      </p>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue/75">
        Innovate · Develop · Deliver
      </p>

      <div
        aria-hidden
        className="mt-6 h-1 w-36 overflow-hidden rounded-full bg-mist"
      >
        <div className="animate-loading-bar h-full w-1/2 rounded-full bg-gradient-to-r from-navy via-blue to-cyan" />
      </div>
    </div>
  );
}
