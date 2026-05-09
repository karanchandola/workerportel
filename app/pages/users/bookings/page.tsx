"use client";

import { useEffect, useMemo, useState } from "react";
import { IndianRupee } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { InfoPanel } from "@/components/InfoPanel";
import { StatsCard } from "@/components/StatsCard";
import { BookingFilters } from "@/components/bookings/BookingFilters";
import { BookingListCard } from "@/components/bookings/BookingListCard";
import { Card, CardContent } from "@/components/ui/card";

type BookingStatus = "requested" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined" | "disputed";

type Booking = {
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
const statusTabs: Array<{ label: string; value: "all" | BookingStatus }> = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "accepted" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatus, setActiveStatus] = useState<"all" | BookingStatus>("all");
  const [role, setRole] = useState<"user" | "worker" | "admin" | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const meRes = await fetch("/api/me", { cache: "no-store" });
        const meData = await meRes.json();
        const currentRole = (meData?.account?.role || null) as "user" | "worker" | "admin" | null;
        setRole(currentRole);
        const myAccountId = meData?.account?._id;

        const res = await fetch("/api/requests", { cache: "no-store" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error || "Failed to fetch bookings");
        }

        const mapped: Booking[] = (data.requests || []).map((request: {
          _id: string;
          requestCode?: string;
          issueTitle?: string;
          scheduledStart?: string;
          scheduledEnd?: string;
          customerAddressMasked?: string;
          quotedAmount?: number;
          finalAmount?: number;
          status?: BookingStatus;
          customerId?: { fullName?: string; phone?: string };
          workerId?: { accountId?: { fullName?: string; phone?: string } };
          categoryId?: { name?: string };
          customerAddressFull?: {
            line1?: string;
            city?: string;
            postalCode?: string;
            lat?: number;
            lng?: number;
          };
        }) => {
          const start = request.scheduledStart ? new Date(request.scheduledStart) : new Date();
          const end = request.scheduledEnd ? new Date(request.scheduledEnd) : null;

          const isMyRequestAsCustomer = String(request.customerId?._id || request.customerId) === String(myAccountId);

          const counterpartName =
            isMyRequestAsCustomer
              ? request.workerId?.accountId?.fullName || "Worker"
              : request.customerId?.fullName || "Customer";

          const counterpartPhone =
            isMyRequestAsCustomer
              ? request.workerId?.accountId?.phone || ""
              : request.customerId?.phone || "";

          return {
            requestId: request._id,
            id: request.requestCode || request._id,
            counterpartName,
            serviceName: request.categoryId?.name || request.issueTitle || "Service",
            bookingDate: start.toISOString(),
            timeSlot: end
              ? `${start.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - ${end.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
              : start.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
            address: request.customerAddressMasked || "Address hidden",
            amount: Number(request.finalAmount || request.quotedAmount || 0),
            status: request.status || "requested",
            counterpartPhone,
            mapAddress: !isMyRequestAsCustomer ? request.customerAddressFull : undefined,
          };
        }).filter((booking: Booking) => ["accepted", "in_progress", "completed", "cancelled", "declined"].includes(booking.status));

        setBookings(mapped);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to fetch bookings");
      } finally {
        setLoading(false);
      }
    };

    void fetchBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    let list = [...bookings];

    if (activeStatus !== "all") {
      list = list.filter((booking) => booking.status === activeStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(
        (booking) =>
          booking.counterpartName.toLowerCase().includes(query) ||
          booking.serviceName.toLowerCase().includes(query) ||
          booking.id.toLowerCase().includes(query)
      );
    }

    return list.sort(
      (a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
    );
  }, [bookings, activeStatus, searchQuery]);

  const summary = useMemo(() => {
    const upcoming = bookings.filter((booking) => ["accepted", "in_progress"].includes(booking.status)).length;
    const completed = bookings.filter((booking) => booking.status === "completed").length;
    const spent = bookings
      .filter((booking) => booking.status === "completed")
      .reduce((total, booking) => total + booking.amount, 0);

    return { upcoming, completed, spent };
  }, [bookings]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          eyebrow="Accepted Services"
          title="My Bookings"
          description={role === "worker" ? "Track accepted jobs assigned to you." : "Track and manage appointments that a worker has already accepted."}
        />

        <div className="mt-6">
          <InfoPanel
            items={[
              {
                label: "What this page shows",
                description: "Bookings are confirmed jobs. If a worker has not accepted yet, you will find that item under My Requests instead.",
              },
              {
                label: "Upcoming",
                description: "Accepted or in-progress visits that are scheduled next.",
              },
              {
                label: "Completed",
                description: "Finished jobs and what you spent on them.",
              },
            ]}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatsCard label="Upcoming" value={summary.upcoming} />
          <StatsCard label="Completed" value={summary.completed} />
          <StatsCard label="Total Spent" value={<span className="inline-flex items-center gap-1"><IndianRupee className="h-5 w-5" />{summary.spent}</span>} />
        </div>

        <BookingFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search by booking id, worker, or service"
          statusTabs={statusTabs}
          activeStatus={activeStatus}
          onStatusChange={setActiveStatus}
        />

        {loading ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">Loading bookings...</p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">Unable to load bookings</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            </CardContent>
          </Card>
        ) : filteredBookings.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">No bookings found</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different search term or status filter.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredBookings.map((booking) => (
              <BookingListCard
                key={booking.id}
                requestId={booking.requestId}
                id={booking.id}
                counterpartName={booking.counterpartName}
                serviceName={booking.serviceName}
                bookingDate={booking.bookingDate}
                timeSlot={booking.timeSlot}
                address={booking.address}
                amount={booking.amount}
                status={booking.status}
                counterpartPhone={booking.counterpartPhone}
                mapAddress={booking.mapAddress}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingsPage;