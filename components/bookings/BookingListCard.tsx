import Link from "next/link";
import { CalendarDays, Clock3, MapPin, Phone, MapPinned } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";

type BookingStatus = "requested" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined" | "disputed";

type BookingListCardProps = {
  requestId: string;
  id: string;
  counterpartName: string;
  serviceName: string;
  bookingDate: string;
  timeSlot: string;
  address: string;
  amount: number;
  status: BookingStatus;
  counterpartPhone: string;
  mapAddress?: {
    line1?: string;
    city?: string;
    postalCode?: string;
    lat?: number;
    lng?: number;
  };
};

export function BookingListCard({
  requestId,
  id,
  counterpartName,
  serviceName,
  bookingDate,
  timeSlot,
  address,
  amount,
  status,
  counterpartPhone,
  mapAddress,
}: BookingListCardProps) {
  const badgeStatus = status === "completed" ? "completed" : status === "cancelled" || status === "declined" ? "closed" : "upcoming";

  return (
    <Card className="overflow-hidden transition hover:shadow-md">
      <CardContent className="space-y-3 p-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Booking ID</p>
            <p className="text-sm font-bold text-foreground">{id}</p>
          </div>
          <StatusBadge status={badgeStatus} />
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-lg font-bold text-foreground">{serviceName}</p>
            <p className="text-sm text-muted-foreground">with {counterpartName}</p>
          </div>

          <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <p className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              {new Date(bookingDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="inline-flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              {timeSlot}
            </p>
            <p className="inline-flex items-center gap-2 sm:col-span-2">
              <MapPin className="h-4 w-4" />
              {address}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <p className="text-base font-bold text-foreground">₹{amount}</p>
            <div className="flex items-center gap-2">
              <Link href={`/services/${requestId}`} className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground transition hover:bg-secondary">
                Open
              </Link>
              {mapAddress && (
                <a
                  href={
                    mapAddress.lat && mapAddress.lng
                      ? `https://www.google.com/maps/dir/?api=1&destination=${mapAddress.lat},${mapAddress.lng}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${mapAddress.line1}, ${mapAddress.city}, ${mapAddress.postalCode}`)}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-500/20"
                >
                  <MapPinned className="h-4 w-4" />
                  Map
                </a>
              )}
              {counterpartPhone ? (
                <a
                  href={`tel:${counterpartPhone}`}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
                >
                  <Phone className="h-4 w-4" />
                  Call
                </a>
              ) : (
                <span className="text-xs text-muted-foreground">No phone available</span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
