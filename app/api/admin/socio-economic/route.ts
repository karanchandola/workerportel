import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Account from "@/models/Account";
import ServiceRequest from "@/models/ServiceRequest";
import WorkerProfile from "@/models/WorkerProfile";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const [accountsByRole, requestsByStatus, cityDistribution, monthlyGrowth, categoryDistribution] = await Promise.all([
      Account.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ServiceRequest.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ServiceRequest.aggregate([
        { $match: { "customerAddressFull.city": { $exists: true, $ne: "" } } },
        { $group: { _id: "$customerAddressFull.city", jobs: { $sum: 1 } } },
        { $sort: { jobs: -1 } },
        { $limit: 20 },
      ]),
      ServiceRequest.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            jobs: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 },
      ]),
      WorkerProfile.aggregate([
        { $unwind: "$categories" },
        { $group: { _id: "$categories", workers: { $sum: 1 } } },
        {
          $lookup: {
            from: "servicecategories",
            localField: "_id",
            foreignField: "_id",
            as: "category",
          },
        },
        {
          $project: {
            _id: 0,
            categoryId: "$_id",
            workers: 1,
            categoryName: { $ifNull: [{ $arrayElemAt: ["$category.name", 0] }, "Unknown"] },
          },
        },
        { $sort: { workers: -1 } },
        { $limit: 20 },
      ]),
    ]);

    return NextResponse.json(
      {
        accountsByRole,
        requestsByStatus,
        cityDistribution,
        monthlyGrowth: monthlyGrowth.reverse(),
        categoryDistribution,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin socio-economic summary error", error);
    return NextResponse.json({ error: "Failed to load socio-economic metrics" }, { status: 500 });
  }
}
