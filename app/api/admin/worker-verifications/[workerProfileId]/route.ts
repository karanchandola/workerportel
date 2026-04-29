import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import WorkerDocument from "@/models/WorkerDocument";

export async function PATCH(req: Request, context: { params: Promise<{ workerProfileId: string }> }) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { workerProfileId } = await context.params;
    if (!Types.ObjectId.isValid(workerProfileId)) {
      return NextResponse.json({ error: "Invalid worker profile id" }, { status: 400 });
    }

    const body = await req.json();
    const decision = body?.decision;
    const rejectionReason = typeof body?.rejectionReason === "string" ? body.rejectionReason.trim() : "";

    if (decision !== "approve" && decision !== "reject") {
      return NextResponse.json({ error: "decision must be approve or reject" }, { status: 400 });
    }

    await connectDB();

    const worker = await WorkerProfile.findById(workerProfileId);
    if (!worker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    if (decision === "approve") {
      worker.verificationStatus = "verified";
      await WorkerDocument.updateMany(
        { workerProfileId: worker._id },
        {
          reviewStatus: "approved",
          reviewedBy: account._id,
          reviewedAt: new Date(),
          rejectionReason: "",
        }
      );
    } else {
      worker.verificationStatus = "rejected";
      await WorkerDocument.updateMany(
        { workerProfileId: worker._id },
        {
          reviewStatus: "rejected",
          reviewedBy: account._id,
          reviewedAt: new Date(),
          rejectionReason,
        }
      );
    }

    await worker.save();

    const documents = await WorkerDocument.find({ workerProfileId: worker._id }).sort({ updatedAt: -1 });

    return NextResponse.json({ worker, documents }, { status: 200 });
  } catch (error) {
    console.error("Admin worker verification decision error", error);
    return NextResponse.json({ error: "Failed to review worker verification" }, { status: 500 });
  }
}
