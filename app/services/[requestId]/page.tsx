"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, MapPin, ShieldCheck, Star, XCircle } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";

type Viewer = {
  role: "user" | "worker" | "admin";
  accountId: string;
  isCustomer: boolean;
  isWorker: boolean;
};

type ServiceRequest = {
  _id: string;
  requestCode: string;
  issueTitle: string;
  issueDescription: string;
  issueImageUrls?: string[];
  status: string;
  scheduledStart: string;
  scheduledEnd?: string;
  customerAddressMasked: string;
  customerAddressFull?: {
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    lat?: number;
    lng?: number;
  };
  quotedAmount?: number;
  finalAmount?: number;
  completionPin?: string;
  completionProofImageUrls?: string[];
  createdAt?: string;
  acceptedAt?: string;
  completedAt?: string;
  customerId?: { _id?: string; fullName?: string; phone?: string; email?: string };
  workerId?: { accountId?: { _id?: string; fullName?: string; phone?: string; email?: string } };
  categoryId?: { name?: string };
};

type LogEntry = {
  _id: string;
  toStatus: string;
  note?: string;
  createdAt?: string;
};

type Review = {
  _id: string;
  fromAccountId?: { _id?: string; fullName?: string };
  toAccountId?: { _id?: string; fullName?: string };
  rating: number;
  comment?: string;
  imageUrls?: string[];
  createdAt?: string;
};

