import type { Metadata } from "next";
import { ContentManager } from "@/components/admin/ContentManager";

export const metadata: Metadata = { title: "Content Manager" };

/**
 * Konten admin baru dirender di browser setelah sesi diperiksa (token hanya di memori),
 * jadi tidak ada UI yang bisa diprerender untuk validasi "instant navigation".
 * Navigasi ke /admin memang menunggu pemeriksaan sesi ("Checking session_").
 */
export const instant = false;

export default function AdminPage() {
  return <ContentManager />;
}
