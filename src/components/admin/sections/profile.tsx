"use client";

import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { StatusLoading } from "@/components/ui/StatusLoading";
import { api, keys, type AdminProfile, type ProfileInput, type UploadedImage } from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { TextareaField, TextField } from "../ui/FormField";
import { ListItemSkeleton } from "../ui/ListItem";
import { RefreshIcon } from "@/components/icons";
import { UploadField } from "../ui/UploadField";
import { useId, useState, type ReactNode } from "react";
import { REQUIRED } from "../validation";

export function useProfile() {
  return useQuery({ queryKey: keys.profile, queryFn: api.profile.get });
}

/** Loading / error untuk data CMS (skeleton < 5 dtk, lalu Error State + Try again). */
export function QueryState({
  isPending,
  isError,
  refetch,
  label,
  rows = 2,
  children,
}: {
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
  label: string;
  rows?: number;
  children: ReactNode;
}) {
  if (isPending) {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        <StatusLoading label={`Loading ${label}`} />
        {Array.from({ length: rows }, (_, i) => (
          <ListItemSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title={`Couldn't load ${label}`}
        action={
          <Button size="sm" icon={<RefreshIcon />} onClick={refetch}>
            Try again
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}

type ProfileValues = {
  greeting: string;
  tagline: string;
  role_badge: string;
  location: string;
  about: string;
  project_intro: string;
  email: string;
  photo: UploadedImage | null;
};

const toValues = (p: AdminProfile): ProfileValues => ({
  greeting: p.greeting,
  tagline: p.tagline,
  role_badge: p.role_badge ?? "",
  location: p.location ?? "",
  about: p.about,
  project_intro: p.project_intro ?? "",
  email: p.email,
  photo: p.photo,
});

/**
 * Form profil untuk satu section. Nilai server disinkronkan (`values`), tapi isian yang
 * belum disimpan tetap (keepDirtyValues) saat section lain menyimpan profil.
 */
export function useProfileForm(profile: AdminProfile | undefined, fields: readonly (keyof ProfileValues)[]) {
  const form = useForm<ProfileValues>({
    values: profile ? toValues(profile) : undefined,
    resetOptions: { keepDirtyValues: true },
  });
  const { run, toast } = useAdminActions();

  const submit = form.handleSubmit(async (values) => {
    const dirty = form.formState.dirtyFields;
    const input: ProfileInput = {};
    for (const f of fields) {
      if (!dirty[f]) continue;
      if (f === "photo") input.photo_id = values.photo?.id ?? null;
      else if (f === "project_intro") input.project_intro = values.project_intro.trim() || null;
      else if (f === "role_badge") input.role_badge = values.role_badge.trim() || null;
      else if (f === "location") input.location = values.location.trim() || null;
      else input[f] = values[f].trim();
    }
    if (Object.keys(input).length === 0) {
      toast.success("No changes to save");
      return;
    }
    const result = await run(() => api.profile.update(input), {
      invalidate: [keys.profile],
      onFieldErrors: fieldErrorSetter(form.setError, fields, { photo_id: "photo" }),
    });
    if (result.ok) {
      const saved = toValues(result.value);
      // hanya field section ini yang dianggap bersih
      for (const f of fields) form.resetField(f, { defaultValue: saved[f] as never });
    }
  });

  return { form, submit };
}

function SaveRow({ saving, disabled, form }: { saving: boolean; disabled?: boolean; form?: string }) {
  return (
    <div className="flex justify-end">
      <Button type="submit" form={form} size="sm" variant="filled" loading={saving} disabled={disabled}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}

/** #home: Greeting, Tagline, Status bar (Role badge & Location), Photo → Save changes. */
export function HomeFields({ profile }: { profile: AdminProfile }) {
  const { form, submit } = useProfileForm(profile, ["greeting", "tagline", "role_badge", "location", "photo"]);
  const { register, control, formState } = form;
  const [uploading, setUploading] = useState(false);
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <TextField
        label="Greeting"
        maxLength={80}
        error={formState.errors.greeting?.message}
        {...register("greeting", { required: REQUIRED })}
      />
      <TextField
        label="Tagline"
        maxLength={120}
        error={formState.errors.tagline?.message}
        {...register("tagline", { required: REQUIRED })}
      />
      <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
        <TextField
          label="Role badge"
          maxLength={40}
          placeholder="Web & Back-End"
          error={formState.errors.role_badge?.message}
          {...register("role_badge")}
        />
        <TextField
          label="Location"
          maxLength={60}
          placeholder="Makassar, ID"
          error={formState.errors.location?.message}
          {...register("location")}
        />
      </div>
      <Controller
        control={control}
        name="photo"
        render={({ field, fieldState }) => (
          <UploadField
            label="Photo"
            kind="profile_photo"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            onBusyChange={setUploading}
          />
        )}
      />
      <SaveRow saving={formState.isSubmitting} disabled={uploading} />
    </form>
  );
}

/** #about-me: About (textarea) → Save changes. */
export function AboutFields({ profile }: { profile: AdminProfile }) {
  const { form, submit } = useProfileForm(profile, ["about"]);
  const { register, formState } = form;
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <TextareaField
        label="About"
        rows={5}
        maxLength={1000}
        error={formState.errors.about?.message}
        {...register("about", { required: REQUIRED })}
      />
      <SaveRow saving={formState.isSubmitting} />
    </form>
  );
}

/**
 * #project: Section intro + (daftar project) + "Save changes". Daftar berada di luar <form>
 * — tombol Save terhubung lewat atribut `form` — agar submit panel (portal) tidak ikut
 * memicu form ini.
 */
export function ProjectIntroForm({ profile, children }: { profile: AdminProfile; children: ReactNode }) {
  const { form, submit } = useProfileForm(profile, ["project_intro"]);
  const { register, formState } = form;
  const id = useId();
  return (
    <>
      <form id={id} onSubmit={submit} noValidate>
        <TextField
          label="Section intro"
          maxLength={200}
          error={formState.errors.project_intro?.message}
          {...register("project_intro")}
        />
      </form>
      {children}
      <SaveRow form={id} saving={formState.isSubmitting} />
    </>
  );
}

/** #contact-me: Email + (daftar Social links) + "Save changes" (email). */
export function ContactForm({ profile, children }: { profile: AdminProfile; children: ReactNode }) {
  const { form, submit } = useProfileForm(profile, ["email"]);
  const { register, formState } = form;
  const id = useId();
  return (
    <>
      <form id={id} onSubmit={submit} noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          maxLength={254}
          error={formState.errors.email?.message}
          {...register("email", {
            required: REQUIRED,
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." },
          })}
        />
      </form>
      {children}
      <SaveRow form={id} saving={formState.isSubmitting} />
    </>
  );
}
