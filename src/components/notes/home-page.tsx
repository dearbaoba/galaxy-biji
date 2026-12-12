import { Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, ListChecks, NotebookPen, Plus, Receipt, Search, User, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  firstImage,
  noteMatches,
  noteMeta,
  noteSubtitle,
  noteTitle,
  showUncategorized,
  visibleCategories,
  visibleTags,
} from "@/lib/notes/format";
import { useNotes } from "@/lib/notes/store";
import { TYPE_BADGE, TYPE_LABEL, type NoteType } from "@/lib/notes/types";
import { Frame } from "./ui";

const TYPES: { type: NoteType; label: string; desc: string; icon: typeof NotebookPen }[] = [
  { type: "text", label: "文字", desc: "像文档一样写，文字和图片排在一起", icon: NotebookPen },
  { type: "expense", label: "费用", desc: "只记花费，按币种加总", icon: Receipt },
  { type: "password", label: "账户密码", desc: "设主密码后加密放在本机", icon: KeyRound },
  { type: "profile", label: "个人信息", desc: "一条条字段，敏感内容默认遮住", icon: User },
  { type: "checklist", label: "清单", desc: "勾选事项，不记金额", icon: ListChecks },
];

export function HomePage() {
  const ready = useNotes((s) => s.ready);
  const notes = useNotes((s) => s.notes);
  const categories = useNotes((s) => s.categories);
  const tags = useNotes((s) => s.tags);
  const filters = useNotes((s) => s.filters);
  const setFilters = useNotes((s) => s.setFilters);
  const secrets = useNotes((s) => s.secrets);
  const vaultKey = useNotes((s) => s.vaultKey);
  const createNote = useNotes((s) => s.createNote);
  const setAfterVault = useNotes((s) => s.setAfterVault);
  const [sheet, setSheet] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  const unlockedIds = new Set(Object.keys(secrets));
  const cats = visibleCategories(categories, notes, unlockedIds);
  const showNone = showUncategorized(notes, unlockedIds);
  const tagChips = visibleTags(tags, notes, secrets);
  const alive = notes.filter((n) => !n.deletedAt);
  const shown = alive
    .filter((n) => {
      const unlocked = n.type === "password" ? Boolean(secrets[n.id]) : true;
      return noteMatches(n, filters, n.type === "password" ? secrets[n.id] : undefined, unlocked);
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const filtering =
    filters.type !== "all" || filters.category !== "all" || filters.tagIds.length > 0 || filters.query.trim().length > 0;
  const typeOnly =
    filters.type !== "all" && filters.category === "all" && filters.tagIds.length === 0 && !filters.query.trim();

  async function pickType(type: NoteType) {
    setSheet(false);
    if (type === "password" && !vaultKey) {
      setAfterVault("new-password");
      await navigate({ to: "/vault" });
      return;
    }
    const id = await createNote(type);
    if (!id) return;
    await navigate({ to: "/notes/$noteId", params: { noteId: id } });
  }

  return (
    <Frame nav="notes">
      <header className="safe-top sticky top-0 z-20 bg-bg/95 px-4 pt-3 backdrop-blur">
        <div className="flex h-12 items-center">
          <h1 className="flex-1 text-2xl font-semibold">笔记</h1>
          <button
            type="button"
            className="grid size-11 place-items-center"
            aria-label={searchOpen ? "关闭搜索" : "搜索"}
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setFilters({ query: "" });
            }}
          >
            {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
        </div>
        {searchOpen ? (
          <input
            className="field mb-3"
            placeholder="搜索标题和非秘密内容"
            value={filters.query}
            onChange={(e) => setFilters({ query: e.target.value })}
            aria-label="搜索"
          />
        ) : null}
        <p className="mb-3 inline-flex rounded-full border border-stroke bg-surface-2 px-3 py-1 text-xs text-muted">
          未连接谷歌网盘，记录在本机
        </p>
        <FilterRow label="类型">
          <Chip on={filters.type === "all"} onClick={() => setFilters({ type: "all" })}>
            全部
          </Chip>
          {(Object.keys(TYPE_LABEL) as NoteType[]).map((type) => (
            <Chip key={type} on={filters.type === type} onClick={() => setFilters({ type })}>
              {TYPE_LABEL[type]}
            </Chip>
          ))}
        </FilterRow>
        {cats.length > 0 || showNone ? (
          <FilterRow label="分类">
            <Chip on={filters.category === "all"} onClick={() => setFilters({ category: "all" })}>
              全部
            </Chip>
            {showNone ? (
              <Chip on={filters.category === "none"} onClick={() => setFilters({ category: "none" })}>
                未分类
              </Chip>
            ) : null}
            {cats.map((c) => (
              <Chip key={c.id} on={filters.category === c.id} onClick={() => setFilters({ category: c.id })}>
                {c.name}
              </Chip>
            ))}
          </FilterRow>
        ) : null}
        {tagChips.length > 0 ? (
          <FilterRow label="标签">
            {tagChips.map((t) => {
              const on = filters.tagIds.includes(t.id);
              return (
                <Chip
                  key={t.id}
                  on={on}
                  onClick={() =>
                    setFilters({
                      tagIds: on ? filters.tagIds.filter((id) => id !== t.id) : [...filters.tagIds, t.id],
                    })
                  }
                >
                  {t.name}
                </Chip>
              );
            })}
          </FilterRow>
        ) : null}
      </header>

      <div className="px-4 pb-28">
        {!ready ? <p className="py-8 text-sm text-muted">正在打开…</p> : null}
        {ready && shown.length === 0 ? (
          <div className="rounded-3xl border border-stroke bg-surface px-5 py-10 text-center">
            <p className="text-base font-medium">
              {alive.length === 0 ? "还没有记录" : typeOnly ? "这一类还没有记录" : "没有匹配的记录"}
            </p>
            <p className="mt-2 text-sm text-muted">
              {filtering ? "换个筛选，或新建一条。" : "从文字、费用、密码、个人信息或清单开始。"}
            </p>
          </div>
        ) : null}
        {ready
          ? shown.map((note) => {
          const secret = note.type === "password" ? secrets[note.id] : undefined;
          const unlocked = note.type === "password" && Boolean(secret);
          const thumb = firstImage(note, secret);
          return (
            <Link
              key={note.id}
              to="/notes/$noteId"
              params={{ noteId: note.id }}
              className="mb-3 flex gap-3 rounded-3xl border border-stroke bg-surface p-4"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-stroke bg-surface-3 text-sm font-semibold text-muted">
                {TYPE_BADGE[note.type]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold">{noteTitle(note, secret)}</span>
                <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{noteSubtitle(note, secret)}</span>
                <span className="mt-2 block text-xs text-faint">{noteMeta(note, categories, unlocked)}</span>
              </span>
              {thumb ? (
                <img src={thumb.dataUrl} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
              ) : null}
            </Link>
          );
        })
          : null}
      </div>

      <button
        type="button"
        className="fab grid size-14 place-items-center rounded-2xl bg-primary-container text-on-primary-container shadow-lg"
        aria-label="新建记录"
        onClick={() => setSheet(true)}
      >
        <Plus className="size-7" />
      </button>

      {sheet ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60" role="dialog" aria-label="新建">
          <div className="sheet-body max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-bg px-4 pt-4">
            <div className="mb-3 flex items-center">
              <h2 className="flex-1 text-lg font-semibold">新建</h2>
              <button type="button" className="grid size-11 place-items-center" onClick={() => setSheet(false)} aria-label="关闭">
                <X className="size-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  className="rounded-3xl border border-stroke bg-surface px-3 py-4 text-center"
                  onClick={() => void pickType(item.type)}
                >
                  <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-surface-3 text-muted">
                    <item.icon className="size-5" />
                  </span>
                  <span className="mt-2 block text-sm font-semibold">{item.label}</span>
                  <span className="mt-1 block text-xs leading-snug text-faint">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </Frame>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="w-8 shrink-0 text-xs font-medium text-faint">{label}</span>
      <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className="chip" data-on={on ? "true" : "false"} onClick={onClick}>
      {children}
    </button>
  );
}
