export function PageHero({ title, text }: { title: string; text?: string }) {
  return (
    <div className="relative isolate overflow-hidden border-b border-mist bg-white">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-cyan/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-blue sm:text-sm">Oxiford Technologies</p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal/75 sm:text-xl">{text}</p>}
      </div>
    </div>
  );
}
