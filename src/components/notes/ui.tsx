import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, NotebookPen, UserRound, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useNotes } from "@/lib/notes/store";

export function NotesBoot() {
  const boot = useNotes((s) => s.boot);
  useEffect(() => {
    boot();
  }, [boot]);
  return null;
}

export function VaultWatcher() {
  const lockVault = useNotes((s) => s.lockVault);
  const unlocked = useNotes((s) => s.vaultKey != null);
  useEffect(() => {
    if (!unlocked) return;
    let timer = 0;
    const onVis = () => {
      window.clearTimeout(timer);
      if (document.hidden) timer = window.setTimeout(() => lockVault(), 60_000);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(timer);
    };
  }, [unlocked, lockVault]);
  return null;
}

export function ToastHost() {
  const toast = useNotes((s) => s.toast);
  if (!toast) return null;
  return (
    <div className="toast-host pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4">
      <p className="max-w-lg rounded-2xl bg-fg px-4 py-3 text-sm leading-snug text-bg shadow-lg">{toast}</p>
    </div>
  );
}

export async function copyText(text: string, toast: (m: string) => void, secret = false) {
  try {
    await navigator.clipboard.writeText(text);
    toast(secret ? "已复制，60 秒后清除剪贴板（若内容未变）" : "已复制");
    if (secret) {
      window.setTimeout(async () => {
        try {
          const cur = await navigator.clipboard.readText();
          if (cur === text) await navigator.clipboard.writeText("");
        } catch {
          /* clipboard read may be denied */
        }
      }, 60_000);
    }
  } catch {
    toast("未能复制");
  }
}

export function Frame({ children, nav }: { children: ReactNode; nav?: "notes" | "me" | null }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col">
      <div className="flex-1">{children}</div>
      {nav ? <BottomNav current={nav} /> : null}
    </div>
  );
}

function BottomNav({ current }: { current: "notes" | "me" }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const notesOn = current === "notes" || path === "/";
  const meOn = current === "me" || path.startsWith("/me") || path === "/categories" || path === "/tags" || path === "/trash" || path === "/vault";
  return (
    <nav className="safe-bottom sticky bottom-0 z-30 flex border-t border-line bg-surface">
      <Link
        to="/"
        className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${notesOn && current === "notes" ? "text-primary" : "text-faint"}`}
      >
        <NotebookPen className="size-5" />
        记录
      </Link>
      <Link
        to="/me"
        className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${meOn && current === "me" ? "text-primary" : "text-faint"}`}
      >
        <UserRound className="size-5" />
        我的
      </Link>
    </nav>
  );
}

export function TopBar({
  title,
  backTo,
  action,
}: {
  title: string;
  backTo?: "/" | "/me";
  action?: ReactNode;
}) {
  return (
    <header className="safe-top sticky top-0 z-20 flex h-14 items-center gap-1 bg-bg/95 px-1 backdrop-blur">
      {backTo ? (
        <Link to={backTo} className="grid size-11 place-items-center text-fg" aria-label="返回">
          <ChevronLeft className="size-6" />
        </Link>
      ) : (
        <span className="w-3" />
      )}
      <h1 className="min-w-0 flex-1 truncate text-xl font-semibold">{title}</h1>
      {action ?? <span className="w-11" />}
    </header>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirm,
  danger = true,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirm: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-3xl bg-surface p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
        <div className="mt-5 flex gap-3">
          <button type="button" className="btn-quiet" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className={danger ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
          >
            {confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

export function NameDialog({
  open,
  title,
  initial = "",
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial?: string;
  error?: string | null;
  onClose: () => void;
  onSubmit: (value: string) => void;
}) {
  if (!open) return null;
  return (
    <div className="safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog" aria-modal="true">
      <form
        className="w-full max-w-lg rounded-3xl bg-surface p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSubmit(String(data.get("name") ?? ""));
        }}
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        <input name="name" defaultValue={initial} className="field mt-4" autoFocus maxLength={20} placeholder="名称" />
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
        <div className="mt-5 flex gap-3">
          <button type="button" className="btn-quiet" onClick={onClose}>
            取消
          </button>
          <button type="submit" className="btn-primary">
            确定
          </button>
        </div>
      </form>
    </div>
  );
}

export function Lightbox({ src, onClose }: { src: string | null; onClose: () => void }) {
  if (!src) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black" role="dialog" aria-label="大图">
      <div className="safe-top flex justify-end">
        <button type="button" className="grid size-11 place-items-center text-fg" onClick={onClose} aria-label="关闭">
          <X className="size-6" />
        </button>
      </div>
      <img src={src} alt="" className="min-h-0 flex-1 object-contain" />
    </div>
  );
}

export function StatusLine({
  status,
  onRetry,
}: {
  status: "idle" | "saved" | "failed";
  onRetry: () => void;
}) {
  if (status === "idle") return null;
  if (status === "failed") {
    return (
      <p className="mb-3 flex items-center justify-between rounded-2xl bg-danger-bg px-4 py-3 text-sm text-danger">
        未能保存到本机
        <button type="button" className="font-semibold" onClick={onRetry}>
          重试
        </button>
      </p>
    );
  }
  return <p className="mb-3 text-sm text-muted">已保存到本机</p>;
}
