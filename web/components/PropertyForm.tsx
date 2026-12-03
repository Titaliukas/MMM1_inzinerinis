"use client";

import { FeaturePicker } from "@/components/FeaturePicker";
import { PhotoDropzone } from "@/components/PhotoDropzone";
import type { Meta, PropertyInput } from "@/lib/api";
import { capitalize } from "@/lib/format";

export function PropertyForm({
  meta,
  input,
  photos,
  onChange,
  onPhotosChange,
}: {
  meta: Meta;
  input: PropertyInput;
  photos: File[];
  onChange: (input: PropertyInput) => void;
  onPhotosChange: (photos: File[]) => void;
}) {
  const set = (patch: Partial<PropertyInput>) =>
    onChange({ ...input, ...patch });

  const select = (label: string, key: "town" | "type", options: string[]) => (
    <label>
      <span className="label">{label}</span>
      <select
        className="field"
        value={input[key]}
        onChange={(event) => set({ [key]: event.target.value })}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {capitalize(option)}
          </option>
        ))}
      </select>
    </label>
  );

  const number = (
    label: string,
    key: "bedrooms" | "bathrooms" | "indoorSqm" | "outdoorSqm",
    props: { min: number; max?: number; step: number | "any" },
    hint?: string,
  ) => (
    <label>
      <span className="label">{label}</span>
      <input
        type="number"
        className="field"
        required={key !== "outdoorSqm"}
        placeholder={key === "outdoorSqm" ? "None" : undefined}
        value={input[key]}
        onChange={(event) => set({ [key]: event.target.value })}
        {...props}
      />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );

  const cap = (value: number) =>
    `The model caps values above ${Math.round(value)} m²`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {select("Town", "town", meta.towns)}
        {select("Type", "type", meta.types)}
        {number("Bedrooms", "bedrooms", { min: 0, max: 20, step: 1 })}
        {number("Bathrooms", "bathrooms", { min: 0, max: 20, step: 1 })}
        {number(
          "Indoor area, m²",
          "indoorSqm",
          { min: 20, step: "any" },
          cap(meta.bounds.indoor_sqm),
        )}
        {number(
          "Outdoor area, m²",
          "outdoorSqm",
          { min: 0, step: "any" },
          cap(meta.bounds.outdoor_sqm),
        )}
      </div>
      <FeaturePicker
        features={meta.features}
        selected={input.features}
        onChange={(features) => set({ features })}
      />
      <PhotoDropzone photos={photos} onChange={onPhotosChange} />
    </div>
  );
}
