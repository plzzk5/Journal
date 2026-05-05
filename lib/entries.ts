import matter from "gray-matter";
import { mkdir, readdir, readFile, unlink, writeFile } from "fs/promises";
import { join } from "path";
import { isValidYMD, localDateKey } from "./dates";
import type { EntryDetail, EntryFrontmatter, EntrySummary, EntryTemplate } from "./types";

const ROOT = join(process.cwd(), "journal-data", "entries");

async function ensureDir() {
  await mkdir(ROOT, { recursive: true });
}

function q(s: string) {
  return JSON.stringify(s);
}

function wordCountBody(body: string) {
  return [...body.replace(/^\n+/, "")].length;
}

function serialize(meta: EntryFrontmatter, body: string) {
  const tagBlock =
    meta.tags.length === 0
      ? "tags: []"
      : ["tags:", ...meta.tags.map((t) => `  - ${q(t)}`)].join("\n");
  const fm = [
    "---",
    `id: ${q(meta.id)}`,
    `title: ${q(meta.title)}`,
    `createdAt: ${q(meta.createdAt)}`,
    `updatedAt: ${q(meta.updatedAt)}`,
    `diaryDate: ${q(meta.diaryDate)}`,
    tagBlock,
    `mood: ${q(meta.mood)}`,
    `location: ${q(meta.location)}`,
    `template: ${q(meta.template)}`,
    "---",
    "",
    body.replace(/^\n+/, ""),
  ].join("\n");
  return fm;
}

function normalizeFm(data: Record<string, unknown>, id: string): EntryFrontmatter {
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const template = (["daily", "travel", "note"].includes(String(data.template))
    ? data.template
    : "daily") as EntryTemplate;
  const createdAt = String(data.createdAt ?? new Date().toISOString());
  const rawDiary =
    data.diaryDate !== undefined && data.diaryDate !== null ? String(data.diaryDate).trim() : "";
  const diaryDate = isValidYMD(rawDiary)
    ? rawDiary
    : localDateKey(new Date(createdAt));

  return {
    id: String(data.id ?? id),
    title: String(data.title ?? "无标题"),
    createdAt,
    updatedAt: String(data.updatedAt ?? createdAt),
    diaryDate,
    tags,
    mood: String(data.mood ?? ""),
    location: String(data.location ?? ""),
    template,
  };
}

function excerpt(body: string) {
  const t = body.replace(/\s+/g, " ").trim();
  return t.length > 140 ? `${t.slice(0, 140)}…` : t;
}

function compareDiaryThenUpdated(a: EntrySummary, b: EntrySummary) {
  if (a.diaryDate !== b.diaryDate) return a.diaryDate < b.diaryDate ? 1 : -1;
  return a.updatedAt < b.updatedAt ? 1 : -1;
}

export async function listEntries(): Promise<EntrySummary[]> {
  await ensureDir();
  const names = await readdir(ROOT);
  const md = names.filter((n) => n.endsWith(".md"));
  const items = await Promise.all(
    md.map(async (name) => {
      const id = name.replace(/\.md$/, "");
      const raw = await readFile(join(ROOT, name), "utf-8");
      const { data, content } = matter(raw);
      const fm = normalizeFm(data as Record<string, unknown>, id);
      const body = content.replace(/^\n+/, "");
      return { ...fm, excerpt: excerpt(body), wordCount: wordCountBody(body) };
    }),
  );
  return items.sort(compareDiaryThenUpdated);
}

export async function getEntry(id: string): Promise<EntryDetail | null> {
  await ensureDir();
  const safe = id.replace(/[^a-zA-Z0-9-]/g, "");
  if (safe !== id) return null;
  try {
    const raw = await readFile(join(ROOT, `${id}.md`), "utf-8");
    const { data, content } = matter(raw);
    const fm = normalizeFm(data as Record<string, unknown>, id);
    return { ...fm, body: content.replace(/^\n+/, "") };
  } catch {
    return null;
  }
}

const bodies: Record<EntryTemplate, string> = {
  daily: "## 今日\n\n",
  travel: "## 路线\n\n## 随笔\n\n",
  note: "",
};

export async function createEntry(template: EntryTemplate = "daily"): Promise<EntryFrontmatter> {
  await ensureDir();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const day = localDateKey(new Date());
  const meta: EntryFrontmatter = {
    id,
    title: "无标题",
    createdAt: now,
    updatedAt: now,
    diaryDate: day,
    tags: [],
    mood: "",
    location: "",
    template,
  };
  await writeFile(join(ROOT, `${id}.md`), serialize(meta, bodies[template]), "utf-8");
  return meta;
}

export async function saveEntry(
  id: string,
  patch: Partial<
    Pick<EntryFrontmatter, "title" | "tags" | "mood" | "location" | "template" | "diaryDate">
  > & {
    body: string;
  },
): Promise<EntryDetail | null> {
  const cur = await getEntry(id);
  if (!cur) return null;
  const diaryDate =
    patch.diaryDate !== undefined && isValidYMD(patch.diaryDate) ? patch.diaryDate : cur.diaryDate;
  const next: EntryFrontmatter = {
    ...cur,
    ...patch,
    diaryDate,
    updatedAt: new Date().toISOString(),
    template: (patch.template ?? cur.template) as EntryTemplate,
  };
  await writeFile(join(ROOT, `${id}.md`), serialize(next, patch.body), "utf-8");
  return { ...next, body: patch.body };
}

export async function removeEntry(id: string): Promise<boolean> {
  const cur = await getEntry(id);
  if (!cur) return false;
  await unlink(join(ROOT, `${id}.md`));
  return true;
}
