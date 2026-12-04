import type { ReactNode } from "react";
import { Card } from "@/components/Card";

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <h2 className="mb-4 text-3xl font-medium">{title}</h2>
      <div className="space-y-3 leading-relaxed">{children}</div>
    </Card>
  );
}
