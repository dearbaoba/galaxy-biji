import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ChevronRight, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatWhen, noteTitle } from "@/lib/notes/format";
import { useNotes } from "@/lib/notes/store";
import { TYPE_LABEL } from "@/lib/notes/types";
import { ConfirmDialog, Frame, NameDialog, TopBar } from "./ui";

export function MePage() {
  const categories = useNotes((s) => s.categories);
  const tags = useNotes((s) => s.tags);
  const notes = useNotes((s) => s.notes);
  const vault = useNotes((s) => s.vault);
  const unlocked = useNotes((s) => s.vaultKey != null);
  const deleted = notes.filter((n) => n.deletedAt).length;
  const lockLabel = !vault ? "未设置" : unlocked ? "已解锁" : "已锁定";

  return (
    <Frame nav="me">
      <header className="safe-top px-4 pt-4">
        <h1 className="text-2xl font-semibold">我的</h1>
      </header>
      <div className="px-4 pt-4 pb-8">
        <div className="mb-3 rounded-3xl border border-stroke bg-surface p-4">
          <p className="text-base font-semibold">保存在这台设备</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            记录先写在本机。谷歌网盘同步还没接上，所以这里不会显示已同步。
          </p>
          <p className="mt-3 inline-flex rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">未连接谷歌网盘</p>
          <PhoneFit />
        </div>
        <Row to="/categories" title="分类" sub="新建、重命名、排序、删除" trail={String(categories.length)} />
        <Row to="/tags" title="标签" sub="新建、重命名、合并、删除" trail={String(tags.length)} />
        <Row to="/vault" title="保险库" sub="主密码加密账户密码" trail={lockLabel} />
        <Row to="/trash" title="最近删除" sub="恢复或彻底删除" trail={String(deleted)} />
        <div className="mt-4 rounded-3xl border border-stroke bg-surface p-4 text-sm leading-relaxed text-muted">
          可以记文字、费用、账户密码、个人信息和清单。费用只记花费，不区分收入。没有日记、待办和链接。
        </div>
      </div>
    </Frame>
  );
}

function PhoneFit() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(document.documentElement.dataset.shell === "android");
  }, []);
  if (!on) return null;
  return (
    <p className="mt-3 text-xs leading-relaxed text-faint">
      已按这块屏排过：1440×3120，3.75 倍，逻辑宽度 384。顶部打孔和底部手势条都让开了。
    </p>
  );
}

function Row({ to, title, sub, trail }: { to: "/categories" | "/tags" | "/vault" | "/trash"; title: string; sub: string; trail: string }) {
  return (
    <Link to={to} className="mb-2 flex items-center gap-3 rounded-3xl border border-stroke bg-surface px-4 py-3">
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{title}</span>
        <span className="mt-1 block text-sm text-muted">{sub}</span>
      </span>
      <span className="text-sm text-faint">{trail}</span>
      <ChevronRight className="size-4 text-faint" />
    </Link>
  );
}

