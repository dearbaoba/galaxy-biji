import { formatMoney, parseMoney } from "./money";
import type {
  Attachment,
  Block,
  Category,
  CategoryFilter,
  CheckEntry,
  ExpenseEntry,
  Note,
  PasswordPlain,
  ProfileEntry,
  Tag,
  TypeFilter,
} from "./types";
import { TYPE_LABEL } from "./types";

export function uid(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function today(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(now) - start(d)) / 86_400_000);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (diff === 0) return `今天 ${hm}`;
  if (diff === 1) return "昨天";
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function normalizeBlocks(blocks: Block[]): Block[] {
  const cleaned = blocks.map((b) =>
    b.type === "paragraph" ? { ...b, text: b.text.replace(/\u00a0/g, " ").replace(/\s+$/g, "") } : b,
  );
  const empty = (b: Block) => b.type === "paragraph" && !b.text.trim();
  let s = 0;
  let e = cleaned.length;
  while (s < e && empty(cleaned[s]!)) s += 1;
  while (e > s && empty(cleaned[e - 1]!)) e -= 1;
  return cleaned.slice(s, e);
}

export function plainFromBlocks(blocks: Block[]): string {
  return blocks
    .filter((b): b is { type: "paragraph"; text: string } => b.type === "paragraph")
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join("\n");
}

export function blocksToCopy(blocks: Block[]): string {
  return blocks
    .map((b) => {
      if (b.type === "paragraph") return b.text;
      return b.caption.trim() ? `[图片：${b.caption.trim()}]` : "[图片]";
    })
    .filter((line) => line.trim() || line.startsWith("[图片"))
    .join("\n");
}

export function firstImage(note: Note, secret?: PasswordPlain): Attachment | undefined {
  if (note.type === "password") {
    if (!secret) return undefined;
    const block = secret.blocks.find((b) => b.type === "image");
    if (!block || block.type !== "image") return undefined;
    return secret.attachments.find((a) => a.id === block.attachmentId);
  }
  const block = note.blocks.find((b) => b.type === "image");
  if (!block || block.type !== "image") return undefined;
  return note.attachments.find((a) => a.id === block.attachmentId);
}

export type MoneyTotal = { currency: string; cents: bigint; text: string };

export function expenseTotals(entries: ExpenseEntry[]): MoneyTotal[] {
  const map = new Map<string, bigint>();
  for (const e of entries) {
    const cents = parseMoney(e.amount);
    if (cents == null) continue;
    const currency = (e.currency || "CNY").toUpperCase();
    map.set(currency, (map.get(currency) ?? 0n) + cents);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([currency, cents]) => ({ currency, cents, text: formatMoney(cents) }));
}

export function expenseSummary(entries: ExpenseEntry[]): string {
  const n = entries.length;
  const totals = expenseTotals(entries);
  if (totals.length === 0) return n === 0 ? "还没有费用" : `${n} 条 · 金额待补`;
  return `${n} 条 · ${totals.map((t) => `${t.currency} ${t.text}`).join(" · ")}`;
}

export function checkSummary(entries: CheckEntry[]): string {
  const total = entries.length;
  const done = entries.filter((e) => e.done).length;
  return `已勾选 ${done} · 未勾选 ${total - done} · 共 ${total}`;
}

export function profileSums(entries: ProfileEntry[]): { name: string; text: string; hidden: boolean; skipped: boolean }[] {
  const groups = new Map<string, ProfileEntry[]>();
  for (const e of entries) {
    if (e.valueType !== "number") continue;
    const name = e.name.trim();
    if (!name) continue;
    const list = groups.get(name) ?? [];
    list.push(e);
    groups.set(name, list);
  }
  const out: { name: string; text: string; hidden: boolean; skipped: boolean }[] = [];
  for (const [name, list] of groups) {
    if (list.some((e) => e.sensitive)) {
      out.push({ name, text: "", hidden: true, skipped: false });
      continue;
    }
    let sum = 0n;
    let skipped = false;
    let any = false;
    for (const e of list) {
      const cents = parseMoney(e.value.trim());
      if (cents == null) {
        if (e.value.trim()) skipped = true;
        continue;
      }
      any = true;
      sum += cents;
    }
    if (!any && !skipped) continue;
    out.push({ name, text: any ? formatMoney(sum) : "", hidden: false, skipped });
  }
  return out;
}

export function noteTitle(note: Note, secret?: PasswordPlain): string {
  if (note.type === "password") {
    const name = (secret?.displayName || note.displayName).trim();
    return name || "账户密码记录";
  }
  const title = note.title.trim();
  if (title) return title;
  if (note.type === "text") {
    const line = plainFromBlocks(note.blocks).split("\n")[0]?.trim();
    if (line) return line.slice(0, 40);
  }
  if (note.type === "checklist") {
    const text = note.entries.find((e) => e.text.trim())?.text.trim();
    if (text) return text;
  }
  if (note.type === "profile") {
    const field = note.entries.find((e) => !e.sensitive && e.value.trim());
    if (field) return field.value.trim();
  }
  const cap = note.blocks.find((b) => b.type === "image" && b.caption.trim());
  if (cap && cap.type === "image") return cap.caption.trim();
  return "无标题";
}

