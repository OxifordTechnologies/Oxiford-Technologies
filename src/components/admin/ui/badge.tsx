import { cn } from "@/lib/utils/cn";

const toneStyles = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/10",
  blue: "bg-blue/10 text-blue border-blue/20 dark:bg-blue/20 dark:text-sky-300 dark:border-blue/30",
  cyan: "bg-cyan/15 text-sky-800 border-cyan/30 dark:bg-cyan/20 dark:text-cyan dark:border-cyan/30",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  amber: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  red: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25",
  purple: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25",
} as const;

export type BadgeTone = keyof typeof toneStyles;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): BadgeTone {
  switch (status) {
    case "New":
    case "New Enquiry":
    case "Planning":
    case "Lead":
    case "Draft":
      return "blue";
    case "Requirements & Discussion":
    case "Model / Prototype":
    case "In Discussion":
    case "Proposal Sent":
      return "purple";
    case "Quotation & Approval":
    case "Contacted":
    case "In Progress":
    case "Sent":
    case "Review":
    case "Partially Paid":
    case "On Hold":
      return "amber";
    case "Development":
      return "cyan";
    case "Deployment & Delivery":
    case "Maintenance & Support":
    case "Converted":
    case "Completed":
    case "Active":
    case "Approved":
    case "Paid":
    case "published":
    case "Published":
      return "green";
    case "Rejected":
    case "Cancelled":
    case "Overdue":
    case "Expired":
      return "red";
    case "Archived":
    case "Inactive":
      return "neutral";
    default:
      return "neutral";
  }
}
