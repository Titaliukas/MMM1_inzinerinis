type Scores = { r2: number; mape: number; mae: number };

export type Meta = {
  towns: string[];
  types: string[];
  features: string[];
  bounds: { indoor_sqm: number; outdoor_sqm: number };
  metrics: {
    details: Scores;
    photos: Scores;
    trees: number;
    depth: number;
    min_leaf: number;
  };
};

export type Prediction = {
  price: number;
  base_price: number;
  photo_correction_pct: number | null;
  clip_scores: Record<string, number> | null;
};

export type PropertyInput = {
  town: string;
  type: string;
  bedrooms: string;
  bathrooms: string;
  indoorSqm: string;
  outdoorSqm: string;
  features: string[];
};

async function readJson<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new Error(detail ?? `Request failed (${response.status}).`);
  }
  return body as T;
}

export async function fetchMeta(): Promise<Meta> {
  return readJson<Meta>(await fetch("/api/meta"));
}

export async function fetchPrediction(
  input: PropertyInput,
  photos: File[],
): Promise<Prediction> {
  const form = new FormData();
  form.append(
    "data",
    JSON.stringify({
      town: input.town,
      type: input.type,
      bedrooms: Number(input.bedrooms),
      bathrooms: Number(input.bathrooms),
      indoor_sqm: Number(input.indoorSqm),
      outdoor_sqm:
        input.outdoorSqm.trim() === "" ? null : Number(input.outdoorSqm),
      features: input.features,
    }),
  );
  for (const photo of photos) form.append("photos", photo);
  return readJson<Prediction>(
    await fetch("/api/predict", { method: "POST", body: form }),
  );
}
