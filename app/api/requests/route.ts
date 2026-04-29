import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { makeRequestCode } from "@/lib/server/request-code";
import { createNotification } from "@/lib/server/notifications";
import ServiceRequest from "@/models/ServiceRequest";
import RequestStatusLog from "@/models/RequestStatusLog";
import WorkerProfile from "@/models/WorkerProfile";

function maskAddress(line1: string, city: string) {
  const safeLine = line1?.slice(0, 8) || "Address";
  return `${safeLine}..., ${city}`;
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
      if (!profile) {
        return NextResponse.json({ requests: [] }, { status: 200 });
      }
      query = { workerId: profile._id };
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

    if (account.role !== "user") {
      return NextResponse.json({ error: "Only customers can create requests" }, { status: 403 });
    }

    const body = await req.json();

    if (!body?.workerId || !body?.categoryId || !body?.issueTitle || !body?.issueDescription || !body?.address) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const requestedRadiusKm = Number(body?.requestedRadiusKm || 10);
    if (![5, 10, 15].includes(requestedRadiusKm)) {
      return NextResponse.json({ error: "requestedRadiusKm must be one of 5, 10, 15" }, { status: 400 });
    }

    await connectDB();

    const worker = await WorkerProfile.findById(body.workerId);
    if (!worker) {
      return NextResponse.json({ error: "Worker not found" }, { status: 404 });
    }

    const requestDoc = await ServiceRequest.create({
      requestCode: makeRequestCode(),
      customerId: account._id,
      workerId: new mongoose.Types.ObjectId(body.workerId),
      categoryId: new mongoose.Types.ObjectId(body.categoryId),
      addressId: body.addressId ? new mongoose.Types.ObjectId(body.addressId) : new mongoose.Types.ObjectId(),
      issueTitle: body.issueTitle,
      issueDescription: body.issueDescription,
      customerAddressMasked: maskAddress(body.address.line1, body.address.city),
      customerAddressFull: body.address,
      addressVisibleToWorker: false,
      contactVisibleToWorker: false,
      requestedRadiusKm,
      scheduledStart: new Date(body.scheduledStart),
      scheduledEnd: body.scheduledEnd ? new Date(body.scheduledEnd) : undefined,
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

    if (worker.accountId) {
      await createNotification({
        accountId: String(worker.accountId),
        title: "New service request",
        body: `${account.fullName} requested ${body.issueTitle || "a service"} for ${new Date(body.scheduledStart).toLocaleString()}`,
        type: "request",
        referenceId: String(requestDoc._id),
      });
    }

    await createNotification({
      accountId: String(account._id),
      title: "Request sent",
      body: `Your request ${requestDoc.requestCode} is waiting for worker response.`,
      type: "request",
      referenceId: String(requestDoc._id),
    });

    return NextResponse.json({ request: requestDoc }, { status: 201 });
  } catch (error) {
    console.error("Create request error", error);
    return NextResponse.json({ error: "Failed to create request" }, { status: 500 });
  }
}
