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
    <div className="space-y-2">
      {legacyText ? (
        <p className="rounded-lg bg-paper-2/80 px-3 py-2 text-xs text-ink-muted">
          旧记录「{legacyText}」将转为颜色保存
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2" role="group" aria-label="心情色标">
        {MOOD_COLOR_PRESETS.map(({ hex, label }) => {
          const active = selectedHex === normalizeMoodHex(hex);
          return (
            <div key={hex} className="relative group/btn">
              <button
                type="button"
                aria-pressed={active}
                aria-label={label}
                onClick={() => pick(hex)}
                className={`block size-8 rounded-full border-2 shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  active
                    ? "border-ink ring-2 ring-ink/20 scale-110"
                    : "border-white/90 hover:border-ink/40 hover:scale-105"
                }`}
                style={{ backgroundColor: hex }}
              />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-paper-1 px-2 py-1 text-xs opacity-0 shadow-md transition-opacity duration-150 group-hover/btn:opacity-100">
                {label}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        {selectedHex ? (
          <span className="text-xs text-ink-muted">
            {MOOD_COLOR_PRESETS.find((p) => normalizeMoodHex(p.hex) === selectedHex)?.label ?? selectedHex}
          </span>
        ) : (
          <span className="text-xs text-ink-faint">选一个心情</span>
        )}
        {selectedHex && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-xs text-ink-faint underline-offset-2 transition hover:text-ink-muted hover:underline"
          >
            清除
          </button>
        )}
      </div>
    </div>
  );
}
