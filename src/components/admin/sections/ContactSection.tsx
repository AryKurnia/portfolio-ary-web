"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, keys, type SocialLink } from "@/lib/api/admin-resources";
import { SocialPanel } from "../panels/SocialPanel";
import { applyOrder, useAdminActions, useDeleteFlow } from "../useAdminActions";
import { ListItem } from "../ui/ListItem";
import { EmptyState, SectionCard, SubHeader } from "../ui/SectionCard";
import { SortableList } from "../ui/SortableList";
import { ContactForm, QueryState, useProfile } from "./profile";

/** #contact-me: Email + daftar Social links (meta = URL) → Save changes. */
export function ContactSection() {
  const profile = useProfile();
  const links = useQuery({ queryKey: keys.socialLinks, queryFn: api.socialLinks.list });
  const { run, reorder } = useAdminActions();
  const { ask, dialog } = useDeleteFlow();
  const [panel, setPanel] = useState<{ link: SocialLink | null } | null>(null);

  const list = (
    <div className="flex flex-col gap-4">
      <SubHeader title="Social links" description="Shown in the hero and in #contact-me." onAdd={() => setPanel({ link: null })} />
      <QueryState label="social links" rows={3} isPending={links.isPending} isError={links.isError} refetch={() => void links.refetch()}>
        {(links.data ?? []).length === 0 ? (
          <EmptyState body="Add your first link to show it on your portfolio." onAction={() => setPanel({ link: null })} />
        ) : (
          <SortableList
            items={links.data ?? []}
            label={(l) => l.display_label}
            onReorder={(ids) => reorder<SocialLink>(keys.socialLinks, ids, applyOrder, () => api.socialLinks.reorder(ids))}
            renderItem={(l, grip) => (
              <ListItem
                title={l.display_label}
                meta={l.url.replace(/^https:\/\/(www\.)?/, "")}
                draft={!l.is_published}
                grip={grip}
                onEdit={() => setPanel({ link: l })}
                onDelete={() =>
                  ask(() => run(() => api.socialLinks.remove(l.id), { invalidate: [keys.socialLinks], success: "Item deleted" }))
                }
              />
            )}
          />
        )}
      </QueryState>
    </div>
  );

  return (
    <SectionCard id="contact-me" description="Email and social links.">
      <QueryState label="contact" rows={1} isPending={profile.isPending} isError={profile.isError} refetch={() => void profile.refetch()}>
        {profile.data && <ContactForm profile={profile.data}>{list}</ContactForm>}
      </QueryState>
      {panel && <SocialPanel link={panel.link} onClose={() => setPanel(null)} />}
      {dialog}
    </SectionCard>
  );
}
