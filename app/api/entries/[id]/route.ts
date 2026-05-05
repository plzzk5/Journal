import { NextResponse } from "next/server";
import { getEntry, removeEntry, saveEntry } from "@/lib/entries";
import type { EntryTemplate } from "@/lib/types";

type Ctx = { params: { id: string } };

export async function GET(_: Request, ctx: Ctx) {
  const { id } = ctx.params;
  const e = await getEntry(id);
  if (!e) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(e);
}

export async function PUT(req: Request, ctx: Ctx) {
  const { id } = ctx.params;
  const body = (await req.json()) as {
    title?: string;
    tags?: string[];
    mood?: string;
    location?: string;
    template?: EntryTemplate;
    diaryDate?: string;
    body?: string;
  };
  if (typeof body.body !== "string") {
    return NextResponse.json({ error: "body required" }, { status: 400 });
  }
  const saved = await saveEntry(id, {
    title: body.title,
    tags: body.tags,
    mood: body.mood,
    location: body.location,
    template: body.template,
    diaryDate: body.diaryDate,
    body: body.body,
  });
  if (!saved) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(saved);
}

export async function DELETE(_: Request, ctx: Ctx) {
  const { id } = ctx.params;
  const ok = await removeEntry(id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
