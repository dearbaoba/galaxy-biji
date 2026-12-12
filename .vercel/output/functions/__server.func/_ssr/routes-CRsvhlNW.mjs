import { i as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Y as require_react, b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as Plus, d as KeyRound, l as NotebookPen, n as User, o as Search, s as Receipt, t as X, u as ListChecks } from "../_libs/lucide-react.mjs";
import { C as showUncategorized, D as visibleTags, E as visibleCategories, O as TYPE_BADGE, b as noteSubtitle, h as firstImage, i as Frame, k as TYPE_LABEL, u as useNotes, v as noteMatches, x as noteTitle, y as noteMeta } from "./router-C95rs1AH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CRsvhlNW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TYPES = [
	{
		type: "text",
		label: "文字",
		desc: "像文档一样写，文字和图片排在一起",
		icon: NotebookPen
	},
	{
		type: "expense",
		label: "费用",
		desc: "只记花费，按币种加总",
		icon: Receipt
	},
	{
		type: "password",
		label: "账户密码",
		desc: "设主密码后加密放在本机",
		icon: KeyRound
	},
	{
		type: "profile",
		label: "个人信息",
		desc: "一条条字段，敏感内容默认遮住",
		icon: User
	},
	{
		type: "checklist",
		label: "清单",
		desc: "勾选事项，不记金额",
		icon: ListChecks
	}
];
function HomePage() {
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
	const [sheet, setSheet] = (0, import_react.useState)(false);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const navigate = useNavigate();
	const unlockedIds = new Set(Object.keys(secrets));
	const cats = visibleCategories(categories, notes, unlockedIds);
	const showNone = showUncategorized(notes, unlockedIds);
	const tagChips = visibleTags(tags, notes, secrets);
	const alive = notes.filter((n) => !n.deletedAt);
	const shown = alive.filter((n) => {
		const unlocked = n.type === "password" ? Boolean(secrets[n.id]) : true;
		return noteMatches(n, filters, n.type === "password" ? secrets[n.id] : void 0, unlocked);
	}).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	const filtering = filters.type !== "all" || filters.category !== "all" || filters.tagIds.length > 0 || filters.query.trim().length > 0;
	const typeOnly = filters.type !== "all" && filters.category === "all" && filters.tagIds.length === 0 && !filters.query.trim();
	async function pickType(type) {
		setSheet(false);
		if (type === "password" && !vaultKey) {
			setAfterVault("new-password");
			await navigate({ to: "/vault" });
			return;
		}
		const id = await createNote(type);
		if (!id) return;
		await navigate({
			to: "/notes/$noteId",
			params: { noteId: id }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
		nav: "notes",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "safe-top sticky top-0 z-20 bg-bg/95 px-4 pt-3 backdrop-blur",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-12 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "flex-1 text-2xl font-semibold",
							children: "笔记"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "grid size-11 place-items-center",
							"aria-label": searchOpen ? "关闭搜索" : "搜索",
							onClick: () => {
								setSearchOpen((v) => !v);
								if (searchOpen) setFilters({ query: "" });
							},
							children: searchOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-5" })
						})]
					}),
					searchOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mb-3",
						placeholder: "搜索标题和非秘密内容",
						value: filters.query,
						onChange: (e) => setFilters({ query: e.target.value }),
						"aria-label": "搜索"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 inline-flex rounded-full border border-stroke bg-surface-2 px-3 py-1 text-xs text-muted",
						children: "未连接谷歌网盘，记录在本机"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FilterRow, {
						label: "类型",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							on: filters.type === "all",
							onClick: () => setFilters({ type: "all" }),
							children: "全部"
						}), Object.keys(TYPE_LABEL).map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							on: filters.type === type,
							onClick: () => setFilters({ type }),
							children: TYPE_LABEL[type]
						}, type))]
					}),
					cats.length > 0 || showNone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FilterRow, {
						label: "分类",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								on: filters.category === "all",
								onClick: () => setFilters({ category: "all" }),
								children: "全部"
							}),
							showNone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								on: filters.category === "none",
								onClick: () => setFilters({ category: "none" }),
								children: "未分类"
							}) : null,
							cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								on: filters.category === c.id,
								onClick: () => setFilters({ category: c.id }),
								children: c.name
							}, c.id))
						]
					}) : null,
					tagChips.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterRow, {
						label: "标签",
						children: tagChips.map((t) => {
							const on = filters.tagIds.includes(t.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								on,
								onClick: () => setFilters({ tagIds: on ? filters.tagIds.filter((id) => id !== t.id) : [...filters.tagIds, t.id] }),
								children: t.name
							}, t.id);
						})
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 pb-28",
				children: [
					!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-sm text-muted",
						children: "正在打开…"
					}) : null,
					ready && shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-3xl border border-stroke bg-surface px-5 py-10 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-medium",
							children: alive.length === 0 ? "还没有记录" : typeOnly ? "这一类还没有记录" : "没有匹配的记录"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: filtering ? "换个筛选，或新建一条。" : "从文字、费用、密码、个人信息或清单开始。"
						})]
					}) : null,
					ready ? shown.map((note) => {
						const secret = note.type === "password" ? secrets[note.id] : void 0;
						const unlocked = note.type === "password" && Boolean(secret);
						const thumb = firstImage(note, secret);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/notes/$noteId",
							params: { noteId: note.id },
							className: "mb-3 flex gap-3 rounded-3xl border border-stroke bg-surface p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-11 shrink-0 place-items-center rounded-2xl border border-stroke bg-surface-3 text-sm font-semibold text-muted",
									children: TYPE_BADGE[note.type]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-base font-semibold",
											children: noteTitle(note, secret)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 line-clamp-2 text-sm leading-snug text-muted",
											children: noteSubtitle(note, secret)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-2 block text-xs text-faint",
											children: noteMeta(note, categories, unlocked)
										})
									]
								}),
								thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: thumb.dataUrl,
									alt: "",
									className: "size-12 shrink-0 rounded-xl object-cover"
								}) : null
							]
						}, note.id);
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "fab grid size-14 place-items-center rounded-2xl bg-primary-container text-on-primary-container shadow-lg",
				"aria-label": "新建记录",
				onClick: () => setSheet(true),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-7" })
			}),
			sheet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-40 flex items-end justify-center bg-black/60",
				role: "dialog",
				"aria-label": "新建",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sheet-body max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-bg px-4 pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "flex-1 text-lg font-semibold",
							children: "新建"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "grid size-11 place-items-center",
							onClick: () => setSheet(false),
							"aria-label": "关闭",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-3",
						children: TYPES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rounded-3xl border border-stroke bg-surface px-3 py-4 text-center",
							onClick: () => void pickType(item.type),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mx-auto grid size-11 place-items-center rounded-2xl bg-surface-3 text-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 block text-sm font-semibold",
									children: item.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs leading-snug text-faint",
									children: item.desc
								})
							]
						}, item.type))
					})]
				})
			}) : null
		]
	});
}
function FilterRow({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-2 flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-8 shrink-0 text-xs font-medium text-faint",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1",
			children
		})]
	});
}
function Chip({ on, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "chip",
		"data-on": on ? "true" : "false",
		onClick,
		children
	});
}
var SplitComponent = HomePage;
//#endregion
export { SplitComponent as component };
