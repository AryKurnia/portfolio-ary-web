"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { TopBar } from "@/components/portfolio/TopBar";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { StatusLoading } from "@/components/ui/StatusLoading";
import { RefreshIcon } from "@/components/icons";
import { hasAccessToken, logout, noteSessionExpired, refreshSession } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/errors";

type Session = {
  /** Keluar: cabut cookie di API, hapus token di memori → Admin Login. */
  signOut: () => Promise<void>;
  /** Dipanggil bila request admin gagal karena sesi tidak bisa diperpanjang. */
  expire: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function useAdminSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useAdminSession must be used inside <AdminSessionGate>");
  return session;
}

/** Status hanya tampil setelah 300 ms, agar refresh cepat tidak berkedip (DESIGN.md §9b). */
function useDelayed(ms: number) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return show;
}

function CheckingSession() {
  const show = useDelayed(300);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar name="Ary Kurnia" />
      <main className="flex flex-1 items-center justify-center px-6" aria-busy="true">
        {show && <StatusLoading label="Checking session" className="text-body-sm" />}
      </main>
    </div>
  );
}

/**
 * Penjaga halaman admin: saat dimuat → "Checking session_" + refresh sekali (token tidak
 * disimpan di storage, jadi hilang saat reload). Refresh gagal 401 → Admin Login + Alert
 * "Your session has expired"; gagal jaringan → Error State + Try again.
 *
 * cacheComponents menyimpan halaman yang ditinggalkan dengan <Activity> (state tetap ada).
 * Tanpa reset, /admin yang dibuka lagi setelah login memakai state lama: macet di
 * "Checking session_" (token sudah ada → refresh tidak jalan lagi) atau tombol masih
 * "Logging out…". Maka: navigasi baru (push/replace) → `key={bfcacheId}` membuat ulang
 * seluruh area admin; back/forward (state dipulihkan) → status disamakan lagi dengan token.
 */
export function AdminSessionGate({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Gate key={bfcacheId}>{children}</Gate>;
}

function Gate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ready" | "offline">(() =>
    hasAccessToken() ? "ready" : "checking",
  );

  const expire = useCallback(() => {
    noteSessionExpired();
    router.replace("/admin/login");
  }, [router]);

  const runRefresh = useCallback(() => {
    refreshSession()
      .then(() => setStatus("ready"))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.code === "NETWORK_ERROR") setStatus("offline");
        else expire();
      });
  }, [expire]);

  // Jalan saat dimuat dan setiap kali halaman tampil lagi dari <Activity>. Saat disembunyikan
  // tanpa token (logout) → kembali ke "checking", agar tombol Back tidak menampilkan
  // isi admin lama sebelum sesi diperiksa ulang.
  useLayoutEffect(() => {
    if (!hasAccessToken()) runRefresh();
    return () => {
      if (!hasAccessToken()) setStatus("checking");
    };
  }, [runRefresh]);

  const check = () => {
    setStatus("checking");
    runRefresh();
  };

  const signOut = useCallback(async () => {
    await logout();
    router.replace("/admin/login");
  }, [router]);

  // Token sudah ada (mis. baru login di tab ini) → tidak perlu menunggu pemeriksaan.
  if (status === "checking" && !hasAccessToken()) return <CheckingSession />;
  if (status === "offline") {
    return (
      <div className="flex min-h-dvh flex-col">
        <TopBar name="Ary Kurnia" />
        <main className="flex flex-1 items-center justify-center px-6">
          <ErrorState
            title="Couldn't reach the server"
            className="w-full max-w-[560px]"
            action={
              <Button size="sm" icon={<RefreshIcon />} onClick={check}>
                Try again
              </Button>
            }
          />
        </main>
      </div>
    );
  }
  return <SessionContext.Provider value={{ signOut, expire }}>{children}</SessionContext.Provider>;
}
