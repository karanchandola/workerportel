import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";

export async function POST(request: Request) {
  try {
    // Basic auth check to ensure only logged-in users can upload files
    const account = await getCurrentAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Upload the file to Vercel Blob
    const blob = await put(file.name, file, { access: "public" });

    // Return the public Vercel Blob HTTPS URL back to the frontend
    return NextResponse.json({ url: blob.url });
  } catch (error) {
    console.error("Vercel Blob Upload Error:", error);
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}