export function CategoriesPage() {
  const categories = useNotes((s) => s.categories);
  const notes = useNotes((s) => s.notes);
  const addCategory = useNotes((s) => s.addCategory);
  const renameCategory = useNotes((s) => s.renameCategory);
  const moveCategory = useNotes((s) => s.moveCategory);
  const deleteCategory = useNotes((s) => s.deleteCategory);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rename, setRename] = useState<{ id: string; name: string } | null>(null);
  const [drop, setDrop] = useState<{ id: string; name: string } | null>(null);
  const list = [...categories].sort((a, b) => a.order - b.order);

  return (
    <Frame>
      <TopBar title="分类" backTo="/me" />
      <div className="px-4 pb-10">
        <p className="mb-3 text-sm text-muted">没有记录的分类不会出现在首页筛选里。删分类不会删记录。</p>
        {list.map((c, index) => {
          const count = notes.filter((n) => !n.deletedAt && n.categoryId === c.id).length;
          return (
            <div key={c.id} className="mb-2 flex items-center gap-2 rounded-3xl border border-stroke bg-surface px-3 py-3">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setError(null); setRename({ id: c.id, name: c.name }); }}>
                <span className="block text-base font-medium">{c.name}</span>
                <span className="text-xs text-faint">{count === 0 ? "没有记录" : `${count} 条`}</span>
              </button>
              <button type="button" className="grid size-11 place-items-center" aria-label="上移" disabled={index === 0} onClick={() => moveCategory(c.id, -1)}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className="grid size-11 place-items-center" aria-label="下移" disabled={index === list.length - 1} onClick={() => moveCategory(c.id, 1)}>
                <ArrowDown className="size-4" />
              </button>
              <button type="button" className="grid size-11 place-items-center text-danger" aria-label="删除分类" onClick={() => setDrop({ id: c.id, name: c.name })}>
                <Trash2 className="size-4" />
              </button>
            </div>
          );
        })}
        <button type="button" className="btn-primary mt-3" onClick={() => { setError(null); setCreating(true); }}>
          新建分类
        </button>
      </div>
      <NameDialog
        open={creating}
        title="新建分类"
        error={error}
        onClose={() => setCreating(false)}
        onSubmit={(name) => {
          const err = addCategory(name);
          if (err) setError(err);
          else setCreating(false);
        }}
      />
      <NameDialog
        open={rename != null}
        title="重命名分类"
        initial={rename?.name ?? ""}
        error={error}
        onClose={() => setRename(null)}
        onSubmit={(name) => {
          if (!rename) return;
          const err = renameCategory(rename.id, name);
          if (err) setError(err);
          else setRename(null);
        }}
      />
      <ConfirmDialog
        open={drop != null}
        title="删除这个分类？"
        body="删除分类后，其中的记录会变为未分类，记录不会被删除。"
        confirm="删除分类"
        onClose={() => setDrop(null)}
        onConfirm={() => {
          if (drop) deleteCategory(drop.id);
          setDrop(null);
        }}
      />
    </Frame>
  );
}

