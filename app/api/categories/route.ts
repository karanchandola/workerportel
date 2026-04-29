import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { getMongoFriendlyError } from "@/lib/server/mongo-error";
import ServiceCategory from "@/models/ServiceCategory";
import { ensureDefaultCategories } from "@/lib/server/default-categories";

export async function GET() {
  try {
    await connectDB();
    await ensureDefaultCategories();
    const categories = await ServiceCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    console.error("Get categories error", error);
    return NextResponse.json({ error: getMongoFriendlyError(error) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (!body?.name || !body?.slug) {
      return NextResponse.json({ error: "name and slug are required" }, { status: 400 });
    }

    await connectDB();
    const category = await ServiceCategory.create({
      name: body.name,
      slug: body.slug,
      icon: body.icon,
      description: body.description,
      sortOrder: Number(body.sortOrder || 0),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Create category error", error);
    return NextResponse.json({ error: getMongoFriendlyError(error) }, { status: 500 });
  }
}
