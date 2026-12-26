import { AdminSessionGate } from "@/components/admin/AdminSession";

export default function CmsLayout({ children }: { children: React.ReactNode }) {
  return <AdminSessionGate>{children}</AdminSessionGate>;
}
