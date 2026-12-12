export type NoteType = "text" | "expense" | "password" | "profile" | "checklist";

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "image"; attachmentId: string; caption: string };

export type Attachment = {
  id: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  caption: string;
};

export type ExpenseEntry = {
  id: string;
  order: number;
  amount: string;
  currency: string;
  date: string;
  subject: string;
  counterparty: string;
  paymentMethod: string;
  note: string;
};

export type CheckEntry = {
  id: string;
  order: number;
  text: string;
  done: boolean;
};

export type ProfileValueType = "text" | "number" | "date" | "phone" | "email";

export type ProfileEntry = {
  id: string;
  order: number;
  name: string;
  valueType: ProfileValueType;
  value: string;
  sensitive: boolean;
};

export type PasswordEntry = {
  id: string;
  order: number;
  service: string;
  username: string;
  password: string;
  url: string;
  note: string;
};

export type PasswordPlain = {
  displayName: string;
  tagIds: string[];
  blocks: Block[];
  attachments: Attachment[];
  entries: PasswordEntry[];
};

export type CipherBlob = { iv: string; ct: string };

type Envelope = {
  id: string;
  categoryId: string | null;
  title: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  revision: number;
  tagIds: string[];
  blocks: Block[];
  attachments: Attachment[];
};

export type TextNote = Envelope & { type: "text" };
export type ExpenseNote = Envelope & { type: "expense"; entries: ExpenseEntry[] };
export type ChecklistNote = Envelope & { type: "checklist"; entries: CheckEntry[] };
export type ProfileNote = Envelope & { type: "profile"; entries: ProfileEntry[] };

export type PasswordNote = {
  id: string;
  type: "password";
  categoryId: string | null;
  displayName: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  revision: number;
  entryCount: number;
  cipher: CipherBlob | null;
};

export type Note = TextNote | ExpenseNote | ChecklistNote | ProfileNote | PasswordNote;

export type Category = { id: string; name: string; order: number };
export type Tag = { id: string; name: string; order: number };

export type VaultRecord = {
  salt: string;
  checkIv: string;
  checkCt: string;
};

export type Persisted = {
  schemaVersion: 1;
  categories: Category[];
  tags: Tag[];
  notes: Note[];
  vault: VaultRecord | null;
};

export type TypeFilter = "all" | NoteType;
export type CategoryFilter = "all" | "none" | string;

export const TYPE_LABEL: Record<NoteType, string> = {
  text: "文字",
  expense: "费用",
  password: "账户密码",
  profile: "个人信息",
  checklist: "清单",
};

export const TYPE_BADGE: Record<NoteType, string> = {
  text: "文",
  expense: "费",
  password: "密",
  profile: "个",
  checklist: "清",
};

export function isOpenNote(
  note: Note,
): note is TextNote | ExpenseNote | ChecklistNote | ProfileNote {
  return note.type !== "password";
}
