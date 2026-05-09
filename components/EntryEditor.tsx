"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { EntryDetail, EntryTemplate } from "@/lib/types";
import { MarkdownBody } from "./MarkdownBody";
import { MoodColorPicker } from "./MoodColorPicker";
import { ConfirmDialog } from "./ConfirmDialog";

type SaveState = "idle" | "saving" | "saved" | "error";
type ViewMode = "edit" | "preview" | "split";

const DAILY_GOAL = 200;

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

const TOOLBAR_ITEMS = [
  { icon: "B", label: "加粗", syntax: "**", wrap: true, hint: "Ctrl+B" },
  { icon: "I", label: "斜体", syntax: "*", wrap: true, hint: "Ctrl+I" },
  { icon: "S", label: "删除线", syntax: "~~", wrap: true },
  { type: "divider" },
  { icon: "H", label: "标题", syntax: "## " },
  { icon: "❝", label: "引用", syntax: "> " },
  { icon: "•", label: "列表", syntax: "- " },
  { icon: "1.", label: "数字列表", syntax: "1. " },
  { type: "divider" },
  { icon: "🔗", label: "链接", syntax: "[](url)", hint: "选中文字后点击" },
  { icon: "``", label: "代码", syntax: "`", wrap: true },
  { icon: "—", label: "分割线", syntax: "\n---\n" },
] as const;

