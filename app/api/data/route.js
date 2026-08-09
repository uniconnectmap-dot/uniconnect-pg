import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { collections } from "../../../lib/models";

export const dynamic = "force-dynamic";

// Everything the map needs, in one request
export async function GET() {
  await connectDB();
  const entries = await Promise.all(
    Object.entries(collections).map(async ([key, Model]) => [
      key,
      await Model.find().sort({ name: 1 }).lean(),
    ])
  );
  return NextResponse.json(Object.fromEntries(entries));
}