export default function ServiceDetailPage({ params }: { params: Promise<{ requestId: string }> }) {
  const [requestId, setRequestId] = useState("");
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [completionPinInput, setCompletionPinInput] = useState("");
  const [proofImages, setProofImages] = useState<string[]>([]);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  useEffect(() => {
    const resolve = async () => {
      const resolved = await params;
      setRequestId(resolved.requestId);
    };
    void resolve();
  }, [params]);

  const loadDetail = async () => {
    if (!requestId) return;
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`/api/requests/${requestId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data?.error || "Failed to load service");
        return;
      }
      setRequest(data.request || null);
      setLogs(data.logs || []);
      setReviews(data.reviews || []);
      setViewer(data.viewer || null);
    } catch {
      setMsg("Failed to load service");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDetail();
  }, [requestId]);

  const existingMyReview = useMemo(() => {
    if (!viewer) return null;
    return reviews.find((review) => String(review.fromAccountId?._id || "") === viewer.accountId) || null;
  }, [reviews, viewer]);

  const normalizeImages = (input: string) =>
    input
      .split(/\r?\n|,/) 
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
      .slice(0, 8);

  const updateStatus = async (status: string, extra?: Record<string, unknown>) => {
    if (!request) return;
    setMsg("");
    const res = await fetch(`/api/requests/${request._id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(extra || {}) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data?.error || "Failed to update status");
      return;
    }
    setMsg("Service updated successfully");
    await loadDetail();
  };

  const submitReview = async () => {
    if (!request || !viewer) return;

    const toAccountId =
      viewer.isCustomer
        ? String(request.workerId?.accountId?._id || "")
        : String(request.customerId?._id || "");

    const targetType = viewer.isCustomer ? "worker" : "customer";

    if (!toAccountId) {
      setMsg("Unable to detect review target account");
      return;
    }

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: request._id,
        toAccountId,
        targetType,
        rating,
        comment: reviewComment,
        imageUrls: reviewImages,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setMsg(data?.error || "Failed to submit review");
      return;
    }

    setMsg("Review submitted");
    setReviewComment("");
    setReviewImages([]);
    await loadDetail();
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-8">Loading service...</div>;
  }

  if (!request) {
    return <div className="mx-auto max-w-5xl px-4 py-8">Service not found.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">
          <Link href="/pages/users/requests" className="hover:underline">My Requests</Link> / Service {request.requestCode}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">{request.issueTitle}</h1>
            <p className="text-muted-foreground">{request.issueDescription}</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium capitalize">{request.status.replace("_", " ")}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Service Details</h2>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><Clock3 className="h-4 w-4" /> Ordered: {new Date(request.createdAt || request.scheduledStart).toLocaleString()}</p>
            <p className="flex items-center gap-2"><Clock3 className="h-4 w-4" /> Scheduled: {new Date(request.scheduledStart).toLocaleString()}</p>
            {request.completedAt && <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Completed: {new Date(request.completedAt).toLocaleString()}</p>}
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {request.customerAddressMasked}</p>
            {request.customerAddressFull && (
              <div className="space-y-2">
                <p className="text-foreground">Exact address: {request.customerAddressFull.line1}, {request.customerAddressFull.city}, {request.customerAddressFull.state} {request.customerAddressFull.postalCode}</p>
                <div className="pt-1">
                  <a
                    href={
                      request.customerAddressFull.lat && request.customerAddressFull.lng
                        ? `https://www.google.com/maps/dir/?api=1&destination=${request.customerAddressFull.lat},${request.customerAddressFull.lng}`
                        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${request.customerAddressFull.line1}, ${request.customerAddressFull.city}, ${request.customerAddressFull.postalCode}`)}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    <MapPin className="h-4 w-4" />
                    Get Directions (Google Maps)
                  </a>
                </div>
              </div>
            )}
            <p className="text-foreground">Category: {request.categoryId?.name || "Service"}</p>
          </div>
        </div>

        {viewer?.isCustomer && (
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">Security Handshake</h2>
            <p className="mt-2 text-sm text-muted-foreground">PIN is generated after worker acceptance and used by worker to verify completion.</p>
            <div className="mt-4 rounded-lg border border-dashed border-border p-4">
              <p className="text-xs text-muted-foreground">Service PIN</p>
              <p className="text-3xl font-bold tracking-wider">{request.completionPin || "------"}</p>
              <p className="mt-2 text-xs text-muted-foreground">Share this with worker only when work is done.</p>
            </div>
          </div>
        )}
      </div>

      {request.issueImageUrls && request.issueImageUrls.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Issue Images</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {request.issueImageUrls.map((url, index) => (
              <img key={`${url}-${index}`} src={url} alt="Issue" onClick={() => setFullScreenImage(url)} className="h-32 w-32 cursor-pointer object-cover rounded-lg border border-border transition-opacity hover:opacity-80" />
            ))}
          </div>
        </div>
      )}

      {viewer?.isWorker && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Worker Actions</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {request.status === "requested" && (
              <>
                <Button onClick={() => void updateStatus("accepted")} className="bg-emerald-600 hover:bg-emerald-700 text-white">Accept</Button>
                <Button onClick={() => void updateStatus("declined")} variant="outline">Decline</Button>
              </>
            )}
            {request.status === "accepted" && (
              <Button onClick={() => void updateStatus("in_progress")} variant="secondary">Arrived / On the way</Button>
            )}
          </div>

          {(request.status === "accepted" || request.status === "in_progress") && (
            <div className="mt-4 space-y-3 rounded-lg border border-border p-4 bg-muted/20">
              <p className="text-sm font-medium">Complete Job (PIN required)</p>
              <input
                value={completionPinInput}
                onChange={(event) => setCompletionPinInput(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter 6-digit PIN"
                className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono tracking-widest"
              />
              <div className="space-y-2">
                <span className="text-xs text-muted-foreground">Completion proof images (Optional)</span>
                <ImageUpload urls={proofImages} onChange={setProofImages} maxFiles={4} />
              </div>
              <Button
                onClick={() => void updateStatus("completed", { completionPin: completionPinInput, completionProofImageUrls: proofImages })}
                className="w-full"
              >
                Mark Completed
              </Button>
            </div>
          )}
        </div>
      )}

      {request.completionProofImageUrls && request.completionProofImageUrls.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Worker Completion Proof</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {request.completionProofImageUrls.map((url, index) => (
              <img key={`${url}-${index}`} src={url} alt="Completion proof" onClick={() => setFullScreenImage(url)} className="h-32 w-32 cursor-pointer object-cover rounded-lg border border-border transition-opacity hover:opacity-80" />
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Status Timeline</h2>
        <div className="mt-3 space-y-3">
          {logs.map((log) => (
            <div key={log._id} className="rounded-md border border-border p-3">
              <p className="font-medium capitalize">{log.toStatus.replace("_", " ")}</p>
              <p className="text-xs text-muted-foreground">{log.note}</p>
              <p className="text-xs text-muted-foreground">{new Date(log.createdAt || "").toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      {request.status === "completed" && viewer?.isCustomer && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">Reviews</h2>

          {existingMyReview ? (
            <p className="mt-2 text-sm text-muted-foreground">You already submitted a review for this service.</p>
          ) : viewer && viewer.role !== "admin" ? (
            <div className="mt-3 space-y-3 rounded-lg border border-border p-4">
              <p className="text-sm font-medium">Add your review</p>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(event) => setRating(Math.max(1, Math.min(5, Number(event.target.value) || 1)))}
                  className="w-20 rounded-md border border-border bg-background px-2 py-1"
                />
                <span className="text-sm text-muted-foreground">/ 5</span>
              </div>
              <textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                rows={3}
                placeholder="Write your review"
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
              <div className="space-y-2">
                <span className="text-xs text-muted-foreground">Attach images (Optional)</span>
                <ImageUpload urls={reviewImages} onChange={setReviewImages} maxFiles={4} />
              </div>
              <Button onClick={() => void submitReview()} className="w-full mt-2">Submit Review</Button>
            </div>
          ) : null}

          <div className="mt-4 space-y-3">
            {reviews.map((review) => (
              <div key={review._id} className="rounded-md border border-border p-3">
                <p className="font-medium">{review.fromAccountId?.fullName || "User"} rated {review.rating}/5</p>
                <p className="text-sm text-muted-foreground">{review.comment || "No comment"}</p>
                {review.imageUrls && review.imageUrls.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {review.imageUrls.map((url, index) => (
                      <img key={`${url}-${index}`} src={url} alt="Review attachment" onClick={() => setFullScreenImage(url)} className="h-20 w-20 cursor-pointer object-cover rounded-lg border border-border transition-opacity hover:opacity-80" />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {msg && <p className="text-sm text-primary">{msg}</p>}

      {fullScreenImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setFullScreenImage(null)}
        >
          <div className="relative max-h-full max-w-full">
            <button
              className="absolute -right-3 -top-3 rounded-full bg-background p-1 text-foreground shadow-md hover:bg-secondary"
              onClick={(e) => { e.stopPropagation(); setFullScreenImage(null); }}
            >
              <XCircle className="h-6 w-6" />
            </button>
            <img
              src={fullScreenImage}
              alt="Full size"
              className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}