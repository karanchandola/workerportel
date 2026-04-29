"use client";

import { useEffect, useState } from "react";
import { useToast } from "../components/ToastProvider";
import { CalendarDays, Clock3, MapPin, MessageSquare, XCircle } from "lucide-react";

type LogEntry = {
  _id: string;
  fromStatus?: string;
  toStatus: string;
  note?: string;
  changedBy?: string;
  createdAt?: string;
};

type RequestDetail = {
  _id: string;
  requestCode: string;
  issueTitle: string;
  issueDescription: string;
  status: string;
  scheduledStart: string;
  scheduledEnd?: string;
  customerAddressFull?: any;
  customerAddressMasked?: string;
  quotedAmount?: number;
  finalAmount?: number;
  workerId?: { accountId?: { fullName?: string; phone?: string } };
  categoryId?: { name?: string };
  createdAt?: string;
};

export default function RequestDetailModal({
  requestId,
  open,
  onClose,
  onUpdated,
}: {
  requestId?: string;
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!open || !requestId) return;
    void fetchDetail();
  }, [open, requestId]);

  async function fetchDetail() {
    try {
      setLoading(true);
      setMsg("");
      const res = await fetch(`/api/requests/${requestId}`);
      const data = await res.json();
      if (!res.ok) {
        setMsg(data?.error || "Failed to load request");
        return;
      }
      setRequest(data.request || null);
      setLogs(data.logs || []);
    } catch (err) {
      setMsg("Failed to load request");
    } finally {
      setLoading(false);
    }
  }

  async function cancelRequest() {
    if (!request) return;
    setMsg("");
    try {
      const res = await fetch(`/api/requests/${request._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled", reason: "Cancelled by customer via UI" }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data?.error || "Failed to cancel";
        setMsg(errMsg);
        try { useToast().push({ type: 'error', title: 'Cancel Failed', message: errMsg }); } catch {}
        return;
      }
      setMsg("Request cancelled");
      try { useToast().push({ type: 'success', title: 'Request Cancelled', message: 'Your request was cancelled' }); } catch {}
      onUpdated && onUpdated();
      onClose();
    } catch (err) {
      setMsg("Failed to cancel");
      try { useToast().push({ type: 'error', title: 'Cancel Failed', message: 'Network error' }); } catch {}
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="mx-4 max-w-2xl rounded-lg bg-card p-6 shadow-lg">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold">{request?.issueTitle || "Request details"}</h3>
            <p className="text-sm text-muted-foreground">{request?.requestCode}</p>
          </div>
          <button onClick={onClose} title="Close" className="rounded p-1 hover:bg-secondary">
            <XCircle className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : msg ? (
          <p className="text-sm text-rose-600">{msg}</p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{request?.issueDescription}</p>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                {request && new Date(request.scheduledStart).toLocaleDateString()}
              </p>
              <p className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {request && new Date(request.scheduledStart).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p className="inline-flex items-center gap-2 sm:col-span-2">
                <MapPin className="h-4 w-4" />
                {request?.customerAddressMasked}
              </p>
              <p className="inline-flex items-center gap-2 sm:col-span-2">
                <MessageSquare className="h-4 w-4" />
                {request?.categoryId?.name || "Service"}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-medium">Status timeline</h4>
              <div className="space-y-2">
                {logs.length === 0 && <p className="text-sm text-muted-foreground">No events yet.</p>}
                {logs.map((log) => (
                  <div key={log._id} className="flex items-start gap-3">
                    <div className="h-2 w-2 rounded-full bg-accent mt-1" />
                    <div>
                      <p className="text-sm font-medium">{log.toStatus}</p>
                      <p className="text-xs text-muted-foreground">{log.note}</p>
                      <p className="text-xs text-muted-foreground">{new Date(log.createdAt || "").toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              {(request?.status === "requested" || request?.status === "accepted") && (
                <button onClick={() => void cancelRequest()} className="rounded-md border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary">
                  Cancel Request
                </button>
              )}
              <button onClick={onClose} className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
