import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { TopBar } from "@/components/portfolio/TopBar";

export const metadata: Metadata = { title: "Admin Login" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar name="Ary Kurnia" />
      <main className="flex flex-1 items-center justify-center px-6 py-12 tablet:px-10 tablet:py-24">
        <LoginForm />
      </main>
    </div>
  );
}
