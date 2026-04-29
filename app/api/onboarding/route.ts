import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import Account from "@/models/Account";
import WorkerProfile from "@/models/WorkerProfile";
import { connectDB } from "@/lib/server/db";
import { getCurrentUserBasics } from "@/lib/server/auth";
import { getMongoFriendlyError } from "@/lib/server/mongo-error";
import { ROLES } from "@/models/constants";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const role = body?.role as string;

    if (!ROLES.includes(role as (typeof ROLES)[number])) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    await connectDB();

    const existing = await Account.findOne({ clerkUserId: userId });
    if (existing) {
      return NextResponse.json({ message: "Account already exists", account: existing }, { status: 200 });
    }

    const userBasics = await getCurrentUserBasics();
    if (!userBasics?.email) {
      return NextResponse.json({ error: "Email is required from Clerk profile" }, { status: 400 });
    }

    const account = await Account.create({
      clerkUserId: userId,
      role,
      fullName: body?.fullName || userBasics.fullName || "User",
      email: userBasics.email,
      phone: body?.phone || userBasics.phone,
      avatarUrl: userBasics.avatarUrl,
      homeLocation: body?.homeLocation,
    });

    let workerProfile = null;
    if (role === "worker") {
      const hourlyRate = Number(body?.hourlyRate || 0);
      const categories = Array.isArray(body?.categories) ? body.categories : [];
      const currentLocation = body?.currentLocation;

      if (!currentLocation || !Array.isArray(currentLocation.coordinates) || currentLocation.coordinates.length !== 2) {
        return NextResponse.json(
          { error: "Worker requires currentLocation as GeoJSON Point" },
          { status: 400 }
        );
      }

      workerProfile = await WorkerProfile.create({
        accountId: account._id,
        categories: categories.map((id: string) => new mongoose.Types.ObjectId(id)),
        bio: body?.bio || "",
        yearsExperience: Number(body?.yearsExperience || 0),
        hourlyRate,
        isAvailable: typeof body?.isAvailable === "boolean" ? body.isAvailable : true,
        currentLocation,
        serviceRadiusKm: body?.serviceRadiusKm || 10,
      });
    }

    return NextResponse.json({ account, workerProfile }, { status: 201 });
  } catch (error) {
    console.error("Onboarding error", error);
    return NextResponse.json({ error: getMongoFriendlyError(error) }, { status: 500 });
  }
}
