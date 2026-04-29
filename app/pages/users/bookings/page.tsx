"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  IndianRupee,
  MapPin,
  Phone,
  Search,
  CheckCircle2,
  XCircle,
  LoaderCircle,
} from "lucide-react";

type BookingStatus = "requested" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined" | "disputed";

type Booking = {
  id: string;
  workerName: string;
  serviceName: string;
  bookingDate: string;
  timeSlot: string;
  address: string;
  amount: number;
  status: BookingStatus;
  workerPhone: string;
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

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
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
          workerId?: { accountId?: { fullName?: string; phone?: string } };
          categoryId?: { name?: string };
        }) => {
          const start = request.scheduledStart ? new Date(request.scheduledStart) : new Date();
          const end = request.scheduledEnd ? new Date(request.scheduledEnd) : null;
          return {
            id: request.requestCode || request._id,
            workerName: request.workerId?.accountId?.fullName || "Worker",
            serviceName: request.categoryId?.name || request.issueTitle || "Service",
            bookingDate: start.toISOString(),
            timeSlot: end
              ? `${start.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - ${end.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
              : start.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
            address: request.customerAddressMasked || "Address hidden",
            amount: Number(request.finalAmount || request.quotedAmount || 0),
            status: request.status || "requested",
            workerPhone: request.workerId?.accountId?.phone || "",
          };
        });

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
          booking.workerName.toLowerCase().includes(query) ||
          booking.serviceName.toLowerCase().includes(query) ||
          booking.id.toLowerCase().includes(query)
      );
    }

    return list.sort(
      (a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
    );
  }, [bookings, activeStatus, searchQuery]);

  const summary = useMemo(() => {
    const upcoming = bookings.filter((booking) => ["accepted", "in_progress", "requested"].includes(booking.status)).length;
    const completed = bookings.filter((booking) => booking.status === "completed").length;
    const spent = bookings
      .filter((booking) => booking.status === "completed")
      .reduce((total, booking) => total + booking.amount, 0);

    return { upcoming, completed, spent };
  }, [bookings]);

  const getStatusBadge = (status: BookingStatus) => {
    if (status === "accepted" || status === "in_progress" || status === "requested") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-600">
          <LoaderCircle className="h-3.5 w-3.5" /> Upcoming
        </span>
      );
    }

    if (status === "completed") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" /> Completed
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-600">
        <XCircle className="h-3.5 w-3.5" /> Cancelled
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">My Bookings</h1>
            <p className="text-muted-foreground">Track and manage your service appointments</p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Upcoming</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{summary.upcoming}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{summary.completed}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="mt-2 flex items-center text-2xl font-bold text-foreground">
              <IndianRupee className="mr-1 h-5 w-5" />
              {summary.spent}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by booking id, worker, or service"
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveStatus(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeStatus === tab.value
                    ? "bg-accent text-accent-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-border bg-card px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-semibold text-foreground">Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-card px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-semibold text-foreground">Unable to load bookings</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-xl border border-border bg-card px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-semibold text-foreground">No bookings found</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different search term or status filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredBookings.map((booking) => (
              <div key={booking.id} className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Booking ID</p>
                    <p className="text-sm font-bold text-foreground">{booking.id}</p>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-bold text-foreground">{booking.serviceName}</p>
                    <p className="text-sm text-muted-foreground">with {booking.workerName}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                    <p className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {new Date(booking.bookingDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="inline-flex items-center gap-2">
                      <Clock3 className="h-4 w-4" />
                      {booking.timeSlot}
                    </p>
                    <p className="inline-flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-4 w-4" />
                      {booking.address}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <p className="text-base font-bold text-foreground">₹{booking.amount}</p>
                    <a
                      href={`tel:${booking.workerPhone}`}
                      className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
                    >
                      <Phone className="h-4 w-4" />
                      Call Worker
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingsPage;