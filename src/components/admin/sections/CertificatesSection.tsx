"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, keys, type Certificate } from "@/lib/api/admin-resources";
import { formatMonth } from "@/lib/format";
import { CertificatePanel } from "../panels/CertificatePanel";
import { applyOrder, useAdminActions, useDeleteFlow } from "../useAdminActions";
import { ListItem } from "../ui/ListItem";
import { EmptyState, SectionCard } from "../ui/SectionCard";
import { SortableList } from "../ui/SortableList";
import { QueryState } from "./profile";

/** Meta daftar admin: "Issuer · Mon YYYY · PDF / Image / Verify link only". */
function certificateMeta(c: Certificate) {
  const kind = c.file ? (c.file.mime === "application/pdf" ? "PDF" : "Image") : c.credential_url ? "Verify link only" : null;
  return [c.issuer, formatMonth(c.issued_at), kind].filter(Boolean).join(" · ");
}

/** #certificates: daftar (chip Draft) + reorder yang langsung disimpan. */
export function CertificatesSection() {
  const certificates = useQuery({ queryKey: keys.certificates, queryFn: api.certificates.list });
  const { run, reorder } = useAdminActions();
  const { ask, dialog } = useDeleteFlow();
  const [panel, setPanel] = useState<{ certificate: Certificate | null } | null>(null);
  const items = certificates.data ?? [];

  return (
    <SectionCard
      id="certificates"
      description="Shown as a list. Each item opens its file or verify link."
      onAdd={() => setPanel({ certificate: null })}
    >
      <QueryState
        label="certificates"
        rows={3}
        isPending={certificates.isPending}
        isError={certificates.isError}
        refetch={() => void certificates.refetch()}
      >
        {items.length === 0 ? (
          <EmptyState
            title="No certificates yet"
            body="Add a certificate to show it on your portfolio."
            onAction={() => setPanel({ certificate: null })}
          />
        ) : (
          <SortableList
            items={items}
            label={(c) => c.name}
            onReorder={(ids) =>
              reorder<Certificate>(keys.certificates, ids, applyOrder, () => api.certificates.reorder(ids))
            }
            renderItem={(c, grip) => (
              <ListItem
                title={c.name}
                meta={certificateMeta(c)}
                draft={!c.is_published}
                grip={grip}
                onEdit={() => setPanel({ certificate: c })}
                onDelete={() =>
                  ask(() =>
                    run(() => api.certificates.remove(c.id), {
                      invalidate: [keys.certificates],
                      success: "Item deleted",
                    }),
                  )
                }
              />
            )}
          />
        )}
      </QueryState>
      {panel && <CertificatePanel certificate={panel.certificate} onClose={() => setPanel(null)} />}
      {dialog}
    </SectionCard>
  );
}
