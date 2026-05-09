"use client";

import { useState } from "react";
import Link from "next/link";
import { ConfirmDialog } from "./ConfirmDialog";
import type { TrashItem } from "@/lib/entries";
import { formatDiaryDateZh } from "@/lib/dates";

type Props = {
  initialItems: TrashItem[];
};

export function TrashClient({ initialItems }: Props) {
  const [items, setItems] = useState(initialItems);
  const [confirmItem, setConfirmItem] = useState<{ id: string; title: string; action: "restore" | "permanent" } | null>(null);
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);

  async function handleRestore(id: string) {
    const res = await fetch(`/api/entries/${id}?action=restore`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  async function handlePermanentDelete(id: string) {
    const res = await fetch(`/api/entries/${id}?action=permanent`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  async function handleEmptyTrash() {
    const res = await fetch("/api/trash", { method: "DELETE" });
    if (res.ok) {
      setItems([]);
    }
    setShowEmptyConfirm(false);
  }

  function getDaysRemaining(deletedAt: string): number {
    const deleted = new Date(deletedAt).getTime();
    const now = Date.now();
    const daysPassed = (now - deleted) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(7 - daysPassed));
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-paper-1/40 px-6 py-14 text-center">
        <svg className="mx-auto size-12 text-ink-faint" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        <p className="mt-4 font-serif text-base text-ink-muted">回收站是空的</p>
        <p className="mt-2 text-sm text-ink-faint">删除的篇章会出现在这里</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={() => setShowEmptyConfirm(true)}
          className="rounded-full px-4 py-2 text-sm text-red-800/80 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          清空回收站
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const daysLeft = getDaysRemaining(item.deletedAt);
          return (
            <div
              key={item.id}
              className="paper-card flex items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-ink truncate">{item.title}</h3>
                <p className="mt-1 text-xs text-ink-faint">
                  手记 {formatDiaryDateZh(item.diaryDate)} · {daysLeft} 天后自动删除
                </p>
                {item.excerpt && (
                  <p className="mt-1 text-xs text-ink-muted line-clamp-1">{item.excerpt}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmItem({ id: item.id, title: item.title, action: "restore" })}
                  className="rounded-full border border-line bg-paper-1 px-4 py-2 text-sm font-medium text-ink-muted transition hover:bg-paper-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  恢复
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmItem({ id: item.id, title: item.title, action: "permanent" })}
                  className="rounded-full px-4 py-2 text-sm text-red-800/80 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  永久删除
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={!!confirmItem}
        title={confirmItem?.action === "restore" ? `恢复「${confirmItem?.title}」？` : `永久删除「${confirmItem?.title}」？`}
        message={confirmItem?.action === "restore" ? "这篇手记将恢复到首页列表中。" : "删除后无法恢复，确定要永久删除吗？"}
        confirmText={confirmItem?.action === "restore" ? "恢复" : "永久删除"}
        danger={confirmItem?.action === "permanent"}
        onConfirm={() => {
          if (!confirmItem) return;
          if (confirmItem.action === "restore") {
            void handleRestore(confirmItem.id);
          } else {
            void handlePermanentDelete(confirmItem.id);
          }
          setConfirmItem(null);
        }}
        onCancel={() => setConfirmItem(null)}
      />

      <ConfirmDialog
        open={showEmptyConfirm}
        title="清空回收站？"
        message="所有回收站中的文件将被永久删除，无法恢复。"
        confirmText="清空"
        danger
        onConfirm={handleEmptyTrash}
        onCancel={() => setShowEmptyConfirm(false)}
      />
    </>
  );
}
