"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, keys, type Organization, type OrganizationGroup, type Position } from "@/lib/api/admin-resources";
import { GROUP_LABEL, OrganizationPanel, TimelinePanel } from "../panels/TimelinePanels";
import { useAdminActions, useDeleteFlow } from "../useAdminActions";
import { ListItem } from "../ui/ListItem";
import { EmptyState, SectionCard } from "../ui/SectionCard";
import { SortableList } from "../ui/SortableList";
import { QueryState } from "./profile";

const period = (p: Position) => [p.period_label, p.is_current && "Current"].filter(Boolean).join(" · ");
const role = (p: Position) =>
  [p.title, p.type !== "education" && p.type_label, p.event_name].filter(Boolean).join(" · ");

/**
 * #experience: dikelompokkan EDUCATION / WORK & ORGANIZATION (urutan dari server).
 * Instansi 1 posisi → satu baris (Edit = panel Timeline mode Edit, Delete = hapus instansi);
 * 2+ posisi → baris instansi (Edit = panel Organization) + sub-list posisi menjorok (grip).
 */
export function ExperienceSection() {
  const orgs = useQuery({ queryKey: keys.organizations, queryFn: api.organizations.list });
  const { run, reorder } = useAdminActions();
  const { ask, dialog } = useDeleteFlow();
  const [timeline, setTimeline] = useState<
    { edit: { position: Position; organization: Organization } | null; group?: OrganizationGroup } | null
  >(null);
  const [orgPanel, setOrgPanel] = useState<Organization | null>(null);

  const all = orgs.data ?? [];

  const deleteOrg = (o: Organization) =>
    ask(
      () => run(() => api.organizations.remove(o.id), { invalidate: [keys.organizations], success: "Item deleted" }),
      o.positions.length > 1
        ? {
            title: "Delete this organization?",
            body: `This also deletes its ${o.positions.length} positions. This action can't be undone.`,
          }
        : undefined,
    );

  function renderGroup(group: OrganizationGroup) {
    const items = all.filter((o) => o.group === group);
    return (
      <div key={group} className="flex flex-col gap-2">
        <h3 className="text-caption tracking-wide text-muted uppercase">{GROUP_LABEL[group]}</h3>
        {items.length === 0 ? (
          <EmptyState body={`No ${GROUP_LABEL[group].toLowerCase()} yet.`} onAction={() => setTimeline({ edit: null, group })} />
        ) : (
          <ul className="flex flex-col gap-2">
            {items.map((o) => {
              const single = o.positions.length === 1 ? o.positions[0] : null;
              if (single) {
                const title = group === "education" ? `${o.name} ${single.title}` : single.title;
                const meta =
                  group === "education"
                    ? period(single)
                    : [o.name, single.type_label, single.event_name, period(single)].filter(Boolean).join(" · ");
                return (
                  <li key={o.id}>
                    <ListItem
                      title={title}
                      meta={meta}
                      onEdit={() => setTimeline({ edit: { position: single, organization: o } })}
                      onDelete={() => deleteOrg(o)}
                    />
                  </li>
                );
              }
              return (
                <li key={o.id} className="flex flex-col gap-2">
                  <ListItem
                    title={o.name}
                    meta={
                      o.positions.length === 0
                        ? "Organization · no positions"
                        : `Organization · ${o.positions.length} positions`
                    }
                    onEdit={() => setOrgPanel(o)}
                    onDelete={() => deleteOrg(o)}
                  />
                  {o.positions.length > 0 && (
                    <SortableList
                      className="pl-4 tablet:pl-6"
                      items={o.positions}
                      label={role}
                      onReorder={(ids) =>
                        reorder<Organization>(
                          keys.organizations,
                          ids,
                          (data, order) =>
                            data.map((org) =>
                              org.id !== o.id
                                ? org
                                : { ...org, positions: order.map((id) => org.positions.find((p) => p.id === id)!) },
                            ),
                          () => api.organizations.reorderPositions(o.id, ids),
                        )
                      }
                      renderItem={(p, grip) => (
                        <ListItem
                          title={role(p)}
                          meta={period(p)}
                          grip={grip}
                          onEdit={() => setTimeline({ edit: { position: p, organization: o } })}
                          onDelete={() =>
                            ask(() =>
                              run(() => api.positions.remove(p.id), {
                                invalidate: [keys.organizations],
                                success: "Item deleted",
                              }),
                            )
                          }
                        />
                      )}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  return (
    <SectionCard
      id="experience"
      description="Education, work and organizations, newest first."
      onAdd={() => setTimeline({ edit: null })}
    >
      <QueryState label="experience" rows={3} isPending={orgs.isPending} isError={orgs.isError} refetch={() => void orgs.refetch()}>
        {renderGroup("education")}
        {renderGroup("work_organization")}
      </QueryState>
      {timeline && (
        <TimelinePanel
          edit={timeline.edit}
          organizations={all}
          defaultGroup={timeline.group}
          onClose={() => setTimeline(null)}
        />
      )}
      {orgPanel && <OrganizationPanel organization={orgPanel} onClose={() => setOrgPanel(null)} />}
      {dialog}
    </SectionCard>
  );
}
