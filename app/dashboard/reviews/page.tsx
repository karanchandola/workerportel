"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

type ReviewRow = {
  _id: string;
  rating: number;
  comment?: string;
  targetType: string;
  createdAt?: string;
  fromAccountId?: { fullName?: string };
  toAccountId?: { fullName?: string };
};

export default function DashboardReviewsPage() {
  const [received, setReceived] = useState<ReviewRow[]>([]);
  const [given, setGiven] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/reviews", { cache: "no-store" });
        const data = await res.json();
        setReceived(data?.reviews?.received || []);
        setGiven(data?.reviews?.given || []);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-8">Loading reviews...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Reviews"
        description="See reviews you received and reviews you left after completed work."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-5">
          <h2 className="text-lg font-semibold">Received Reviews</h2>
          <div className="mt-4 space-y-3">
            {received.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews received yet.</p>
            ) : received.map((review) => (
              <div key={review._id} className="rounded-lg border border-border p-3 text-sm">
                <p className="font-medium">{review.fromAccountId?.fullName || "Customer"} rated you {review.rating}/5</p>
                <p className="text-muted-foreground">{review.comment || "No comment"}</p>
              </div>
            ))}
          </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
          <h2 className="text-lg font-semibold">Given Reviews</h2>
          <div className="mt-4 space-y-3">
            {given.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews given yet.</p>
            ) : given.map((review) => (
              <div key={review._id} className="rounded-lg border border-border p-3 text-sm">
                <p className="font-medium">You rated {review.toAccountId?.fullName || "a worker"} {review.rating}/5</p>
                <p className="text-muted-foreground">{review.comment || "No comment"}</p>
              </div>
            ))}
          </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}