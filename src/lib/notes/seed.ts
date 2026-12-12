import type { PasswordPlain, Persisted } from "./types";

const BOOK = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <rect width="960" height="540" fill="#2C2C2E"/>
    <rect x="150" y="70" width="310" height="400" rx="10" fill="#3A3544"/>
    <rect x="500" y="70" width="310" height="400" rx="10" fill="#242426"/>
    <path d="M480 70v400" stroke="#B7AEC8" stroke-width="6"/>
    <path d="M190 150h230M190 200h190M190 250h230M190 300h150" stroke="#E8E6E3" stroke-width="8" stroke-linecap="round"/>
    <path d="M540 150h230M540 200h180M540 250h230M540 300h140" stroke="#A6A3A0" stroke-width="8" stroke-linecap="round"/>
  </svg>`,
);

export const SEED_PASSWORD_ID = "6f1c2a90-0000-4000-8000-0000000000aa";

export const SEED_PASSWORD_PLAIN: PasswordPlain = {
  displayName: "工作邮箱",
  tagIds: [],
  blocks: [],
  attachments: [],
  entries: [
    {
      id: "pe-0001",
      order: 0,
      service: "工作邮箱",
      username: "demo@example.com",
      password: "not-a-real-password",
      url: "https://example.com",
      note: "虚构，用来试保险库",
    },
    {
      id: "pe-0002",
      order: 1,
      service: "备用邮箱",
      username: "backup@example.com",
      password: "also-not-real",
      url: "",
      note: "",
    },
  ],
};

export function seedPersisted(): Persisted {
  const stamp = "2026-12-12T01:12:00.000Z";
  return {
    schemaVersion: 1,
    categories: [
      { id: "cat-work", name: "工作", order: 0 },
      { id: "cat-life", name: "生活", order: 1 },
      { id: "cat-home", name: "家庭", order: 2 },
      { id: "cat-trip", name: "旅行", order: 3 },
    ],
    tags: [
      { id: "tag-read", name: "阅读", order: 0 },
      { id: "tag-habit", name: "习惯", order: 1 },
      { id: "tag-claim", name: "报销", order: 2 },
    ],
    vault: null,
    notes: [
      {
        id: "note-text-1",
        type: "text",
        categoryId: "cat-work",
        title: "读书笔记：原则",
        createdAt: stamp,
        updatedAt: "2026-12-12T05:04:00.000Z",
        deletedAt: null,
        revision: 1,
        tagIds: ["tag-read", "tag-habit"],
        attachments: [
          {
            id: "att-book",
            fileName: "书页.svg",
            mimeType: "image/svg+xml",
            dataUrl: `data:image/svg+xml;charset=utf-8,${BOOK}`,
            caption: "书页照片",
          },
        ],
        blocks: [
          { type: "paragraph", text: "长期主义不是短期忍耐，而是把每天可复利的小事坚持下去。" },
          { type: "image", attachmentId: "att-book", caption: "书页照片" },
          { type: "paragraph", text: "把目标拆成可检查的节奏，比一次想做完更重要。" },
        ],
      },
      {
        id: "note-text-2",
        type: "text",
        categoryId: null,
        title: "周末行程草稿",
        createdAt: stamp,
        updatedAt: "2026-12-11T23:12:00.000Z",
        deletedAt: null,
        revision: 1,
        tagIds: [],
        attachments: [],
        blocks: [
          { type: "paragraph", text: "周六上午松山湖散步，下午把要买的东西一次写完。" },
          { type: "paragraph", text: "不按页写，想到哪记到哪。" },
        ],
      },
      {
        id: "note-expense-1",
        type: "expense",
        categoryId: "cat-life",
        title: "12 月生活费用",
        createdAt: stamp,
        updatedAt: "2026-12-12T04:30:00.000Z",
        deletedAt: null,
        revision: 1,
        tagIds: ["tag-claim"],
        attachments: [],
        blocks: [],
        entries: [
          {
            id: "ee-1",
            order: 0,
            amount: "42.00",
            currency: "CNY",
            date: "2026-12-12",
            subject: "餐饮",
            counterparty: "松山湖食堂",
            paymentMethod: "银行卡",
            note: "工作日午餐",
          },
          {
            id: "ee-2",
            order: 1,
            amount: "128.50",
            currency: "CNY",
            date: "2026-12-11",
            subject: "日用",
            counterparty: "松山湖超市",
            paymentMethod: "",
            note: "",
          },
          {
            id: "ee-3",
            order: 2,
            amount: "88.00",
            currency: "HKD",
            date: "2026-12-09",
            subject: "交通",
            counterparty: "港铁",
            paymentMethod: "",
            note: "",
          },
        ],
      },
      {
        id: "note-check-1",
        type: "checklist",
        categoryId: "cat-home",
        title: "出行准备",
        createdAt: stamp,
        updatedAt: "2026-12-12T02:20:00.000Z",
        deletedAt: null,
        revision: 1,
        tagIds: [],
        attachments: [],
        blocks: [],
        entries: [
          { id: "ck-1", order: 0, text: "证件复印件", done: true },
          { id: "ck-2", order: 1, text: "充电器", done: true },
          { id: "ck-3", order: 2, text: "常用药", done: false },
          { id: "ck-4", order: 3, text: "围巾", done: false },
          { id: "ck-5", order: 4, text: "少量现金", done: false },
        ],
      },
      {
        id: "note-profile-1",
        type: "profile",
        categoryId: "cat-home",
        title: "家人联系卡",
        createdAt: stamp,
        updatedAt: "2026-12-08T08:00:00.000Z",
        deletedAt: null,
        revision: 1,
        tagIds: [],
        attachments: [],
        blocks: [],
        entries: [
          { id: "pf-1", order: 0, name: "姓名", valueType: "text", value: "陈晓", sensitive: false },
          { id: "pf-2", order: 1, name: "联系电话", valueType: "phone", value: "13800000000", sensitive: false },
          { id: "pf-3", order: 2, name: "证件号", valueType: "text", value: "440000199001010000", sensitive: true },
          { id: "pf-4", order: 3, name: "备用金", valueType: "number", value: "1200.00", sensitive: false },
          { id: "pf-5", order: 4, name: "备用金", valueType: "number", value: "800.00", sensitive: false },
        ],
      },
      {
        id: SEED_PASSWORD_ID,
        type: "password",
        categoryId: "cat-work",
        displayName: "工作邮箱",
        createdAt: stamp,
        updatedAt: "2026-12-10T03:00:00.000Z",
        deletedAt: null,
        revision: 1,
        entryCount: 2,
        cipher: null,
      },
    ],
  };
}
