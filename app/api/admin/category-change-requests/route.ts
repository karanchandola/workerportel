import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerCategoryChangeRequest from "@/models/WorkerCategoryChangeRequest";


export async function GET(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "pending";
    const limit = Math.min(Number(searchParams.get("limit") || 50), 100);

    await connectDB();

    const requests = await WorkerCategoryChangeRequest.find({ status })
      .populate("workerProfileId", "accountId categories verificationStatus")
      .populate("requestedByAccountId", "fullName email phone")
      .populate("reviewedBy", "fullName email")
      .populate("currentCategories", "name slug icon")
      .populate("requestedCategories", "name slug icon")
      .sort({ createdAt: -1 })
      .limit(limit);

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    console.error("Admin category request list error", error);
    return NextResponse.json({ error: "Failed to fetch category change requests" }, { status: 500 });
  }
}
