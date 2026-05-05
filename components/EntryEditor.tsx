"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { EntryDetail, EntryTemplate } from "@/lib/types";
import { MarkdownBody } from "./MarkdownBody";
import { MoodColorPicker } from "./MoodColorPicker";

type SaveState = "idle" | "saving" | "saved" | "error";

function snap(
  title: string,
  body: string,
  tagsRaw: string,
  mood: string,
  location: string,
  template: EntryTemplate,
  diaryDate: string,
) {
  const tags = tagsRaw
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return JSON.stringify({ title, body, tags, mood, location, template, diaryDate });
}

const templates: { value: EntryTemplate; label: string; hint: string }[] = [
  { value: "daily", label: "日常手记", hint: "流水账、备忘与心情" },
  { value: "travel", label: "旅行随笔", hint: "路线、目的地与碎片感想" },
  { value: "note", label: "短随感", hint: "金句、灵感、几句就够" },
];

export function EntryEditor({ initial }: { initial: EntryDetail }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [tagsRaw, setTagsRaw] = useState(initial.tags.join(", "));
  const [mood, setMood] = useState(initial.mood);
  const [location, setLocation] = useState(initial.location);
  const [template, setTemplate] = useState<EntryTemplate>(initial.template);
  const [diaryDate, setDiaryDate] = useState(initial.diaryDate);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [focusMode, setFocusMode] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const lastSaved = useRef(
    snap(
      initial.title,
      initial.body,
      initial.tags.join(", "),
      initial.mood,
      initial.location,
      initial.template,
      initial.diaryDate,
    ),
  );

  const tags = useMemo(
    () =>
      tagsRaw
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
    [tagsRaw],
  );

  const displayTitle = title.trim() || "未命名篇章";
  const charCount = useMemo(() => [...body].length, [body]);

  const persist = useCallback(async () => {
    const cur = snap(title, body, tagsRaw, mood, location, template, diaryDate);
    if (cur === lastSaved.current) return;
    setSaveState("saving");
    try {
      const res = await fetch(`/api/entries/${initial.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          tags,
          mood,
          location,
          template,
          diaryDate,
        }),
      });
      if (!res.ok) throw new Error("save failed");
      lastSaved.current = cur;
      setSaveState("saved");
      router.refresh();
      window.setTimeout(() => setSaveState((s) => (s === "saved" ? "idle" : s)), 2000);
    } catch {
      setSaveState("error");
    }
  }, [initial.id, title, body, tags, mood, location, template, diaryDate, tagsRaw, router]);

  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void persist();
    }, 900);
    return () => window.clearTimeout(timer.current);
  }, [title, body, tagsRaw, mood, location, template, diaryDate, persist]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        void persist();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [persist]);

  async function handleDelete() {
    const msg = `确定删除「${displayTitle}」？\n删除后无法恢复，文件会从本机移除。`;
    if (!window.confirm(msg)) return;
    const res = await fetch(`/api/entries/${initial.id}`, { method: "DELETE" });
    if (res.ok) router.push("/");
    else setSaveState("error");
  }

  const saveClass =
    saveState === "saving"
      ? "text-ink-muted"
      : saveState === "saved"
        ? "font-medium text-emerald-800"
        : saveState === "error"
          ? "font-medium text-red-800"
          : "text-ink-faint";

  const saveHint =
    saveState === "saving"
      ? "正在写入本机…"
      : saveState === "saved"
        ? "已保存到电脑"
        : saveState === "error"
          ? "保存失败，请确认应用仍在运行"
          : "停顿约 1 秒自动保存";

  return (
    <div className={focusMode ? "fixed inset-0 z-30 overflow-auto bg-paper-0 p-4 sm:p-8" : ""}>
      <div className="mx-auto max-w-3xl">
        <div
          className={`mb-6 flex flex-col gap-4 sm:-mx-1 sm:flex-row sm:items-center sm:justify-between ${
            focusMode ? "" : "sticky top-0 z-20 -mx-4 border-b border-line/60 bg-paper-0/90 px-4 py-3 backdrop-blur-sm sm:mx-0 sm:rounded-xl sm:border sm:px-4"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm text-ink-muted transition hover:bg-paper-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span aria-hidden>←</span> 回工作台
            </button>
            <span className="hidden h-4 w-px bg-line sm:block" aria-hidden />
            <span className={`text-xs ${saveClass}`} role="status" aria-live="polite">
              {saveHint}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((v) => !v)}
              className="rounded-full border border-line bg-paper-1 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-paper-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {focusMode ? "退出沉浸" : "沉浸写作"}
            </button>
            <button
              type="button"
              onClick={() => void persist()}
              className="rounded-full border border-line bg-paper-0 px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-paper-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              立即保存
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-full px-3 py-1.5 text-xs text-red-800/90 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              删除本篇
            </button>
          </div>
        </div>

        <p className="mb-4 text-xs text-ink-faint">提示：按 ⌘S（Mac）或 Ctrl+S（Windows）可立即保存，不必等自动保存。</p>

        <div className="paper-card p-5 sm:p-8">
          <label className="sr-only" htmlFor="entry-title">
            标题
          </label>
          <input
            id="entry-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="给这一篇起个名字…"
            className="mb-2 w-full border-0 bg-transparent font-serif text-2xl font-semibold text-ink outline-none placeholder:text-ink-faint sm:text-3xl"
          />
          <p className="mb-3 text-xs text-ink-faint">正文支持 Markdown，下方可切换预览。</p>
          <p className="mb-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-faint">
            <span>
              创建于{" "}
              {new Date(initial.createdAt).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })}
            </span>
            <span>
              最后编辑{" "}
              {new Date(initial.updatedAt).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </p>

          <details className="group mb-6 rounded-xl border border-line/80 bg-paper-0/50 open:bg-paper-0" open>
            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-ink-muted transition hover:text-ink [&::-webkit-details-marker]:hidden">
              <span className="inline-flex w-full items-center justify-between gap-2">
                <span>本篇信息</span>
                <span className="text-xs font-normal text-ink-faint group-open:rotate-180">▼</span>
              </span>
            </summary>
            <div className="grid gap-3 border-t border-line/60 px-4 pb-4 pt-2 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="手记日期" hint="时间轴与日历按此日期归类；默认当天">
                  <input
                    type="date"
                    value={diaryDate}
                    onChange={(e) => setDiaryDate(e.target.value)}
                    className="field-input max-w-xs"
                  />
                </Field>
              </div>
              <Field label="标签" hint="多个用中文或英文逗号分隔">
                <input
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  className="field-input"
                  placeholder="如：春、京都、独自旅行"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="心情 · 天气" hint="多色系、偏情绪暗示；点色块见名称，可不选">
                  <MoodColorPicker value={mood} onChange={setMood} />
                </Field>
              </div>
              <Field label="地点" hint="可空">
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="field-input"
                  placeholder="如：家里、高铁上、某家咖啡馆"
                />
              </Field>
              <Field label="手记类型" hint="仅作分类，可随时改">
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value as EntryTemplate)}
                  className="field-input cursor-pointer"
                >
                  {templates.map((t) => (
                    <option key={t.value} value={t.value} title={t.hint}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </details>

          <div className="mb-3 flex gap-1 rounded-full bg-paper-0 p-1" role="tablist" aria-label="正文视图">
            {(
              [
                ["edit", "编辑"],
                ["preview", "预览"],
              ] as const
            ).map(([k, lab]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`min-h-[44px] flex-1 rounded-full py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  tab === k ? "bg-ink text-paper-0 shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {lab}
              </button>
            ))}
          </div>

          {tab === "edit" ? (
            <div>
              <label className="sr-only" htmlFor="entry-body">
                正文 Markdown
              </label>
              <textarea
                id="entry-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                spellCheck={false}
                className="mt-1 min-h-[50vh] w-full resize-y rounded-xl border border-line bg-paper-0/80 p-4 font-mono text-[14px] leading-relaxed text-ink outline-none ring-accent/30 focus:ring-2"
                placeholder="从这里开始写…… 支持 **加粗**、列表、链接等 Markdown 语法。"
              />
              <p className="mt-2 text-right text-xs text-ink-faint" aria-live="polite">
                约 {charCount} 字 · 停顿输入后自动保存
              </p>
            </div>
          ) : (
            <div className="min-h-[50vh] rounded-xl border border-dashed border-line bg-paper-0/50 p-4 sm:p-6">
              <p className="mb-4 text-xs text-ink-faint">以下为渲染效果，与导出阅读体验接近。</p>
              <MarkdownBody markdown={body} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        {hint ? <span className="text-[11px] text-ink-faint">{hint}</span> : null}
      </span>
      {children}
    </div>
  );
}
