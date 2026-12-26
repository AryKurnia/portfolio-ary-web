"use client";

import { useEffect } from "react";
import { RefreshIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";

/** API gagal / tidak terjangkau → `Error State` "Couldn't load content" + "Try again". */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-page px-6">
      <ErrorState
        className="w-full max-w-[560px]"
        action={
          <Button size="sm" icon={<RefreshIcon />} onClick={() => retry()}>
            Try again
          </Button>
        }
      />
    </main>
  );
}
