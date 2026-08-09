import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
  } catch {
    // fall through; readyState reflects the failure
  }
  return NextResponse.json({ ok: true, db: mongoose.connection.readyState === 1 });
}
