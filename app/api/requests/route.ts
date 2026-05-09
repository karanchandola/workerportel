import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { makeRequestCode } from "@/lib/server/request-code";
import { createNotification } from "@/lib/server/notifications";
import ServiceRequest from "@/models/ServiceRequest";
import RequestStatusLog from "@/models/RequestStatusLog";
import WorkerProfile from "@/models/WorkerProfile";
import ServiceCategory from "@/models/ServiceCategory";

function maskAddress(line1: string, city: string) {
  const safeLine = line1?.slice(0, 8) || "Address";
  return `${safeLine}..., ${city}`;
}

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

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    let query: Record<string, unknown> = {};

    if (account.role === "user") {
      query = { customerId: account._id };
    } else if (account.role === "worker") {
      const profile = await WorkerProfile.findOne({ accountId: account._id });
      if (profile) {
        query = { $or: [{ customerId: account._id }, { workerId: profile._id }] };
      } else {
        query = { customerId: account._id };
      }
    }

    const requests = await ServiceRequest.find(query)
      .populate({
        path: "workerId",
        select: "ratingAvg completedJobs isAvailable hourlyRate",
        populate: { path: "accountId", select: "fullName phone email" },
      })
      .populate("customerId", "fullName email phone")
      .populate("categoryId", "name slug icon")
      .sort({ createdAt: -1 });

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    console.error("Get requests error", error);
    return NextResponse.json({ error: "Failed to fetch requests" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    if (!body?.workerId || !body?.categoryId || !body?.issueTitle || !body?.issueDescription || !body?.address) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(body.workerId)) {
      return NextResponse.json({ error: "Invalid workerId" }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(body.categoryId)) {
      return NextResponse.json({ error: "Invalid categoryId" }, { status: 400 });
    }

    const scheduledStart = new Date(body.scheduledStart);
    if (Number.isNaN(scheduledStart.getTime())) {
      return NextResponse.json({ error: "Invalid scheduledStart" }, { status: 400 });
    }

    const scheduledEnd = body.scheduledEnd ? new Date(body.scheduledEnd) : undefined;
    if (body.scheduledEnd && (!scheduledEnd || Number.isNaN(scheduledEnd.getTime()))) {
      return NextResponse.json({ error: "Invalid scheduledEnd" }, { status: 400 });
    }

    if (scheduledEnd && scheduledEnd <= scheduledStart) {
      return NextResponse.json({ error: "scheduledEnd must be after scheduledStart" }, { status: 400 });
    }

    const requestedRadiusKm = Number(body?.requestedRadiusKm || 10);
    if (![5, 10, 15].includes(requestedRadiusKm)) {
      return NextResponse.json({ error: "requestedRadiusKm must be one of 5, 10, 15" }, { status: 400 });
    }

    await connectDB();

    const worker = await WorkerProfile.findById(body.workerId).select("accountId categories");
    if (!worker) {
      return NextResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    if (String(worker.accountId) === String(account._id)) {
      return NextResponse.json({ error: "You cannot request your own services" }, { status: 400 });
    }

    const categoryExists = await ServiceCategory.exists({ _id: body.categoryId });
    if (!categoryExists) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const workerCategoryIds = (worker.categories || []).map((id) => String(id));
    if (!workerCategoryIds.includes(String(body.categoryId))) {
      return NextResponse.json({ error: "Selected category is not offered by this worker" }, { status: 400 });
    }

    const requestDoc = await ServiceRequest.create({
      requestCode: makeRequestCode(),
      customerId: account._id,
      workerId: new mongoose.Types.ObjectId(body.workerId),
      categoryId: new mongoose.Types.ObjectId(body.categoryId),
      addressId: body.addressId ? new mongoose.Types.ObjectId(body.addressId) : new mongoose.Types.ObjectId(),
      issueTitle: body.issueTitle,
      issueDescription: body.issueDescription,
      issueImageUrls: normalizeImageUrls(body.issueImageUrls),
      customerAddressMasked: maskAddress(body.address.line1, body.address.city),
      customerAddressFull: body.address,
      addressVisibleToWorker: false,
      contactVisibleToWorker: false,
      requestedRadiusKm,
      scheduledStart,
      scheduledEnd,
      status: "requested",
      quotedAmount: body.quotedAmount,
      paymentMode: body.paymentMode || "both",
    });

    await RequestStatusLog.create({
      requestId: requestDoc._id,
      toStatus: "requested",
      changedBy: account._id,
      note: "Request created",
    });

    const notificationWarnings: string[] = [];

    if (worker.accountId) {
      try {
        await createNotification({
          accountId: String(worker.accountId),
          title: "New service request",
          body: `${account.fullName} requested ${body.issueTitle || "a service"} for ${scheduledStart.toLocaleString()}`,
          type: "request",
          referenceId: String(requestDoc._id),
        });
      } catch (notificationError) {
        console.error("Create request worker notification error", notificationError);
        notificationWarnings.push("worker_notification_failed");
      }
    }

    try {
      await createNotification({
        accountId: String(account._id),
        title: "Request sent",
        body: `Your request ${requestDoc.requestCode} is waiting for worker response.`,
        type: "request",
        referenceId: String(requestDoc._id),
      });
    } catch (notificationError) {
      console.error("Create request customer notification error", notificationError);
      notificationWarnings.push("customer_notification_failed");
    }

    return NextResponse.json({ request: requestDoc, notificationWarnings }, { status: 201 });
  } catch (error) {
    console.error("Create request error", error);
    const message = error instanceof Error ? error.message : "Failed to create request";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
