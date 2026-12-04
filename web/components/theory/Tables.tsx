import type { Scores } from "@/lib/theoryData";

const whole = new Intl.NumberFormat("lt-LT", { maximumFractionDigits: 0 });

export const decimal = (value: number, digits = 2) =>
  value.toLocaleString("lt-LT", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export function ScoreTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (Scores & { cells: (string | number)[]; best?: boolean })[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <caption className="mb-1 text-left text-base text-muted">
          {caption}
        </caption>
        <thead>
          <tr>
            {[...columns, "RMSE, €", "MAE, €", "MAPE, %", "R²"].map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.cells.join()} data-best={row.best || undefined}>
              <th scope="row">{row.cells[0]}</th>
              {row.cells.slice(1).map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
              <td>{whole.format(row.rmse)}</td>
              <td>{whole.format(row.mae)}</td>
              <td>{decimal(row.mape)}</td>
              <td>{decimal(row.r2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Bars({
  title,
  items,
  max,
  format,
}: {
  title: string;
  items: { label: string; value: number }[];
  max: number;
  format: (value: number) => string;
}) {
  return (
    <figure>
      <figcaption className="mb-2 font-medium">{title}</figcaption>
      <ul className="space-y-2">
        {items.map(({ label, value }) => (
          <li
            key={label}
            className="grid grid-cols-[11em_1fr_4em] items-center gap-2"
          >
            <span>{label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-accent-soft">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${(value / max) * 100}%` }}
              />
            </span>
            <span className="text-right tabular-nums">{format(value)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
