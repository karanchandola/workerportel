import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import Account from "@/models/Account";
import Report from "@/models/Report";
import Review from "@/models/Review";
import AdminAction from "@/models/AdminAction";
import ServiceRequest from "@/models/ServiceRequest";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const workerProfiles = await WorkerProfile.find({})
      .populate("accountId", "fullName email status")
      .sort({ updatedAt: -1 })
      .limit(200)
      .lean();

    const workerAccountIds = workerProfiles
      .map((worker) => String((worker.accountId as { _id?: unknown })?._id || ""))
      .filter(Boolean);

    const [reports, reviews, warnings, proofRequests] = await Promise.all([
      Report.find({
        reportedAccountId: { $in: workerAccountIds },
        reasonType: { $in: ["rude_behavior", "unwanted_contact"] },
      })
        .sort({ createdAt: -1 })
        .lean(),
      Review.find({ toAccountId: { $in: workerAccountIds } })
        .populate("fromAccountId", "fullName")
        .sort({ createdAt: -1 })
        .lean(),
      AdminAction.find({
        targetType: "worker_profile",
        actionType: "moderation_warning",
        targetId: { $in: workerProfiles.map((worker) => worker._id) },
      })
        .sort({ createdAt: -1 })
        .lean(),
      ServiceRequest.find({ workerId: { $in: workerProfiles.map((worker) => worker._id) }, status: "completed" })
        .select("workerId completionProofImageUrls issueImageUrls requestCode completedAt")
        .sort({ completedAt: -1 })
        .lean(),
    ]);

    const warningsByWorker = new Map<string, number>();
    for (const warning of warnings) {
      const key = String(warning.targetId);
      warningsByWorker.set(key, (warningsByWorker.get(key) || 0) + 1);
    }

    const reportsByAccount = new Map<string, typeof reports>();
    for (const report of reports) {
      const key = String(report.reportedAccountId);
      const list = reportsByAccount.get(key) || [];
      list.push(report);
      reportsByAccount.set(key, list);
    }

    const reviewsByAccount = new Map<string, typeof reviews>();
    for (const review of reviews) {
      const key = String(review.toAccountId);
      const list = reviewsByAccount.get(key) || [];
      list.push(review);
      reviewsByAccount.set(key, list);
    }

    const proofByWorker = new Map<string, typeof proofRequests>();
    for (const request of proofRequests) {
      const key = String(request.workerId);
      const list = proofByWorker.get(key) || [];
      list.push(request);
      proofByWorker.set(key, list);
    }

    const rows = workerProfiles.map((worker) => {
      const workerAccountId = String((worker.accountId as { _id?: unknown })?._id || "");
      const warningCount = warningsByWorker.get(String(worker._id)) || 0;
      const workerReports = reportsByAccount.get(workerAccountId) || [];
      const workerReviews = (reviewsByAccount.get(workerAccountId) || []).slice(0, 20);
      const workerProof = (proofByWorker.get(String(worker._id)) || []).slice(0, 10);

      return {
        worker,
        warningCount,
        shouldSuspendOnNextWarning: warningCount >= 2,
        reports: workerReports.slice(0, 20),
        reviews: workerReviews,
        completedProof: workerProof,
      };
    });

    return NextResponse.json({ rows }, { status: 200 });
  } catch (error) {
    console.error("Admin moderation workers list error", error);
    return NextResponse.json({ error: "Failed to fetch moderation data" }, { status: 500 });
  }
}
