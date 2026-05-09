import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import SupportTicket from "@/models/SupportTicket";

const VALID_STATUSES = ["open", "in_review", "resolved", "closed"];

export async function PATCH(req: Request, context: { params: Promise<{ ticketId: string }> }) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { ticketId } = await context.params;
    if (!Types.ObjectId.isValid(ticketId)) {
      return NextResponse.json({ error: "Invalid ticket id" }, { status: 400 });
    }

    const body = await req.json();
    const nextStatusRaw = String(body?.status || "").trim();
    const replyMessage = String(body?.replyMessage || "").trim();
    const hasStatusUpdate = nextStatusRaw.length > 0;

    if (!hasStatusUpdate && !replyMessage) {
      return NextResponse.json({ error: "Provide status and/or replyMessage" }, { status: 400 });
    }

    if (hasStatusUpdate && !VALID_STATUSES.includes(nextStatusRaw)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await connectDB();

    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    if (hasStatusUpdate) {
      ticket.status = nextStatusRaw as "open" | "in_review" | "resolved" | "closed";
    }
    if (replyMessage) {
      ticket.messages.push({
        senderType: "admin",
        senderId: account._id,
        message: replyMessage,
      });
    }
    ticket.assignedAdminId = account._id;
    await ticket.save();

    const updated = await SupportTicket.findById(ticketId)
      .populate("createdBy", "fullName email role")
      .populate("assignedAdminId", "fullName email")
      .lean();

    return NextResponse.json({ ticket: updated }, { status: 200 });
  } catch (error) {
    console.error("Admin support ticket update error", error);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
