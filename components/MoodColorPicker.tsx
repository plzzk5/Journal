"use client";

import { MOOD_COLOR_PRESETS, isMoodColorHex, normalizeMoodHex } from "@/lib/mood-colors";

type Props = {
  value: string;
  onChange: (next: string) => void;
};

export function MoodColorPicker({ value, onChange }: Props) {
  const legacyText = value.trim() && !isMoodColorHex(value) ? value.trim() : null;
  const selectedHex = isMoodColorHex(value) ? normalizeMoodHex(value) : "";

  function pick(hex: string) {
    const n = normalizeMoodHex(hex);
    onChange(selectedHex === n ? "" : n);
  }

  return (
    <div className="space-y-3">
      {legacyText ? (
        <p className="rounded-lg bg-paper-2/80 px-3 py-2 text-xs leading-relaxed text-ink-muted">
          旧记录为文字「{legacyText}」。点选下方色标后将改为颜色保存。
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2" role="group" aria-label="心情或天气色标">
        {MOOD_COLOR_PRESETS.map(({ hex, label }) => {
          const active = selectedHex === normalizeMoodHex(hex);
          return (
            <button
              key={hex}
              type="button"
              title={label}
              aria-pressed={active}
              aria-label={`${label} ${active ? "已选中" : ""}`}
              onClick={() => pick(hex)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full p-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <span
                className={`block size-7 shrink-0 rounded-full border-2 shadow-sm transition-all duration-200 ${
                  active
                    ? "border-ink ring-1 ring-ink/25"
                    : "border-white/90 hover:border-ink/30 hover:shadow"
                }`}
                style={{ backgroundColor: hex }}
              />
              <span className="sr-only">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-xs font-medium text-ink-faint underline-offset-2 transition hover:text-ink-muted hover:underline"
        >
          清除色标
        </button>
        {selectedHex ? (
          <span className="text-xs text-ink-faint">
            当前：
            {MOOD_COLOR_PRESETS.find((p) => normalizeMoodHex(p.hex) === selectedHex)?.label ?? selectedHex}
          </span>
        ) : null}
      </div>
    </div>
  );
}
