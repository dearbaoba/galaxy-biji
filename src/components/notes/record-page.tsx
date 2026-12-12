import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ChevronLeft, Copy, Ellipsis, Eye, EyeOff, ImagePlus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DocEditor, type DocHandle } from "@/components/notes/doc-editor";
import { blocksToCopy, checkSummary, expenseSummary, expenseTotals, profileSums, today, uid } from "@/lib/notes/format";
import { readImageFile } from "@/lib/notes/image";
import { isValidAmount } from "@/lib/notes/money";
import { useNotes } from "@/lib/notes/store";
import type {
  Attachment,
  Block,
  CheckEntry,
  ChecklistNote,
  ExpenseEntry,
  ExpenseNote,
  PasswordEntry,
  PasswordNote,
  PasswordPlain,
  ProfileEntry,
  ProfileNote,
  ProfileValueType,
  TextNote,
} from "@/lib/notes/types";
import { TYPE_LABEL } from "@/lib/notes/types";
import { ConfirmDialog, Frame, Lightbox, StatusLine, TopBar, copyText } from "./ui";

type OpenNote = TextNote | ExpenseNote | ChecklistNote | ProfileNote;

function useOpenDraft<T extends OpenNote>(note: T) {
  const updateNote = useNotes((s) => s.updateNote);
  const [draft, setDraft] = useState(note);
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const dirty = useRef(false);
  const latest = useRef(draft);
  latest.current = draft;

  function edit(updater: (d: T) => T) {
    dirty.current = true;
    setDraft((d) => updater(d));
  }

  function flush() {
    if (!dirty.current) return true;
    const ok = updateNote(latest.current);
    if (ok) dirty.current = false;
    setStatus(ok ? "saved" : "failed");
    return ok;
  }

  useEffect(() => {
    if (!dirty.current) return;
    const t = window.setTimeout(() => flush(), 800);
    return () => window.clearTimeout(t);
  }, [draft]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) flush();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (dirty.current) updateNote(latest.current);
    };
  }, [updateNote]);

  return { draft, edit, status, flush };
}

export function RecordPage({ noteId }: { noteId: string }) {
  const ready = useNotes((s) => s.ready);
  const note = useNotes((s) => s.notes.find((n) => n.id === noteId));
  if (!ready) {
    return (
      <Frame>
        <TopBar title="笔记" backTo="/" />
      </Frame>
    );
  }
  if (!note || note.deletedAt) {
    return (
      <Frame>
        <TopBar title="笔记" backTo="/" />
        <p className="px-4 py-8 text-sm text-muted">找不到这条记录，可能已删除。</p>
        <div className="px-4">
          <Link to="/" className="btn-primary inline-flex items-center justify-center">
            回记录
          </Link>
        </div>
      </Frame>
    );
  }
  if (note.type === "password") return <PasswordRecord key={note.id} note={note} />;
  if (note.type === "text") return <TextRecord key={note.id} note={note} />;
  if (note.type === "expense") return <ExpenseRecord key={note.id} note={note} />;
  if (note.type === "checklist") return <ChecklistRecord key={note.id} note={note} />;
  return <ProfileRecord key={note.id} note={note} />;
}

function RecordMenu({ onCopy, onDelete }: { onCopy: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" className="grid size-11 place-items-center" aria-label="更多" onClick={() => setOpen((v) => !v)}>
        <Ellipsis className="size-5" />
      </button>
      {open ? (
        <div className="absolute right-0 top-11 z-30 w-40 rounded-2xl border border-stroke bg-surface p-1 shadow-lg">
          <button type="button" className="block w-full rounded-xl px-3 py-3 text-left text-sm" onClick={() => { setOpen(false); onCopy(); }}>
            复制整条
          </button>
          <button type="button" className="block w-full rounded-xl px-3 py-3 text-left text-sm text-danger" onClick={() => { setOpen(false); onDelete(); }}>
            删除这条记录
          </button>
        </div>
      ) : null}
    </div>
  );
}

