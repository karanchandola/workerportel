"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ToastProvider";

type CategoryRequest = any;
type WorkerRow = any;

export default function AdminVerificationsPage() {
  const [tab, setTab] = useState<"categories" | "workers">("categories");
  const [loading, setLoading] = useState(false);
  const [catRequests, setCatRequests] = useState<CategoryRequest[]>([]);
  const [workers, setWorkers] = useState<WorkerRow[]>([]);
  const [error, setError] = useState("");
  const [useDev, setUseDev] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState<{ type: "category" | "worker"; id: string; decision: "approve" | "reject" } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const toast = typeof window !== "undefined" ? useToast() : null;

  useEffect(() => {
    void load();
  }, [tab, useDev]);

  async function load() {
    setError("");
    setLoading(true);
    try {
      if (tab === "categories") {
        if (useDev) {
          setCatRequests([
            {
              _id: "dev-cat-1",
              workerProfileId: { _id: "w1", accountId: { fullName: "Dev Worker" } },
              requestedCategories: [{ name: "Electrician" }],
              currentCategories: [{ name: "Plumber" }],
              status: "pending",
              requestedByAccountId: { fullName: "Dev User" },
            },
          ]);
        } else {
          const res = await fetch("/api/admin/category-change-requests?status=pending");
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Failed to load");
          setCatRequests(data.requests || []);
        }
      } else {
        if (useDev) {
          setWorkers([
            { worker: { _id: "w1", accountId: { fullName: "Dev Worker" }, verificationStatus: "pending" }, documents: [] },
          ]);
        } else {
          const res = await fetch("/api/admin/worker-verifications?status=pending");
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Failed to load");
          setWorkers(data.rows || []);
        }
      }
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  async function decideCategory(requestId: string, decision: "approve" | "reject") {
    // open confirm dialog
    setConfirmPayload({ type: "category", id: requestId, decision });
    setConfirmOpen(true);
  }

  async function decideWorker(workerProfileId: string, decision: "approve" | "reject") {
    setConfirmPayload({ type: "worker", id: workerProfileId, decision });
    setConfirmOpen(true);
  }

  async function performDecision() {
    if (!confirmPayload) return;
    setActionLoading(true);
    setError("");
    try {
      if (confirmPayload.type === "category") {
        const res = await fetch(`/api/admin/category-change-requests/${confirmPayload.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision: confirmPayload.decision }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to act");
      } else {
        const res = await fetch(`/api/admin/worker-verifications/${confirmPayload.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision: confirmPayload.decision }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to act");
      }

      setConfirmOpen(false);
      setConfirmPayload(null);
      await load();
      pushToast("success", "Action complete", `Decision ${confirmPayload?.decision} applied`);
    } catch (err: any) {
      setError(err?.message || String(err));
      pushToast("error", "Action failed", err?.message || String(err));
    } finally {
      setActionLoading(false);
    }
  }

  function pushToast(type: "success" | "error", title: string, message?: string) {
    try {
      if (toast && typeof toast.push === "function") {
        toast.push({ type, title, message });
      }
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin — Verifications</h1>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useDev} onChange={(e) => setUseDev(e.target.checked)} /> Use dev data
            </label>
          </div>
        </div>

        <div className="mb-4 flex gap-2">
          <button onClick={() => setTab("categories")} className={`rounded px-3 py-1 ${tab === "categories" ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>
            Category Requests
          </button>
          <button onClick={() => setTab("workers")} className={`rounded px-3 py-1 ${tab === "workers" ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>
            Worker Verifications
          </button>
        </div>

        {error && <div className="mb-4 rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

        {loading ? (
          <p>Loading...</p>
        ) : tab === "categories" ? (
          <div className="space-y-4">
            {catRequests.length === 0 && <p className="text-sm text-muted-foreground">No pending category change requests.</p>}
            {catRequests.map((r: CategoryRequest) => (
              <div key={r._id} className="rounded border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{r.workerProfileId?.accountId?.fullName || r.workerProfileId?.accountId?.fullName || "Worker"}</p>
                    <p className="text-sm text-muted-foreground">Requested: {r.requestedCategories?.map((c: any) => c.name).join(", ")}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => void decideCategory(r._id, "approve")} disabled={actionLoading} className="rounded bg-emerald-600 px-3 py-1 text-sm text-white">Approve</button>
                    <button onClick={() => void decideCategory(r._id, "reject")} disabled={actionLoading} className="rounded border px-3 py-1 text-sm">Reject</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {workers.length === 0 && <p className="text-sm text-muted-foreground">No pending worker verifications.</p>}
            {workers.map((row: WorkerRow) => (
              <div key={row.worker._id} className="rounded border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{row.worker?.accountId?.fullName || "Worker"}</p>
                    <p className="text-sm text-muted-foreground">Status: {row.worker?.verificationStatus}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => void decideWorker(row.worker._id, "approve")} disabled={actionLoading} className="rounded bg-emerald-600 px-3 py-1 text-sm text-white">Approve</button>
                    <button onClick={() => void decideWorker(row.worker._id, "reject")} disabled={actionLoading} className="rounded border px-3 py-1 text-sm">Reject</button>
                  </div>
                </div>
                {row.documents && row.documents.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {row.documents.map((d: any) => (
                      <div key={d._id} className="rounded border p-2">
                        <p className="text-sm font-medium">{d.type}</p>
                        <a href={d.url} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground">View</a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {confirmOpen && (
          <>
            <script />
          </>
        )}
        {/* Confirm dialog component loaded client-side to avoid SSR issues */}
        {typeof window !== "undefined" && (
          // lazy render component to avoid SSR imports
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          require("@/components/ConfirmDialog").default({
            open: confirmOpen,
            title: confirmPayload ? `${confirmPayload.decision === "approve" ? "Approve" : "Reject"} confirmation` : undefined,
            message: confirmPayload ? `Are you sure you want to ${confirmPayload.decision} this ${confirmPayload.type === "category" ? "category change request" : "worker verification"}?` : undefined,
            confirmLabel: confirmPayload?.decision === "approve" ? "Approve" : "Reject",
            cancelLabel: "Cancel",
            onConfirm: performDecision,
            onCancel: () => { setConfirmOpen(false); setConfirmPayload(null); },
            loading: actionLoading,
          })
        )}
      </div>
    </div>
  );
}
