import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusBadgeProps = {
  status: "active" | "completed" | "closed" | "upcoming";
};

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === "completed") {
    return <Badge variant="secondary" className="gap-1 bg-emerald-500/15 text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</Badge>;
  }

  if (status === "closed") {
    return <Badge variant="secondary" className="gap-1 bg-rose-500/15 text-rose-600"><XCircle className="h-3.5 w-3.5" /> Closed</Badge>;
  }

  return <Badge variant="secondary" className="gap-1 bg-blue-500/15 text-blue-600"><LoaderCircle className="h-3.5 w-3.5" /> {status === "upcoming" ? "Upcoming" : "Active"}</Badge>;
}