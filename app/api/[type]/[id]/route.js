import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db";
import { collections } from "../../../../lib/models";
import { requireAuth } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

function guard(request, params) {
  const Model = collections[params.type];
  if (!Model) {
    return {
      error: NextResponse.json({ error: `Unknown collection "${params.type}"` }, { status: 404 }),
    };
  }
  const auth = requireAuth(request);
  if (auth.error) return { error: auth.error };
  return { Model };
}

export async function PUT(request, { params }) {
  const { Model, error } = guard(request, params);
  if (error) return error;

  await connectDB();
  try {
    const doc = await Model.findByIdAndUpdate(params.id, await request.json(), {
      new: true,
      runValidators: true,
    });
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(doc);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const { Model, error } = guard(request, params);
  if (error) return error;

  await connectDB();
  const doc = await Model.findByIdAndDelete(params.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
