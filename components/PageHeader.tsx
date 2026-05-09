import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{eyebrow}</p>}
          <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          {description && <p className="mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">{description}</p>}
        </div>
        {action}
      </CardContent>
    </Card>
  );
}