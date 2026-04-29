import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Address from "@/models/Address";
import Account from "@/models/Account";
import WorkerProfile from "@/models/WorkerProfile";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ addressId: string }> }
) {
  try {
    const account = await getCurrentAccount();
    if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { addressId } = await params;
    const body = await req.json();

    await connectDB();

    const existing = await Address.findOne({ _id: addressId, accountId: account._id });
    if (!existing) return NextResponse.json({ error: "Address not found" }, { status: 404 });

    if (body?.isDefault) {
      await Address.updateMany({ accountId: account._id, isDefault: true }, { isDefault: false });
    }

    const updated = await Address.findByIdAndUpdate(
      addressId,
      {
        ...(body?.label !== undefined ? { label: body.label } : {}),
        ...(body?.line1 !== undefined ? { line1: body.line1 } : {}),
        ...(body?.line2 !== undefined ? { line2: body.line2 } : {}),
        ...(body?.city !== undefined ? { city: body.city } : {}),
        ...(body?.state !== undefined ? { state: body.state } : {}),
        ...(body?.postalCode !== undefined ? { postalCode: body.postalCode } : {}),
        ...(body?.country !== undefined ? { country: body.country } : {}),
        ...(body?.landmark !== undefined ? { landmark: body.landmark } : {}),
        ...(body?.location !== undefined ? { location: body.location } : {}),
        ...(body?.isDefault !== undefined ? { isDefault: Boolean(body.isDefault) } : {}),
      },
      { new: true }
    );

    if (updated && updated.isDefault && updated.location) {
      await Account.findByIdAndUpdate(account._id, { homeLocation: updated.location });
      if (account.role === "worker") {
        await WorkerProfile.findOneAndUpdate(
          { accountId: account._id },
          { currentLocation: updated.location }
        );
      }
    }

    return NextResponse.json({ address: updated }, { status: 200 });
  } catch (error) {
    console.error("Update address error", error);
    return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ addressId: string }> }
) {
  try {
    const account = await getCurrentAccount();
    if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { addressId } = await params;

    await connectDB();
    const deleted = await Address.findOneAndDelete({ _id: addressId, accountId: account._id });

    if (!deleted) return NextResponse.json({ error: "Address not found" }, { status: 404 });

    if (deleted.isDefault) {
      const nextDefault = await Address.findOne({ accountId: account._id }).sort({ createdAt: -1 });
      if (nextDefault?.location) {
        await Account.findByIdAndUpdate(account._id, { homeLocation: nextDefault.location });
        if (account.role === "worker") {
          await WorkerProfile.findOneAndUpdate(
            { accountId: account._id },
            { currentLocation: nextDefault.location }
          );
        }
      } else {
        await Account.findByIdAndUpdate(account._id, { $unset: { homeLocation: 1 } });
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Delete address error", error);
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}