function DeleteNote({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const softDelete = useNotes((s) => s.softDelete);
  const navigate = useNavigate();
  return (
    <ConfirmDialog
      open={open}
      title="删除这条记录？"
      body="删除后可在最近删除中恢复。"
      confirm="删除"
      onClose={onClose}
      onConfirm={() => {
        softDelete(id);
        onClose();
        void navigate({ to: "/" });
      }}
    />
  );
}

function TitleField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <input
      className="mb-3 w-full bg-transparent text-2xl font-semibold outline-none placeholder:text-faint"
      value={value}
      maxLength={200}
      placeholder={placeholder}
      aria-label="标题"
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function Taxonomy({
  categoryId,
  tagIds,
  onCategory,
  onTags,
}: {
  categoryId: string | null;
  tagIds: string[];
  onCategory: (id: string | null) => void;
  onTags: (ids: string[]) => void;
}) {
  const categories = useNotes((s) => s.categories);
  const tags = useNotes((s) => s.tags);
  const addCategory = useNotes((s) => s.addCategory);
  const addTag = useNotes((s) => s.addTag);
  const showToast = useNotes((s) => s.showToast);
  const sortedC = [...categories].sort((a, b) => a.order - b.order);
  const sortedT = [...tags].sort((a, b) => a.order - b.order);

  return (
    <div className="mt-6">
      <div className="mb-2 flex items-center gap-2">
        <span className="w-8 shrink-0 text-xs text-faint">分类</span>
        <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
          <button type="button" className="chip" data-on={categoryId == null ? "true" : "false"} onClick={() => onCategory(null)}>
            未分类
          </button>
          {sortedC.map((c) => (
            <button key={c.id} type="button" className="chip" data-on={categoryId === c.id ? "true" : "false"} onClick={() => onCategory(c.id)}>
              {c.name}
            </button>
          ))}
          <button
            type="button"
            className="chip"
            onClick={() => {
              const name = window.prompt("新分类");
              if (!name) return;
              const err = addCategory(name);
              if (err) showToast(err);
            }}
          >
            新建
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-8 shrink-0 text-xs text-faint">标签</span>
        <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
          {sortedT.map((t) => {
            const on = tagIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                className="chip"
                data-on={on ? "true" : "false"}
                onClick={() => onTags(on ? tagIds.filter((id) => id !== t.id) : [...tagIds, t.id])}
              >
                {t.name}
              </button>
            );
          })}
          <button
            type="button"
            className="chip"
            onClick={() => {
              const name = window.prompt("新标签");
              if (!name) return;
              const err = addTag(name);
              if (err) showToast(err);
            }}
          >
            新建
          </button>
        </div>
      </div>
    </div>
  );
}

function DocBlock({
  blocks,
  attachments,
  onBlocks,
  onAttachments,
  compact,
}: {
  blocks: Block[];
  attachments: Attachment[];
  onBlocks: (blocks: Block[]) => void;
  onAttachments: (attachments: Attachment[]) => void;
  compact?: boolean;
}) {
  const docRef = useRef<DocHandle>(null);
  const album = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [sheet, setSheet] = useState(false);
  const [light, setLight] = useState<string | null>(null);
  const showToast = useNotes((s) => s.showToast);
  const latest = useRef({ blocks, attachments });
  latest.current = { blocks, attachments };

  async function take(file: File | undefined) {
    if (!file) return;
    setSheet(false);
    try {
      const att = await readImageFile(file);
      onAttachments([...latest.current.attachments, att]);
      docRef.current?.insertImage(att);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "不支持这种图片");
    }
  }

  return (
    <div>
      <div className="sticky top-14 z-10 -mx-4 mb-2 flex gap-2 bg-bg/95 px-4 py-2 backdrop-blur">
        <button type="button" className="chip" onClick={() => setSheet(true)}>
          <ImagePlus className="mr-1 inline size-4" />
          插入图片
        </button>
      </div>
      <div className="rounded-3xl bg-surface px-4 py-4">
        <DocEditor
          ref={docRef}
          blocks={blocks}
          attachments={attachments}
          onBlocks={onBlocks}
          onCaption={(id, caption) =>
            onAttachments(latest.current.attachments.map((a) => (a.id === id ? { ...a, caption } : a)))
          }
          onRemove={(id) => onAttachments(latest.current.attachments.filter((a) => a.id !== id))}
          onOpen={setLight}
          onPasteFile={(file) => void take(file)}
          compact={compact}
        />
      </div>
      {sheet ? (
        <div className="safe-overlay fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4" role="dialog" aria-label="插入图片">
          <div className="w-full max-w-lg rounded-3xl bg-surface p-4">
            <button type="button" className="btn-quiet mb-3" onClick={() => album.current?.click()}>
              从相册选择
            </button>
            <button type="button" className="btn-quiet mb-3" onClick={() => camera.current?.click()}>
              拍照
            </button>
            <button type="button" className="btn-primary" onClick={() => setSheet(false)}>
              取消
            </button>
          </div>
        </div>
      ) : null}
      <input ref={album} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => void take(e.target.files?.[0])} />
      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void take(e.target.files?.[0])} />
      <Lightbox src={light} onClose={() => setLight(null)} />
    </div>
  );
}

function OptionalDoc(props: {
  blocks: Block[];
  attachments: Attachment[];
  onBlocks: (blocks: Block[]) => void;
  onAttachments: (attachments: Attachment[]) => void;
}) {
  const [open, setOpen] = useState(props.blocks.length > 0 || props.attachments.length > 0);
  if (!open) {
    return (
      <button type="button" className="btn-quiet mb-4" onClick={() => setOpen(true)}>
        添加图文说明
      </button>
    );
  }
  return <DocBlock {...props} compact />;
}

