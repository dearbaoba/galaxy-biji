import { create } from "zustand";
import { decryptJson, encryptJson, isPasswordPlain, makeVault, openVault } from "./crypto";
import { nowIso, sameName, uid } from "./format";
import { SEED_PASSWORD_ID, SEED_PASSWORD_PLAIN, seedPersisted } from "./seed";
import type {
  Category,
  CategoryFilter,
  CipherBlob,
  Note,
  NoteType,
  PasswordNote,
  PasswordPlain,
  Persisted,
  Tag,
  TypeFilter,
  VaultRecord,
} from "./types";

const KEY = "notes-app-v1";

export type Filters = {
  type: TypeFilter;
  category: CategoryFilter;
  tagIds: string[];
  query: string;
};

type State = Persisted & {
  ready: boolean;
  vaultKey: CryptoKey | null;
  secrets: Record<string, PasswordPlain>;
  filters: Filters;
  toast: string | null;
  afterVault: "new-password" | null;
  saveError: string | null;
  boot: () => void;
  showToast: (message: string) => void;
  setFilters: (patch: Partial<Filters>) => void;
  setAfterVault: (value: "new-password" | null) => void;
  createNote: (type: NoteType) => Promise<string | null>;
  updateNote: (note: Note) => boolean;
  savePassword: (id: string, plain: PasswordPlain) => Promise<boolean>;
  softDelete: (id: string) => boolean;
  restore: (id: string) => boolean;
  purge: (id: string) => boolean;
  addCategory: (name: string) => string | null;
  renameCategory: (id: string, name: string) => string | null;
  moveCategory: (id: string, dir: -1 | 1) => void;
  deleteCategory: (id: string) => boolean;
  addTag: (name: string) => string | null;
  renameTag: (id: string, name: string) => string | null;
  moveTag: (id: string, dir: -1 | 1) => void;
  deleteTag: (id: string) => boolean;
  mergeTags: (fromId: string, intoId: string) => Promise<boolean>;
  setupVault: (password: string) => Promise<boolean>;
  unlockVault: (password: string) => Promise<boolean>;
  lockVault: () => void;
  changeVaultPassword: (next: string) => Promise<boolean>;
  wipePasswords: () => boolean;
  setPasswordCategory: (id: string, categoryId: string | null) => boolean;
};

let toastTimer = 0;

function readStorage(): Persisted | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Persisted;
    if (!data || !Array.isArray(data.notes) || !Array.isArray(data.categories)) return null;
    return data;
  } catch {
    return null;
  }
}

