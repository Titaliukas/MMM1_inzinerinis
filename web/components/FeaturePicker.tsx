"use client";

import { useState } from "react";
import { capitalize } from "@/lib/format";

const COMMON = [
  "sea views",
  "close to town",
  "close to sea",
  "communal pool",
  "private pool",
  "private terrace",
  "lift",
  "fully fitted kitchen",
];

export function FeaturePicker({
  features,
  selected,
  onChange,
}: {
  features: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const common = COMMON.filter((feature) => features.includes(feature));
  const visible = needle
    ? features.filter((feature) => feature.includes(needle))
    : [...common, ...selected.filter((feature) => !common.includes(feature))];

  const toggle = (feature: string) =>
    onChange(
      selected.includes(feature)
        ? selected.filter((item) => item !== feature)
        : [...selected, feature],
    );

  return (
    <fieldset>
      <legend className="label">Features ({selected.length} selected)</legend>
      <input
        type="search"
        className="field mb-2"
        placeholder={`Search all ${features.length} features`}
        aria-label="Search features"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
        {visible.map((feature) => (
          <button
            key={feature}
            type="button"
            aria-pressed={selected.includes(feature)}
            onClick={() => toggle(feature)}
            className="chip"
          >
            {capitalize(feature)}
          </button>
        ))}
        {visible.length === 0 && (
          <p className="text-muted">No feature matches that search.</p>
        )}
      </div>
    </fieldset>
  );
}
