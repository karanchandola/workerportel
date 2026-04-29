import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import ServiceRequest from "@/models/ServiceRequest";
import RequestStatusLog from "@/models/RequestStatusLog";
import WorkerProfile from "@/models/WorkerProfile";

export async function GET(_req: Request, { params }: { params: Promise<{ requestId: string }> }) {
  try {
    const account = await getCurrentAccount();
    if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { requestId } = await params;
    await connectDB();

    const request = await ServiceRequest.findById(requestId)
      .populate({ path: "workerId", populate: { path: "accountId", select: "fullName phone email" } })
      .populate("customerId", "fullName phone email")
      .populate("categoryId", "name slug icon")
      .lean();

    if (!request) return NextResponse.json({ error: "Request not found" }, { status: 404 });

    // Authorization: only customer, worker assigned, or admin can view
    const isCustomer = String(request.customerId?._id || request.customerId) === String(account._id);
    let isWorker = false;
    if (account.role === "worker") {
      const profile = await WorkerProfile.findOne({ accountId: account._id });
      if (profile && String(profile._id) === String(request.workerId?._id || request.workerId)) isWorker = true;
    }

    if (!(isCustomer || isWorker || account.role === "admin")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const logs = await RequestStatusLog.find({ requestId: request._id }).sort({ createdAt: 1 }).lean();

    return NextResponse.json({ request, logs }, { status: 200 });
  } catch (error) {
    console.error("Get request detail error", error);
    return NextResponse.json({ error: "Failed to fetch request" }, { status: 500 });
  }
}
