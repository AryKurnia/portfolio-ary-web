"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  api,
  keys,
  type Project,
  type ProjectInput,
  type ProjectRepoInfo,
  type ProjectTeam,
  type UploadedImage,
} from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { FieldError, SelectField, TextareaField, TextField } from "../ui/FormField";
import { GalleryField } from "../ui/GalleryField";
import { Panel } from "../ui/Panel";
import { TechStackField } from "../ui/TechStackField";
import { REQUIRED, optionalHttpsUrl } from "../validation";

type Values = {
  title: string;
  description: string;
  images: UploadedImage[];
  role: string;
  team: ProjectTeam | "";
  tech_stack: string[];
  link_url: string;
  repo_url: string;
  show_button: boolean;
  is_published: boolean;
};

const FIELDS = [
  "title",
  "description",
  "images",
  "role",
  "team",
  "tech_stack",
  "link_url",
  "repo_url",
  "show_button",
  "is_published",
] as const;

function formatRepoSyncStatus(repo: ProjectRepoInfo): string {
  const parts = [
    repo.language,
    repo.stars > 0 ? `★ ${repo.stars}` : null,
    repo.license,
    repo.archived ? "Archived" : null,
  ].filter(Boolean);
  const date = new Date(repo.synced_at);
  if (!Number.isNaN(date.getTime())) {
    const formatted = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
    parts.push(`synced ${formatted}`);
  }
  return parts.join(" · ");
}

/**
 * Panel Project v2: Title, Description, Gallery (multi-image drag), Role, Team,
 * Tech stack (bebas + saran `#skills`), Link, Repository URL (+ status sinkronisasi),
 * ☐ Show visit button, ☐ Published.
 */
export function ProjectPanel({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { run } = useAdminActions();
  const [uploading, setUploading] = useState(false);
  const skillsQuery = useQuery({ queryKey: keys.skills, queryFn: api.skills.list });
  const skillNames = (skillsQuery.data ?? []).map((s) => s.name);

  const initialImages: UploadedImage[] = project
    ? project.images.length > 0
      ? project.images
      : project.image
        ? [project.image]
        : []
    : [];

  const { register, control, handleSubmit, setError, setValue, formState } = useForm<Values>({
    defaultValues: {
      title: project?.title ?? "",
      description: project?.description ?? "",
      images: initialImages,
      role: project?.role ?? "",
      team: project?.team ?? "",
      tech_stack: project?.tech_stack ?? [],
      link_url: project?.link_url ?? "",
      repo_url: project?.repo_url ?? "",
      show_button: project?.show_button ?? false,
      is_published: project?.is_published ?? false,
    },
  });

  const link = (useWatch({ control, name: "link_url" }) ?? "").trim();
  const repoUrl = (useWatch({ control, name: "repo_url" }) ?? "").trim();
  const errors = formState.errors;

  const submit = handleSubmit(async (v) => {
    const image_ids = v.images.map((img) => img.id);
    const full: ProjectInput = {
      title: v.title.trim(),
      description: v.description.trim(),
      image_id: image_ids[0] ?? null,
      image_ids,
      role: v.role.trim() || null,
      team: v.team === "solo" || v.team === "team" ? v.team : null,
      tech_stack: v.tech_stack,
      link_url: v.link_url.trim() || null,
      repo_url: v.repo_url.trim() || null,
      show_button: v.link_url.trim() ? v.show_button : false,
      is_published: v.is_published,
    };

    let input: Partial<ProjectInput> = full;
    if (project) {
      const prevImageIds = (project.images.length > 0 ? project.images : project.image ? [project.image] : []).map(
        (img) => img.id,
      );
      input = {};
      if (full.title !== project.title) input.title = full.title;
      if (full.description !== project.description) input.description = full.description;
      if (JSON.stringify(image_ids) !== JSON.stringify(prevImageIds)) {
        input.image_ids = image_ids;
        input.image_id = full.image_id;
      }
      if (full.role !== project.role) input.role = full.role;
      if (full.team !== project.team) input.team = full.team;
      if (JSON.stringify(full.tech_stack) !== JSON.stringify(project.tech_stack)) {
        input.tech_stack = full.tech_stack;
      }
      if (full.link_url !== project.link_url) input.link_url = full.link_url;
      if (full.repo_url !== project.repo_url) input.repo_url = full.repo_url;
      if (full.show_button !== project.show_button) input.show_button = full.show_button;
      if (full.is_published !== project.is_published) input.is_published = full.is_published;
      if (Object.keys(input).length === 0) return onClose();
    }

    const result = await run(
      () => (project ? api.projects.update(project.id, input) : api.projects.create(full)),
      {
        invalidate: [keys.projects],
        onFieldErrors: fieldErrorSetter(setError, FIELDS, {
          image_id: "images",
          image_ids: "images",
        }),
      },
    );
    if (result.ok) onClose();
  });

  const showRepoStatus = Boolean(project?.repo && project.repo_url && repoUrl === project.repo_url);

  return (
    <Panel
      open
      title="Project details"
      onClose={onClose}
      onSubmit={submit}
      saving={formState.isSubmitting || uploading}
    >
      <TextField
        label="Title"
        maxLength={60}
        data-autofocus
        error={errors.title?.message}
        {...register("title", { required: REQUIRED })}
      />
      <TextareaField
        label="Description"
        rows={4}
        maxLength={300}
        error={errors.description?.message}
        {...register("description", { required: REQUIRED })}
      />
      <Controller
        control={control}
        name="images"
        render={({ field, fieldState }) => (
          <GalleryField
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            onBusyChange={setUploading}
          />
        )}
      />
      <TextField
        label="Role (optional)"
        maxLength={60}
        placeholder="Full-stack"
        error={errors.role?.message}
        {...register("role")}
      />
      <SelectField label="Team (optional)" error={errors.team?.message} {...register("team")}>
        <option value="">Not specified</option>
        <option value="solo">Solo</option>
        <option value="team">Team</option>
      </SelectField>
      <Controller
        control={control}
        name="tech_stack"
        render={({ field, fieldState }) => (
          <TechStackField
            value={field.value}
            onChange={field.onChange}
            suggestions={skillNames}
            error={fieldState.error?.message}
          />
        )}
      />
      <TextField
        label="Link"
        type="url"
        inputMode="url"
        placeholder="https://"
        maxLength={2048}
        error={errors.link_url?.message}
        {...register("link_url", {
          validate: optionalHttpsUrl,
          onChange: (e) => {
            if (!e.target.value.trim()) setValue("show_button", false);
          },
        })}
      />
      <TextField
        label="Repository URL (optional)"
        type="url"
        inputMode="url"
        placeholder="https://github.com/username/repo"
        maxLength={2048}
        hint={showRepoStatus && project?.repo ? formatRepoSyncStatus(project.repo) : undefined}
        error={errors.repo_url?.message}
        {...register("repo_url", { validate: optionalHttpsUrl })}
      />
      <div className="-my-2 flex flex-col">
        <Checkbox
          label="Show visit button (needs a link)"
          disabled={!link}
          {...register("show_button")}
        />
        {errors.show_button?.message && <FieldError message={errors.show_button.message} />}
        <Checkbox label="Published (show on portfolio)" {...register("is_published")} />
        {errors.is_published?.message && <FieldError message={errors.is_published.message} />}
      </div>
      {uploading && <p className="sr-only">Uploading image…</p>}
    </Panel>
  );
}
