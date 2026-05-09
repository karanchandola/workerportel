import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import WorkerProfile from "@/models/WorkerProfile";
import { parseRadiusKm, radiusKmToMeters } from "@/lib/server/radius";
import "@/models/ServiceCategory";
import { getMongoFriendlyError } from "@/lib/server/mongo-error";
import Account from "@/models/Account";
import { getCurrentAccount } from "@/lib/server/auth";

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function calculateDistanceKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export async function GET(req: Request) {
  try {
    const currentAccount = await getCurrentAccount();
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));
    const radius = parseRadiusKm(searchParams.get("radiusKm"));
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search")?.trim();
    const limit = Math.min(Number(searchParams.get("limit") || 30), 100);
    const includeAll = searchParams.get("includeAll") === "true";

    if (radius === null) {
      return NextResponse.json({ error: "radiusKm must be one of 5, 10, 15" }, { status: 400 });
    }

    await connectDB();

    const query: Record<string, unknown> = {
      isAvailable: true,
      verificationStatus: { $in: ["unverified", "pending", "verified", "premium"] },
    };

    if (categoryId) {
      query.categories = categoryId;
    }

    if (search) {
      const matchingAccounts = await Account.find(
        { fullName: { $regex: search, $options: "i" } },
        { _id: 1 }
      ).limit(100);

      const accountIds = matchingAccounts.map((acc) => acc._id);

      query.$or = [
        { bio: { $regex: search, $options: "i" } },
        ...(accountIds.length > 0 ? [{ accountId: { $in: accountIds } }] : []),
      ];
    }

    const hasGeoInput = Number.isFinite(lat) && Number.isFinite(lng);

    if (hasGeoInput && !includeAll) {
      query.currentLocation = {
        $near: {
          $geometry: { type: "Point", coordinates: [lng, lat] },
          $maxDistance: radiusKmToMeters(radius),
        },
      };
    }

    const workers = await WorkerProfile.find(query)
      .populate("accountId", "fullName phone email avatarUrl")
      .populate("categories", "name slug icon")
      .sort({ isPremium: -1, ratingAvg: -1, completedJobs: -1 })
      .limit(limit);

    const workersWithDistance = workers.map((worker) => {
      const workerObj = worker.toObject();

      if (hasGeoInput && workerObj?.currentLocation?.coordinates?.length === 2) {
        const [workerLng, workerLat] = workerObj.currentLocation.coordinates;
        const distanceKm = calculateDistanceKm(lat, lng, workerLat, workerLng);
        return { ...workerObj, distanceKm: Number(distanceKm.toFixed(2)) };
      }

      return workerObj;
    });

    const visibleWorkers = currentAccount
      ? workersWithDistance.filter((worker) => String(worker.accountId?._id || worker.accountId) !== String(currentAccount._id))
      : workersWithDistance;

    return NextResponse.json({ workers: visibleWorkers }, { status: 200 });
  } catch (error) {
    console.error("Get workers error", error);
    return NextResponse.json({ error: getMongoFriendlyError(error) }, { status: 500 });
  }
}
