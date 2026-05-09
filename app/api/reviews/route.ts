import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Review from "@/models/Review";
import ServiceRequest from "@/models/ServiceRequest";
import WorkerProfile from "@/models/WorkerProfile";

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

export async function GET(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const workerProfileId = searchParams.get("workerProfileId")?.trim();

    if (workerProfileId) {
      const workerProfile = await WorkerProfile.findById(workerProfileId).select("accountId");
      if (!workerProfile?.accountId) {
        return NextResponse.json({ reviews: [] }, { status: 200 });
      }

      const reviews = await Review.find({ toAccountId: workerProfile.accountId })
        .populate("fromAccountId", "fullName email")
        .populate("toAccountId", "fullName email")
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json({ reviews }, { status: 200 });
    }

    const received = await Review.find({ toAccountId: account._id })
      .populate("fromAccountId", "fullName email")
      .populate("toAccountId", "fullName email")
      .sort({ createdAt: -1 })
      .lean();

    const given = await Review.find({ fromAccountId: account._id })
      .populate("fromAccountId", "fullName email")
      .populate("toAccountId", "fullName email")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ reviews: { received, given } }, { status: 200 });
  } catch (error) {
    console.error("List reviews error", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function GET_BY_WORKER_PROFILE(req: Request) {
  return GET(req);
}

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!body?.requestId || !body?.toAccountId || !body?.targetType || !body?.rating) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const rating = Number(body.rating);
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "rating must be between 1 and 5" }, { status: 400 });
    }

    await connectDB();

    const requestDoc = await ServiceRequest.findById(body.requestId);
    if (!requestDoc || requestDoc.status !== "completed") {
      return NextResponse.json({ error: "Review allowed only for completed requests" }, { status: 400 });
    }

    const isCustomer = String(requestDoc.customerId) === String(account._id);

    let workerAccountId = "";
    const workerProfile = await WorkerProfile.findById(requestDoc.workerId).select("accountId");
    if (workerProfile?.accountId) {
      workerAccountId = String(workerProfile.accountId);
    }

    if (!isCustomer && account.role !== "admin") {
      return NextResponse.json({ error: "Only request participants can review this service" }, { status: 403 });
    }

    if (isCustomer && body.targetType !== "worker") {
      return NextResponse.json({ error: "Customers can only review workers" }, { status: 400 });
    }

    if (String(body.toAccountId) !== workerAccountId) {
      return NextResponse.json({ error: "Review target does not match assigned worker" }, { status: 400 });
    }

    const review = await Review.create({
      requestId: body.requestId,
      fromAccountId: account._id,
      toAccountId: body.toAccountId,
      targetType: body.targetType,
      rating,
      comment: body.comment || "",
      imageUrls: normalizeImageUrls(body.imageUrls),
    });

    if (body.targetType === "worker") {
      const worker = await WorkerProfile.findById(requestDoc.workerId);
      if (worker) {
        worker.ratingCount += 1;
        worker.ratingAvg = Number(
          ((worker.ratingAvg * (worker.ratingCount - 1) + rating) / worker.ratingCount).toFixed(2)
        );
        await worker.save();
      }
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Create review error", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}
