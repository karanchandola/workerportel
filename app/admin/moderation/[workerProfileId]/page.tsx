"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

type Detail = {
  worker?: {
    _id: string;
    accountId?: { fullName?: string; email?: string; status?: string };
    categories?: Array<{ _id: string; name: string }>;
  };
  warningCount: number;
  reports: Array<{ _id: string; reasonType?: string; details?: string; createdAt?: string }>;
  reviews: Array<{ _id: string; rating: number; comment?: string; imageUrls?: string[]; createdAt?: string; fromAccountId?: { fullName?: string } }>;
  completedProof: Array<{ _id: string; requestCode?: string; completedAt?: string; completionProofImageUrls?: string[]; issueImageUrls?: string[] }>;
};

export default function AdminWorkerModerationDetailPage() {
  const params = useParams<{ workerProfileId: string }>();
  const workerProfileId = String(params?.workerProfileId || "");

  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptAction, setPromptAction] = useState<"warn" | "suspend" | null>(null);
  const [promptReason, setPromptReason] = useState("");

  async function load() {
    if (!workerProfileId) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/moderation/workers/${workerProfileId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load worker moderation details");
      setDetail(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load worker moderation details");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [workerProfileId]);

  function handleActionClick(action: "warn" | "suspend") {
    setPromptAction(action);
    setPromptReason("");
    setPromptOpen(true);
  }

  async function performAction() {
    if (!promptAction || !promptReason.trim()) return;
    
    setSaving(true);
    setPromptOpen(false);
    setError("");
    try {
      const res = await fetch(`/api/admin/moderation/workers/${workerProfileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: promptAction, reason: promptReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed moderation action");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed moderation action");
    } finally {
      setSaving(false);
    }
  }

  const workerName = useMemo(() => detail?.worker?.accountId?.fullName || "Worker", [detail]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto space-y-6 px-4 py-8">
        <PageHeader
          eyebrow="Admin"
          title={`Moderation - ${workerName}`}
          description="Full review evidence, reports, and completion photos for this worker."
          action={
            <div className="flex gap-2 text-sm">
              <Link href="/admin/moderation" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Back to Workers</Link>
              <Button variant="outline" disabled={saving} onClick={() => handleActionClick("warn")}>Send Warning</Button>
              <Button className="bg-rose-600 text-white hover:bg-rose-700" disabled={saving} onClick={() => handleActionClick("suspend")}>Suspend</Button>
            </div>
          }
        />

        {error ? <div className="rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <Card><CardContent className="p-5 text-sm text-muted-foreground">Loading worker details...</CardContent></Card>
        ) : !detail?.worker ? (
          <Card><CardContent className="p-5 text-sm text-muted-foreground">Worker not found.</CardContent></Card>
        ) : (
          <>
            <Card>
              <CardContent className="space-y-2 p-5 text-sm text-muted-foreground">
                <p className="text-base font-semibold text-foreground">{detail.worker.accountId?.fullName || "Worker"}</p>
                <p>{detail.worker.accountId?.email || "No email"}</p>
                <p>Warnings: {detail.warningCount}/3</p>
                <p>Account status: {detail.worker.accountId?.status || "active"}</p>
                <p>Categories: {(detail.worker.categories || []).map((c) => c.name).join(", ") || "N/A"}</p>
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-3">
              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">Reports (Rude/Unwanted)</p>
                  {detail.reports.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No reports.</p>
                  ) : (
                    detail.reports.map((report) => (
                      <div key={report._id} className="rounded border border-border p-2">
                        <p className="text-xs font-medium">{report.reasonType || "reason"}</p>
                        <p className="text-xs text-muted-foreground">{report.details || "No details"}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">All Reviews + Images</p>
                  {detail.reviews.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No reviews.</p>
                  ) : (
                    detail.reviews.map((review) => (
                      <div key={review._id} className="rounded border border-border p-2">
                        <p className="text-xs font-medium">{review.fromAccountId?.fullName || "Customer"} rated {review.rating}/5</p>
                        <p className="text-xs text-muted-foreground">{review.comment || "No comment"}</p>
                        {(review.imageUrls || []).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {(review.imageUrls || []).map((imageUrl, index) => (
                              <img key={`${review._id}-${index}`} src={imageUrl} alt="Review image" className="h-12 w-12 rounded border border-border object-cover" />
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">Completed Job Photos</p>
                  {detail.completedProof.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No completion records.</p>
                  ) : (
                    detail.completedProof.map((request) => (
                      <div key={request._id} className="rounded border border-border p-2">
                        <p className="text-xs font-medium">{request.requestCode || request._id}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(request.completionProofImageUrls || []).map((imageUrl, index) => (
                            <img key={`proof-${request._id}-${index}`} src={imageUrl} alt="Completion proof" className="h-12 w-12 rounded border border-border object-cover" />
                          ))}
                          {(request.issueImageUrls || []).map((imageUrl, index) => (
                            <img key={`issue-${request._id}-${index}`} src={imageUrl} alt="Issue image" className="h-12 w-12 rounded border border-border object-cover" />
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}

        <Dialog open={promptOpen} onOpenChange={setPromptOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{promptAction === "warn" ? "Send Warning" : "Suspend Account"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                Please provide a reason for {promptAction === "warn" ? "warning" : "suspending"} this worker. This will be recorded.
              </p>
              <textarea value={promptReason} onChange={(e) => setPromptReason(e.target.value)} placeholder="Enter reason..." className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" rows={4} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPromptOpen(false)}>Cancel</Button>
              <Button onClick={() => void performAction()} disabled={!promptReason.trim()}>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
