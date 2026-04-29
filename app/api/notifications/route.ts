import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Notification from "@/models/Notification";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const notifications = await Notification.find({ accountId: account._id })
      .sort({ createdAt: -1 })
      .limit(20);

    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("Get notifications error", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}