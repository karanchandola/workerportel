"use client";

import { useEffect, useMemo, useState } from "react";
import RequestDetailModal from "@/components/RequestDetailModal";
import { CalendarDays, Clock3, IndianRupee, MapPin, MessageSquare, Search, CheckCircle2, XCircle, LoaderCircle } from "lucide-react";

type RequestStatus = "requested" | "accepted" | "in_progress" | "completed" | "cancelled" | "declined" | "disputed";

type ServiceRequest = {
  _id: string;
  requestCode: string;
  issueTitle: string;
  issueDescription: string;
  status: RequestStatus;
  scheduledStart: string;
  scheduledEnd?: string;
  customerAddressMasked: string;
  quotedAmount?: number;
  finalAmount?: number;
  workerId?: { accountId?: { fullName?: string; phone?: string } };
  categoryId?: { name?: string };
  createdAt?: string;
};

const statusTabs: Array<{ label: string; value: "all" | RequestStatus }> = [
  { label: "All", value: "all" },
  { label: "Pending", value: "requested" },
  { label: "Accepted", value: "accepted" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function RequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatus, setActiveStatus] = useState<"all" | RequestStatus>("all");
  const [msg, setMsg] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/requests", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load requests");
      }
      setRequests((data.requests || []) as ServiceRequest[]);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    let list = [...requests];

    if (activeStatus !== "all") {
      list = list.filter((request) => request.status === activeStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(
        (request) =>
          request.requestCode.toLowerCase().includes(query) ||
          request.issueTitle.toLowerCase().includes(query) ||
          request.workerId?.accountId?.fullName?.toLowerCase().includes(query) ||
          request.categoryId?.name?.toLowerCase().includes(query)
      );
    }

    return list.sort((a, b) => new Date(b.createdAt || b.scheduledStart).getTime() - new Date(a.createdAt || a.scheduledStart).getTime());
  }, [requests, activeStatus, searchQuery]);

  const summary = useMemo(() => {
    const pending = requests.filter((request) => request.status === "requested").length;
    const accepted = requests.filter((request) => request.status === "accepted" || request.status === "in_progress").length;
    const completed = requests.filter((request) => request.status === "completed").length;

    return { pending, accepted, completed };
  }, [requests]);

  const updateRequestStatus = async (requestId: string, status: RequestStatus) => {
    setMsg("");
    const res = await fetch(`/api/requests/${requestId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note: "Updated from customer requests page" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data?.error || "Failed to update request");
      return;
    }
    setMsg("Request updated successfully");
    await loadRequests();
  };

  const openDetail = (id: string) => {
    setSelectedRequestId(id);
    setModalOpen(true);
  };

  const onModalUpdated = async () => {
    await loadRequests();
  };

  const getBadge = (status: RequestStatus) => {
    if (status === "accepted" || status === "in_progress" || status === "requested") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-600">
          <LoaderCircle className="h-3.5 w-3.5" /> Active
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
        <XCircle className="h-3.5 w-3.5" /> Closed
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">My Requests</h1>
            <p className="text-muted-foreground">Track service requests and cancel when needed</p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{summary.pending}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Accepted</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{summary.accepted}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{summary.completed}</p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by request id, worker, or service"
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
            <p className="text-xl font-semibold text-foreground">Loading requests...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-card px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-semibold text-foreground">Unable to load requests</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-border bg-card px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-semibold text-foreground">No requests found</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different search term or status filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredRequests.map((request) => (
              <div key={request._id} className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md">
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Request ID</p>
                    <p className="text-sm font-bold text-foreground">{request.requestCode}</p>
                  </div>
                  {getBadge(request.status)}
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-lg font-bold text-foreground">{request.issueTitle}</p>
                    <p className="text-sm text-muted-foreground">with {request.workerId?.accountId?.fullName || "Worker"}</p>
                  </div>

                  <p className="text-sm text-muted-foreground">{request.issueDescription}</p>

                  <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                    <p className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {new Date(request.scheduledStart).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="inline-flex items-center gap-2">
                      <Clock3 className="h-4 w-4" />
                      {new Date(request.scheduledStart).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="inline-flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-4 w-4" />
                      {request.customerAddressMasked}
                    </p>
                    <p className="inline-flex items-center gap-2 sm:col-span-2">
                      <MessageSquare className="h-4 w-4" />
                      {request.categoryId?.name || "Service"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <p className="text-base font-bold text-foreground flex items-center gap-1">
                      <IndianRupee className="h-4 w-4" />
                      {request.finalAmount || request.quotedAmount || 0}
                    </p>
                    <div className="flex gap-2">
                      <button onClick={() => openDetail(request._id)} className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-secondary">
                        View
                      </button>
                      {(request.status === "requested" || request.status === "accepted") && (
                        <button
                          onClick={() => void updateRequestStatus(request._id, "cancelled")}
                          className="rounded-md border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <RequestDetailModal
          requestId={selectedRequestId}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onUpdated={onModalUpdated}
        />

        {msg && <p className="mt-4 text-sm text-primary">{msg}</p>}
      </div>
    </div>
  );
}