import { Globe, Code, Code2, LayoutDashboard, Layers, Server, Workflow, Sparkles, LifeBuoy, Smartphone, type LucideProps } from "lucide-react";

const icons = { Globe, Code, Code2, LayoutDashboard, Layers, Server, Workflow, Sparkles, LifeBuoy, Smartphone };
export function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Globe;
  return <Icon aria-hidden {...props} />;
}
