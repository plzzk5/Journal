import { NextResponse } from "next/server";
import { createEntry, listEntries } from "@/lib/entries";
import type { EntryTemplate } from "@/lib/types";

export async function GET() {
  const entries = await listEntries();
  return NextResponse.json(entries);
}

export async function POST(req: Request) {
  let template: EntryTemplate = "daily";
  try {
    const j = (await req.json()) as { template?: string };
    if (j.template === "travel" || j.template === "note" || j.template === "daily") {
      template = j.template;
    }
  } catch {
    /* default */
  }
  const meta = await createEntry(template);
  return NextResponse.json(meta, { status: 201 });
}
