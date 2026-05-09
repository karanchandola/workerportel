import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { createNotification } from "@/lib/server/notifications";
import ServiceRequest from "@/models/ServiceRequest";
import RequestStatusLog from "@/models/RequestStatusLog";
import WorkerProfile from "@/models/WorkerProfile";
import { REQUEST_STATUSES } from "@/models/constants";

function normalizeImageUrls(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((value) => String(value || "").trim())
      .filter((value) => value.length > 0)
      .slice(0, 8);
  }

  if (typeof input === "string") {
    return input
      .split(/\r?\n|,/) 
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
      .slice(0, 8);
  }

  return [];
}

function generateSixDigitPin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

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

    if (account.role === "worker" && !["accepted", "declined", "in_progress", "completed"].includes(nextStatus)) {
      return NextResponse.json({ error: "Workers can only accept, decline, start, or complete jobs" }, { status: 400 });
    }

    if (account.role === "user" && !["cancelled", "disputed", "completed"].includes(nextStatus)) {
      return NextResponse.json({ error: "Users can only cancel, dispute, or confirm completion" }, { status: 400 });
    }
    if (nextStatus === "accepted" && requestDoc.status !== "requested") {
      return NextResponse.json({ error: "Only pending requests can be accepted" }, { status: 400 });
    }
    if (nextStatus === "declined" && requestDoc.status !== "requested") {
      return NextResponse.json({ error: "Only pending requests can be declined" }, { status: 400 });
    }

    if (nextStatus === "in_progress" && !["accepted"].includes(requestDoc.status)) {
      return NextResponse.json({ error: "Only accepted jobs can be started" }, { status: 400 });
    }

    if (nextStatus === "completed" && !["accepted", "in_progress"].includes(requestDoc.status)) {
      return NextResponse.json({ error: "Only accepted or in-progress jobs can be completed" }, { status: 400 });
    }

    const fromStatus = requestDoc.status;
    requestDoc.status = nextStatus;

    if (nextStatus === "accepted") {
      requestDoc.acceptedAt = new Date();
      requestDoc.addressVisibleToWorker = false;
      requestDoc.contactVisibleToWorker = false;
      if (!requestDoc.completionPin) {
        requestDoc.completionPin = generateSixDigitPin();
        requestDoc.completionPinIssuedAt = new Date();
      }
    }

    if (nextStatus === "in_progress") {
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
      if (account.role === "worker") {
        const pinFromWorker = String(body?.completionPin || "").trim();
        if (!pinFromWorker || pinFromWorker !== String(requestDoc.completionPin || "")) {
          return NextResponse.json({ error: "Invalid PIN. Ask customer for the service PIN." }, { status: 400 });
        }
        requestDoc.completedVerifiedByPinAt = new Date();
      }

      requestDoc.completedAt = new Date();
      requestDoc.finalAmount = Number(body?.finalAmount || requestDoc.finalAmount || 0);
      requestDoc.completionProofImageUrls = normalizeImageUrls(body?.completionProofImageUrls);

      // Increment completedJobs for the worker
      const worker = await WorkerProfile.findById(requestDoc.workerId);
      if (worker) {
        worker.completedJobs += 1;
        await worker.save();
      }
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

    const notificationWarnings: string[] = [];

    if (nextStatus === "accepted") {
      try {
        await createNotification({
          accountId: customerAccountId,
          title: "Request accepted",
          body: `Your request ${requestDoc.requestCode} was accepted by the worker.`,
          type: "request",
          referenceId: String(requestDoc._id),
        });
      } catch (notificationError) {
        console.error("Request accepted notification error", notificationError);
        notificationWarnings.push("accepted_notification_failed");
      }
    }

    if (nextStatus === "declined") {
      try {
        await createNotification({
          accountId: customerAccountId,
          title: "Request declined",
          body: `Your request ${requestDoc.requestCode} was declined by the worker.`,
          type: "request",
          referenceId: String(requestDoc._id),
        });
      } catch (notificationError) {
        console.error("Request declined notification error", notificationError);
        notificationWarnings.push("declined_notification_failed");
      }
    }

    if (nextStatus === "cancelled" && workerAccountId) {
      try {
        await createNotification({
          accountId: workerAccountId,
          title: "Request cancelled",
          body: `Request ${requestDoc.requestCode} was cancelled.`,
          type: "request",
          referenceId: String(requestDoc._id),
        });
      } catch (notificationError) {
        console.error("Request cancelled notification error", notificationError);
        notificationWarnings.push("cancelled_notification_failed");
      }
    }

    return NextResponse.json({ request: requestDoc, notificationWarnings }, { status: 200 });
  } catch (error) {
    console.error("Update request status error", error);
    const message = error instanceof Error ? error.message : "Failed to update status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
