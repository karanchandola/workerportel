import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import SupportTicket from "@/models/SupportTicket";

export async function GET(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status")?.trim();

    await connectDB();

    const query = status ? { status } : {};
    const tickets = await SupportTicket.find(query)
      .populate("createdBy", "fullName email role")
      .populate("assignedAdminId", "fullName email")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("Admin support ticket list error", error);
    return NextResponse.json({ error: "Failed to fetch support tickets" }, { status: 500 });
  }
}
