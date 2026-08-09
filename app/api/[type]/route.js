import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { collections } from "../../../lib/models";
import { requireAuth } from "../../../lib/auth";

export const dynamic = "force-dynamic";

function getModel(type) {
  return collections[type] || null;
}

export async function GET(_request, { params }) {
  const Model = getModel(params.type);
  if (!Model) {
    return NextResponse.json({ error: `Unknown collection "${params.type}"` }, { status: 404 });
  }
  await connectDB();
  return NextResponse.json(await Model.find().sort({ name: 1 }).lean());
}

export async function POST(request, { params }) {
  const Model = getModel(params.type);
  if (!Model) {
    return NextResponse.json({ error: `Unknown collection "${params.type}"` }, { status: 404 });
  }
  const auth = requireAuth(request);
  if (auth.error) return auth.error;

  await connectDB();
  try {
    const doc = await Model.create(await request.json());
    return NextResponse.json(doc, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
