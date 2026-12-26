"use client";

import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  api,
  keys,
  type Organization,
  type OrganizationGroup,
  type Position,
  type PositionInput,
  type PositionType,
} from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { FieldError, SelectField, TextareaField, TextField } from "../ui/FormField";
import { MonthYearPicker } from "../ui/MonthYearPicker";
import { currentMonth } from "@/lib/format";
import { Panel } from "../ui/Panel";
import { REQUIRED } from "../validation";

export const GROUP_LABEL: Record<OrganizationGroup, string> = {
  education: "Education",
  work_organization: "Work & Organization",
};

const WORK_TYPES: { value: Exclude<PositionType, "education">; label: string }[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "freelance", label: "Freelance" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "self_employed", label: "Self-employed" },
  { value: "member", label: "Member" },
  { value: "board", label: "Board" },
  { value: "committee", label: "Committee" },
  { value: "volunteer", label: "Volunteer" },
];


type Values = {
  group: OrganizationGroup;
  organization: string;
  title: string;
  type: PositionType | "";
  event_name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
};
const FIELDS = [
  "group",
  "organization",
  "title",
  "type",
  "event_name",
  "start_date",
  "end_date",
  "is_current",
  "description",
] as const;

/**
 * Panel "Timeline item" (`POST /admin/positions`, `PATCH /admin/positions/{id}`).
 * - Organisasi: nama yang cocok dengan organisasi di grup itu → `organization_id`,
 *   selain itu `organization_name` + `group` (dibuat otomatis oleh API).
 * - Mode Edit: Group & Organization Disabled.
 * - Grup Education: Type otomatis `education`, Event name disembunyikan, Title → "Degree & major".
 * - Event name hanya untuk Committee; "I currently work or study here" → end_date null.
 */
