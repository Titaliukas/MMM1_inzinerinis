import { Card } from "@/components/Card";
import type { Prediction } from "@/lib/api";
import { formatPercent, formatPrice } from "@/lib/format";

export function ResultCards({ result }: { result: Prediction | null }) {
  const correction = result?.photo_correction_pct ?? null;
  const tone =
    correction === null ? "" : correction >= 0 ? "text-good" : "text-bad";

  return (
    <div className="grid gap-3 sm:grid-cols-3" aria-live="polite">
      <Card>
        <p className="text-muted">Forest only</p>
        <p className="figure">
          {result ? formatPrice(result.base_price) : "—"}
        </p>
        <p className="text-xs text-muted">From the property details</p>
      </Card>
      <Card>
        <p className="text-muted">Photo correction</p>
        <p className={`figure ${tone}`}>
          {correction === null ? "—" : formatPercent(correction)}
        </p>
        <p className="text-xs text-muted">
          {result && correction === null
            ? "No photos uploaded"
            : "CLIP scores with ridge regression"}
        </p>
      </Card>
      <Card className="border-2 !border-accent">
        <p className="text-muted">Final estimate</p>
        <p className="figure">{result ? formatPrice(result.price) : "—"}</p>
        <p className="text-xs text-muted">Costa del Sol asking price</p>
      </Card>
    </div>
  );
}