function Shell({
  label,
  status,
  onRetry,
  onCopy,
  onDelete,
  askDelete,
  setAskDelete,
  id,
  children,
}: {
  label: string;
  status: "idle" | "saved" | "failed";
  onRetry: () => void;
  onCopy: () => void;
  onDelete: () => void;
  askDelete: boolean;
  setAskDelete: (v: boolean) => void;
  id: string;
  children: ReactNode;
}) {
  return (
    <Frame>
      <div className="safe-top sticky top-0 z-20 flex h-14 items-center bg-bg/95 px-1 backdrop-blur">
        <Link to="/" className="grid size-11 place-items-center" aria-label="返回">
          <ChevronLeft className="size-6" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{label}</h1>
        <RecordMenu onCopy={onCopy} onDelete={() => setAskDelete(true)} />
      </div>
      <div className="px-4 pb-16">
        <StatusLine status={status} onRetry={onRetry} />
        {children}
      </div>
      <DeleteNote id={id} open={askDelete} onClose={() => setAskDelete(false)} />
    </Frame>
  );
}

function TextRecord({ note }: { note: TextNote }) {
  const { draft, edit, status, flush } = useOpenDraft(note);
  const showToast = useNotes((s) => s.showToast);
  const [askDelete, setAskDelete] = useState(false);
  return (
    <Shell
      id={note.id}
      label={TYPE_LABEL.text}
      status={status}
      onRetry={flush}
      askDelete={askDelete}
      setAskDelete={setAskDelete}
      onDelete={() => setAskDelete(true)}
      onCopy={() => void copyText([draft.title, blocksToCopy(draft.blocks)].filter(Boolean).join("\n"), showToast)}
    >
      <TitleField value={draft.title} placeholder="标题" onChange={(title) => edit((d) => ({ ...d, title }))} />
      <DocBlock
        blocks={draft.blocks}
        attachments={draft.attachments}
        onBlocks={(blocks) => edit((d) => ({ ...d, blocks }))}
        onAttachments={(attachments) => edit((d) => ({ ...d, attachments }))}
      />
      <Taxonomy
        categoryId={draft.categoryId}
        tagIds={draft.tagIds}
        onCategory={(categoryId) => edit((d) => ({ ...d, categoryId }))}
        onTags={(tagIds) => edit((d) => ({ ...d, tagIds }))}
      />
    </Shell>
  );
}

function EntryShell({
  expanded,
  onToggle,
  title,
  lines,
  children,
}: {
  expanded: boolean;
  onToggle: () => void;
  title: string;
  lines: string[];
  children: ReactNode;
}) {
  return (
    <article className="mb-3 rounded-3xl border border-stroke bg-surface">
      <button type="button" className="w-full px-4 py-3 text-left" onClick={onToggle} aria-expanded={expanded}>
        <span className="block text-base font-semibold">{title}</span>
        {!expanded
          ? lines.filter(Boolean).map((line) => (
              <span key={line} className="mt-1 block text-sm text-muted">
                {line}
              </span>
            ))
          : null}
      </button>
      {expanded ? <div className="px-4 pb-4">{children}</div> : null}
    </article>
  );
}

const CURRENCIES = ["CNY", "HKD", "USD", "EUR", "JPY"];

function reorder<T extends { order: number }>(entries: T[], index: number, dir: -1 | 1): T[] {
  const list = [...entries].sort((a, b) => a.order - b.order);
  const j = index + dir;
  if (j < 0 || j >= list.length) return entries;
  const copy = [...list];
  const a = copy[index]!;
  const b = copy[j]!;
  copy[index] = b;
  copy[j] = a;
  return copy.map((e, order) => ({ ...e, order }));
}

