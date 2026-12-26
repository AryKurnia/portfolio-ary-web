"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, keys, type Skill, type SkillCategory } from "@/lib/api/admin-resources";
import { CategoryPanel, SkillPanel } from "../panels/SkillPanels";
import { applyOrder, useAdminActions, useDeleteFlow } from "../useAdminActions";
import { ListItem } from "../ui/ListItem";
import { EmptyState, SectionCard, SubHeader } from "../ui/SectionCard";
import { SortableList } from "../ui/SortableList";
import { QueryState } from "./profile";

/**
 * #skills: daftar Name · Category (urutan per kategori) + sub-list Categories
 * (nama · "3 skills", grip, Edit/Delete). Kategori berisi skill → 409 → Toast.
 */
export function SkillsSection() {
  const categories = useQuery({ queryKey: keys.categories, queryFn: api.categories.list });
  const skills = useQuery({ queryKey: keys.skills, queryFn: api.skills.list });
  const { run, reorder } = useAdminActions();
  const { ask, dialog } = useDeleteFlow();
  const [skillPanel, setSkillPanel] = useState<{ skill: Skill | null } | null>(null);
  const [categoryPanel, setCategoryPanel] = useState<{ category: SkillCategory | null } | null>(null);

  const cats = categories.data ?? [];
  const catName = new Map(cats.map((c) => [c.id, c.name]));

  return (
    <SectionCard id="skills" description="Grouped by category. Drag to reorder." onAdd={() => setSkillPanel({ skill: null })}>
      <QueryState
        label="skills"
        rows={3}
        isPending={skills.isPending || categories.isPending}
        isError={skills.isError || categories.isError}
        refetch={() => {
          void skills.refetch();
          void categories.refetch();
        }}
      >
        {(skills.data ?? []).length === 0 ? (
          <EmptyState
            title="No skills yet"
            body={cats.length === 0 ? "Add a category first, then add your skills." : "Add your first skill to show it on your portfolio."}
            onAction={cats.length === 0 ? () => setCategoryPanel({ category: null }) : () => setSkillPanel({ skill: null })}
            actionLabel={cats.length === 0 ? "Add category" : "Add item"}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {cats.map((cat) => {
              const items = (skills.data ?? []).filter((s) => s.category_id === cat.id);
              if (items.length === 0) return null;
              return (
                <SortableList
                  key={cat.id}
                  items={items}
                  label={(s) => s.name}
                  onReorder={(ids) =>
                    reorder<Skill>(keys.skills, ids, applyOrder, () => api.skills.reorder(cat.id, ids))
                  }
                  renderItem={(s, grip) => (
                    <ListItem
                      title={s.name}
                      meta={catName.get(s.category_id)}
                      draft={!s.is_published}
                      grip={grip}
                      onEdit={() => setSkillPanel({ skill: s })}
                      onDelete={() =>
                        ask(() => run(() => api.skills.remove(s.id), { invalidate: [keys.skills, keys.categories], success: "Item deleted" }))
                      }
                    />
                  )}
                />
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <SubHeader
            title="Categories"
            description="Groups on the portfolio. A category with skills can't be deleted."
            onAdd={() => setCategoryPanel({ category: null })}
          />
          {cats.length === 0 ? (
            <EmptyState body="Add a category such as “Frontend” or “Backend”." onAction={() => setCategoryPanel({ category: null })} actionLabel="Add category" />
          ) : (
            <SortableList
              items={cats}
              label={(c) => c.name}
              onReorder={(ids) =>
                reorder<SkillCategory>(keys.categories, ids, applyOrder, () => api.categories.reorder(ids))
              }
              renderItem={(c, grip) => (
                <ListItem
                  title={c.name}
                  meta={`${c.skill_count} ${c.skill_count === 1 ? "skill" : "skills"}`}
                  grip={grip}
                  onEdit={() => setCategoryPanel({ category: c })}
                  onDelete={() =>
                    ask(() =>
                      run(() => api.categories.remove(c.id), {
                        invalidate: [keys.categories],
                        success: "Item deleted",
                        conflictMessage: "Remove its skills before deleting this category.",
                      }),
                    )
                  }
                />
              )}
            />
          )}
        </div>
      </QueryState>

      {skillPanel && (
        <SkillPanel skill={skillPanel.skill} categories={cats} onClose={() => setSkillPanel(null)} />
      )}
      {categoryPanel && (
        <CategoryPanel category={categoryPanel.category} onClose={() => setCategoryPanel(null)} />
      )}
      {dialog}
    </SectionCard>
  );
}
