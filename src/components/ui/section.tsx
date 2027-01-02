import { cn } from "@/lib/utils/cn";

type Tone = "light" | "white" | "dark" | "navy";
const tones: Record<Tone, string> = {
  light: "bg-paper text-charcoal",
  white: "bg-white text-charcoal",
  dark: "bg-midnight text-softwhite",
  navy: "bg-navy text-softwhite",
};

export function Section({ tone = "light", id, className, children }: {
  tone?: Tone; id?: string; className?: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-14 sm:py-20 lg:py-24", tones[tone], className)}>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">{children}</div>
    </section>
  );
}

export function SectionHeading({ title, text, dark }: { title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mb-10 max-w-2xl sm:mb-14">
      <h2 className={cn("text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl", dark ? "text-white" : "text-navy")}>{title}</h2>
      {text && <p className={cn("mt-4 text-lg leading-relaxed", dark ? "text-softwhite/75" : "text-charcoal/75")}>{text}</p>}
    </div>
  );
}
