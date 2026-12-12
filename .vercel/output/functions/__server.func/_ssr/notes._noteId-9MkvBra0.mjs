import { i as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, Y as require_react, b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as ArrowDown, c as Plus, f as ImagePlus, g as Copy, h as Ellipsis, m as EyeOff, p as Eye, v as ChevronLeft, y as ArrowUp } from "../_libs/lucide-react.mjs";
import { A as isValidAmount, S as profileSums, T as uid, _ as normalizeBlocks, a as Lightbox, c as TopBar, d as blocksToCopy, f as checkSummary, i as Frame, k as TYPE_LABEL, l as copyText, m as expenseTotals, n as Route, p as expenseSummary, r as ConfirmDialog, s as StatusLine, u as useNotes, w as today } from "./router-C95rs1AH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notes._noteId-9MkvBra0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function makeFigure(att) {
	const fig = document.createElement("figure");
	fig.dataset.attachmentId = att.id;
	fig.dataset.caption = att.caption;
	fig.contentEditable = "false";
	const img = document.createElement("img");
	img.src = att.dataUrl;
	img.alt = att.caption || "图片";
	const row = document.createElement("div");
	row.className = "cap-row";
	const input = document.createElement("input");
	input.dataset.captionInput = "1";
	input.placeholder = "图片说明";
	input.value = att.caption;
	const btn = document.createElement("button");
	btn.type = "button";
	btn.dataset.remove = "1";
	btn.textContent = "移除";
	btn.style.color = "var(--color-danger)";
	btn.style.fontSize = "0.875rem";
	btn.style.flexShrink = "0";
	row.append(input, btn);
	fig.append(img, row);
	return fig;
}
function fill(root, blocks, attachments) {
	root.replaceChildren();
	const list = blocks.length > 0 ? blocks : [{
		type: "paragraph",
		text: ""
	}];
	for (const block of list) if (block.type === "paragraph") {
		const p = document.createElement("p");
		if (block.text) p.textContent = block.text;
		else p.append(document.createElement("br"));
		root.append(p);
	} else {
		const att = attachments.find((a) => a.id === block.attachmentId);
		if (!att) {
			const p = document.createElement("p");
			p.dataset.missing = "1";
			p.textContent = "图片缺失";
			root.append(p);
		} else root.append(makeFigure({
			...att,
			caption: block.caption || att.caption
		}));
	}
}
function readBlocks(root) {
	const blocks = [];
	for (const node of Array.from(root.childNodes)) {
		if (node.nodeType === Node.TEXT_NODE) {
			const text = node.textContent ?? "";
			if (text.trim()) blocks.push({
				type: "paragraph",
				text
			});
			continue;
		}
		if (!(node instanceof HTMLElement)) continue;
		if (node.tagName === "FIGURE") {
			const id = node.dataset.attachmentId;
			if (id) blocks.push({
				type: "image",
				attachmentId: id,
				caption: node.dataset.caption ?? ""
			});
			continue;
		}
		if (node.dataset.missing === "1") continue;
		blocks.push({
			type: "paragraph",
			text: (node.innerText ?? "").replace(/\n$/, "")
		});
	}
	return normalizeBlocks(blocks);
}
function placeCaret(el) {
	const range = document.createRange();
	range.selectNodeContents(el);
	range.collapse(false);
	const sel = window.getSelection();
	sel?.removeAllRanges();
	sel?.addRange(range);
}
function insertFigureAtCaret(root, att) {
	const fig = makeFigure(att);
	const sel = window.getSelection();
	let block = null;
	if (sel && sel.rangeCount > 0 && root.contains(sel.anchorNode)) {
		let n = sel.anchorNode;
		while (n && n !== root) {
			if (n instanceof HTMLElement && n.parentElement === root) {
				block = n;
				break;
			}
			n = n.parentNode;
		}
	}
	const tail = document.createElement("p");
	tail.append(document.createElement("br"));
	if (block && block.tagName === "P") {
		const range = sel.getRangeAt(0);
		const split = document.createRange();
		split.setStart(range.startContainer, range.startOffset);
		split.setEnd(block, block.childNodes.length);
		const frag = split.extractContents();
		if (frag.textContent) tail.replaceChildren(frag);
		if (!block.textContent) block.append(document.createElement("br"));
		block.after(fig, tail);
	} else if (block) block.after(fig, tail);
	else {
		if (root.childNodes.length === 0) {
			const p = document.createElement("p");
			p.append(document.createElement("br"));
			root.append(p);
		}
		root.append(fig, tail);
	}
	placeCaret(tail);
}
var DocEditor = (0, import_react.forwardRef)(function DocEditor(props, ref) {
	const rootRef = (0, import_react.useRef)(null);
	const [pending, setPending] = (0, import_react.useState)(null);
	const seeded = (0, import_react.useRef)(props);
	(0, import_react.useLayoutEffect)(() => {
		const root = rootRef.current;
		if (!root) return;
		fill(root, seeded.current.blocks, seeded.current.attachments);
		root.classList.toggle("is-empty", readBlocks(root).length === 0);
		document.execCommand("defaultParagraphSeparator", false, "p");
	}, []);
	function emit() {
		const root = rootRef.current;
		if (!root) return;
		const next = readBlocks(root);
		root.classList.toggle("is-empty", next.length === 0);
		props.onBlocks(next);
	}
	(0, import_react.useImperativeHandle)(ref, () => ({ insertImage(att) {
		const root = rootRef.current;
		if (!root) return;
		root.classList.remove("is-empty");
		insertFigureAtCaret(root, att);
		emit();
	} }));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: rootRef,
		className: props.compact ? "doc doc-compact is-empty" : "doc is-empty",
		contentEditable: true,
		role: "textbox",
		"aria-multiline": "true",
		"aria-label": "正文",
		suppressContentEditableWarning: true,
		onInput: (e) => {
			const t = e.target;
			if (t instanceof HTMLInputElement && t.dataset.captionInput) {
				const fig = t.closest("figure");
				if (fig instanceof HTMLElement && fig.dataset.attachmentId) {
					fig.dataset.caption = t.value;
					props.onCaption(fig.dataset.attachmentId, t.value);
				}
			}
			emit();
		},
		onClick: (e) => {
			const el = e.target;
			if (!(el instanceof HTMLElement)) return;
			if (el.closest("[data-remove]")) {
				e.preventDefault();
				const fig = el.closest("figure");
				const id = fig instanceof HTMLElement ? fig.dataset.attachmentId : void 0;
				if (id) setPending(id);
				return;
			}
			if (el instanceof HTMLImageElement) props.onOpen(el.currentSrc || el.src);
		},
		onPaste: (e) => {
			const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
			if (!file) return;
			e.preventDefault();
			props.onPasteFile(file);
		}
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
		open: pending != null,
		title: "移除这张图片？",
		body: "只从正文拿掉这张图，前后的文字会留下来。",
		confirm: "移除",
		onClose: () => setPending(null),
		onConfirm: () => {
			const id = pending;
			setPending(null);
			const root = rootRef.current;
			if (!id || !root) return;
			root.querySelector(`figure[data-attachment-id="${CSS.escape(id)}"]`)?.remove();
			props.onRemove(id);
			emit();
		}
	})] });
});
async function readImageFile(file) {
	if (file.type && !file.type.startsWith("image/")) throw new Error("不支持这种图片");
	if (file.type === "image/heic" || file.type === "image/heif") throw new Error("不支持这种图片");
	const bitmap = await createImageBitmap(file).catch(() => null);
	if (!bitmap) throw new Error("不支持这种图片");
	const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		bitmap.close();
		throw new Error("不支持这种图片");
	}
	ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	let quality = .72;
	let dataUrl = canvas.toDataURL("image/jpeg", quality);
	while (dataUrl.length > 9e5 && quality > .4) {
		quality -= .12;
		dataUrl = canvas.toDataURL("image/jpeg", quality);
	}
	return {
		id: uid(),
		fileName: file.name || "图片.jpg",
		mimeType: "image/jpeg",
		dataUrl,
		caption: ""
	};
}
function useOpenDraft(note) {
	const updateNote = useNotes((s) => s.updateNote);
	const [draft, setDraft] = (0, import_react.useState)(note);
	const [status, setStatus] = (0, import_react.useState)("idle");
	const dirty = (0, import_react.useRef)(false);
	const latest = (0, import_react.useRef)(draft);
	latest.current = draft;
	function edit(updater) {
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
	(0, import_react.useEffect)(() => {
		if (!dirty.current) return;
		const t = window.setTimeout(() => flush(), 800);
		return () => window.clearTimeout(t);
	}, [draft]);
	(0, import_react.useEffect)(() => {
		const onVis = () => {
			if (document.hidden) flush();
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			document.removeEventListener("visibilitychange", onVis);
			if (dirty.current) updateNote(latest.current);
		};
	}, [updateNote]);
	return {
		draft,
		edit,
		status,
		flush
	};
}
function RecordPage({ noteId }) {
	const ready = useNotes((s) => s.ready);
	const note = useNotes((s) => s.notes.find((n) => n.id === noteId));
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
		title: "笔记",
		backTo: "/"
	}) });
	if (!note || note.deletedAt) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "笔记",
			backTo: "/"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "px-4 py-8 text-sm text-muted",
			children: "找不到这条记录，可能已删除。"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "btn-primary inline-flex items-center justify-center",
				children: "回记录"
			})
		})
	] });
	if (note.type === "password") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordRecord, { note }, note.id);
	if (note.type === "text") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextRecord, { note }, note.id);
	if (note.type === "expense") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpenseRecord, { note }, note.id);
	if (note.type === "checklist") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChecklistRecord, { note }, note.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileRecord, { note }, note.id);
}
function RecordMenu({ onCopy, onDelete }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "grid size-11 place-items-center",
			"aria-label": "更多",
			onClick: () => setOpen((v) => !v),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "size-5" })
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute right-0 top-11 z-30 w-40 rounded-2xl border border-stroke bg-surface p-1 shadow-lg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "block w-full rounded-xl px-3 py-3 text-left text-sm",
				onClick: () => {
					setOpen(false);
					onCopy();
				},
				children: "复制整条"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "block w-full rounded-xl px-3 py-3 text-left text-sm text-danger",
				onClick: () => {
					setOpen(false);
					onDelete();
				},
				children: "删除这条记录"
			})]
		}) : null]
	});
}
function DeleteNote({ id, open, onClose }) {
	const softDelete = useNotes((s) => s.softDelete);
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
		open,
		title: "删除这条记录？",
		body: "删除后可在最近删除中恢复。",
		confirm: "删除",
		onClose,
		onConfirm: () => {
			softDelete(id);
			onClose();
			navigate({ to: "/" });
		}
	});
}
function TitleField({ value, onChange, placeholder }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: "mb-3 w-full bg-transparent text-2xl font-semibold outline-none placeholder:text-faint",
		value,
		maxLength: 200,
		placeholder,
		"aria-label": "标题",
		onChange: (e) => onChange(e.target.value)
	});
}
function Taxonomy({ categoryId, tagIds, onCategory, onTags }) {
	const categories = useNotes((s) => s.categories);
	const tags = useNotes((s) => s.tags);
	const addCategory = useNotes((s) => s.addCategory);
	const addTag = useNotes((s) => s.addTag);
	const showToast = useNotes((s) => s.showToast);
	const sortedC = [...categories].sort((a, b) => a.order - b.order);
	const sortedT = [...tags].sort((a, b) => a.order - b.order);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-2 flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-8 shrink-0 text-xs text-faint",
				children: "分类"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						"data-on": categoryId == null ? "true" : "false",
						onClick: () => onCategory(null),
						children: "未分类"
					}),
					sortedC.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						"data-on": categoryId === c.id ? "true" : "false",
						onClick: () => onCategory(c.id),
						children: c.name
					}, c.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						onClick: () => {
							const name = window.prompt("新分类");
							if (!name) return;
							const err = addCategory(name);
							if (err) showToast(err);
						},
						children: "新建"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-8 shrink-0 text-xs text-faint",
				children: "标签"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1",
				children: [sortedT.map((t) => {
					const on = tagIds.includes(t.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "chip",
						"data-on": on ? "true" : "false",
						onClick: () => onTags(on ? tagIds.filter((id) => id !== t.id) : [...tagIds, t.id]),
						children: t.name
					}, t.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "chip",
					onClick: () => {
						const name = window.prompt("新标签");
						if (!name) return;
						const err = addTag(name);
						if (err) showToast(err);
					},
					children: "新建"
				})]
			})]
		})]
	});
}
function DocBlock({ blocks, attachments, onBlocks, onAttachments, compact }) {
	const docRef = (0, import_react.useRef)(null);
	const album = (0, import_react.useRef)(null);
	const camera = (0, import_react.useRef)(null);
	const [sheet, setSheet] = (0, import_react.useState)(false);
	const [light, setLight] = (0, import_react.useState)(null);
	const showToast = useNotes((s) => s.showToast);
	const latest = (0, import_react.useRef)({
		blocks,
		attachments
	});
	latest.current = {
		blocks,
		attachments
	};
	async function take(file) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sticky top-14 z-10 -mx-4 mb-2 flex gap-2 bg-bg/95 px-4 py-2 backdrop-blur",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "chip",
				onClick: () => setSheet(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "mr-1 inline size-4" }), "插入图片"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-3xl bg-surface px-4 py-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocEditor, {
				ref: docRef,
				blocks,
				attachments,
				onBlocks,
				onCaption: (id, caption) => onAttachments(latest.current.attachments.map((a) => a.id === id ? {
					...a,
					caption
				} : a)),
				onRemove: (id) => onAttachments(latest.current.attachments.filter((a) => a.id !== id)),
				onOpen: setLight,
				onPasteFile: (file) => void take(file),
				compact
			})
		}),
		sheet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "safe-overlay fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4",
			role: "dialog",
			"aria-label": "插入图片",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-lg rounded-3xl bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-quiet mb-3",
						onClick: () => album.current?.click(),
						children: "从相册选择"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-quiet mb-3",
						onClick: () => camera.current?.click(),
						children: "拍照"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-primary",
						onClick: () => setSheet(false),
						children: "取消"
					})
				]
			})
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			ref: album,
			type: "file",
			accept: "image/jpeg,image/png,image/webp,image/gif",
			className: "hidden",
			onChange: (e) => void take(e.target.files?.[0])
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			ref: camera,
			type: "file",
			accept: "image/*",
			capture: "environment",
			className: "hidden",
			onChange: (e) => void take(e.target.files?.[0])
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbox, {
			src: light,
			onClose: () => setLight(null)
		})
	] });
}
function OptionalDoc(props) {
	const [open, setOpen] = (0, import_react.useState)(props.blocks.length > 0 || props.attachments.length > 0);
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "btn-quiet mb-4",
		onClick: () => setOpen(true),
		children: "添加图文说明"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBlock, {
		...props,
		compact: true
	});
}
function Shell({ label, status, onRetry, onCopy, onDelete, askDelete, setAskDelete, id, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "safe-top sticky top-0 z-20 flex h-14 items-center bg-bg/95 px-1 backdrop-blur",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "grid size-11 place-items-center",
					"aria-label": "返回",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "min-w-0 flex-1 truncate text-lg font-semibold",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordMenu, {
					onCopy,
					onDelete: () => setAskDelete(true)
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusLine, {
				status,
				onRetry
			}), children]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeleteNote, {
			id,
			open: askDelete,
			onClose: () => setAskDelete(false)
		})
	] });
}
function TextRecord({ note }) {
	const { draft, edit, status, flush } = useOpenDraft(note);
	const showToast = useNotes((s) => s.showToast);
	const [askDelete, setAskDelete] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		id: note.id,
		label: TYPE_LABEL.text,
		status,
		onRetry: flush,
		askDelete,
		setAskDelete,
		onDelete: () => setAskDelete(true),
		onCopy: () => void copyText([draft.title, blocksToCopy(draft.blocks)].filter(Boolean).join("\n"), showToast),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleField, {
				value: draft.title,
				placeholder: "标题",
				onChange: (title) => edit((d) => ({
					...d,
					title
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocBlock, {
				blocks: draft.blocks,
				attachments: draft.attachments,
				onBlocks: (blocks) => edit((d) => ({
					...d,
					blocks
				})),
				onAttachments: (attachments) => edit((d) => ({
					...d,
					attachments
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taxonomy, {
				categoryId: draft.categoryId,
				tagIds: draft.tagIds,
				onCategory: (categoryId) => edit((d) => ({
					...d,
					categoryId
				})),
				onTags: (tagIds) => edit((d) => ({
					...d,
					tagIds
				}))
			})
		]
	});
}
function EntryShell({ expanded, onToggle, title, lines, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mb-3 rounded-3xl border border-stroke bg-surface",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "w-full px-4 py-3 text-left",
			onClick: onToggle,
			"aria-expanded": expanded,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-base font-semibold",
				children: title
			}), !expanded ? lines.filter(Boolean).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm text-muted",
				children: line
			}, line)) : null]
		}), expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-4 pb-4",
			children
		}) : null]
	});
}
var CURRENCIES = [
	"CNY",
	"HKD",
	"USD",
	"EUR",
	"JPY"
];
function reorder(entries, index, dir) {
	const list = [...entries].sort((a, b) => a.order - b.order);
	const j = index + dir;
	if (j < 0 || j >= list.length) return entries;
	const copy = [...list];
	const a = copy[index];
	copy[index] = copy[j];
	copy[j] = a;
	return copy.map((e, order) => ({
		...e,
		order
	}));
}
function ExpenseRecord({ note }) {
	const { draft, edit, status, flush } = useOpenDraft(note);
	const showToast = useNotes((s) => s.showToast);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [dropId, setDropId] = (0, import_react.useState)(null);
	const [askDelete, setAskDelete] = (0, import_react.useState)(false);
	const totals = expenseTotals(draft.entries);
	const sorted = [...draft.entries].sort((a, b) => a.order - b.order);
	function patch(id, partial) {
		edit((d) => ({
			...d,
			entries: d.entries.map((e) => e.id === id ? {
				...e,
				...partial
			} : e)
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		id: note.id,
		label: "费用",
		status,
		onRetry: flush,
		askDelete,
		setAskDelete,
		onDelete: () => setAskDelete(true),
		onCopy: () => {
			const body = sorted.map((e) => [
				e.date,
				e.amount && `${e.amount} ${e.currency}`,
				e.subject,
				e.counterparty,
				e.note
			].filter(Boolean).join(" · ")).join("\n");
			copyText([
				draft.title,
				expenseSummary(draft.entries),
				body
			].filter(Boolean).join("\n"), showToast);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleField, {
				value: draft.title,
				placeholder: "这组费用的标题",
				onChange: (title) => edit((d) => ({
					...d,
					title
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 rounded-3xl bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium text-faint",
						children: "费用合计 · 不同币种不相加"
					}),
					totals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "还没有可计入的金额"
					}) : null,
					totals.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex items-baseline justify-between text-base",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: t.currency
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: t.text
						})]
					}, t.currency))
				]
			}),
			sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "还没有条目"
			}) : null,
			sorted.map((entry, index) => {
				const invalid = entry.amount.trim().length > 0 && !isValidAmount(entry.amount);
				const line = [
					entry.date,
					entry.subject,
					entry.counterparty
				].filter(Boolean).join(" · ");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EntryShell, {
					expanded: openId === entry.id,
					onToggle: () => setOpenId((id) => id === entry.id ? null : entry.id),
					title: isValidAmount(entry.amount) ? `${entry.amount} ${entry.currency}` : "金额待补",
					lines: [line, invalid ? "金额无效，未计入" : ""],
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "金额"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-1",
							inputMode: "decimal",
							value: entry.amount,
							placeholder: "0.00",
							onChange: (e) => patch(entry.id, { amount: e.target.value })
						}),
						invalid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm text-danger",
							children: "请填写有效金额"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mb-2 block" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-scrollbar mb-3 flex gap-2 overflow-x-auto",
							children: CURRENCIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								"data-on": entry.currency === c ? "true" : "false",
								onClick: () => patch(entry.id, { currency: c }),
								children: c
							}, c))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "日期"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "date",
							value: entry.date,
							onChange: (e) => patch(entry.id, { date: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "费用科目"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.subject,
							maxLength: 40,
							onChange: (e) => patch(entry.id, { subject: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "对方"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.counterparty,
							maxLength: 80,
							onChange: (e) => patch(entry.id, { counterparty: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "支付方式"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.paymentMethod,
							maxLength: 40,
							onChange: (e) => patch(entry.id, { paymentMethod: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "备注"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.note,
							onChange: (e) => patch(entry.id, { note: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								onClick: () => edit((d) => ({
									...d,
									entries: reorder(d.entries, index, -1)
								})),
								"aria-label": "上移",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								onClick: () => edit((d) => ({
									...d,
									entries: reorder(d.entries, index, 1)
								})),
								"aria-label": "下移",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-semibold text-danger",
							onClick: () => setDropId(entry.id),
							children: "删除这条"
						})
					]
				}, entry.id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "btn-quiet mb-4",
				onClick: () => {
					const id = uid();
					edit((d) => ({
						...d,
						entries: [...d.entries, {
							id,
							order: d.entries.length,
							amount: "",
							currency: "CNY",
							date: today(),
							subject: "",
							counterparty: "",
							paymentMethod: "",
							note: ""
						}]
					}));
					setOpenId(id);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 inline size-4" }), "添加一条"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionalDoc, {
				blocks: draft.blocks,
				attachments: draft.attachments,
				onBlocks: (blocks) => edit((d) => ({
					...d,
					blocks
				})),
				onAttachments: (attachments) => edit((d) => ({
					...d,
					attachments
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taxonomy, {
				categoryId: draft.categoryId,
				tagIds: draft.tagIds,
				onCategory: (categoryId) => edit((d) => ({
					...d,
					categoryId
				})),
				onTags: (tagIds) => edit((d) => ({
					...d,
					tagIds
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dropId != null,
				title: "删除这一条？",
				body: "只删这一条费用，这篇记录和其他条目还在。",
				confirm: "删除这一条",
				onClose: () => setDropId(null),
				onConfirm: () => {
					const id = dropId;
					setDropId(null);
					if (!id) return;
					edit((d) => ({
						...d,
						entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({
							...e,
							order
						}))
					}));
					setOpenId(null);
				}
			})
		]
	});
}
function ChecklistRecord({ note }) {
	const { draft, edit, status, flush } = useOpenDraft(note);
	const updateNote = useNotes((s) => s.updateNote);
	const showToast = useNotes((s) => s.showToast);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [dropId, setDropId] = (0, import_react.useState)(null);
	const [askDelete, setAskDelete] = (0, import_react.useState)(false);
	const sorted = [...draft.entries].sort((a, b) => a.order - b.order);
	function toggle(entry) {
		const next = {
			...draft,
			entries: draft.entries.map((e) => e.id === entry.id ? {
				...e,
				done: !e.done
			} : e)
		};
		edit(() => next);
		updateNote(next);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		id: note.id,
		label: "清单",
		status,
		onRetry: flush,
		askDelete,
		setAskDelete,
		onDelete: () => setAskDelete(true),
		onCopy: () => {
			const body = sorted.map((e) => `${e.done ? "☑" : "☐"} ${e.text}`).join("\n");
			copyText([
				draft.title,
				checkSummary(draft.entries),
				body
			].filter(Boolean).join("\n"), showToast);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleField, {
				value: draft.title,
				placeholder: "清单标题",
				onChange: (title) => edit((d) => ({
					...d,
					title
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: checkSummary(draft.entries)
			}),
			sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "还没有条目"
			}) : null,
			sorted.map((entry, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mb-3 rounded-3xl border border-stroke bg-surface",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border ${entry.done ? "border-primary bg-primary text-on-primary" : "border-stroke"}`,
						"aria-label": entry.done ? "取消勾选" : "勾选",
						onClick: () => toggle(entry),
						children: entry.done ? "✓" : ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-w-0 flex-1 text-left",
						onClick: () => setOpenId((id) => id === entry.id ? null : entry.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block text-base ${entry.done ? "text-faint line-through" : ""}`,
							children: entry.text.trim() || "未填写"
						})
					})]
				}), openId === entry.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 pb-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.text,
							placeholder: "条目文字",
							onChange: (e) => edit((d) => ({
								...d,
								entries: d.entries.map((item) => item.id === entry.id ? {
									...item,
									text: e.target.value
								} : item)
							}))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								"aria-label": "上移",
								onClick: () => edit((d) => ({
									...d,
									entries: reorder(d.entries, index, -1)
								})),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								"aria-label": "下移",
								onClick: () => edit((d) => ({
									...d,
									entries: reorder(d.entries, index, 1)
								})),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-semibold text-danger",
							onClick: () => setDropId(entry.id),
							children: "删除这条"
						})
					]
				}) : null]
			}, entry.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-quiet mb-4",
				onClick: () => {
					const id = uid();
					edit((d) => ({
						...d,
						entries: [...d.entries, {
							id,
							order: d.entries.length,
							text: "",
							done: false
						}]
					}));
					setOpenId(id);
				},
				children: "添加一条"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionalDoc, {
				blocks: draft.blocks,
				attachments: draft.attachments,
				onBlocks: (blocks) => edit((d) => ({
					...d,
					blocks
				})),
				onAttachments: (attachments) => edit((d) => ({
					...d,
					attachments
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taxonomy, {
				categoryId: draft.categoryId,
				tagIds: draft.tagIds,
				onCategory: (categoryId) => edit((d) => ({
					...d,
					categoryId
				})),
				onTags: (tagIds) => edit((d) => ({
					...d,
					tagIds
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dropId != null,
				title: "删除这一条？",
				body: "只删这一条，清单还在。",
				confirm: "删除这一条",
				onClose: () => setDropId(null),
				onConfirm: () => {
					const id = dropId;
					setDropId(null);
					if (!id) return;
					edit((d) => ({
						...d,
						entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({
							...e,
							order
						}))
					}));
				}
			})
		]
	});
}
var VALUE_TYPES = [
	{
		id: "text",
		label: "文字"
	},
	{
		id: "number",
		label: "数值"
	},
	{
		id: "phone",
		label: "电话"
	},
	{
		id: "email",
		label: "邮箱"
	},
	{
		id: "date",
		label: "日期"
	}
];
function ProfileRecord({ note }) {
	const { draft, edit, status, flush } = useOpenDraft(note);
	const showToast = useNotes((s) => s.showToast);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [shown, setShown] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [dropId, setDropId] = (0, import_react.useState)(null);
	const [askDelete, setAskDelete] = (0, import_react.useState)(false);
	const sorted = [...draft.entries].sort((a, b) => a.order - b.order);
	const sums = profileSums(draft.entries);
	function patch(id, partial) {
		edit((d) => ({
			...d,
			entries: d.entries.map((e) => e.id === id ? {
				...e,
				...partial
			} : e)
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		id: note.id,
		label: "个人信息",
		status,
		onRetry: flush,
		askDelete,
		setAskDelete,
		onDelete: () => setAskDelete(true),
		onCopy: () => {
			const body = sorted.map((e) => `${e.name}：${e.sensitive ? "（已遮罩）" : e.value}`).join("\n");
			copyText([draft.title, body].filter(Boolean).join("\n"), showToast);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleField, {
				value: draft.title,
				placeholder: "标题",
				onChange: (title) => edit((d) => ({
					...d,
					title
				}))
			}),
			sums.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 rounded-3xl bg-surface px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-faint",
					children: "同名字段的数值"
				}), sums.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 flex justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted",
						children: s.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [s.hidden ? "已遮罩，不显示" : s.text || "有未计入的项", !s.hidden && s.skipped ? " · 有未计入的项" : ""] })]
				}, s.name))]
			}) : null,
			sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "还没有字段"
			}) : null,
			sorted.map((entry, index) => {
				const revealed = shown.has(entry.id) || !entry.sensitive;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EntryShell, {
					expanded: openId === entry.id,
					onToggle: () => setOpenId((id) => id === entry.id ? null : entry.id),
					title: entry.name.trim() || "未命名字段",
					lines: [revealed ? entry.value.trim() || "未填" : "••••••"],
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-faint",
								children: entry.sensitive ? "敏感 · 默认遮罩" : "普通字段"
							}), entry.sensitive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "chip",
								onClick: () => setShown((prev) => {
									const next = new Set(prev);
									if (next.has(entry.id)) next.delete(entry.id);
									else next.add(entry.id);
									return next;
								}),
								children: [shown.has(entry.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" }), shown.has(entry.id) ? "遮住" : "显示"]
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "字段名"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							value: entry.name,
							onChange: (e) => patch(entry.id, { name: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-scrollbar mb-3 flex gap-2 overflow-x-auto",
							children: VALUE_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "chip",
								"data-on": entry.valueType === t.id ? "true" : "false",
								onClick: () => patch(entry.id, { valueType: t.id }),
								children: t.label
							}, t.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-xs text-faint",
							children: "内容"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: shown.has(entry.id) || !entry.sensitive ? "text" : "password",
							value: entry.value,
							onChange: (e) => patch(entry.id, { value: e.target.value })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mb-3 flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: entry.sensitive,
								onChange: (e) => patch(entry.id, { sensitive: e.target.checked })
							}), "敏感，平时遮住"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									"aria-label": "上移",
									onClick: () => edit((d) => ({
										...d,
										entries: reorder(d.entries, index, -1)
									})),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									"aria-label": "下移",
									onClick: () => edit((d) => ({
										...d,
										entries: reorder(d.entries, index, 1)
									})),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "chip",
									onClick: () => void copyText(entry.sensitive ? "" : entry.value, showToast),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), "复制"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-semibold text-danger",
							onClick: () => setDropId(entry.id),
							children: "删除这条"
						})
					]
				}, entry.id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-quiet mb-4",
				onClick: () => {
					const id = uid();
					edit((d) => ({
						...d,
						entries: [...d.entries, {
							id,
							order: d.entries.length,
							name: "",
							valueType: "text",
							value: "",
							sensitive: false
						}]
					}));
					setOpenId(id);
				},
				children: "添加一条"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionalDoc, {
				blocks: draft.blocks,
				attachments: draft.attachments,
				onBlocks: (blocks) => edit((d) => ({
					...d,
					blocks
				})),
				onAttachments: (attachments) => edit((d) => ({
					...d,
					attachments
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taxonomy, {
				categoryId: draft.categoryId,
				tagIds: draft.tagIds,
				onCategory: (categoryId) => edit((d) => ({
					...d,
					categoryId
				})),
				onTags: (tagIds) => edit((d) => ({
					...d,
					tagIds
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dropId != null,
				title: "删除这一条？",
				body: "只删这一个字段，其他字段还在。",
				confirm: "删除这一条",
				onClose: () => setDropId(null),
				onConfirm: () => {
					const id = dropId;
					setDropId(null);
					if (!id) return;
					edit((d) => ({
						...d,
						entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({
							...e,
							order
						}))
					}));
				}
			})
		]
	});
}
function PasswordRecord({ note }) {
	const vault = useNotes((s) => s.vault);
	const secret = useNotes((s) => s.secrets[note.id]);
	const vaultKey = useNotes((s) => s.vaultKey);
	if (!vault || !vaultKey) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockedNote, {
		note,
		needsSetup: !vault
	});
	if (!secret) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockedNote, {
		note,
		needsSetup: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordEditor, {
		note,
		initial: secret
	});
}
function LockedNote({ note, needsSetup }) {
	const unlockVault = useNotes((s) => s.unlockVault);
	const showToast = useNotes((s) => s.showToast);
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const name = note.displayName.trim() || "账户密码记录";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
		title: "账户密码",
		backTo: "/"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-stroke bg-surface px-5 py-8 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg font-semibold",
					children: name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted",
					children: [
						"保险库已锁定 · 含 ",
						note.entryCount,
						" 条账户"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-faint",
					children: "锁定时不显示账号、密码和图片"
				})
			]
		}), needsSetup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/vault",
			className: "btn-primary mt-4 inline-flex items-center justify-center",
			children: "设置主密码"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-4",
			onSubmit: (e) => {
				e.preventDefault();
				setBusy(true);
				unlockVault(password).then((ok) => {
					setBusy(false);
					if (!ok) setError("主密码不正确");
					else showToast("已解锁");
				});
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "password",
					value: password,
					placeholder: "主密码",
					onChange: (e) => setPassword(e.target.value)
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "btn-primary mt-4",
					disabled: busy || password.length === 0,
					children: "解锁"
				})
			]
		})]
	})] });
}
function PasswordEditor({ note, initial }) {
	const savePassword = useNotes((s) => s.savePassword);
	const setPasswordCategory = useNotes((s) => s.setPasswordCategory);
	const showToast = useNotes((s) => s.showToast);
	const lockVault = useNotes((s) => s.lockVault);
	const [draft, setDraft] = (0, import_react.useState)(initial);
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [shown, setShown] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [dropId, setDropId] = (0, import_react.useState)(null);
	const [askDelete, setAskDelete] = (0, import_react.useState)(false);
	const dirty = (0, import_react.useRef)(false);
	const latest = (0, import_react.useRef)(draft);
	latest.current = draft;
	const categoryId = note.categoryId;
	function edit(updater) {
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
	(0, import_react.useEffect)(() => {
		if (!dirty.current) return;
		const t = window.setTimeout(() => void flush(), 800);
		return () => window.clearTimeout(t);
	}, [draft]);
	(0, import_react.useEffect)(() => {
		const onVis = () => {
			if (document.hidden && dirty.current) savePassword(note.id, latest.current);
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			document.removeEventListener("visibilitychange", onVis);
			if (dirty.current) savePassword(note.id, latest.current);
		};
	}, [note.id, savePassword]);
	const sorted = [...draft.entries].sort((a, b) => a.order - b.order);
	function patch(id, partial) {
		edit((d) => ({
			...d,
			entries: d.entries.map((e) => e.id === id ? {
				...e,
				...partial
			} : e)
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		id: note.id,
		label: "账户密码",
		status,
		onRetry: () => void flush(),
		askDelete,
		setAskDelete,
		onDelete: () => setAskDelete(true),
		onCopy: () => {
			const body = sorted.map((e) => [
				e.service,
				e.username,
				e.url
			].filter(Boolean).join(" · ")).join("\n");
			copyText([
				draft.displayName,
				body,
				blocksToCopy(draft.blocks)
			].filter(Boolean).join("\n"), showToast);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "chip",
					onClick: () => void flush().then(() => lockVault()),
					children: "锁定"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleField, {
				value: draft.displayName,
				placeholder: "显示名",
				onChange: (displayName) => edit((d) => ({
					...d,
					displayName
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-xs text-faint",
				children: "没有金额合计。密码默认不显示。"
			}),
			sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "还没有账户"
			}) : null,
			sorted.map((entry, index) => {
				const open = shown.has(entry.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "mb-3 rounded-3xl border border-stroke bg-surface",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "w-full px-4 py-3 text-left",
							onClick: () => setOpenId((id) => id === entry.id ? null : entry.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-base font-semibold",
								children: entry.service.trim() || "未填服务名"
							}), openId !== entry.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-sm text-muted",
								children: entry.username.trim() || "未填账号"
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 px-4 pb-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 flex-1 truncate text-sm tracking-widest text-fg",
									children: open ? entry.password || "未填" : "••••••••"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									onClick: () => setShown((prev) => {
										const n = new Set(prev);
										if (n.has(entry.id)) n.delete(entry.id);
										else n.add(entry.id);
										return n;
									}),
									children: open ? "隐藏" : "显示"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "chip",
									onClick: () => void copyText(entry.password, showToast, true),
									disabled: !entry.password,
									children: "复制"
								})
							]
						}),
						openId === entry.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 pb-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-2 block text-xs text-faint",
									children: "服务名"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mb-3",
									value: entry.service,
									onChange: (e) => patch(entry.id, { service: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-2 block text-xs text-faint",
									children: "账号"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-3 flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: entry.username,
										onChange: (e) => patch(entry.id, { username: e.target.value })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "chip",
										onClick: () => void copyText(entry.username, showToast),
										disabled: !entry.username,
										children: "复制"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-2 block text-xs text-faint",
									children: "密码"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mb-3",
									type: open ? "text" : "password",
									value: entry.password,
									onChange: (e) => patch(entry.id, { password: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-2 block text-xs text-faint",
									children: "网址"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mb-3",
									value: entry.url,
									placeholder: "https://",
									onChange: (e) => patch(entry.id, { url: e.target.value })
								}),
								entry.url.trim() && !/^https?:\/\/\S+$/i.test(entry.url.trim()) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-3 text-sm text-danger",
									children: "打开前需要 http:// 或 https:// 开头"
								}) : entry.url.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "mb-3 block text-sm text-primary",
									href: entry.url.trim(),
									target: "_blank",
									rel: "noreferrer",
									children: "打开网址"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-2 block text-xs text-faint",
									children: "备注"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mb-3",
									value: entry.note,
									onChange: (e) => patch(entry.id, { note: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-3 flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "chip",
										"aria-label": "上移",
										onClick: () => edit((d) => ({
											...d,
											entries: reorder(d.entries, index, -1)
										})),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "chip",
										"aria-label": "下移",
										onClick: () => edit((d) => ({
											...d,
											entries: reorder(d.entries, index, 1)
										})),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-semibold text-danger",
									onClick: () => setDropId(entry.id),
									children: "删除这条"
								})
							]
						}) : null
					]
				}, entry.id);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-quiet mb-4",
				onClick: () => {
					const id = uid();
					edit((d) => ({
						...d,
						entries: [...d.entries, {
							id,
							order: d.entries.length,
							service: "",
							username: "",
							password: "",
							url: "",
							note: ""
						}]
					}));
					setOpenId(id);
				},
				children: "添加一条"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptionalDoc, {
				blocks: draft.blocks,
				attachments: draft.attachments,
				onBlocks: (blocks) => edit((d) => ({
					...d,
					blocks
				})),
				onAttachments: (attachments) => edit((d) => ({
					...d,
					attachments
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Taxonomy, {
				categoryId,
				tagIds: draft.tagIds,
				onCategory: (id) => setPasswordCategory(note.id, id),
				onTags: (tagIds) => edit((d) => ({
					...d,
					tagIds
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
				open: dropId != null,
				title: "删除这一条？",
				body: "只删这一条账户，这篇记录还在。",
				confirm: "删除这一条",
				onClose: () => setDropId(null),
				onConfirm: () => {
					const id = dropId;
					setDropId(null);
					if (!id) return;
					edit((d) => ({
						...d,
						entries: d.entries.filter((e) => e.id !== id).map((e, order) => ({
							...e,
							order
						}))
					}));
				}
			})
		]
	});
}
function NoteRoute() {
	const { noteId } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordPage, { noteId });
}
//#endregion
export { NoteRoute as component };
