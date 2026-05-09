"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

type Summary = {
  accountsByRole: Array<{ _id: string; count: number }>;
  requestsByStatus: Array<{ _id: string; count: number }>;
  cityDistribution: Array<{ _id: string; jobs: number }>;
  monthlyGrowth: Array<{ _id: { year: number; month: number }; jobs: number }>;
  categoryDistribution: Array<{ categoryId: string; categoryName: string; workers: number }>;
};

export default function AdminSocioEconomicPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/socio-economic", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load socio-economic metrics");
        setSummary(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load socio-economic metrics");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-6">
        <PageHeader
          eyebrow="Admin"
          title="Socio-Economic Tracking"
          description="Monitor platform growth, request trends, and local job distribution."
          action={
            <div className="flex gap-2 text-sm">
              <Link href="/admin/verifications" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Verifications</Link>
              <Link href="/admin/moderation" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Moderation</Link>
              <Link href="/admin/support" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Contact Inbox</Link>
            </div>
          }
        />

        {error ? <div className="rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">Loading metrics...</CardContent>
          </Card>
        ) : !summary ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">No metrics available.</CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">Accounts by role</p>
                  {summary.accountsByRole.map((item) => (
                    <p key={item._id} className="text-sm text-muted-foreground">{item._id}: {item.count}</p>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">Requests by status</p>
                  {summary.requestsByStatus.map((item) => (
                    <p key={item._id} className="text-sm text-muted-foreground">{item._id}: {item.count}</p>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-2 p-5">
                  <p className="text-sm font-medium">Worker distribution by category</p>
                  {summary.categoryDistribution.slice(0, 8).map((item) => (
                    <p key={item.categoryId} className="text-sm text-muted-foreground">{item.categoryName}: {item.workers}</p>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-5">
                <p className="mb-2 text-sm font-medium">Local job distribution (cities)</p>
                <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {summary.cityDistribution.map((item) => (
                    <div key={item._id} className="rounded border border-border px-3 py-2 text-sm text-muted-foreground">
                      {item._id}: {item.jobs}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <p className="mb-2 text-sm font-medium">Monthly request growth (last 12 months)</p>
                <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {summary.monthlyGrowth.map((item) => (
                    <div key={`${item._id.year}-${item._id.month}`} className="rounded border border-border px-3 py-2 text-sm text-muted-foreground">
                      {item._id.month}/{item._id.year}: {item.jobs}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
