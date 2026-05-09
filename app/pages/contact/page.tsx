"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, Clock3, MessageSquare } from "lucide-react";

type Ticket = {
  _id: string;
  subject: string;
  description: string;
  priority: string;
  status: "open" | "in_review" | "resolved" | "closed";
  createdAt?: string;
  messages?: Array<{
    _id: string;
    senderType: "user" | "admin";
    message: string;
    createdAt?: string;
  }>;
};

const statusLabel: Record<Ticket["status"], string> = {
  open: "Open",
  in_review: "In Review",
  resolved: "Resolved",
  closed: "Closed",
};

export default function ContactPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);

  async function loadMyTickets() {
    setTicketsLoading(true);
    try {
      const res = await fetch("/api/support-tickets", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setTickets(data.tickets || []);
      }
    } catch {
      // ignore ticket load errors on contact page
    } finally {
      setTicketsLoading(false);
    }
  }

  useEffect(() => {
    void loadMyTickets();
  }, []);

  async function submitTicket() {
    setStatusMsg("");
    if (!subject.trim() || !message.trim()) {
      setStatusMsg("Please enter subject and message.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), description: message.trim(), priority }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to send message");
      }
      setSubject("");
      setMessage("");
      setPriority("medium");
      setStatusMsg("Message sent. Admin team will review it in the contact inbox.");
      await loadMyTickets();
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="container mx-auto px-4 pb-8 pt-12 md:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <MessageSquare className="h-3.5 w-3.5" /> Contact TenKay
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">We are Here to Help</h1>
          <p className="mt-4 text-sm text-muted-foreground md:text-base">
            Have a question, feedback, or support issue? Reach out and our team will respond as soon as possible.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-1">
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
                <Mail className="h-4 w-4 text-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-card-foreground">Email</h3>
              <p className="mt-1 text-sm text-muted-foreground">support@tenkay.com</p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
                <Phone className="h-4 w-4 text-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-card-foreground">Phone</h3>
              <p className="mt-1 text-sm text-muted-foreground">+91 8445605530</p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
                <MapPin className="h-4 w-4 text-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-card-foreground">Office</h3>
              <p className="mt-1 text-sm text-muted-foreground">Haldwani, Uttarakhand, India</p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
                <Clock3 className="h-4 w-4 text-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-card-foreground">Working Hours</h3>
              <p className="mt-1 text-sm text-muted-foreground">Mon - Sat, 9:00 AM to 7:00 PM</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
            <h2 className="text-2xl font-bold text-card-foreground">Send us a message</h2>
            <p className="mt-2 text-sm text-muted-foreground">Your message will be visible to admins in Contact Inbox.</p>

            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void submitTicket();
              }}
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-card-foreground">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="How can we help?"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-card-foreground">Priority</label>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as "low" | "medium" | "high")}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-card-foreground">Message</label>
                <textarea
                  rows={6}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send Message"}
              </button>

              {statusMsg ? <p className="text-sm text-muted-foreground">{statusMsg}</p> : null}
            </form>

            <div className="mt-8 border-t border-border pt-5">
              <h3 className="text-lg font-semibold">My Support Tickets</h3>
              {ticketsLoading ? (
                <p className="mt-2 text-sm text-muted-foreground">Loading your tickets...</p>
              ) : tickets.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No tickets yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {tickets.map((ticket) => (
                    <div key={ticket._id} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium">{ticket.subject}</p>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{statusLabel[ticket.status]}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">Priority: {ticket.priority}</p>
                      <p className="mt-2 text-sm">{ticket.description}</p>

                      <div className="mt-3 rounded border border-border bg-background p-2">
                        <p className="text-xs font-medium text-muted-foreground">Conversation</p>
                        {(ticket.messages || []).length === 0 ? (
                          <p className="mt-1 text-xs text-muted-foreground">No replies yet.</p>
                        ) : (
                          <div className="mt-2 space-y-2">
                            {(ticket.messages || []).map((message) => (
                              <div
                                key={message._id}
                                className={`rounded p-2 text-sm ${
                                  message.senderType === "admin"
                                    ? "bg-emerald-50 text-emerald-900"
                                    : "bg-secondary text-foreground"
                                }`}
                              >
                                <p className="text-[11px] font-semibold uppercase opacity-80">
                                  {message.senderType === "admin" ? "Admin" : "You"}
                                </p>
                                <p>{message.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
