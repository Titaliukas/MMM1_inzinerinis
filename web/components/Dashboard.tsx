"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Card } from "@/components/Card";
import { ClipBars } from "@/components/ClipBars";
import { MetricsCard } from "@/components/MetricsCard";
import { PropertyForm } from "@/components/PropertyForm";
import { ResultCards } from "@/components/ResultCards";
import {
  fetchMeta,
  fetchPrediction,
  type Meta,
  type Prediction,
  type PropertyInput,
} from "@/lib/api";
import { capitalize } from "@/lib/format";

const EXAMPLE: PropertyInput = {
  town: "Estepona",
  type: "apartment",
  bedrooms: "3",
  bathrooms: "2",
  indoorSqm: "120",
  outdoorSqm: "",
  features: [
    "close to town",
    "communal pool",
    "sea views",
    "lift",
    "fully fitted kitchen",
  ],
};

const message = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export function Dashboard() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [input, setInput] = useState(EXAMPLE);
  const [photos, setPhotos] = useState<File[]>([]);
  const [result, setResult] = useState<Prediction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(true);

  const loadMeta = useCallback(
    () =>
      fetchMeta().then(
        (data) => {
          setMeta(data);
          setError(null);
        },
        (reason) => setError(message(reason)),
      ),
    [],
  );

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  // A shown estimate must always belong to the inputs on screen.
  const changeInput = (next: PropertyInput) => {
    setInput(next);
    setResult(null);
  };
  const changePhotos = (next: File[]) => {
    setPhotos(next);
    setResult(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await fetchPrediction(input, photos));
      setEditing(false);
    } catch (reason) {
      setError(message(reason));
    } finally {
      setBusy(false);
    }
  };

  if (!meta) {
    return (
      <Card>
        {error ? (
          <div role="alert" className="space-y-3">
            <p className="text-bad">{error}</p>
            <button type="button" className="button" onClick={loadMeta}>
              Try again
            </button>
          </div>
        ) : (
          <p className="text-muted">Loading the model…</p>
        )}
      </Card>
    );
  }

  const summary = [
    capitalize(input.town),
    capitalize(input.type),
    `${input.bedrooms || "?"} bed`,
    `${input.bathrooms || "?"} bath`,
    `${input.indoorSqm || "?"} m² indoor`,
    input.outdoorSqm ? `${input.outdoorSqm} m² outdoor` : "no outdoor area",
    `${input.features.length} ${input.features.length === 1 ? "feature" : "features"}`,
    `${photos.length} ${photos.length === 1 ? "photo" : "photos"}`,
  ].join(" · ");

  return (
    <div className="space-y-3">
      <form onSubmit={submit}>
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-0 flex-1 basis-64">{summary}</p>
            <button
              type="button"
              className="button"
              aria-expanded={editing}
              onClick={() => setEditing(!editing)}
            >
              {editing ? "Hide details" : "Edit"}
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={busy}
              // Open the form first so the browser can point at an invalid field.
              onClick={(event) => {
                if (!event.currentTarget.form?.checkValidity())
                  setEditing(true);
              }}
            >
              {busy ? "Estimating…" : "Estimate price"}
            </button>
          </div>
          <fieldset
            disabled={busy}
            className={editing ? "mt-4 border-t border-line pt-4" : "hidden"}
          >
            <PropertyForm
              meta={meta}
              input={input}
              photos={photos}
              onChange={changeInput}
              onPhotosChange={changePhotos}
            />
          </fieldset>
          {busy && photos.length > 0 && (
            <p role="status" className="mt-3 text-muted">
              Analysing photos. The first run downloads the CLIP model (about
              600 MB).
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-bad">
              {error}
            </p>
          )}
        </Card>
      </form>
      <ResultCards result={result} />
      <div className="grid gap-3 md:grid-cols-2">
        <ClipBars scores={result?.clip_scores ?? null} />
        <MetricsCard metrics={meta.metrics} />
      </div>
    </div>
  );
}
