import Link from "next/link";
import { CalendarDays, Clock3, IndianRupee, MapPin, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";

type RequestStatus = "requested" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined" | "disputed";

type RequestListItemProps = {
  id: string;
  requestCode: string;
  issueTitle: string;
  issueDescription: string;
  status: RequestStatus;
  scheduledStart: string;
  customerAddressMasked: string;
  quotedAmount?: number;
  finalAmount?: number;
  workerName?: string;
  categoryName?: string;
  onView: () => void;
  onCancel?: () => void;
};

export function RequestListCard({
  id,
  requestCode,
  issueTitle,
  issueDescription,
  status,
  scheduledStart,
  customerAddressMasked,
  quotedAmount,
  finalAmount,
  workerName,
  categoryName,
  onView,
  onCancel,
}: RequestListItemProps) {
  const badgeStatus = status === "completed" ? "completed" : status === "cancelled" || status === "declined" ? "closed" : "active";

  return (
    <Card className="overflow-hidden transition hover:shadow-md">
      <CardContent className="space-y-3 p-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Request ID</p>
            <p className="text-sm font-bold text-foreground">{requestCode}</p>
          </div>
          <StatusBadge status={badgeStatus} />
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-lg font-bold text-foreground">{issueTitle}</p>
            <p className="text-sm text-muted-foreground">with {workerName || "Worker"}</p>
          </div>

          <p className="text-sm text-muted-foreground">{issueDescription}</p>

          <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <p className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {new Date(scheduledStart).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              {new Date(scheduledStart).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <p className="inline-flex items-center gap-2 sm:col-span-2">
              <MapPin className="h-4 w-4" />
              {customerAddressMasked}
            </p>
            <p className="inline-flex items-center gap-2 sm:col-span-2">
              <MessageSquare className="h-4 w-4" />
              {categoryName || "Service"}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <p className="flex items-center gap-1 text-base font-bold text-foreground">
              <IndianRupee className="h-4 w-4" />
              {finalAmount || quotedAmount || 0}
            </p>
            <div className="flex gap-2">
              <Link href={`/services/${id}`} className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground transition hover:bg-secondary">
                Service Page
              </Link>
              <Button onClick={onView} variant="outline" size="sm">
                View
              </Button>
              {onCancel ? (
                <Button onClick={onCancel} variant="outline" size="sm">
                  Cancel
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
