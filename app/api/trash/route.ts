import { NextResponse } from "next/server";
import { listTrash, emptyTrash } from "@/lib/entries";

export async function GET() {
  const items = await listTrash();
  return NextResponse.json(items);
}

export async function DELETE() {
  await emptyTrash();
  return NextResponse.json({ ok: true });
}
