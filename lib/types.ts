export type EntryTemplate = "daily" | "travel" | "note";

export type EntryFrontmatter = {
  id: string;
  title: string;
  /** ISO 时间：首次创建 */
  createdAt: string;
  /** ISO 时间：最后编辑保存 */
  updatedAt: string;
  /** YYYY-MM-DD：手记所属日期，用于时间轴与日历归类 */
  diaryDate: string;
  tags: string[];
  mood: string;
  location: string;
  template: EntryTemplate;
};

export type EntryDetail = EntryFrontmatter & { body: string };

export type EntrySummary = EntryFrontmatter & { excerpt: string; wordCount: number };
