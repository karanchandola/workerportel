import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import SupportTicket from "@/models/SupportTicket";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const tickets = await SupportTicket.find({ createdBy: account._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("List support tickets error", error);
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const subject = String(body?.subject || "").trim();
    const description = String(body?.description || "").trim();
    const priority = ["low", "medium", "high", "urgent"].includes(String(body?.priority || ""))
      ? String(body.priority)
      : "medium";

    if (!subject || !description) {
      return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
    }

    await connectDB();

    const ticket = await SupportTicket.create({
      createdBy: account._id,
      requestId: body?.requestId,
      subject,
      description,
      priority,
      status: "open",
      messages: [
        {
          senderType: "user",
          senderId: account._id,
          message: description,
        },
      ],
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("Create support ticket error", error);
    return NextResponse.json({ error: "Failed to create support ticket" }, { status: 500 });
  }
}
