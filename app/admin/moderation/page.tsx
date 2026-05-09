"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

type Row = {
  worker: {
    _id: string;
    accountId?: { fullName?: string; email?: string; status?: string };
  };
  warningCount: number;
  reports: Array<{ _id: string }>;
  reviews: Array<{ _id: string }>;
};

export default function AdminModerationPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/moderation/workers", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load moderation data");
      setRows(data.rows || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load moderation data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto space-y-6 px-4 py-8">
        <PageHeader
          eyebrow="Admin"
          title="Moderation"
          description="Workers review board. Open a worker to inspect all reviews, images, reports, and take action."
          action={
            <div className="flex gap-2 text-sm">
              <Link href="/admin/verifications" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Verifications</Link>
              <Link href="/admin/socio-economic" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Socio-Economic</Link>
              <Link href="/admin/support" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Contact Inbox</Link>
            </div>
          }
        />

        {error ? <div className="rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">Loading moderation workers...</CardContent>
          </Card>
        ) : rows.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">No workers found.</CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <Card key={row.worker._id}>
                <CardContent className="space-y-3 p-5">
                  <div>
                    <p className="text-lg font-semibold">{row.worker.accountId?.fullName || "Worker"}</p>
                    <p className="text-sm text-muted-foreground">{row.worker.accountId?.email || "No email"}</p>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>Warnings: {row.warningCount}/3</p>
                    <p>Rude/Unwanted reports: {row.reports.length}</p>
                    <p>Total reviews: {row.reviews.length}</p>
                    <p>Account status: {row.worker.accountId?.status || "active"}</p>
                  </div>
                  <Link
                    href={`/admin/moderation/${row.worker._id}`}
                    className="inline-flex rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary"
                  >
                    Open Worker Review
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