export function TagsPage() {
  const tags = useNotes((s) => s.tags);
  const notes = useNotes((s) => s.notes);
  const secrets = useNotes((s) => s.secrets);
  const addTag = useNotes((s) => s.addTag);
  const renameTag = useNotes((s) => s.renameTag);
  const moveTag = useNotes((s) => s.moveTag);
  const deleteTag = useNotes((s) => s.deleteTag);
  const mergeTags = useNotes((s) => s.mergeTags);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rename, setRename] = useState<{ id: string; name: string } | null>(null);
  const [drop, setDrop] = useState<{ id: string; name: string } | null>(null);
  const [merge, setMerge] = useState<string | null>(null);
  const list = [...tags].sort((a, b) => a.order - b.order);

  function used(id: string) {
    let n = 0;
    for (const note of notes) {
      if (note.deletedAt) continue;
      if (note.type === "password") {
        if (secrets[note.id]?.tagIds.includes(id)) n += 1;
      } else if (note.tagIds.includes(id)) n += 1;
    }
    return n;
  }

  return (
    <Frame>
      <TopBar title="标签" backTo="/me" />
      <div className="px-4 pb-10">
        <p className="mb-3 text-sm text-muted">删标签不会删记录。合并后，原来的标签不再单独存在。</p>
        {list.map((t, index) => (
          <div key={t.id} className="mb-2 rounded-3xl border border-stroke bg-surface px-3 py-3">
            <div className="flex items-center gap-2">
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setError(null); setRename({ id: t.id, name: t.name }); }}>
                <span className="block text-base font-medium">{t.name}</span>
                <span className="text-xs text-faint">{used(t.id)} 条</span>
              </button>
              <button type="button" className="grid size-11 place-items-center" aria-label="上移" disabled={index === 0} onClick={() => moveTag(t.id, -1)}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" className="grid size-11 place-items-center" aria-label="下移" disabled={index === list.length - 1} onClick={() => moveTag(t.id, 1)}>
                <ArrowDown className="size-4" />
              </button>
              <button type="button" className="grid size-11 place-items-center text-danger" aria-label="删除标签" onClick={() => setDrop(t)}>
                <Trash2 className="size-4" />
              </button>
            </div>
            {list.length > 1 ? (
              <button type="button" className="mt-1 text-sm text-primary" onClick={() => setMerge(t.id)}>
                合并到其他标签
              </button>
            ) : null}
          </div>
        ))}
        <button type="button" className="btn-primary mt-3" onClick={() => { setError(null); setCreating(true); }}>
          新建标签
        </button>
      </div>
      <NameDialog open={creating} title="新建标签" error={error} onClose={() => setCreating(false)} onSubmit={(name) => {
        const err = addTag(name);
        if (err) setError(err);
        else setCreating(false);
      }} />
      <NameDialog open={rename != null} title="重命名标签" initial={rename?.name ?? ""} error={error} onClose={() => setRename(null)} onSubmit={(name) => {
        if (!rename) return;
        const err = renameTag(rename.id, name);
        if (err) setError(err);
        else setRename(null);
      }} />
      <ConfirmDialog
        open={drop != null}
        title="删除这个标签？"
        body="删除标签不会删除记录。"
        confirm="删除标签"
        onClose={() => setDrop(null)}
        onConfirm={() => {
          if (drop) deleteTag(drop.id);
          setDrop(null);
        }}
      />
      {merge ? (
        <div className="safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4" role="dialog">
          <div className="w-full max-w-lg rounded-3xl bg-surface p-4">
            <h2 className="text-lg font-semibold">合并到</h2>
            <p className="mt-1 mb-3 text-sm text-muted">
              带「{list.find((t) => t.id === merge)?.name}」的记录会改挂到选中的标签。影响约 {used(merge)} 条。
            </p>
            {list.filter((t) => t.id !== merge).map((t) => (
              <button
                key={t.id}
                type="button"
                className="btn-quiet mb-2"
                onClick={() => {
                  void mergeTags(merge, t.id);
                  setMerge(null);
                }}
              >
                {t.name}
              </button>
            ))}
            <button type="button" className="btn-primary" onClick={() => setMerge(null)}>
              取消
            </button>
          </div>
        </div>
      ) : null}
    </Frame>
  );
}

export function TrashPage() {
  const notes = useNotes((s) => s.notes);
  const restore = useNotes((s) => s.restore);
  const purge = useNotes((s) => s.purge);
  const [drop, setDrop] = useState<string | null>(null);
  const list = notes.filter((n) => n.deletedAt).sort((a, b) => (b.deletedAt ?? "").localeCompare(a.deletedAt ?? ""));

  return (
    <Frame>
      <TopBar title="最近删除" backTo="/me" />
      <div className="px-4 pb-10">
        {list.length === 0 ? <p className="text-sm text-muted">最近删除是空的。</p> : null}
        {list.map((n) => (
          <div key={n.id} className="mb-2 rounded-3xl border border-stroke bg-surface px-4 py-3">
            <p className="text-base font-medium">{n.type === "password" ? n.displayName.trim() || "账户密码记录" : noteTitle(n)}</p>
            <p className="mt-1 text-xs text-faint">
              {TYPE_LABEL[n.type]} · {n.deletedAt ? formatWhen(n.deletedAt) : ""}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="chip" onClick={() => restore(n.id)}>
                恢复
              </button>
              <button type="button" className="chip" onClick={() => setDrop(n.id)}>
                彻底删除
              </button>
            </div>
          </div>
        ))}
      </div>
      <ConfirmDialog
        open={drop != null}
        title="彻底删除？"
        body="彻底删除后不能恢复。"
        confirm="彻底删除"
        onClose={() => setDrop(null)}
        onConfirm={() => {
          if (drop) purge(drop);
          setDrop(null);
        }}
      />
    </Frame>
  );
}