export function EntryEditor({ initial }: { initial: EntryDetail }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [tagsRaw, setTagsRaw] = useState(initial.tags.join(", "));
  const [mood, setMood] = useState(initial.mood);
  const [location, setLocation] = useState(initial.location);
  const [template, setTemplate] = useState<EntryTemplate>(initial.template);
  const [diaryDate, setDiaryDate] = useState(initial.diaryDate);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [focusMode, setFocusMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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
  const charCount = useMemo(() => [...body.replace(/\s/g, "")].length, [body]);
  const progress = useMemo(() => Math.min((charCount / DAILY_GOAL) * 100, 100), [charCount]);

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
      // 格式化快捷键
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        insertFormat("**");
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "i") {
        e.preventDefault();
        insertFormat("*");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [persist]);

  const insertFormat = useCallback((syntax: string, wrap = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = body.slice(start, end);

    let newText: string;
    let newCursorPos: number;

    if (wrap && selected) {
      // 包裹选中文字
      newText = body.slice(0, start) + syntax + selected + syntax + body.slice(end);
      newCursorPos = end + syntax.length * 2;
    } else if (wrap) {
      // 插入配对符号，光标放中间
      newText = body.slice(0, start) + syntax + syntax + body.slice(end);
      newCursorPos = start + syntax.length;
    } else {
      // 在行首插入
      const lineStart = body.lastIndexOf("\n", start - 1) + 1;
      newText = body.slice(0, lineStart) + syntax + body.slice(lineStart);
      newCursorPos = start + syntax.length;
    }

    setBody(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  }, [body]);

  async function handleDelete() {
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

  const progressColor =
    progress >= 100 ? "bg-emerald-500" : progress >= 50 ? "bg-amber-400" : "bg-accent";

  return (
    <div className={focusMode ? "fixed inset-0 z-30 overflow-auto bg-paper-0 p-4 sm:p-8" : ""}>
      <div className="mx-auto">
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
              onClick={() => setShowDeleteConfirm(true)}
              className="rounded-full px-3 py-1.5 text-xs text-red-800/90 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              删除本篇
            </button>
          </div>
        </div>

        <div className={`paper-card p-5 sm:p-8 ${focusMode ? "" : "max-w-3xl mx-auto"}`}>
          <label className="sr-only" htmlFor="entry-title">
            标题
          </label>
          <input
            id="entry-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="标题（选填）"
            className="mb-2 w-full border-0 bg-transparent font-serif text-2xl font-semibold text-ink outline-none placeholder:text-ink-faint sm:text-3xl"
          />

          {/* 进度条 */}
          <div className="mb-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper-2">
              <div
                className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-ink-muted">
              {charCount} / {DAILY_GOAL} 字
            </span>
          </div>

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
                <span>更多设置</span>
                <span className="text-xs font-normal text-ink-faint group-open:rotate-180">▼</span>
              </span>
            </summary>
            <div className="grid gap-3 border-t border-line/60 px-4 pb-4 pt-2 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="日期" hint="属于哪一天？">
                  <input
                    type="date"
                    value={diaryDate}
                    onChange={(e) => setDiaryDate(e.target.value)}
                    className="field-input max-w-xs"
                  />
                </Field>
              </div>
              <Field label="标签" hint="用逗号分隔">
                <input
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  className="field-input"
                  placeholder="比如：早餐、读书、灵感"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="心情 · 天气" hint="点色块见情绪释义">
                  <MoodColorPicker value={mood} onChange={setMood} />
                </Field>
              </div>
              <Field label="地点" hint="选填">
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="field-input"
                  placeholder="比如：家里、星巴克、地铁上"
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
                ["split", "分屏"],
                ["preview", "预览"],
              ] as const
            ).map(([k, lab]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={viewMode === k}
                onClick={() => setViewMode(k)}
                className={`min-h-[44px] flex-1 rounded-full py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  viewMode === k ? "bg-ink text-paper-0 shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {lab}
              </button>
            ))}
          </div>

          {viewMode === "edit" ? (
            <div>
              {/* 工具栏 */}
              <div className="mb-2 flex flex-wrap gap-1 rounded-lg bg-paper-1 p-2">
                {TOOLBAR_ITEMS.map((item, idx) =>
                  item.type === "divider" ? (
                    <div key={idx} className="mx-1 h-6 w-px bg-line" />
                  ) : (
                    <button
                      key={item.label}
                      type="button"
                      title={item.hint || item.label}
                      onClick={() => insertFormat(item.syntax, item.wrap)}
                      className="size-8 rounded flex items-center justify-center text-sm font-medium text-ink-muted transition hover:bg-paper-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {item.icon}
                    </button>
                  )
                )}
              </div>

              <textarea
                ref={textareaRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                spellCheck={false}
                className="mt-1 min-h-[60vh] w-full resize-none rounded-xl border border-line bg-paper-0/80 p-4 font-mono text-[14px] leading-relaxed text-ink outline-none ring-accent/30 focus:ring-2"
                placeholder="今天想写点什么？"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-ink-faint" aria-live="polite">
                  {charCount > 0 ? `已写 ${charCount} 字` : '开始写吧'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void persist();
                    router.push("/");
                  }}
                  className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  写完啦
                </button>
              </div>
            </div>
          ) : viewMode === "split" ? (
            <div className="flex gap-4">
              {/* 编辑区 */}
              <div className="flex-1 min-w-0">
                {/* 工具栏 */}
                <div className="mb-2 flex flex-wrap gap-1 rounded-lg bg-paper-1 p-2">
                  {TOOLBAR_ITEMS.map((item, idx) =>
                    item.type === "divider" ? (
                      <div key={idx} className="mx-1 h-6 w-px bg-line" />
                    ) : (
                      <button
                        key={item.label}
                        type="button"
                        title={item.hint || item.label}
                        onClick={() => insertFormat(item.syntax, item.wrap)}
                        className="size-8 rounded flex items-center justify-center text-sm font-medium text-ink-muted transition hover:bg-paper-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {item.icon}
                      </button>
                    )
                  )}
                </div>
                <textarea
                  ref={textareaRef}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  spellCheck={false}
                  className="min-h-[60vh] w-full resize-none rounded-xl border border-line bg-paper-0/80 p-4 font-mono text-[14px] leading-relaxed text-ink outline-none ring-accent/30 focus:ring-2"
                  placeholder="今天想写点什么？"
                />
              </div>

              {/* 预览区 */}
              <div className="hidden md:block flex-1 min-w-0 rounded-xl border border-dashed border-line bg-paper-0/50 p-4">
                {body.trim() ? <MarkdownBody markdown={body} /> : (
                  <p className="text-center text-ink-faint py-8">预览区域</p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-paper-0/50 p-4 sm:p-6">
              {body.trim() ? <MarkdownBody markdown={body} /> : (
                <p className="text-center text-ink-faint py-8">预览区域</p>
              )}
            </div>
          )}

          {viewMode !== "edit" && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  void persist();
                  router.push("/");
                }}
                className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                写完啦
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        title={`删除「${displayTitle}」？`}
        message="删除后无法恢复，文件会从本机移除。"
        confirmText="删除"
        cancelText="取消"
        danger
        onConfirm={() => {
          setShowDeleteConfirm(false);
          void handleDelete();
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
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
