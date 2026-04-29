import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import WorkerCategoryChangeRequest from "@/models/WorkerCategoryChangeRequest";
import WorkerDocument from "@/models/WorkerDocument";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "worker") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const worker = await WorkerProfile.findOne({ accountId: account._id }).populate("categories");
    if (!worker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const pendingCategoryChangeRequest = await WorkerCategoryChangeRequest.findOne({
      workerProfileId: worker._id,
      status: "pending",
    })
      .populate("requestedCategories", "name slug icon")
      .populate("currentCategories", "name slug icon")
      .sort({ createdAt: -1 });

    const documents = await WorkerDocument.find({ workerProfileId: worker._id }).sort({ createdAt: -1 });

    return NextResponse.json({ worker, pendingCategoryChangeRequest, documents }, { status: 200 });
  } catch (error) {
    console.error("Worker me error", error);
    return NextResponse.json({ error: "Failed to fetch worker profile" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "worker") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    await connectDB();
    const existingWorker = await WorkerProfile.findOne({ accountId: account._id });
    if (!existingWorker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const updatePayload: Record<string, unknown> = {
      ...(typeof body?.bio === "string" ? { bio: body.bio.trim() } : {}),
      ...(body?.hourlyRate !== undefined ? { hourlyRate: Number(body.hourlyRate) } : {}),
      ...(body?.yearsExperience !== undefined ? { yearsExperience: Number(body.yearsExperience) } : {}),
      ...(body?.serviceRadiusKm !== undefined ? { serviceRadiusKm: Number(body.serviceRadiusKm) } : {}),
      ...(typeof body?.isAvailable === "boolean" ? { isAvailable: body.isAvailable } : {}),
    };

    let categoryChangeRequest = null;
    if (Array.isArray(body?.categories)) {
      const nextCategories = Array.from(
        new Set(body.categories.map((value: unknown) => String(value)))
      );
      const currentCategories = existingWorker.categories.map((id) => String(id));

      const hasCategoryChange =
        nextCategories.length !== currentCategories.length ||
        nextCategories.some((id) => !currentCategories.includes(id));

      if (hasCategoryChange) {
        categoryChangeRequest = await WorkerCategoryChangeRequest.findOneAndUpdate(
          {
            workerProfileId: existingWorker._id,
            status: "pending",
          },
          {
            workerProfileId: existingWorker._id,
            requestedByAccountId: account._id,
            currentCategories: existingWorker.categories,
            requestedCategories: nextCategories,
            status: "pending",
            adminNote: "",
            reviewedBy: undefined,
            reviewedAt: undefined,
          },
          {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true,
          }
        )
          .populate("requestedCategories", "name slug icon")
          .populate("currentCategories", "name slug icon");
      }
    }

    const govtIdUrl = typeof body?.govtIdUrl === "string" ? body.govtIdUrl.trim() : "";
    const workCertificateUrl =
      typeof body?.workCertificateUrl === "string" ? body.workCertificateUrl.trim() : "";

    if (govtIdUrl) {
      await WorkerDocument.findOneAndUpdate(
        {
          workerProfileId: existingWorker._id,
          docType: "government_id",
        },
        {
          workerProfileId: existingWorker._id,
          docType: "government_id",
          fileUrl: govtIdUrl,
          reviewStatus: "pending",
          reviewedBy: undefined,
          reviewedAt: undefined,
          rejectionReason: "",
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );
    }

    if (workCertificateUrl) {
      await WorkerDocument.findOneAndUpdate(
        {
          workerProfileId: existingWorker._id,
          docType: "certification",
        },
        {
          workerProfileId: existingWorker._id,
          docType: "certification",
          fileUrl: workCertificateUrl,
          reviewStatus: "pending",
          reviewedBy: undefined,
          reviewedAt: undefined,
          rejectionReason: "",
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );
    }

    if (govtIdUrl || workCertificateUrl) {
      updatePayload.verificationStatus = "pending";
    }

    let worker = existingWorker;
    if (Object.keys(updatePayload).length > 0) {
      worker = await WorkerProfile.findByIdAndUpdate(existingWorker._id, updatePayload, {
        new: true,
      }).populate("categories");
    } else {
      await worker.populate("categories");
    }

    const documents = await WorkerDocument.find({ workerProfileId: existingWorker._id }).sort({ createdAt: -1 });

    return NextResponse.json({ worker, categoryChangeRequest, documents }, { status: 200 });
  } catch (error) {
    console.error("Update worker me error", error);
    return NextResponse.json({ error: "Failed to update worker profile" }, { status: 500 });
  }
}
