import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type InfoPanelProps = {
  items: Array<{
    label: string;
    description: string;
    icon?: ReactNode;
  }>;
};

export function InfoPanel({ items }: InfoPanelProps) {
  return (
    <Card>
      <CardContent className="grid gap-4 p-5 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center gap-2">
              {item.icon}
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{item.label}</p>
            </div>
            <p className="text-sm text-foreground">{item.description}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}