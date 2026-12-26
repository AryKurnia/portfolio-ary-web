"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { api, keys, type Project, type ProjectInput, type UploadedImage } from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { FieldError, TextareaField, TextField } from "../ui/FormField";
import { Panel } from "../ui/Panel";
import { UploadField } from "../ui/UploadField";
import { REQUIRED, optionalHttpsUrl } from "../validation";

type Values = {
  title: string;
  description: string;
  image: UploadedImage | null;
  link_url: string;
  show_button: boolean;
  is_published: boolean;
};
const FIELDS = ["title", "description", "image", "link_url", "show_button", "is_published"] as const;

/**
 * Panel Project: Title, Description, Image (PNG/JPG/WebP · maks 2 MB · min 1200 px), Link,
 * ☐ Show visit button (Disabled selama Link kosong), ☐ Published.
 * Aturan API: terbit wajib gambar; show_button wajib link https.
 */
export function ProjectPanel({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { run } = useAdminActions();
  const [uploading, setUploading] = useState(false);
  const { register, control, handleSubmit, setError, setValue, formState } = useForm<Values>({
    defaultValues: {
      title: project?.title ?? "",
      description: project?.description ?? "",
      image: project?.image ?? null,
      link_url: project?.link_url ?? "",
      show_button: project?.show_button ?? false,
      is_published: project?.is_published ?? false,
    },
  });
  const link = (useWatch({ control, name: "link_url" }) ?? "").trim();
  const errors = formState.errors;

  const submit = handleSubmit(async (v) => {
    const full: ProjectInput = {
      title: v.title.trim(),
      description: v.description.trim(),
      image_id: v.image?.id ?? null,
      role: project?.role ?? null,
      team: project?.team ?? null,
      tech_stack: project?.tech_stack ?? [],
      link_url: v.link_url.trim() || null,
      repo_url: project?.repo_url ?? null,
      show_button: v.link_url.trim() ? v.show_button : false,
      is_published: v.is_published,
    };
    let input: Partial<ProjectInput> = full;
    if (project) {
      input = {};
      if (full.title !== project.title) input.title = full.title;
      if (full.description !== project.description) input.description = full.description;
      if (full.image_id !== project.image_id) input.image_id = full.image_id;
      if (full.link_url !== project.link_url) input.link_url = full.link_url;
      if (full.show_button !== project.show_button) input.show_button = full.show_button;
      if (full.is_published !== project.is_published) input.is_published = full.is_published;
      if (Object.keys(input).length === 0) return onClose();
    }
    const result = await run(
      () =>
        project
          ? api.projects.update(project.id, input)
          : api.projects.create(full),
      {
        invalidate: [keys.projects],
        onFieldErrors: fieldErrorSetter(setError, FIELDS, { image_id: "image" }),
      },
    );
    if (result.ok) onClose();
  });

  return (
    <Panel open title="Project details" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting}>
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
        name="image"
        render={({ field, fieldState }) => (
          <UploadField
            label="Image"
            kind="project_image"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            onBusyChange={setUploading}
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
