import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Admin | Oxiford Technologies",
    template: "%s | Admin — Oxiford Technologies",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
