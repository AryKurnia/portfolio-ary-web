"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, keys, type Project } from "@/lib/api/admin-resources";
import { ProjectPanel } from "../panels/ProjectPanel";
import { applyOrder, useAdminActions, useDeleteFlow } from "../useAdminActions";
import { ListItem } from "../ui/ListItem";
import { EmptyState, SectionCard } from "../ui/SectionCard";
import { SortableList } from "../ui/SortableList";
import { ProjectIntroForm, QueryState, useProfile } from "./profile";

/** #project: Section intro + daftar (thumbnail, judul, deskripsi, chip Draft) → Save changes. */
export function ProjectsSection() {
  const profile = useProfile();
  const projects = useQuery({ queryKey: keys.projects, queryFn: () => api.projects.list() });
  const { run, reorder } = useAdminActions();
  const { ask, dialog } = useDeleteFlow();
  const [panel, setPanel] = useState<{ project: Project | null } | null>(null);

  const list = (
    <QueryState label="projects" rows={3} isPending={projects.isPending} isError={projects.isError} refetch={() => void projects.refetch()}>
      {(projects.data ?? []).length === 0 ? (
        <EmptyState
          title="No projects yet"
          body="Add your first project to show it on your portfolio."
          onAction={() => setPanel({ project: null })}
        />
      ) : (
        <SortableList
          items={projects.data ?? []}
          label={(p) => p.title}
          onReorder={(ids) => reorder<Project>(keys.projects, ids, applyOrder, () => api.projects.reorder(ids))}
          renderItem={(p, grip) => (
            <ListItem
              title={p.title}
              meta={p.repo_url ? `Open source · ${p.description}` : p.description}
              thumbnail={p.images[0] ?? p.image}
              draft={!p.is_published}
              grip={grip}
              onEdit={() => setPanel({ project: p })}
              onDelete={() =>
                ask(() => run(() => api.projects.remove(p.id), { invalidate: [keys.projects], success: "Item deleted" }))
              }
            />
          )}
        />
      )}
    </QueryState>
  );

  return (
    <SectionCard id="project" description="Shown as cards. Max 6 on the portfolio page." onAdd={() => setPanel({ project: null })}>
      <QueryState label="section intro" rows={1} isPending={profile.isPending} isError={profile.isError} refetch={() => void profile.refetch()}>
        {profile.data && <ProjectIntroForm profile={profile.data}>{list}</ProjectIntroForm>}
      </QueryState>
      {panel && <ProjectPanel project={panel.project} onClose={() => setPanel(null)} />}
      {dialog}
    </SectionCard>
  );
}
