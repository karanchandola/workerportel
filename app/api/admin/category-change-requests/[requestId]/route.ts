import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerCategoryChangeRequest from "@/models/WorkerCategoryChangeRequest";
import WorkerProfile from "@/models/WorkerProfile";


export async function PATCH(req: Request, context: { params: Promise<{ requestId: string }> }) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { requestId } = await context.params;
    if (!Types.ObjectId.isValid(requestId)) {
      return NextResponse.json({ error: "Invalid request id" }, { status: 400 });
    }

    const body = await req.json();
    const decision = body?.decision;
    const adminNote = typeof body?.adminNote === "string" ? body.adminNote.trim() : "";

    if (decision !== "approve" && decision !== "reject") {
      return NextResponse.json({ error: "decision must be approve or reject" }, { status: 400 });
    }

    await connectDB();

    const changeRequest = await WorkerCategoryChangeRequest.findById(requestId);
    if (!changeRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (changeRequest.status !== "pending") {
      return NextResponse.json({ error: "Request already reviewed" }, { status: 400 });
    }

    if (decision === "approve") {
      await WorkerProfile.findByIdAndUpdate(changeRequest.workerProfileId, {
        categories: changeRequest.requestedCategories,
      });
      changeRequest.status = "approved";
    } else {
      changeRequest.status = "rejected";
    }

    changeRequest.adminNote = adminNote;
    changeRequest.reviewedBy = account._id;
    changeRequest.reviewedAt = new Date();
    await changeRequest.save();

    const hydrated = await WorkerCategoryChangeRequest.findById(requestId)
      .populate("requestedByAccountId", "fullName email phone")
      .populate("reviewedBy", "fullName email")
      .populate("currentCategories", "name slug icon")
      .populate("requestedCategories", "name slug icon");

    return NextResponse.json({ request: hydrated }, { status: 200 });
  } catch (error) {
    console.error("Admin category request decision error", error);
    return NextResponse.json({ error: "Failed to review category change request" }, { status: 500 });
  }
}
