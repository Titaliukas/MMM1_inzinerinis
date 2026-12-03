import { Card } from "@/components/Card";
import type { Meta } from "@/lib/api";
import { formatPrice } from "@/lib/format";

export function MetricsCard({ metrics }: { metrics: Meta["metrics"] }) {
  const { details, photos } = metrics;
  const rows = [
    ["R²", details.r2.toFixed(2), photos.r2.toFixed(2)],
    [
      "Mean % error",
      `${details.mape.toFixed(1)}%`,
      `${photos.mape.toFixed(1)}%`,
    ],
    ["Mean error", formatPrice(details.mae), formatPrice(photos.mae)],
  ];

  return (
    <Card>
      <h2 className="mb-1 font-medium">Model on the test set</h2>
      <p className="mb-3 text-xs text-muted">
        Random forest: {metrics.trees} trees, max depth {metrics.depth}, min
        leaf {metrics.min_leaf}.
      </p>
      <table className="w-full tabular-nums">
        <thead>
          <tr className="text-muted">
            <th className="pb-2 text-left font-normal">Metric</th>
            <th className="pb-2 text-right font-normal">Details only</th>
            <th className="pb-2 text-right font-normal">With photos</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, without, withPhotos]) => (
            <tr key={label}>
              <th className="py-1 text-left font-normal text-muted">{label}</th>
              <td className="text-right">{without}</td>
              <td className="text-right">{withPhotos}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