export function noteSubtitle(note: Note, secret?: PasswordPlain): string {
  if (note.type === "password") {
    if (!secret) return `保险库已锁定 · 含 ${note.entryCount} 条账户`;
    const first = secret.entries.find((e) => e.service.trim())?.service.trim();
    return first ? `${secret.entries.length} 条 · ${first}` : `${secret.entries.length} 条账户`;
  }
  if (note.type === "text") {
    const text = plainFromBlocks(note.blocks).replace(/\n/g, " ");
    const hasImage = note.blocks.some((b) => b.type === "image");
    if (text && hasImage) return `${text.slice(0, 42)} · 含图文`;
    if (text) return text.slice(0, 48);
    if (hasImage) return "含图片";
    return "空白正文";
  }
  if (note.type === "expense") return expenseSummary(note.entries);
  if (note.type === "checklist") return checkSummary(note.entries);
  const sensitive = note.entries.some((e) => e.sensitive);
  return `${note.entries.length} 条${sensitive ? " · 敏感字段已遮罩" : ""}`;
}

export function noteMeta(note: Note, categories: Category[], unlocked: boolean): string {
  const label = TYPE_LABEL[note.type];
  const time = formatWhen(note.updatedAt);
  if (note.type === "password" && !unlocked) return [label, time].filter(Boolean).join(" · ");
  const cat = categories.find((c) => c.id === note.categoryId)?.name;
  return [label, cat, time].filter(Boolean).join(" · ");
}

export function searchBlob(note: Note, secret?: PasswordPlain): string {
  if (note.type === "password") {
    const bits = [note.displayName];
    if (secret) {
      bits.push(secret.displayName);
      for (const e of secret.entries) bits.push(e.service, e.username, e.url, e.note);
      bits.push(plainFromBlocks(secret.blocks));
    }
    return bits.join("\n").toLowerCase();
  }
  const bits = [note.title, plainFromBlocks(note.blocks)];
  if (note.type === "expense") {
    for (const e of note.entries) bits.push(e.subject, e.counterparty, e.paymentMethod, e.note, e.amount, e.currency);
  } else if (note.type === "checklist") {
    for (const e of note.entries) bits.push(e.text);
  } else if (note.type === "profile") {
    for (const e of note.entries) {
      bits.push(e.name);
      if (!e.sensitive) bits.push(e.value);
    }
  }
  return bits.join("\n").toLowerCase();
}

export function noteMatches(
  note: Note,
  filters: { type: TypeFilter; category: CategoryFilter; tagIds: string[]; query: string },
  secret: PasswordPlain | undefined,
  unlocked: boolean,
): boolean {
  if (note.deletedAt) return false;
  if (filters.type !== "all" && note.type !== filters.type) return false;
  const lockedPassword = note.type === "password" && !unlocked;
  if (filters.category !== "all") {
    if (lockedPassword) return false;
    if (filters.category === "none") {
      if (note.categoryId) return false;
    } else if (note.categoryId !== filters.category) return false;
  }
  if (filters.tagIds.length > 0) {
    const tags = note.type === "password" ? (secret?.tagIds ?? []) : note.tagIds;
    if (lockedPassword) return false;
    if (!filters.tagIds.every((id) => tags.includes(id))) return false;
  }
  const q = filters.query.trim().toLowerCase();
  if (q && !searchBlob(note, secret).includes(q)) return false;
  return true;
}

export function visibleCategories(categories: Category[], notes: Note[], unlockedIds: Set<string>): Category[] {
  return categories
    .filter((c) =>
      notes.some((n) => {
        if (n.deletedAt) return false;
        if (n.type === "password" && !unlockedIds.has(n.id)) return false;
        return n.categoryId === c.id;
      }),
    )
    .sort((a, b) => a.order - b.order);
}

export function showUncategorized(notes: Note[], unlockedIds: Set<string>): boolean {
  return notes.some((n) => {
    if (n.deletedAt || n.categoryId) return false;
    if (n.type === "password" && !unlockedIds.has(n.id)) return false;
    return true;
  });
}

export function visibleTags(tags: Tag[], notes: Note[], secrets: Record<string, PasswordPlain>): Tag[] {
  const used = new Set<string>();
  for (const n of notes) {
    if (n.deletedAt) continue;
    if (n.type === "password") {
      for (const id of secrets[n.id]?.tagIds ?? []) used.add(id);
    } else {
      for (const id of n.tagIds) used.add(id);
    }
  }
  return tags.filter((t) => used.has(t.id)).sort((a, b) => a.order - b.order);
}

export function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}
