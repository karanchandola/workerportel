import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Review from "@/models/Review";
import ServiceRequest from "@/models/ServiceRequest";
import WorkerProfile from "@/models/WorkerProfile";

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

    const review = await Review.create({
      requestId: body.requestId,
      fromAccountId: account._id,
      toAccountId: body.toAccountId,
      targetType: body.targetType,
      rating,
      comment: body.comment || "",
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
