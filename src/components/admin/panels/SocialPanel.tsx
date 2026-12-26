"use client";

import { useForm, useWatch } from "react-hook-form";
import { api, keys, type SocialLink, type SocialLinkInput, type SocialPlatform } from "@/lib/api/admin-resources";
import { fieldErrorSetter, useAdminActions } from "../useAdminActions";
import { Checkbox } from "../ui/Checkbox";
import { SelectField, TextField } from "../ui/FormField";
import { Panel } from "../ui/Panel";
import { requiredHttpsUrl } from "../validation";

export const PLATFORMS: { value: SocialPlatform; label: string; example: string }[] = [
  { value: "github", label: "GitHub", example: "https://github.com/username" },
  { value: "linkedin", label: "LinkedIn", example: "https://linkedin.com/in/username" },
  { value: "instagram", label: "Instagram", example: "https://instagram.com/username" },
  { value: "facebook", label: "Facebook", example: "https://facebook.com/username" },
  { value: "discord", label: "Discord", example: "https://discord.gg/invite" },
  { value: "x", label: "X", example: "https://x.com/username" },
  { value: "other", label: "Other", example: "https://" },
];

type Values = { platform: SocialPlatform; url: string; label: string; is_published: boolean };
const FIELDS = ["platform", "url", "label", "is_published"] as const;

/** Panel Social link: Platform, URL (https), Label (opsional, default nama platform), ☐ Published. */
export function SocialPanel({ link, onClose }: { link: SocialLink | null; onClose: () => void }) {
  const { run } = useAdminActions();
  const { register, handleSubmit, setError, control, formState } = useForm<Values>({
    defaultValues: {
      platform: link?.platform ?? "github",
      url: link?.url ?? "",
      label: link?.label ?? "",
      is_published: link?.is_published ?? true,
    },
  });
  const platformValue = useWatch({ control, name: "platform" });
  const platform = PLATFORMS.find((p) => p.value === platformValue);
  const errors = formState.errors;

  const submit = handleSubmit(async (v) => {
    const full: SocialLinkInput = { platform: v.platform, url: v.url.trim(), label: v.label.trim() || null, is_published: v.is_published };
    let input: Partial<SocialLinkInput> = full;
    if (link) {
      input = {};
      if (full.platform !== link.platform) input.platform = full.platform;
      if (full.url !== link.url) input.url = full.url;
      if (full.label !== link.label) input.label = full.label;
      if (full.is_published !== link.is_published) input.is_published = full.is_published;
      if (Object.keys(input).length === 0) return onClose();
    }
    const result = await run(() => (link ? api.socialLinks.update(link.id, input) : api.socialLinks.create(full)), {
      invalidate: [keys.socialLinks],
      onFieldErrors: fieldErrorSetter(setError, FIELDS),
    });
    if (result.ok) onClose();
  });

  return (
    <Panel open title="Social link" onClose={onClose} onSubmit={submit} saving={formState.isSubmitting}>
      <SelectField label="Platform" data-autofocus error={errors.platform?.message} {...register("platform")}>
        {PLATFORMS.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </SelectField>
      <TextField
        label="URL"
        type="url"
        inputMode="url"
        maxLength={2048}
        placeholder={platform?.example}
        error={errors.url?.message}
        {...register("url", {
          validate: requiredHttpsUrl,
        })}
      />
      <TextField
        label="Label (optional)"
        maxLength={40}
        placeholder="Defaults to the platform name"
        error={errors.label?.message}
        {...register("label")}
      />
      <div className="-my-2">
        <Checkbox label="Published (show on portfolio)" {...register("is_published")} />
      </div>
    </Panel>
  );
}
