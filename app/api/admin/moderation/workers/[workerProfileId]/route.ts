import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import Account from "@/models/Account";
import Report from "@/models/Report";
import Review from "@/models/Review";
import AdminAction from "@/models/AdminAction";
import ServiceRequest from "@/models/ServiceRequest";
import "@/models/ServiceCategory";

export async function GET(_req: Request, context: { params: Promise<{ workerProfileId: string }> }) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { workerProfileId } = await context.params;
    if (!Types.ObjectId.isValid(workerProfileId)) {
      return NextResponse.json({ error: "Invalid worker profile id" }, { status: 400 });
    }

    await connectDB();

    const worker = await WorkerProfile.findById(workerProfileId)
      .populate("accountId", "_id fullName email status")
      .populate("categories", "name")
      .lean();

    if (!worker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const workerAccountId = String((worker.accountId as { _id?: unknown })?._id || "");

    const [reports, reviews, warnings, proofRequests] = await Promise.all([
      Report.find({
        reportedAccountId: workerAccountId,
        reasonType: { $in: ["rude_behavior", "unwanted_contact"] },
      })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Review.find({ toAccountId: workerAccountId })
        .populate("fromAccountId", "fullName")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      AdminAction.find({
        targetType: "worker_profile",
        targetId: worker._id,
        actionType: "moderation_warning",
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      ServiceRequest.find({ workerId: worker._id, status: "completed" })
        .select("requestCode completedAt completionProofImageUrls issueImageUrls")
        .sort({ completedAt: -1 })
        .limit(100)
        .lean(),
    ]);

    return NextResponse.json(
      {
        worker,
        warningCount: warnings.length,
        reports,
        reviews,
        completedProof: proofRequests,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin moderation worker detail error", error);
    return NextResponse.json({ error: "Failed to fetch worker moderation details" }, { status: 500 });
  }
}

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
    const action = String(body?.action || "").trim();
    const reason = String(body?.reason || "").trim();

    if (!["warn", "suspend"].includes(action)) {
      return NextResponse.json({ error: "Action must be warn or suspend" }, { status: 400 });
    }

    if (!reason) {
      return NextResponse.json({ error: "Reason is required" }, { status: 400 });
    }

    await connectDB();

    const worker = await WorkerProfile.findById(workerProfileId).populate("accountId", "status fullName");
    if (!worker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const workerAccountId = String((worker.accountId as { _id?: unknown })?._id || "");
    if (!workerAccountId) {
      return NextResponse.json({ error: "Worker account not found" }, { status: 404 });
    }

    if (action === "warn") {
      const warningCount = await AdminAction.countDocuments({
        targetType: "worker_profile",
        targetId: worker._id,
        actionType: "moderation_warning",
      });

      if (warningCount >= 3) {
        return NextResponse.json({ error: "Worker already reached max warnings" }, { status: 400 });
      }

      await AdminAction.create({
        adminId: account._id,
        actionType: "moderation_warning",
        targetType: "worker_profile",
        targetId: worker._id,
        metadata: { reason, warningNumber: warningCount + 1 },
      });

      if (warningCount + 1 >= 3) {
        await Account.findByIdAndUpdate(workerAccountId, { status: "suspended" });
        await AdminAction.create({
          adminId: account._id,
          actionType: "account_suspended",
          targetType: "account",
          targetId: new Types.ObjectId(workerAccountId),
          metadata: { reason: "Auto-suspended after 3 moderation warnings" },
        });
      }
    }

    if (action === "suspend") {
      await Account.findByIdAndUpdate(workerAccountId, { status: "suspended" });
      await AdminAction.create({
        adminId: account._id,
        actionType: "account_suspended",
        targetType: "account",
        targetId: new Types.ObjectId(workerAccountId),
        metadata: { reason },
      });
    }

    const updatedWarnings = await AdminAction.countDocuments({
      targetType: "worker_profile",
      targetId: worker._id,
      actionType: "moderation_warning",
    });
    const updatedAccount = await Account.findById(workerAccountId).select("status").lean();

    return NextResponse.json(
      {
        workerProfileId,
        warningCount: updatedWarnings,
        accountStatus: updatedAccount?.status || "active",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin moderation action error", error);
    return NextResponse.json({ error: "Failed to apply moderation action" }, { status: 500 });
  }
}
