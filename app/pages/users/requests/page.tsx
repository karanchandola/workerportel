"use client";

import { useEffect, useMemo, useState } from "react";
import RequestDetailModal from "@/components/RequestDetailModal";
import { PageHeader } from "@/components/PageHeader";
import { InfoPanel } from "@/components/InfoPanel";
import { StatsCard } from "@/components/StatsCard";
import { RequestFilters } from "@/components/requests/RequestFilters";
import { RequestListCard } from "@/components/requests/RequestListCard";
import { Card, CardContent } from "@/components/ui/card";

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
      const meRes = await fetch("/api/me", { cache: "no-store" });
      const meData = await meRes.json();
      const currentUserId = meData?.account?._id;

      const res = await fetch("/api/requests", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load requests");
      }
      setRequests((data.requests || []).filter((r: any) => String(r.customerId?._id || r.customerId) === String(currentUserId)) as ServiceRequest[]);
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          eyebrow="Service Requests"
          title="My Requests"
          description="Track service requests you sent to workers before they become bookings."
        />

        <div className="mt-6">
          <InfoPanel
            items={[
              {
                label: "What this page shows",
                description: "Requests are the jobs you sent to a worker. A request becomes a booking only after the worker accepts it.",
              },
              {
                label: "Pending",
                description: "Waiting for the worker to respond.",
              },
              {
                label: "Accepted",
                description: "The worker confirmed it and it should also appear under My Bookings.",
              },
            ]}
          />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <StatsCard label="Pending" value={summary.pending} />
          <StatsCard label="Accepted" value={summary.accepted} />
          <StatsCard label="Completed" value={summary.completed} />
        </div>

        <RequestFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search by request id, worker, or service"
          statusTabs={statusTabs}
          activeStatus={activeStatus}
          onStatusChange={setActiveStatus}
        />

        {loading ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">Loading requests...</p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">Unable to load requests</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            </CardContent>
          </Card>
        ) : filteredRequests.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="px-6 py-14 text-center">
            <p className="text-xl font-semibold text-foreground">No requests found</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different search term or status filter.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredRequests.map((request) => (
              <RequestListCard
                key={request._id}
                id={request._id}
                requestCode={request.requestCode}
                issueTitle={request.issueTitle}
                issueDescription={request.issueDescription}
                status={request.status}
                scheduledStart={request.scheduledStart}
                customerAddressMasked={request.customerAddressMasked}
                quotedAmount={request.quotedAmount}
                finalAmount={request.finalAmount}
                workerName={request.workerId?.accountId?.fullName}
                categoryName={request.categoryId?.name}
                onView={() => openDetail(request._id)}
                onCancel={request.status === "requested" || request.status === "accepted" ? () => void updateRequestStatus(request._id, "cancelled") : undefined}
              />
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