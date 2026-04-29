import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import WorkerProfile from "@/models/WorkerProfile";
import { connectDB } from "@/lib/server/db";
import Account from "@/models/Account";
import WorkerCategoryChangeRequest from "@/models/WorkerCategoryChangeRequest";
import WorkerDocument from "@/models/WorkerDocument";

export async function GET() {
  try {
    const account = await getCurrentAccount();

    if (!account) {
      return NextResponse.json({ account: null, workerProfile: null }, { status: 200 });
    }

    let workerProfile = null;
    let pendingCategoryChangeRequest = null;
    let workerDocuments: unknown[] = [];
    if (account.role === "worker") {
      await connectDB();
      workerProfile = await WorkerProfile.findOne({ accountId: account._id }).populate("categories");

      if (workerProfile) {
        pendingCategoryChangeRequest = await WorkerCategoryChangeRequest.findOne({
          workerProfileId: workerProfile._id,
          status: "pending",
        })
          .populate("requestedCategories", "name slug icon")
          .populate("currentCategories", "name slug icon")
          .sort({ createdAt: -1 });

        workerDocuments = await WorkerDocument.find({ workerProfileId: workerProfile._id }).sort({ createdAt: -1 });
      }
    }

    return NextResponse.json(
      { account, workerProfile, pendingCategoryChangeRequest, workerDocuments },
      { status: 200 }
    );
  } catch (error) {
    console.error("Me endpoint error", error);
    return NextResponse.json({ error: "Failed to fetch current profile" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const account = await getCurrentAccount();

    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    await connectDB();
    const updated = await Account.findByIdAndUpdate(
      account._id,
      {
        ...(body?.fullName ? { fullName: String(body.fullName).trim() } : {}),
        ...(typeof body?.phone === "string" ? { phone: body.phone.trim() } : {}),
        ...(body?.homeLocation ? { homeLocation: body.homeLocation } : {}),
      },
      { new: true }
    );

    return NextResponse.json({ account: updated }, { status: 200 });
  } catch (error) {
    console.error("Update me error", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