function writeStorage(data: Persisted): boolean {
  if (typeof localStorage === "undefined") return false;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function pick(s: State): Persisted {
  return {
    schemaVersion: 1,
    categories: s.categories,
    tags: s.tags,
    notes: s.notes,
    vault: s.vault,
  };
}

function stampNote<T extends Note>(note: T): T {
  return { ...note, updatedAt: nowIso(), revision: note.revision + 1 };
}

async function sealPlain(key: CryptoKey, plain: PasswordPlain): Promise<{ cipher: CipherBlob; entryCount: number; displayName: string }> {
  const cipher = await encryptJson(key, plain);
  return {
    cipher,
    entryCount: plain.entries.length,
    displayName: plain.displayName.trim(),
  };
}

export const useNotes = create<State>((set, get) => ({
  ...seedPersisted(),
  ready: false,
  vaultKey: null,
  secrets: {},
  filters: { type: "all", category: "all", tagIds: [], query: "" },
  toast: null,
  afterVault: null,
  saveError: null,

  boot: () => {
    if (get().ready) return;
    const stored = readStorage();
    const data = stored ?? seedPersisted();
    if (!stored) writeStorage(data);
    set({ ...data, ready: true });
  },

  showToast: (message) => {
    window.clearTimeout(toastTimer);
    set({ toast: message });
    toastTimer = window.setTimeout(() => set({ toast: null }), 2800);
  },

  setFilters: (patch) => set({ filters: { ...get().filters, ...patch } }),
  setAfterVault: (afterVault) => set({ afterVault }),

  createNote: async (type) => {
    const id = uid();
    const createdAt = nowIso();
    const base = {
      id,
      categoryId: null as string | null,
      title: "",
      createdAt,
      updatedAt: createdAt,
      deletedAt: null as string | null,
      revision: 1,
      tagIds: [] as string[],
      blocks: [],
      attachments: [],
    };
    let note: Note;
    if (type === "text") note = { ...base, type };
    else if (type === "expense") note = { ...base, type, entries: [] };
    else if (type === "checklist") note = { ...base, type, entries: [] };
    else if (type === "profile") note = { ...base, type, entries: [] };
    else {
      const key = get().vaultKey;
      if (!key) return null;
      const plain: PasswordPlain = {
        displayName: "",
        tagIds: [],
        blocks: [],
        attachments: [],
        entries: [
          { id: uid(), order: 0, service: "", username: "", password: "", url: "", note: "" },
        ],
      };
      const sealed = await sealPlain(key, plain);
      note = {
        id,
        type: "password",
        categoryId: null,
        displayName: "",
        createdAt,
        updatedAt: createdAt,
        deletedAt: null,
        revision: 1,
        entryCount: sealed.entryCount,
        cipher: sealed.cipher,
      };
      const notes = [note, ...get().notes];
      const next = { ...pick(get()), notes };
      if (!writeStorage(next)) return null;
      set({ notes, secrets: { ...get().secrets, [id]: plain } });
      return id;
    }
    const notes = [note, ...get().notes];
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) return null;
    set({ notes, saveError: null });
    return id;
  },

  updateNote: (note) => {
    if (note.type === "password") return false;
    const notes = get().notes.map((n) => (n.id === note.id ? stampNote(note) : n));
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) {
      set({ saveError: "未能保存到本机" });
      return false;
    }
    set({ notes, saveError: null });
    return true;
  },

  savePassword: async (id, plain) => {
    const key = get().vaultKey;
    const current = get().notes.find((n) => n.id === id && n.type === "password");
    if (!key || !current) return false;
    const sealed = await sealPlain(key, plain);
    const notes = get().notes.map((n) =>
      n.id === id && n.type === "password"
        ? stampNote({
            ...n,
            displayName: sealed.displayName,
            entryCount: sealed.entryCount,
            cipher: sealed.cipher,
          })
        : n,
    );
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) {
      set({ saveError: "未能保存到本机" });
      return false;
    }
    set({ notes, secrets: { ...get().secrets, [id]: plain }, saveError: null });
    return true;
  },

  softDelete: (id) => {
    const notes = get().notes.map((n) => (n.id === id ? { ...n, deletedAt: nowIso(), updatedAt: nowIso() } : n));
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) return false;
    const secrets = { ...get().secrets };
    delete secrets[id];
    set({ notes, secrets });
    return true;
  },

  restore: (id) => {
    const notes = get().notes.map((n) => (n.id === id ? { ...n, deletedAt: null, updatedAt: nowIso() } : n));
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) return false;
    set({ notes });
    return true;
  },

  purge: (id) => {
    const notes = get().notes.filter((n) => n.id !== id);
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) return false;
    const secrets = { ...get().secrets };
    delete secrets[id];
    set({ notes, secrets });
    return true;
  },

  addCategory: (name) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
    if (get().categories.some((c) => sameName(c.name, trimmed))) return "已有同名分类";
    const order = get().categories.reduce((m, c) => Math.max(m, c.order), -1) + 1;
    const categories = [...get().categories, { id: uid(), name: trimmed, order }];
    const next = { ...pick(get()), categories };
    if (!writeStorage(next)) return "未能保存到本机";
    set({ categories });
    return null;
  },

  renameCategory: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
    if (get().categories.some((c) => c.id !== id && sameName(c.name, trimmed))) return "已有同名分类";
    const categories = get().categories.map((c) => (c.id === id ? { ...c, name: trimmed } : c));
    const next = { ...pick(get()), categories };
    if (!writeStorage(next)) return "未能保存到本机";
    set({ categories });
    return null;
  },

  moveCategory: (id, dir) => {
    const list = [...get().categories].sort((a, b) => a.order - b.order);
    const i = list.findIndex((c) => c.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    const a = list[i]!;
    const b = list[j]!;
    const categories = get().categories.map((c) => {
      if (c.id === a.id) return { ...c, order: b.order };
      if (c.id === b.id) return { ...c, order: a.order };
      return c;
    });
    const next = { ...pick(get()), categories };
    if (!writeStorage(next)) return;
    set({ categories });
  },

  deleteCategory: (id) => {
    const categories = get().categories.filter((c) => c.id !== id);
    const notes = get().notes.map((n) => (n.categoryId === id ? { ...n, categoryId: null } : n));
    const next = { ...pick(get()), categories, notes };
    if (!writeStorage(next)) return false;
    set({ categories, notes });
    return true;
  },

  addTag: (name) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
    if (get().tags.some((t) => sameName(t.name, trimmed))) return "已有同名标签";
    const order = get().tags.reduce((m, t) => Math.max(m, t.order), -1) + 1;
    const tags = [...get().tags, { id: uid(), name: trimmed, order }];
    const next = { ...pick(get()), tags };
    if (!writeStorage(next)) return "未能保存到本机";
    set({ tags });
    return null;
  },

  renameTag: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
    if (get().tags.some((t) => t.id !== id && sameName(t.name, trimmed))) return "已有同名标签";
    const tags = get().tags.map((t) => (t.id === id ? { ...t, name: trimmed } : t));
    const next = { ...pick(get()), tags };
    if (!writeStorage(next)) return "未能保存到本机";
    set({ tags });
    return null;
  },

  moveTag: (id, dir) => {
    const list = [...get().tags].sort((a, b) => a.order - b.order);
    const i = list.findIndex((t) => t.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    const a = list[i]!;
    const b = list[j]!;
    const tags = get().tags.map((t) => {
      if (t.id === a.id) return { ...t, order: b.order };
      if (t.id === b.id) return { ...t, order: a.order };
      return t;
    });
    const next = { ...pick(get()), tags };
    if (!writeStorage(next)) return;
    set({ tags });
  },

  deleteTag: (id) => {
    const tags = get().tags.filter((t) => t.id !== id);
    const notes = get().notes.map((n) =>
      n.type === "password" ? n : { ...n, tagIds: n.tagIds.filter((x) => x !== id) },
    );
    const secrets = { ...get().secrets };
    for (const key of Object.keys(secrets)) {
      const plain = secrets[key];
      if (!plain) continue;
      secrets[key] = { ...plain, tagIds: plain.tagIds.filter((x) => x !== id) };
    }
    const next = { ...pick(get()), tags, notes };
    if (!writeStorage(next)) return false;
    set({ tags, notes, secrets });
    const key = get().vaultKey;
    if (key) void resealSecrets(get, set);
    return true;
  },

  mergeTags: async (fromId, intoId) => {
    if (fromId === intoId) return false;
    const tags = get().tags.filter((t) => t.id !== fromId);
    const swap = (ids: string[]) => {
      const next = ids.map((id) => (id === fromId ? intoId : id));
      return [...new Set(next)];
    };
    const notes = get().notes.map((n) => (n.type === "password" ? n : { ...n, tagIds: swap(n.tagIds) }));
    const secrets = { ...get().secrets };
    for (const key of Object.keys(secrets)) {
      const plain = secrets[key];
      if (!plain) continue;
      secrets[key] = { ...plain, tagIds: swap(plain.tagIds) };
    }
    const next = { ...pick({ ...get(), tags, notes }), tags, notes };
    if (!writeStorage(next)) return false;
    set({ tags, notes, secrets });
    if (get().vaultKey) await resealSecrets(get, set);
    return true;
  },

  setupVault: async (password) => {
    if (password.trim().length < 4) return false;
    const made = await makeVault(password);
    const vault: VaultRecord = { salt: made.salt, checkIv: made.checkIv, checkCt: made.checkCt };
    const secrets: Record<string, PasswordPlain> = {};
    const notes: Note[] = [];
    for (const note of get().notes) {
      if (note.type !== "password" || note.cipher) {
        notes.push(note);
        continue;
      }
      const plain = note.id === SEED_PASSWORD_ID ? SEED_PASSWORD_PLAIN : emptyPlain(note.displayName);
      const sealed = await sealPlain(made.key, plain);
      secrets[note.id] = plain;
      notes.push(
        stampNote({
          ...note,
          displayName: sealed.displayName,
          entryCount: sealed.entryCount,
          cipher: sealed.cipher,
        }),
      );
    }
    const next = { ...pick(get()), vault, notes };
    if (!writeStorage(next)) return false;
    set({ vault, notes, vaultKey: made.key, secrets, saveError: null });
    return true;
  },

  unlockVault: async (password) => {
    const vault = get().vault;
    if (!vault) return false;
    const key = await openVault(password, vault);
    if (!key) return false;
    const secrets: Record<string, PasswordPlain> = {};
    for (const note of get().notes) {
      if (note.type !== "password" || !note.cipher || note.deletedAt) continue;
      try {
        const plain = await decryptJson<unknown>(key, note.cipher);
        if (isPasswordPlain(plain)) secrets[note.id] = plain;
      } catch {
        /* skip undecryptable */
      }
    }
    set({ vaultKey: key, secrets });
    return true;
  },

  lockVault: () => set({ vaultKey: null, secrets: {} }),

  changeVaultPassword: async (nextPassword) => {
    const old = get().vaultKey;
    if (!old || nextPassword.trim().length < 4) return false;
    const made = await makeVault(nextPassword);
    const notes: Note[] = [];
    const secrets = get().secrets;
    for (const note of get().notes) {
      if (note.type !== "password") {
        notes.push(note);
        continue;
      }
      const plain = secrets[note.id];
      if (!plain) {
        notes.push(note);
        continue;
      }
      const sealed = await sealPlain(made.key, plain);
      notes.push({
        ...note,
        displayName: sealed.displayName,
        entryCount: sealed.entryCount,
        cipher: sealed.cipher,
        updatedAt: nowIso(),
      });
    }
    const vault: VaultRecord = { salt: made.salt, checkIv: made.checkIv, checkCt: made.checkCt };
    const next = { ...pick(get()), vault, notes };
    if (!writeStorage(next)) return false;
    set({ vault, notes, vaultKey: made.key });
    return true;
  },

  wipePasswords: () => {
    const notes = get().notes.filter((n) => n.type !== "password");
    const next = { ...pick(get()), notes, vault: null };
    if (!writeStorage(next)) return false;
    set({ notes, vault: null, vaultKey: null, secrets: {} });
    return true;
  },

  setPasswordCategory: (id, categoryId) => {
    const notes = get().notes.map((n) =>
      n.id === id && n.type === "password" ? { ...n, categoryId, updatedAt: nowIso() } : n,
    );
    const next = { ...pick(get()), notes };
    if (!writeStorage(next)) return false;
    set({ notes });
    return true;
  },
}));

function emptyPlain(displayName: string): PasswordPlain {
  return { displayName, tagIds: [], blocks: [], attachments: [], entries: [] };
}

async function resealSecrets(
  get: () => State,
  set: (partial: Partial<State>) => void,
) {
  const key = get().vaultKey;
  if (!key) return;
  const secrets = get().secrets;
  const notes = await Promise.all(
    get().notes.map(async (note) => {
      if (note.type !== "password") return note;
      const plain = secrets[note.id];
      if (!plain) return note;
      const sealed = await sealPlain(key, plain);
      return {
        ...note,
        displayName: sealed.displayName,
        entryCount: sealed.entryCount,
        cipher: sealed.cipher,
        updatedAt: nowIso(),
      } satisfies PasswordNote;
    }),
  );
  const next: Persisted = { ...pick(get() as State), notes };
  if (!writeStorage(next)) return;
  set({ notes });
}

export function activeCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

export function activeTags(tags: Tag[]): Tag[] {
  return [...tags].sort((a, b) => a.order - b.order);
}
