import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/server/auth";
import fs from "fs/promises";
import path from "path";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ filename: string[] }> }
) {
  try {
    const account = await getCurrentAccount();
    if (!account) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { filename } = await params;
    const file = Array.isArray(filename) ? filename.join("/") : filename;

    const filePath = path.join(process.cwd(), "uploads", file);
    
    try {
      const stat = await fs.stat(filePath);
      if (!stat.isFile()) throw new Error("Not a file");
    } catch {
      return new NextResponse("Not Found", { status: 404 });
    }

    const buffer = await fs.readFile(filePath);

    let contentType = "application/octet-stream";
    if (filePath.endsWith(".png")) contentType = "image/png";
    if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) contentType = "image/jpeg";
    if (filePath.endsWith(".gif")) contentType = "image/gif";
    if (filePath.endsWith(".webp")) contentType = "image/webp";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch (error) {
    console.error("File serve error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
