"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { api, keys, type Skill, type SkillCategory, type SkillInput, type UploadedImage } from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { FieldError, SelectField, TextField } from "../ui/FormField";
import { Panel } from "../ui/Panel";
import { UploadField } from "../ui/UploadField";
import { REQUIRED } from "../validation";

type SkillValues = { name: string; category_id: string; logo: UploadedImage | null; is_published: boolean };
const SKILL_FIELDS = ["name", "category_id", "logo", "is_published"] as const;

/** Panel Skill: Name, Category, Logo (PNG/JPG/WebP/SVG · maks 2 MB), ☐ Published (wajib logo). */
export function SkillPanel({
  skill,
  categories,
  onClose,
}: {
  skill: Skill | null;
  categories: SkillCategory[];
  onClose: () => void;
}) {
  const { run } = useAdminActions();
  const [uploading, setUploading] = useState(false);
  const { register, control, handleSubmit, setError, formState } = useForm<SkillValues>({
    defaultValues: {
      name: skill?.name ?? "",
      category_id: skill?.category_id != null ? String(skill.category_id) : "",
      logo: skill?.logo ?? null,
      is_published: skill?.is_published ?? true,
    },
  });
  const errors = formState.errors;

  const submit = handleSubmit(async (v) => {
    const full: SkillInput = {
      name: v.name.trim(),
      category_id: v.category_id ? Number(v.category_id) : null,
      logo_id: v.logo?.id ?? null,
      is_published: v.is_published,
    };
    let input: Partial<SkillInput> = full;
    if (skill) {
      input = {};
      if (full.name !== skill.name) input.name = full.name;
      if (full.category_id !== skill.category_id) input.category_id = full.category_id;
      if (full.logo_id !== skill.logo_id) input.logo_id = full.logo_id;
      if (full.is_published !== skill.is_published) input.is_published = full.is_published;
      if (Object.keys(input).length === 0) return onClose();
    }
    const result = await run(() => (skill ? api.skills.update(skill.id, input) : api.skills.create(full)), {
      invalidate: [keys.skills, keys.categories],
      onFieldErrors: fieldErrorSetter(setError, SKILL_FIELDS, { logo_id: "logo" }),
    });
    if (result.ok) onClose();
  });

  return (
    <Panel open title="Skill details" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting || uploading}>
      <TextField
        label="Name"
        maxLength={40}
        data-autofocus
        error={errors.name?.message}
        {...register("name", { required: REQUIRED })}
      />
      <SelectField
        label="Label (internal, optional)"
        error={errors.category_id?.message}
        {...register("category_id")}
      >
        <option value="">No label</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <Controller
        control={control}
        name="logo"
        render={({ field, fieldState }) => (
          <UploadField
            label="Logo (optional)"
            noun="logo"
            kind="skill_logo"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            onBusyChange={setUploading}
          />
        )}
      />
      <div className="-my-2 flex flex-col">
        <Checkbox label="Published (show on portfolio)" {...register("is_published")} />
        {errors.is_published?.message && <FieldError message={errors.is_published.message} />}
      </div>
    </Panel>
  );
}

/** Panel Skill Category: Name (unik, 409 → pesan di field). */
export function CategoryPanel({ category, onClose }: { category: SkillCategory | null; onClose: () => void }) {
  const { run } = useAdminActions();
  const { register, handleSubmit, setError, formState } = useForm<{ name: string }>({
    defaultValues: { name: category?.name ?? "" },
  });

  const submit = handleSubmit(async ({ name }) => {
    const trimmed = name.trim();
    if (category && trimmed === category.name) return onClose();
    const result = await run(
      () => (category ? api.categories.update(category.id, trimmed) : api.categories.create(trimmed)),
      {
        invalidate: [keys.categories, keys.skills],
        onFieldErrors: fieldErrorSetter(setError, ["name"] as const),
        conflictMessage: "A label with this name already exists.",
      },
    );
    if (result.ok) onClose();
  });

  return (
    <Panel open title="Label (internal)" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting}>
      <TextField
        label="Name"
        maxLength={40}
        data-autofocus
        error={formState.errors.name?.message}
        {...register("name", { required: REQUIRED })}
      />
    </Panel>
  );
}
