import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import WorkerDocument from "@/models/WorkerDocument";
import "@/models/ServiceCategory";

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

    const workers = await WorkerProfile.find({ verificationStatus: status })
      .populate("accountId", "fullName email phone")
      .populate("categories", "name slug icon")
      .sort({ updatedAt: -1 })
      .limit(limit)
      .lean();

    const workerIds = workers.map((worker) => worker._id);
    const documents = await WorkerDocument.find({ workerProfileId: { $in: workerIds } })
      .sort({ updatedAt: -1 })
      .lean();

    const documentsByWorkerId = new Map<string, typeof documents>();
    for (const document of documents) {
      const key = String(document.workerProfileId);
      const list = documentsByWorkerId.get(key) || [];
      list.push(document);
      documentsByWorkerId.set(key, list);
    }

    const rows = workers.map((worker) => ({
      worker,
      documents: documentsByWorkerId.get(String(worker._id)) || [],
    }));

    return NextResponse.json({ rows }, { status: 200 });
  } catch (error) {
    console.error("Admin worker verifications list error", error);
    return NextResponse.json({ error: "Failed to fetch worker verifications" }, { status: 500 });
  }
}
