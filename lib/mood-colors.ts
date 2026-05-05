/** 心情 / 天气色标：存储为 #RRGGBB；以下为高反差、偏情绪语义的高级质感色（低饱和、非荧光） */

export const MOOD_COLOR_PRESETS = [
  /** 暖金 · 开心、轻快（略提亮） */
  { hex: "#D4B041", label: "欣悦" },
  /** 冷蓝灰 · 沮丧、低落（提亮一档，仍偏沉） */
  { hex: "#4E6B88", label: "消沉" },
  /** 雾紫 · 疑惑、茫然 */
  { hex: "#9285B5", label: "惘然" },
  /** 砖红 · 愤怒、烦躁（略亮，仍非荧光） */
  { hex: "#B24E46", label: "愠意" },
  /** 苔绿 · 平静、安定 */
  { hex: "#6E8E70", label: "宁和" },
  /** 灰紫 · 焦虑、紧绷 */
  { hex: "#7A7D9A", label: "焦灼" },
  /** 鸽灰褐 · 疲惫、麻木 */
  { hex: "#9A9289", label: "倦慵" },
  /** 青黛 · 清醒、冷静 */
  { hex: "#529488", label: "澄明" },
  /** 陶珊瑚 · 期待、雀跃 */
  { hex: "#D28872", label: "瞩望" },
  /** 雾玫瑰 · 温柔、心动 */
  { hex: "#BC94A6", label: "温存" },
] as const;

export function isMoodColorHex(s: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(s.trim());
}

export function normalizeMoodHex(s: string): string {
  const t = s.trim();
  if (!isMoodColorHex(t)) return t;
  return t.toUpperCase();
}