export function TimelinePanel({
  edit,
  organizations,
  defaultGroup = "work_organization",
  onClose,
}: {
  edit: { position: Position; organization: Organization } | null;
  organizations: Organization[];
  defaultGroup?: OrganizationGroup;
  onClose: () => void;
}) {
  const { run } = useAdminActions();
  const listId = useId();
  const p = edit?.position;
  const { register, handleSubmit, control, setError, setValue, trigger, formState } = useForm<Values>({
    defaultValues: {
      group: edit?.organization.group ?? defaultGroup,
      organization: edit?.organization.name ?? "",
      title: p?.title ?? "",
      type: p?.type ?? "",
      event_name: p?.event_name ?? "",
      start_date: p?.start_date ?? "",
      end_date: p?.end_date ?? "",
      is_current: p?.is_current ?? false,
      description: p?.description ?? "",
    },
  });
  const group = useWatch({ control, name: "group" });
  const type = useWatch({ control, name: "type" });
  const isCurrent = useWatch({ control, name: "is_current" });
  const startDate = useWatch({ control, name: "start_date" });
  const endDate = useWatch({ control, name: "end_date" });
  const thisMonth = currentMonth();
  const isEducation = group === "education";
  const errors = formState.errors;
  const orgsInGroup = organizations.filter((o) => o.group === group);

  const submit = handleSubmit(async (v) => {
    const positionType: PositionType = isEducation ? "education" : (v.type as PositionType);
    const fields: PositionInput = {
      title: v.title.trim(),
      type: positionType,
      event_name: positionType === "committee" ? v.event_name.trim() || null : null,
      start_date: v.start_date,
      end_date: v.is_current ? null : v.end_date || null,
      is_current: v.is_current,
      description: v.description.trim() || null,
    };

    let action: () => Promise<unknown>;
    if (edit) {
      const changed: Partial<PositionInput> = {};
      (Object.keys(fields) as (keyof PositionInput)[]).forEach((k) => {
        if (fields[k] !== edit.position[k]) (changed as Record<string, unknown>)[k] = fields[k];
      });
      // pasangan yang divalidasi bersama oleh API
      if ("type" in changed || "event_name" in changed) {
        changed.type = fields.type;
        changed.event_name = fields.event_name;
      }
      if ("is_current" in changed || "end_date" in changed) {
        changed.is_current = fields.is_current;
        changed.end_date = fields.end_date;
      }
      if (Object.keys(changed).length === 0) return onClose();
      action = () => api.positions.update(edit.position.id, changed);
    } else {
      const name = v.organization.trim();
      const existing = orgsInGroup.find((o) => o.name.toLowerCase() === name.toLowerCase());
      action = () =>
        api.positions.create(
          existing ? { ...fields, organization_id: existing.id } : { ...fields, organization_name: name, group: v.group },
        );
    }

    const result = await run(action, {
      invalidate: [keys.organizations],
      onFieldErrors: fieldErrorSetter(setError, FIELDS, {
        organization_id: "organization",
        organization_name: "organization",
      }),
    });
    if (result.ok) onClose();
  });

  return (
    <Panel
      open
      title={edit ? "Edit timeline item" : "Timeline item"}
      onClose={onClose}
      onSubmit={submit}
      saving={formState.isSubmitting}
    >
      <SelectField
        label="Group"
        disabled={!!edit}
        data-autofocus={!edit || undefined}
        error={errors.group?.message}
        {...register("group", {
          onChange: (e) => {
            if (e.target.value === "education") setValue("type", "");
          },
        })}
      >
        <option value="education">{GROUP_LABEL.education}</option>
        <option value="work_organization">{GROUP_LABEL.work_organization}</option>
      </SelectField>

      <TextField
        label="Organization"
        list={edit ? undefined : listId}
        disabled={!!edit}
        maxLength={120}
        autoComplete="off"
        placeholder={isEducation ? "e.g. Universitas Hasanuddin Makassar" : "Company or organization"}
        hint={edit ? undefined : "Pick an existing one or type a new name."}
        error={errors.organization?.message}
        {...register("organization", { required: REQUIRED })}
      />
      {!edit && (
        <datalist id={listId}>
          {orgsInGroup.map((o) => (
            <option key={o.id} value={o.name} />
          ))}
        </datalist>
      )}

      <TextField
        label={isEducation ? "Degree & major" : "Title"}
        maxLength={120}
        data-autofocus={edit ? true : undefined}
        error={errors.title?.message}
        {...register("title", { required: REQUIRED })}
      />

      {!isEducation && (
        <SelectField
          label="Type"
          error={errors.type?.message}
          {...register("type", { validate: (t) => isEducation || t !== "" || REQUIRED })}
        >
          <option value="" disabled>
            Choose a type
          </option>
          {WORK_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </SelectField>
      )}

      {!isEducation && type === "committee" && (
        <TextField
          label="Event name (Committee only)"
          maxLength={120}
          error={errors.event_name?.message}
          {...register("event_name", {
            validate: (e) => type !== "committee" || e.trim() !== "" || "Event name is required for committee positions.",
          })}
        />
      )}

      {/* Start/End maks bulan berjalan; End mulai dari Start. Start digeser melewati End →
          End Error (nilai End tidak dihapus). */}
      <div className="grid grid-cols-2 gap-3">
        <Controller
          control={control}
          name="start_date"
          rules={{ required: REQUIRED }}
          render={({ field, fieldState }) => (
            <MonthYearPicker
              label="Start"
              value={field.value}
              max={thisMonth}
              onChange={(v) => {
                field.onChange(v);
                if (endDate) void trigger("end_date");
              }}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="end_date"
          rules={{
            validate: (end, all) =>
              all.is_current || end === "" || all.start_date === "" || end >= all.start_date ||
              "End must be after the start date.",
          }}
          render={({ field, fieldState }) => (
            <MonthYearPicker
              label="End (optional)"
              value={field.value}
              min={startDate || undefined}
              max={thisMonth}
              optional
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={isCurrent}
              disabledText="Present"
              error={isCurrent ? undefined : fieldState.error?.message}
            />
          )}
        />
      </div>

      <div className="-my-2">
        <Checkbox
          label="I currently work or study here"
          {...register("is_current", { onChange: (e) => e.target.checked && setValue("end_date", "") })}
        />
        {errors.is_current?.message && <FieldError message={errors.is_current.message} />}
      </div>

      <TextareaField
        label="Description (optional)"
        rows={3}
        maxLength={500}
        placeholder="Short summary of your responsibilities"
        error={errors.description?.message}
        {...register("description")}
      />
    </Panel>
  );
}

/** Panel Organization: Name; Group read-only (tidak bisa diubah setelah dibuat). */
export function OrganizationPanel({ organization, onClose }: { organization: Organization; onClose: () => void }) {
  const { run } = useAdminActions();
  const { register, handleSubmit, setError, formState } = useForm<{ name: string }>({
    defaultValues: { name: organization.name },
  });
  const submit = handleSubmit(async ({ name }) => {
    const trimmed = name.trim();
    if (trimmed === organization.name) return onClose();
    const result = await run(() => api.organizations.update(organization.id, { name: trimmed }), {
      invalidate: [keys.organizations],
      onFieldErrors: fieldErrorSetter(setError, ["name"] as const),
      conflictMessage: "An organization with this name already exists.",
    });
    if (result.ok) onClose();
  });
  return (
    <Panel open title="Organization" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting}>
      <TextField
        label="Name"
        maxLength={120}
        data-autofocus
        error={formState.errors.name?.message}
        {...register("name", { required: REQUIRED })}
      />
      <TextField label="Group" value={GROUP_LABEL[organization.group]} disabled readOnly />
    </Panel>
  );
}