export function VaultPage() {
  const vault = useNotes((s) => s.vault);
  const unlocked = useNotes((s) => s.vaultKey != null);
  const setupVault = useNotes((s) => s.setupVault);
  const unlockVault = useNotes((s) => s.unlockVault);
  const changeVaultPassword = useNotes((s) => s.changeVaultPassword);
  const lockVault = useNotes((s) => s.lockVault);
  const wipePasswords = useNotes((s) => s.wipePasswords);
  const afterVault = useNotes((s) => s.afterVault);
  const setAfterVault = useNotes((s) => s.setAfterVault);
  const createNote = useNotes((s) => s.createNote);
  const showToast = useNotes((s) => s.showToast);
  const navigate = useNavigate();
  const router = useRouter();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wipe, setWipe] = useState(false);

  async function finish() {
    if (afterVault === "new-password") {
      setAfterVault(null);
      const id = await createNote("password");
      if (id) {
        await navigate({ to: "/notes/$noteId", params: { noteId: id }, replace: true });
        return;
      }
    }
    if (router.history.canGoBack()) router.history.back();
    else await navigate({ to: "/me" });
  }

  return (
    <Frame>
      <TopBar title="保险库" backTo="/me" />
      <div className="px-4 pb-10">
        <p className="mb-4 text-sm leading-relaxed text-muted">
          账户密码用主密码加密后存在本机。忘记主密码就解不开，只能删掉这些密码记录。切到后台大约一分钟会重新锁定。
        </p>
        {!vault ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (a.trim().length < 4) {
                setError("至少 4 位");
                return;
              }
              if (a !== b) {
                setError("两次输入不一致");
                return;
              }
              setBusy(true);
              void setupVault(a).then(async (ok) => {
                setBusy(false);
                if (!ok) setError("未能保存到本机");
                else {
                  showToast("主密码已设置");
                  await finish();
                }
              });
            }}
          >
            <input className="field mb-3" type="password" value={a} placeholder="主密码" onChange={(e) => setA(e.target.value)} />
            <input className="field mb-3" type="password" value={b} placeholder="再输入一次" onChange={(e) => setB(e.target.value)} />
            {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
            <button type="submit" className="btn-primary" disabled={busy}>
              设置主密码
            </button>
          </form>
        ) : null}
        {vault && !unlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              void unlockVault(a).then(async (ok) => {
                setBusy(false);
                if (!ok) setError("主密码不正确");
                else {
                  showToast("已解锁");
                  await finish();
                }
              });
            }}
          >
            <input className="field mb-3" type="password" value={a} placeholder="主密码" onChange={(e) => setA(e.target.value)} />
            {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
            <button type="submit" className="btn-primary" disabled={busy || a.length === 0}>
              解锁
            </button>
            <button type="button" className="btn-danger mt-3" onClick={() => setWipe(true)}>
              删除全部密码记录
            </button>
          </form>
        ) : null}
        {vault && unlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (a.trim().length < 4) {
                setError("至少 4 位");
                return;
              }
              if (a !== b) {
                setError("两次输入不一致");
                return;
              }
              setBusy(true);
              void changeVaultPassword(a).then((ok) => {
                setBusy(false);
                if (!ok) setError("未能保存到本机");
                else {
                  setA("");
                  setB("");
                  showToast("主密码已更改");
                }
              });
            }}
          >
            <button type="button" className="btn-quiet mb-4" onClick={() => lockVault()}>
              立即锁定
            </button>
            <p className="mb-2 text-sm text-muted">更改主密码</p>
            <input className="field mb-3" type="password" value={a} placeholder="新主密码" onChange={(e) => setA(e.target.value)} />
            <input className="field mb-3" type="password" value={b} placeholder="再输入一次" onChange={(e) => setB(e.target.value)} />
            {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
            <button type="submit" className="btn-primary" disabled={busy}>
              更改主密码
            </button>
          </form>
        ) : null}
      </div>
      <ConfirmDialog
        open={wipe}
        title="删除全部密码记录？"
        body="这些账户密码会从本机去掉，主密码也会清掉。其他笔记不受影响。"
        confirm="删除"
        onClose={() => setWipe(false)}
        onConfirm={() => {
          wipePasswords();
          setWipe(false);
          showToast("密码记录已删除");
        }}
      />
    </Frame>
  );
}
