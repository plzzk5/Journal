"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="md-root max-w-none font-sans text-[15px] leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown || "（暂无正文）"}</ReactMarkdown>
    </div>
  );
}
