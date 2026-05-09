"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";


type CategoryRow = {
  _id: string;
  status: "pending" | "approved" | "rejected";
  workerProfileId?: {
    _id?: string;
    accountId?: { fullName?: string; email?: string };
  };
  requestedCategories?: Array<{ _id?: string; name?: string }>;
  currentCategories?: Array<{ _id?: string; name?: string }>;
};

type WorkerDocumentRow = {
  _id: string;
  docType?: string;
  fileUrl?: string;
  reviewStatus?: "pending" | "approved" | "rejected";
};

type WorkerVerificationRow = {
  worker: {
    _id: string;
    verificationStatus?: string;
    accountId?: { fullName?: string; email?: string };
  };
  documents: WorkerDocumentRow[];
};

function normalizeFileUrl(url: string) {
  const value = url.trim();
  if (!value) return "";

  // Keep already valid absolute URLs exactly as provided.
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(value)) {
    return value;
  }

  // Convert Windows file path into file:/// URL so the drive colon is preserved.
  if (/^[a-zA-Z]:[\\/]/.test(value)) {
    return `file:///${value.replace(/\\/g, "/")}`;
  }

  // Fallback to https for plain host names.
  return `https://${value}`;
}

export default function AdminVerificationsPage() {
  const [tab, setTab] = useState<"categories" | "workers">("categories");
  const [loading, setLoading] = useState(false);
  const [catRequests, setCatRequests] = useState<CategoryRow[]>([]);
  const [workers, setWorkers] = useState<WorkerVerificationRow[]>([]);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState<{ type: "category" | "worker"; id: string; decision: "approve" | "reject" } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    void load();
  }, [tab]);

  async function load() {
    setError("");
    setLoading(true);
    try {
      if (tab === "categories") {
        const res = await fetch("/api/admin/category-change-requests?status=pending", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load category requests");
        setCatRequests(data.requests || []);
      } else {
        const res = await fetch("/api/admin/worker-verifications?status=pending", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load worker verifications");
        setWorkers(data.rows || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  function askDecision(type: "category" | "worker", id: string, decision: "approve" | "reject") {
    setConfirmPayload({ type, id, decision });
    setConfirmOpen(true);
  }

  async function performDecision() {
    if (!confirmPayload) return;

    setActionLoading(true);
    setError("");
    try {
      const path =
        confirmPayload.type === "category"
          ? `/api/admin/category-change-requests/${confirmPayload.id}`
          : `/api/admin/worker-verifications/${confirmPayload.id}`;

      const res = await fetch(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: confirmPayload.decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to apply decision");

      toast.push({
        type: "success",
        title: "Decision saved",
        message: `${confirmPayload.decision === "approve" ? "Approved" : "Rejected"} successfully.`,
      });

      setConfirmOpen(false);
      setConfirmPayload(null);
      await load();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to apply decision";
      setError(message);
      toast.push({ type: "error", title: "Action failed", message });
    } finally {
      setActionLoading(false);
    }
  }

  const hasRows = useMemo(() => {
    return tab === "categories" ? catRequests.length > 0 : workers.length > 0;
  }, [tab, catRequests, workers]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          eyebrow="Admin"
          title="Verifications"
          description="Approve worker verification documents and category change requests."
          action={
            <div className="flex gap-2 text-sm">
              <Link href="/admin/moderation" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">
                Moderation
              </Link>
              <Link href="/admin/socio-economic" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">
                Socio-Economic
              </Link>
              <Link href="/admin/support" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">
                Contact Inbox
              </Link>
            </div>
          }
        />

        <div className="mt-6 flex gap-2">
          <button onClick={() => setTab("categories")} className={`rounded px-3 py-1 ${tab === "categories" ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>
            Category Requests
          </button>
          <button onClick={() => setTab("workers")} className={`rounded px-3 py-1 ${tab === "workers" ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>
            Worker Verifications
          </button>
        </div>

        {error ? <div className="mt-4 rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <Card className="mt-4">
            <CardContent className="p-5 text-sm text-muted-foreground">Loading...</CardContent>
          </Card>
        ) : !hasRows ? (
          <Card className="mt-4">
            <CardContent className="p-5 text-sm text-muted-foreground">
              {tab === "categories" ? "No pending category change requests." : "No pending worker verifications."}
            </CardContent>
          </Card>
        ) : tab === "categories" ? (
          <div className="mt-4 space-y-4">
            {catRequests.map((row) => (
              <Card key={row._id}>
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{row.workerProfileId?.accountId?.fullName || "Worker"}</p>
                      <p className="text-sm text-muted-foreground">
                        Current: {(row.currentCategories || []).map((c) => c.name).filter(Boolean).join(", ") || "N/A"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Requested: {(row.requestedCategories || []).map((c) => c.name).filter(Boolean).join(", ") || "N/A"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => askDecision("category", row._id, "approve")} disabled={actionLoading} className="rounded bg-emerald-600 px-3 py-1 text-sm text-white">
                        Approve
                      </button>
                      <button onClick={() => askDecision("category", row._id, "reject")} disabled={actionLoading} className="rounded border px-3 py-1 text-sm">
                        Reject
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {workers.map((row) => (
              <Card key={row.worker._id}>
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{row.worker.accountId?.fullName || "Worker"}</p>
                      <p className="text-sm text-muted-foreground">Status: {row.worker.verificationStatus || "pending"}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => askDecision("worker", row.worker._id, "approve")} disabled={actionLoading} className="rounded bg-emerald-600 px-3 py-1 text-sm text-white">
                        Approve
                      </button>
                      <button onClick={() => askDecision("worker", row.worker._id, "reject")} disabled={actionLoading} className="rounded border px-3 py-1 text-sm">
                        Reject
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2 md:grid-cols-2">
                    {(row.documents || []).map((document) => {
                      const targetUrl = normalizeFileUrl(document.fileUrl || "");
                      console.log("Document file URL:", document.fileUrl, "Normalized URL:", targetUrl); // Debug log for URL normalization
                      

                      return (
                        <div key={document._id} className="rounded border border-border p-3">
                          <p className="text-sm font-medium">{document.docType || "Document"}</p>
                          <p className="text-xs text-muted-foreground">Review: {document.reviewStatus || "pending"}</p>
                          {targetUrl ? (
                            <a href={targetUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-primary underline underline-offset-2">
                              View file
                            </a>
                          ) : (
                            <p className="mt-2 text-xs text-rose-600">Missing file URL</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title={confirmPayload ? `${confirmPayload.decision === "approve" ? "Approve" : "Reject"} confirmation` : "Confirm"}
          message={
            confirmPayload
              ? `Are you sure you want to ${confirmPayload.decision} this ${confirmPayload.type === "category" ? "category request" : "worker verification"}?`
              : ""
          }
          confirmLabel={confirmPayload?.decision === "approve" ? "Approve" : "Reject"}
          onConfirm={() => void performDecision()}
          onCancel={() => {
            setConfirmOpen(false);
            setConfirmPayload(null);
          }}
          loading={actionLoading}
        />
      </div>
    </div>
  );
}
