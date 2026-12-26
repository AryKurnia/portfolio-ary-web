"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  api,
  keys,
  type Certificate,
  type CertificateInput,
  type UploadedImage,
} from "@/lib/api/admin-resources";
import { currentMonth } from "@/lib/format";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { FieldError, TextField } from "../ui/FormField";
import { MonthYearPicker } from "../ui/MonthYearPicker";
import { Panel } from "../ui/Panel";
import { UploadField } from "../ui/UploadField";
import { optionalHttpsUrl, REQUIRED } from "../validation";

type Values = {
  name: string;
  issuer: string;
  issued_at: string;
  expires_at: string;
  no_expiry: boolean;
  credential_id: string;
  credential_url: string;
  file: UploadedImage | null;
  is_published: boolean;
};
const FIELDS = [
  "name",
  "issuer",
  "issued_at",
  "expires_at",
  "no_expiry",
  "credential_id",
  "credential_url",
  "file",
  "is_published",
] as const;

// Pesan sama dengan API (openapi.yaml `POST /admin/certificates`).
const EXPIRY_BEFORE_ISSUE = "Expiry must be after the issue date.";
const ISSUE_IN_FUTURE = "Issue date cannot be in the future.";
const NEEDS_FILE_OR_URL = "Add a file or a credential URL to publish.";

/**
 * Panel Certificate: Name, Issuer, Issued & Expires (☐ No expiry → Expires Disabled),
 * Credential ID/URL (opsional, URL hanya https), File (PDF/PNG/JPG/WebP · maks 5 MB), ☐ Published.
 * Terbit wajib punya File atau Credential URL. Issued maks bulan berjalan; Expires ≥ Issued
 * (bulan yang sama boleh) dan boleh di masa depan.
 */
export function CertificatePanel({ certificate, onClose }: { certificate: Certificate | null; onClose: () => void }) {
  const { run } = useAdminActions();
  const [uploading, setUploading] = useState(false);
  const c = certificate;
  const { register, control, handleSubmit, setError, setValue, trigger, formState } = useForm<Values>({
    defaultValues: {
      name: c?.name ?? "",
      issuer: c?.issuer ?? "",
      issued_at: c?.issued_at ?? "",
      expires_at: c?.expires_at ?? "",
      no_expiry: c ? c.expires_at === null : true,
      credential_id: c?.credential_id ?? "",
      credential_url: c?.credential_url ?? "",
      file: c?.file ?? null,
      is_published: c?.is_published ?? false,
    },
  });
  const noExpiry = useWatch({ control, name: "no_expiry" });
  const issuedAt = useWatch({ control, name: "issued_at" });
  const expiresAt = useWatch({ control, name: "expires_at" });
  const errors = formState.errors;
  const thisMonth = currentMonth();

  const submit = handleSubmit(async (v) => {
    const full: CertificateInput = {
      name: v.name.trim(),
      issuer: v.issuer.trim(),
      issued_at: v.issued_at,
      expires_at: v.no_expiry ? null : v.expires_at || null,
      credential_id: v.credential_id.trim() || null,
      credential_url: v.credential_url.trim() || null,
      file_id: v.file?.id ?? null,
      is_published: v.is_published,
    };
    let input: Partial<CertificateInput> = full;
    if (c) {
      const changed: Partial<CertificateInput> = {};
      (Object.keys(full) as (keyof CertificateInput)[]).forEach((k) => {
        if (full[k] !== c[k]) (changed as Record<string, unknown>)[k] = full[k];
      });
      if (Object.keys(changed).length === 0) return onClose();
      input = changed;
    }
    const result = await run(() => (c ? api.certificates.update(c.id, input) : api.certificates.create(full)), {
      invalidate: [keys.certificates],
      onFieldErrors: fieldErrorSetter(setError, FIELDS, { file_id: "file" }),
    });
    if (result.ok) onClose();
  });

  return (
    <Panel open title="Certificate" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting}>
      <TextField
        label="Name"
        maxLength={150}
        placeholder="Certificate name"
        data-autofocus
        error={errors.name?.message}
        {...register("name", { validate: (x) => x.trim() !== "" || REQUIRED })}
      />
      <TextField
        label="Issuer"
        maxLength={100}
        placeholder="Issuer name"
        error={errors.issuer?.message}
        {...register("issuer", { validate: (x) => x.trim() !== "" || REQUIRED })}
      />

      <div className="flex flex-col">
        <div className="grid grid-cols-2 gap-3">
          <Controller
            control={control}
            name="issued_at"
            rules={{ validate: (x) => (x === "" ? REQUIRED : x <= currentMonth() || ISSUE_IN_FUTURE) }}
            render={({ field, fieldState }) => (
              <MonthYearPicker
                label="Issued"
                value={field.value}
                max={thisMonth}
                onChange={(x) => {
                  field.onChange(x);
                  if (expiresAt) void trigger("expires_at");
                }}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="expires_at"
            rules={{
              validate: (x, all) => {
                if (all.no_expiry) return true;
                if (x === "") return REQUIRED;
                return all.issued_at === "" || x >= all.issued_at || EXPIRY_BEFORE_ISSUE;
              },
            }}
            render={({ field, fieldState }) => (
              <MonthYearPicker
                label="Expires"
                value={field.value}
                min={issuedAt || undefined}
                optional
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={noExpiry}
                error={noExpiry ? undefined : fieldState.error?.message}
              />
            )}
          />
        </div>
        <div className="mt-2">
          <Checkbox
            label="No expiry"
            {...register("no_expiry", {
              onChange: (e) => {
                if (e.target.checked) setValue("expires_at", "", { shouldValidate: false });
              },
            })}
          />
        </div>
      </div>

      <TextField
        label="Credential ID (optional)"
        maxLength={100}
        placeholder="e.g. ABC-123456"
        error={errors.credential_id?.message}
        {...register("credential_id")}
      />
      <TextField
        label="Credential URL (optional)"
        type="url"
        inputMode="url"
        maxLength={2048}
        placeholder="https://"
        error={errors.credential_url?.message}
        {...register("credential_url", { validate: optionalHttpsUrl })}
      />
      <Controller
        control={control}
        name="file"
        rules={{
          validate: (file, all) =>
            !all.is_published || file !== null || all.credential_url.trim() !== "" || NEEDS_FILE_OR_URL,
        }}
        render={({ field, fieldState }) => (
          <UploadField
            label="File"
            noun="certificate"
            kind="certificate_file"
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
      {uploading && <p className="sr-only">Uploading file…</p>}
    </Panel>
  );
}