function ExpenseRecord({ note }: { note: ExpenseNote }) {
  const { draft, edit, status, flush } = useOpenDraft(note);
  const showToast = useNotes((s) => s.showToast);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  const [askDelete, setAskDelete] = useState(false);
  const totals = expenseTotals(draft.entries);
  const sorted = [...draft.entries].sort((a, b) => a.order - b.order);

  function patch(id: string, partial: Partial<ExpenseEntry>) {
    edit((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, ...partial } : e)) }));
  }

  return (
    <Shell
      id={note.id}
      label="费用"
      status={status}
      onRetry={flush}
      askDelete={askDelete}
      setAskDelete={setAskDelete}
      onDelete={() => setAskDelete(true)}
      onCopy={() => {
        const body = sorted
          .map((e) => [e.date, e.amount && `${e.amount} ${e.currency}`, e.subject, e.counterparty, e.note].filter(Boolean).join(" · "))
          .join("\n");
        void copyText([draft.title, expenseSummary(draft.entries), body].filter(Boolean).join("\n"), showToast);
      }}
    >
      <TitleField value={draft.title} placeholder="这组费用的标题" onChange={(title) => edit((d) => ({ ...d, title }))} />
      <div className="mb-4 rounded-3xl bg-surface px-4 py-3">
        <p className="text-xs font-medium text-faint">费用合计 · 不同币种不相加</p>
        {totals.length === 0 ? <p className="mt-2 text-sm text-muted">还没有可计入的金额</p> : null}
        {totals.map((t) => (
          <p key={t.currency} className="mt-2 flex items-baseline justify-between text-base">
            <span className="text-muted">{t.currency}</span>
            <span className="font-semibold">{t.text}</span>
          </p>
        ))}
      </div>
      {sorted.length === 0 ? <p className="mb-3 text-sm text-muted">还没有条目</p> : null}
      {sorted.map((entry, index) => {
        const invalid = entry.amount.trim().length > 0 && !isValidAmount(entry.amount);
        const line = [entry.date, entry.subject, entry.counterparty].filter(Boolean).join(" · ");
        return (
          <EntryShell
            key={entry.id}
            expanded={openId === entry.id}
            onToggle={() => setOpenId((id) => (id === entry.id ? null : entry.id))}
            title={isValidAmount(entry.amount) ? `${entry.amount} ${entry.currency}` : "金额待补"}
            lines={[line, invalid ? "金额无效，未计入" : ""]}
          >
            <label className="mb-2 block text-xs text-faint">金额</label>
            <input className="field mb-1" inputMode="decimal" value={entry.amount} placeholder="0.00" onChange={(e) => patch(entry.id, { amount: e.target.value })} />
            {invalid ? <p className="mb-2 text-sm text-danger">请填写有效金额</p> : <span className="mb-2 block" />}
            <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
              {CURRENCIES.map((c) => (
                <button key={c} type="button" className="chip" data-on={entry.currency === c ? "true" : "false"} onClick={() => patch(entry.id, { currency: c })}>
                  {c}
                </button>
              ))}
            </div>
            <label className="mb-2 block text-xs text-faint">日期</label>
            <input className="field mb-3" type="date" value={entry.date} onChange={(e) => patch(entry.id, { date: e.target.value })} />
            <label className="mb-2 block text-xs text-faint">费用科目</label>
            <input className="field mb-3" value={entry.subject} maxLength={40} onChange={(e) => patch(entry.id, { subject: e.target.value })} />
            <label className="mb-2 block text-xs text-faint">对方</label>
            <input className="field mb-3" value={entry.counterparty} maxLength={80} onChange={(e) => patch(entry.id, { counterparty: e.target.value })} />
            <label className="mb-2 block text-xs text-faint">支付方式</label>
            <input className="field mb-3" value={entry.paymentMethod} maxLength={40} onChange={(e) => patch(entry.id, { paymentMethod: e.target.value })} />
            <label className="mb-2 block text-xs text-faint">备注</label>
            <input className="field mb-3" value={entry.note} onChange={(e) => patch(entry.id, { note: e.target.value })} />
            <div className="mb-3 flex gap-2">
              <button type="button" className="chip" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, -1) }))} aria-label="上移">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className="chip" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, 1) }))} aria-label="下移">
                <ArrowDown className="size-4" />
              </button>
            </div>
            <button type="button" className="text-sm font-semibold text-danger" onClick={() => setDropId(entry.id)}>
              删除这条
            </button>
          </EntryShell>
        );
      })}
      <button
        type="button"
        className="btn-quiet mb-4"
        onClick={() => {
          const id = uid();
          edit((d) => ({
            ...d,
            entries: [
              ...d.entries,
              { id, order: d.entries.length, amount: "", currency: "CNY", date: today(), subject: "", counterparty: "", paymentMethod: "", note: "" },
            ],
          }));
          setOpenId(id);
        }}
      >
        <Plus className="mr-1 inline size-4" />
        添加一条
      </button>
      <OptionalDoc
        blocks={draft.blocks}
        attachments={draft.attachments}
        onBlocks={(blocks) => edit((d) => ({ ...d, blocks }))}
        onAttachments={(attachments) => edit((d) => ({ ...d, attachments }))}
      />
      <Taxonomy
        categoryId={draft.categoryId}
        tagIds={draft.tagIds}
        onCategory={(categoryId) => edit((d) => ({ ...d, categoryId }))}
        onTags={(tagIds) => edit((d) => ({ ...d, tagIds }))}
      />
      <ConfirmDialog
        open={dropId != null}
        title="删除这一条？"
        body="只删这一条费用，这篇记录和其他条目还在。"
        confirm="删除这一条"
        onClose={() => setDropId(null)}
        onConfirm={() => {
          const id = dropId;
          setDropId(null);
          if (!id) return;
          edit((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({ ...e, order })) }));
          setOpenId(null);
        }}
      />
    </Shell>
  );
}

