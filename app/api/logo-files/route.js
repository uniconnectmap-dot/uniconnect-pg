import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

// Available logo images the editor can choose from
export async function GET() {
  let files = [];
  try {
    const logosDir = path.join(process.cwd(), "public", "logos");
    files = fs
      .readdirSync(logosDir)
      .filter((f) => /\.(png|jpe?g|svg|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b))
      .map((f) => `/logos/${f}`);
  } catch {
    // folder missing in this deployment; editor falls back to free text
  }
  return NextResponse.json(files);
}
