"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Ticket = {
  _id: string;
  subject: string;
  description: string;
  priority: string;
  status: "open" | "in_review" | "resolved" | "closed";
  createdAt?: string;
  createdBy?: { fullName?: string; email?: string; role?: string };
  assignedAdminId?: { fullName?: string; email?: string };
  messages?: Array<{
    _id: string;
    senderType: "user" | "admin";
    message: string;
    createdAt?: string;
  }>;
};

const STATUSES: Array<Ticket["status"]> = ["open", "in_review", "resolved", "closed"];

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/support-tickets", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load support inbox");
      setTickets(data.tickets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load support inbox");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function setStatus(ticketId: string, status: Ticket["status"]) {
    setPendingTicketId(ticketId);
    setError("");
    try {
      const res = await fetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update ticket status");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket status");
    } finally {
      setPendingTicketId(null);
    }
  }

  async function sendReply(ticketId: string) {
    const replyMessage = String(replyDrafts[ticketId] || "").trim();
    if (!replyMessage) return;

    setPendingTicketId(ticketId);
    setError("");
    try {
      const res = await fetch(`/api/admin/support-tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to send reply");
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setPendingTicketId(null);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-6">
        <PageHeader
          eyebrow="Admin"
          title="Contact Inbox"
          description="Review and manage support/contact messages sent by users."
          action={
            <div className="flex gap-2 text-sm">
              <Link href="/admin/verifications" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Verifications</Link>
              <Link href="/admin/moderation" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Moderation</Link>
              <Link href="/admin/socio-economic" className="rounded-lg border border-border px-3 py-2 hover:bg-secondary">Socio-Economic</Link>
            </div>
          }
        />

        {error ? <div className="rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">Loading support inbox...</CardContent>
          </Card>
        ) : tickets.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">No support/contact tickets yet.</CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <Card key={ticket._id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold">{ticket.subject}</p>
                      <p className="text-sm text-muted-foreground">
                        From {ticket.createdBy?.fullName || "Unknown"} ({ticket.createdBy?.email || "No email"})
                      </p>
                      <p className="text-xs text-muted-foreground">Priority: {ticket.priority} | Status: {ticket.status}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((status) => (
                        <Button
                          key={status}
                          variant={status === ticket.status ? "default" : "outline"}
                          disabled={pendingTicketId === ticket._id}
                          onClick={() => void setStatus(ticket._id, status)}
                        >
                          {status}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded border border-border bg-background p-3 text-sm text-foreground">
                    {ticket.description}
                  </div>

                  <div className="space-y-2 rounded border border-border bg-background p-3">
                    <p className="text-xs font-medium text-muted-foreground">Conversation</p>
                    {(ticket.messages || []).length === 0 ? (
                      <p className="text-sm text-muted-foreground">No messages yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {(ticket.messages || []).map((message) => (
                          <div key={message._id} className="rounded border border-border p-2 text-sm">
                            <p className="text-xs font-medium capitalize text-muted-foreground">{message.senderType}</p>
                            <p>{message.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2">
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Reply to user</label>
                      <textarea
                        rows={3}
                        value={replyDrafts[ticket._id] || ""}
                        onChange={(event) =>
                          setReplyDrafts((prev) => ({ ...prev, [ticket._id]: event.target.value }))
                        }
                        placeholder="Type guidance for user, e.g. Please upload invoice photo and order ID."
                        className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
                      />
                      <div className="mt-2 flex justify-end">
                        <Button
                          onClick={() => void sendReply(ticket._id)}
                          disabled={pendingTicketId === ticket._id || !String(replyDrafts[ticket._id] || "").trim()}
                        >
                          Send Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