function ChecklistRecord({ note }: { note: ChecklistNote }) {
  const { draft, edit, status, flush } = useOpenDraft(note);
  const updateNote = useNotes((s) => s.updateNote);
  const showToast = useNotes((s) => s.showToast);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  const [askDelete, setAskDelete] = useState(false);
  const sorted = [...draft.entries].sort((a, b) => a.order - b.order);

  function toggle(entry: CheckEntry) {
    const next = {
      ...draft,
      entries: draft.entries.map((e) => (e.id === entry.id ? { ...e, done: !e.done } : e)),
    };
    edit(() => next);
    updateNote(next);
  }

  return (
    <Shell
      id={note.id}
      label="清单"
      status={status}
      onRetry={flush}
      askDelete={askDelete}
      setAskDelete={setAskDelete}
      onDelete={() => setAskDelete(true)}
      onCopy={() => {
        const body = sorted.map((e) => `${e.done ? "☑" : "☐"} ${e.text}`).join("\n");
        void copyText([draft.title, checkSummary(draft.entries), body].filter(Boolean).join("\n"), showToast);
      }}
    >
      <TitleField value={draft.title} placeholder="清单标题" onChange={(title) => edit((d) => ({ ...d, title }))} />
      <p className="mb-3 text-sm text-muted">{checkSummary(draft.entries)}</p>
      {sorted.length === 0 ? <p className="mb-3 text-sm text-muted">还没有条目</p> : null}
      {sorted.map((entry, index) => (
        <article key={entry.id} className="mb-3 rounded-3xl border border-stroke bg-surface">
          <div className="flex items-start gap-3 px-4 py-3">
            <button
              type="button"
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border ${entry.done ? "border-primary bg-primary text-on-primary" : "border-stroke"}`}
              aria-label={entry.done ? "取消勾选" : "勾选"}
              onClick={() => toggle(entry)}
            >
              {entry.done ? "✓" : ""}
            </button>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpenId((id) => (id === entry.id ? null : entry.id))}>
              <span className={`block text-base ${entry.done ? "text-faint line-through" : ""}`}>{entry.text.trim() || "未填写"}</span>
            </button>
          </div>
          {openId === entry.id ? (
            <div className="px-4 pb-4">
              <input
                className="field mb-3"
                value={entry.text}
                placeholder="条目文字"
                onChange={(e) => edit((d) => ({ ...d, entries: d.entries.map((item) => (item.id === entry.id ? { ...item, text: e.target.value } : item)) }))}
              />
              <div className="mb-3 flex gap-2">
                <button type="button" className="chip" aria-label="上移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, -1) }))}>
                  <ArrowUp className="size-4" />
                </button>
                <button type="button" className="chip" aria-label="下移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, 1) }))}>
                  <ArrowDown className="size-4" />
                </button>
              </div>
              <button type="button" className="text-sm font-semibold text-danger" onClick={() => setDropId(entry.id)}>
                删除这条
              </button>
            </div>
          ) : null}
        </article>
      ))}
      <button
        type="button"
        className="btn-quiet mb-4"
        onClick={() => {
          const id = uid();
          edit((d) => ({ ...d, entries: [...d.entries, { id, order: d.entries.length, text: "", done: false }] }));
          setOpenId(id);
        }}
      >
        添加一条
      </button>
      <OptionalDoc
        blocks={draft.blocks}
        attachments={draft.attachments}
        onBlocks={(blocks) => edit((d) => ({ ...d, blocks }))}
        onAttachments={(attachments) => edit((d) => ({ ...d, attachments }))}
      />
      <Taxonomy
        categoryId={draft.categoryId}
        tagIds={draft.tagIds}
        onCategory={(categoryId) => edit((d) => ({ ...d, categoryId }))}
        onTags={(tagIds) => edit((d) => ({ ...d, tagIds }))}
      />
      <ConfirmDialog
        open={dropId != null}
        title="删除这一条？"
        body="只删这一条，清单还在。"
        confirm="删除这一条"
        onClose={() => setDropId(null)}
        onConfirm={() => {
          const id = dropId;
          setDropId(null);
          if (!id) return;
          edit((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({ ...e, order })) }));
        }}
      />
    </Shell>
  );
}

const VALUE_TYPES: { id: ProfileValueType; label: string }[] = [
  { id: "text", label: "文字" },
  { id: "number", label: "数值" },
  { id: "phone", label: "电话" },
  { id: "email", label: "邮箱" },
  { id: "date", label: "日期" },
];

function ProfileRecord({ note }: { note: ProfileNote }) {
  const { draft, edit, status, flush } = useOpenDraft(note);
  const showToast = useNotes((s) => s.showToast);
  const [openId, setOpenId] = useState<string | null>(null);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [dropId, setDropId] = useState<string | null>(null);
  const [askDelete, setAskDelete] = useState(false);
  const sorted = [...draft.entries].sort((a, b) => a.order - b.order);
  const sums = profileSums(draft.entries);

  function patch(id: string, partial: Partial<ProfileEntry>) {
    edit((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, ...partial } : e)) }));
  }

  return (
    <Shell
      id={note.id}
      label="个人信息"
      status={status}
      onRetry={flush}
      askDelete={askDelete}
      setAskDelete={setAskDelete}
      onDelete={() => setAskDelete(true)}
      onCopy={() => {
        const body = sorted
          .map((e) => `${e.name}：${e.sensitive ? "（已遮罩）" : e.value}`)
          .join("\n");
        void copyText([draft.title, body].filter(Boolean).join("\n"), showToast);
      }}
    >
      <TitleField value={draft.title} placeholder="标题" onChange={(title) => edit((d) => ({ ...d, title }))} />
      {sums.length > 0 ? (
        <div className="mb-4 rounded-3xl bg-surface px-4 py-3">
          <p className="text-xs font-medium text-faint">同名字段的数值</p>
          {sums.map((s) => (
            <p key={s.name} className="mt-2 flex justify-between text-sm">
              <span className="text-muted">{s.name}</span>
              <span>{s.hidden ? "已遮罩，不显示" : s.text || "有未计入的项"}{!s.hidden && s.skipped ? " · 有未计入的项" : ""}</span>
            </p>
          ))}
        </div>
      ) : null}
      {sorted.length === 0 ? <p className="mb-3 text-sm text-muted">还没有字段</p> : null}
      {sorted.map((entry, index) => {
        const revealed = shown.has(entry.id) || !entry.sensitive;
        return (
          <EntryShell
            key={entry.id}
            expanded={openId === entry.id}
            onToggle={() => setOpenId((id) => (id === entry.id ? null : entry.id))}
            title={entry.name.trim() || "未命名字段"}
            lines={[revealed ? entry.value.trim() || "未填" : "••••••"]}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-faint">{entry.sensitive ? "敏感 · 默认遮罩" : "普通字段"}</span>
              {entry.sensitive ? (
                <button
                  type="button"
                  className="chip"
                  onClick={() =>
                    setShown((prev) => {
                      const next = new Set(prev);
                      if (next.has(entry.id)) next.delete(entry.id);
                      else next.add(entry.id);
                      return next;
                    })
                  }
                >
                  {shown.has(entry.id) ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  {shown.has(entry.id) ? "遮住" : "显示"}
                </button>
              ) : null}
            </div>
            <label className="mb-2 block text-xs text-faint">字段名</label>
            <input className="field mb-3" value={entry.name} onChange={(e) => patch(entry.id, { name: e.target.value })} />
            <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
              {VALUE_TYPES.map((t) => (
                <button key={t.id} type="button" className="chip" data-on={entry.valueType === t.id ? "true" : "false"} onClick={() => patch(entry.id, { valueType: t.id })}>
                  {t.label}
                </button>
              ))}
            </div>
            <label className="mb-2 block text-xs text-faint">内容</label>
            <input
              className="field mb-3"
              type={shown.has(entry.id) || !entry.sensitive ? "text" : "password"}
              value={entry.value}
              onChange={(e) => patch(entry.id, { value: e.target.value })}
            />
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={entry.sensitive}
                onChange={(e) => patch(entry.id, { sensitive: e.target.checked })}
              />
              敏感，平时遮住
            </label>
            <div className="mb-3 flex gap-2">
              <button type="button" className="chip" aria-label="上移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, -1) }))}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className="chip" aria-label="下移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, 1) }))}>
                <ArrowDown className="size-4" />
              </button>
              <button type="button" className="chip" onClick={() => void copyText(entry.sensitive ? "" : entry.value, showToast)}>
                <Copy className="size-4" />
                复制
              </button>
            </div>
            <button type="button" className="text-sm font-semibold text-danger" onClick={() => setDropId(entry.id)}>
              删除这条
            </button>
          </EntryShell>
        );
      })}
      <button
        type="button"
        className="btn-quiet mb-4"
        onClick={() => {
          const id = uid();
          edit((d) => ({
            ...d,
            entries: [...d.entries, { id, order: d.entries.length, name: "", valueType: "text", value: "", sensitive: false }],
          }));
          setOpenId(id);
        }}
      >
        添加一条
      </button>
      <OptionalDoc
        blocks={draft.blocks}
        attachments={draft.attachments}
        onBlocks={(blocks) => edit((d) => ({ ...d, blocks }))}
        onAttachments={(attachments) => edit((d) => ({ ...d, attachments }))}
      />
      <Taxonomy
        categoryId={draft.categoryId}
        tagIds={draft.tagIds}
        onCategory={(categoryId) => edit((d) => ({ ...d, categoryId }))}
        onTags={(tagIds) => edit((d) => ({ ...d, tagIds }))}
      />
      <ConfirmDialog
        open={dropId != null}
        title="删除这一条？"
        body="只删这一个字段，其他字段还在。"
        confirm="删除这一条"
        onClose={() => setDropId(null)}
        onConfirm={() => {
          const id = dropId;
          setDropId(null);
          if (!id) return;
          edit((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({ ...e, order })) }));
        }}
      />
    </Shell>
  );
}

function PasswordRecord({ note }: { note: PasswordNote }) {
  const vault = useNotes((s) => s.vault);
  const secret = useNotes((s) => s.secrets[note.id]);
  const vaultKey = useNotes((s) => s.vaultKey);
  if (!vault || !vaultKey) return <LockedNote note={note} needsSetup={!vault} />;
  if (!secret) return <LockedNote note={note} needsSetup={false} />;
  return <PasswordEditor note={note} initial={secret} />;
}

function LockedNote({ note, needsSetup }: { note: PasswordNote; needsSetup: boolean }) {
  const unlockVault = useNotes((s) => s.unlockVault);
  const showToast = useNotes((s) => s.showToast);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const name = note.displayName.trim() || "账户密码记录";

  return (
    <Frame>
      <TopBar title="账户密码" backTo="/" />
      <div className="px-4">
        <div className="rounded-3xl border border-stroke bg-surface px-5 py-8 text-center">
          <p className="text-lg font-semibold">{name}</p>
          <p className="mt-2 text-sm text-muted">保险库已锁定 · 含 {note.entryCount} 条账户</p>
          <p className="mt-1 text-xs text-faint">锁定时不显示账号、密码和图片</p>
        </div>
        {needsSetup ? (
          <Link to="/vault" className="btn-primary mt-4 inline-flex items-center justify-center">
            设置主密码
          </Link>
        ) : (
          <form
            className="mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              void unlockVault(password).then((ok) => {
                setBusy(false);
                if (!ok) setError("主密码不正确");
                else showToast("已解锁");
              });
            }}
          >
            <input className="field" type="password" value={password} placeholder="主密码" onChange={(e) => setPassword(e.target.value)} />
            {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
            <button type="submit" className="btn-primary mt-4" disabled={busy || password.length === 0}>
              解锁
            </button>
          </form>
        )}
      </div>
    </Frame>
  );
}

function PasswordEditor({ note, initial }: { note: PasswordNote; initial: PasswordPlain }) {
  const savePassword = useNotes((s) => s.savePassword);
  const setPasswordCategory = useNotes((s) => s.setPasswordCategory);
  const showToast = useNotes((s) => s.showToast);
  const lockVault = useNotes((s) => s.lockVault);
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const [openId, setOpenId] = useState<string | null>(null);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [dropId, setDropId] = useState<string | null>(null);
  const [askDelete, setAskDelete] = useState(false);
  const dirty = useRef(false);
  const latest = useRef(draft);
  latest.current = draft;
  const categoryId = note.categoryId;

  function edit(updater: (d: PasswordPlain) => PasswordPlain) {
    dirty.current = true;
    setDraft((d) => updater(d));
  }

  async function flush() {
    if (!dirty.current) return true;
    const ok = await savePassword(note.id, latest.current);
    if (ok) dirty.current = false;
    setStatus(ok ? "saved" : "failed");
    return ok;
  }

  useEffect(() => {
    if (!dirty.current) return;
    const t = window.setTimeout(() => void flush(), 800);
    return () => window.clearTimeout(t);
  }, [draft]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden && dirty.current) void savePassword(note.id, latest.current);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (dirty.current) void savePassword(note.id, latest.current);
    };
  }, [note.id, savePassword]);

  const sorted = [...draft.entries].sort((a, b) => a.order - b.order);

  function patch(id: string, partial: Partial<PasswordEntry>) {
    edit((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, ...partial } : e)) }));
  }

  return (
    <Shell
      id={note.id}
      label="账户密码"
      status={status}
      onRetry={() => void flush()}
      askDelete={askDelete}
      setAskDelete={setAskDelete}
      onDelete={() => setAskDelete(true)}
      onCopy={() => {
        const body = sorted.map((e) => [e.service, e.username, e.url].filter(Boolean).join(" · ")).join("\n");
        void copyText([draft.displayName, body, blocksToCopy(draft.blocks)].filter(Boolean).join("\n"), showToast);
      }}
    >
      <div className="mb-3 flex justify-end">
        <button type="button" className="chip" onClick={() => void flush().then(() => lockVault())}>
          锁定
        </button>
      </div>
      <TitleField value={draft.displayName} placeholder="显示名" onChange={(displayName) => edit((d) => ({ ...d, displayName }))} />
      <p className="mb-3 text-xs text-faint">没有金额合计。密码默认不显示。</p>
      {sorted.length === 0 ? <p className="mb-3 text-sm text-muted">还没有账户</p> : null}
      {sorted.map((entry, index) => {
        const open = shown.has(entry.id);
        return (
          <article key={entry.id} className="mb-3 rounded-3xl border border-stroke bg-surface">
            <button type="button" className="w-full px-4 py-3 text-left" onClick={() => setOpenId((id) => (id === entry.id ? null : entry.id))}>
              <span className="block text-base font-semibold">{entry.service.trim() || "未填服务名"}</span>
              {openId !== entry.id ? <span className="mt-1 block text-sm text-muted">{entry.username.trim() || "未填账号"}</span> : null}
            </button>
            <div className="flex items-center gap-2 px-4 pb-3">
              <span className="min-w-0 flex-1 truncate text-sm tracking-widest text-fg">{open ? entry.password || "未填" : "••••••••"}</span>
              <button type="button" className="chip" onClick={() => setShown((prev) => { const n = new Set(prev); if (n.has(entry.id)) n.delete(entry.id); else n.add(entry.id); return n; })}>
                {open ? "隐藏" : "显示"}
              </button>
              <button type="button" className="chip" onClick={() => void copyText(entry.password, showToast, true)} disabled={!entry.password}>
                复制
              </button>
            </div>
            {openId === entry.id ? (
              <div className="px-4 pb-4">
                <label className="mb-2 block text-xs text-faint">服务名</label>
                <input className="field mb-3" value={entry.service} onChange={(e) => patch(entry.id, { service: e.target.value })} />
                <label className="mb-2 block text-xs text-faint">账号</label>
                <div className="mb-3 flex gap-2">
                  <input className="field" value={entry.username} onChange={(e) => patch(entry.id, { username: e.target.value })} />
                  <button type="button" className="chip" onClick={() => void copyText(entry.username, showToast)} disabled={!entry.username}>
                    复制
                  </button>
                </div>
                <label className="mb-2 block text-xs text-faint">密码</label>
                <input className="field mb-3" type={open ? "text" : "password"} value={entry.password} onChange={(e) => patch(entry.id, { password: e.target.value })} />
                <label className="mb-2 block text-xs text-faint">网址</label>
                <input className="field mb-3" value={entry.url} placeholder="https://" onChange={(e) => patch(entry.id, { url: e.target.value })} />
                {entry.url.trim() && !/^https?:\/\/\S+$/i.test(entry.url.trim()) ? (
                  <p className="mb-3 text-sm text-danger">打开前需要 http:// 或 https:// 开头</p>
                ) : entry.url.trim() ? (
                  <a className="mb-3 block text-sm text-primary" href={entry.url.trim()} target="_blank" rel="noreferrer">
                    打开网址
                  </a>
                ) : null}
                <label className="mb-2 block text-xs text-faint">备注</label>
                <input className="field mb-3" value={entry.note} onChange={(e) => patch(entry.id, { note: e.target.value })} />
                <div className="mb-3 flex gap-2">
                  <button type="button" className="chip" aria-label="上移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, -1) }))}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" className="chip" aria-label="下移" onClick={() => edit((d) => ({ ...d, entries: reorder(d.entries, index, 1) }))}>
                    <ArrowDown className="size-4" />
                  </button>
                </div>
                <button type="button" className="text-sm font-semibold text-danger" onClick={() => setDropId(entry.id)}>
                  删除这条
                </button>
              </div>
            ) : null}
          </article>
        );
      })}
      <button
        type="button"
        className="btn-quiet mb-4"
        onClick={() => {
          const id = uid();
          edit((d) => ({
            ...d,
            entries: [...d.entries, { id, order: d.entries.length, service: "", username: "", password: "", url: "", note: "" }],
          }));
          setOpenId(id);
        }}
      >
        添加一条
      </button>
      <OptionalDoc
        blocks={draft.blocks}
        attachments={draft.attachments}
        onBlocks={(blocks) => edit((d) => ({ ...d, blocks }))}
        onAttachments={(attachments) => edit((d) => ({ ...d, attachments }))}
      />
      <Taxonomy
        categoryId={categoryId}
        tagIds={draft.tagIds}
        onCategory={(id) => setPasswordCategory(note.id, id)}
        onTags={(tagIds) => edit((d) => ({ ...d, tagIds }))}
      />
      <ConfirmDialog
        open={dropId != null}
        title="删除这一条？"
        body="只删这一条账户，这篇记录还在。"
        confirm="删除这一条"
        onClose={() => setDropId(null)}
        onConfirm={() => {
          const id = dropId;
          setDropId(null);
          if (!id) return;
          edit((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({ ...e, order })) }));
        }}
      />
    </Shell>
  );
}
