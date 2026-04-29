import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";

export async function PATCH(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "worker") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (typeof body?.isAvailable !== "boolean") {
      return NextResponse.json({ error: "isAvailable must be boolean" }, { status: 400 });
    }

    await connectDB();
    const worker = await WorkerProfile.findOneAndUpdate(
      { accountId: account._id },
      { isAvailable: body.isAvailable },
      { new: true }
    );

    return NextResponse.json({ worker }, { status: 200 });
  } catch (error) {
    console.error("Worker availability error", error);
    return NextResponse.json({ error: "Failed to update availability" }, { status: 500 });
  }
}
