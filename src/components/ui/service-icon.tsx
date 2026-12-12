import { Globe, Code, LayoutDashboard, Layers, Server, Workflow, Sparkles, LifeBuoy, type LucideProps } from "lucide-react";

const icons = { Globe, Code, LayoutDashboard, Layers, Server, Workflow, Sparkles, LifeBuoy };
export function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Globe;
  return <Icon aria-hidden {...props} />;
}
