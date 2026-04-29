import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Address from "@/models/Address";
import Account from "@/models/Account";
import WorkerProfile from "@/models/WorkerProfile";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const addresses = await Address.find({ accountId: account._id }).sort({ isDefault: -1, createdAt: -1 });

    return NextResponse.json({ addresses }, { status: 200 });
  } catch (error) {
    console.error("Get addresses error", error);
    return NextResponse.json({ error: "Failed to fetch addresses" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    if (!body?.line1 || !body?.city || !body?.state || !body?.postalCode || !body?.location) {
      return NextResponse.json({ error: "Missing required address fields" }, { status: 400 });
    }

    await connectDB();

    if (body?.isDefault) {
      await Address.updateMany({ accountId: account._id, isDefault: true }, { isDefault: false });
    }

    const address = await Address.create({
      accountId: account._id,
      label: body?.label || "Home",
      line1: body.line1,
      line2: body.line2,
      city: body.city,
      state: body.state,
      postalCode: body.postalCode,
      country: body.country || "India",
      landmark: body.landmark,
      location: body.location,
      isDefault: Boolean(body?.isDefault),
    });

    if (body?.isDefault && body?.location) {
      await Account.findByIdAndUpdate(account._id, { homeLocation: body.location });
      if (account.role === "worker") {
        await WorkerProfile.findOneAndUpdate(
          { accountId: account._id },
          { currentLocation: body.location }
        );
      }
    }

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("Create address error", error);
    return NextResponse.json({ error: "Failed to create address" }, { status: 500 });
  }
}
