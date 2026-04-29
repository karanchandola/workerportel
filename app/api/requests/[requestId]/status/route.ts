import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { createNotification } from "@/lib/server/notifications";
import ServiceRequest from "@/models/ServiceRequest";
import RequestStatusLog from "@/models/RequestStatusLog";
import WorkerProfile from "@/models/WorkerProfile";
import { REQUEST_STATUSES } from "@/models/constants";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { requestId } = await params;
    const body = await req.json();
    const nextStatus = body?.status as string;

    if (!REQUEST_STATUSES.includes(nextStatus as (typeof REQUEST_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await connectDB();

    const requestDoc = await ServiceRequest.findById(requestId);
    if (!requestDoc) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    let canUpdate = false;

    if (account.role === "admin") {
      canUpdate = true;
    } else if (account.role === "user" && String(requestDoc.customerId) === String(account._id)) {
      canUpdate = true;
    } else if (account.role === "worker") {
      const worker = await WorkerProfile.findOne({ accountId: account._id });
      if (worker && String(worker._id) === String(requestDoc.workerId)) {
        canUpdate = true;
      }
    }

    if (!canUpdate) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const fromStatus = requestDoc.status;
    requestDoc.status = nextStatus;

    if (nextStatus === "accepted") {
      requestDoc.acceptedAt = new Date();
      requestDoc.addressVisibleToWorker = true;
      requestDoc.contactVisibleToWorker = true;
    }

    if (nextStatus === "declined") {
      requestDoc.declinedAt = new Date();
      requestDoc.declineReason = body?.reason || "Declined by worker";
    }

    if (nextStatus === "cancelled") {
      requestDoc.cancelledAt = new Date();
      requestDoc.cancellationReason = body?.reason || "Cancelled";
    }

    if (nextStatus === "completed") {
      requestDoc.completedAt = new Date();
      requestDoc.finalAmount = Number(body?.finalAmount || requestDoc.finalAmount || 0);
    }

    await requestDoc.save();

    await RequestStatusLog.create({
      requestId: requestDoc._id,
      fromStatus,
      toStatus: nextStatus,
      changedBy: account._id,
      note: body?.note || "Status updated",
    });

    const worker = await WorkerProfile.findById(requestDoc.workerId).populate("accountId", "fullName email");
    const workerAccountId = worker?.accountId && typeof worker.accountId === "object" ? String((worker.accountId as { _id?: unknown })._id || "") : "";
    const customerAccountId = String(requestDoc.customerId);

    if (nextStatus === "accepted") {
      await createNotification({
        accountId: customerAccountId,
        title: "Request accepted",
        body: `Your request ${requestDoc.requestCode} was accepted by the worker.`,
        type: "request",
        referenceId: String(requestDoc._id),
      });
    }

    if (nextStatus === "declined") {
      await createNotification({
        accountId: customerAccountId,
        title: "Request declined",
        body: `Your request ${requestDoc.requestCode} was declined by the worker.`,
        type: "request",
        referenceId: String(requestDoc._id),
      });
    }

    if (nextStatus === "cancelled" && workerAccountId) {
      await createNotification({
        accountId: workerAccountId,
        title: "Request cancelled",
        body: `Request ${requestDoc.requestCode} was cancelled.`,
        type: "request",
        referenceId: String(requestDoc._id),
      });
    }

    return NextResponse.json({ request: requestDoc }, { status: 200 });
  } catch (error) {
    console.error("Update request status error", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
