import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import Report from "@/models/Report";

export async function POST(req: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!body?.reportedAccountId || !body?.reasonType || !body?.details) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();

    const report = await Report.create({
      reporterId: account._id,
      reportedAccountId: body.reportedAccountId,
      requestId: body.requestId,
      reasonType: body.reasonType,
      details: body.details,
      status: "open",
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    console.error("Create report error", error);
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 });
  }
}
