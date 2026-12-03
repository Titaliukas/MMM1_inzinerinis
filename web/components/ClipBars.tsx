import { Card } from "@/components/Card";

const LABELS: Record<string, string> = {
  luxury: "Luxury",
  pool: "Pool",
  sea_view: "Sea view",
  new_build: "New build",
  spacious: "Spacious",
};

export function ClipBars({
  scores,
}: {
  scores: Record<string, number> | null;
}) {
  return (
    <Card>
      <h2 className="mb-1 font-medium">What CLIP sees in the photos</h2>
      <p className="mb-3 text-xs text-muted">
        Match with each description against its opposite. 50% is neutral.
      </p>
      {scores ? (
        <ul className="space-y-2">
          {Object.entries(scores).map(([key, value]) => (
            <li
              key={key}
              className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-2"
            >
              <span>{LABELS[key] ?? key}</span>
              <span className="h-2 overflow-hidden rounded-full bg-accent-soft">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${value * 100}%` }}
                />
              </span>
              <span className="text-right tabular-nums">
                {Math.round(value * 100)}%
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-muted">
          Add photos and estimate to see their scores.
        </p>
      )}
    </Card>
  );
}
