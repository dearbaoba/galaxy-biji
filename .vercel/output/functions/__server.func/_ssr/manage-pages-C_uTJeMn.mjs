import { i as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, S as useRouter, Y as require_react, b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as ChevronRight, a as Trash2, b as ArrowDown, y as ArrowUp } from "../_libs/lucide-react.mjs";
import { c as TopBar, g as formatWhen, i as Frame, k as TYPE_LABEL, o as NameDialog, r as ConfirmDialog, u as useNotes, x as noteTitle } from "./router-C95rs1AH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/manage-pages-C_uTJeMn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MePage() {
	const categories = useNotes((s) => s.categories);
	const tags = useNotes((s) => s.tags);
	const notes = useNotes((s) => s.notes);
	const vault = useNotes((s) => s.vault);
	const unlocked = useNotes((s) => s.vaultKey != null);
	const deleted = notes.filter((n) => n.deletedAt).length;
	const lockLabel = !vault ? "未设置" : unlocked ? "已解锁" : "已锁定";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, {
		nav: "me",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "safe-top px-4 pt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "我的"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pt-4 pb-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 rounded-3xl border border-stroke bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-semibold",
							children: "保存在这台设备"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-muted",
							children: "记录先写在本机。谷歌网盘同步还没接上，所以这里不会显示已同步。"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 inline-flex rounded-full bg-surface-2 px-3 py-1 text-xs text-muted",
							children: "未连接谷歌网盘"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFit, {})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					to: "/categories",
					title: "分类",
					sub: "新建、重命名、排序、删除",
					trail: String(categories.length)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					to: "/tags",
					title: "标签",
					sub: "新建、重命名、合并、删除",
					trail: String(tags.length)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					to: "/vault",
					title: "保险库",
					sub: "主密码加密账户密码",
					trail: lockLabel
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					to: "/trash",
					title: "最近删除",
					sub: "恢复或彻底删除",
					trail: String(deleted)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 rounded-3xl border border-stroke bg-surface p-4 text-sm leading-relaxed text-muted",
					children: "可以记文字、费用、账户密码、个人信息和清单。费用只记花费，不区分收入。没有日记、待办和链接。"
				})
			]
		})]
	});
}
function PhoneFit() {
	const [on, setOn] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setOn(document.documentElement.dataset.shell === "android");
	}, []);
	if (!on) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-3 text-xs leading-relaxed text-faint",
		children: "已按这块屏排过：1440×3120，3.75 倍，逻辑宽度 384。顶部打孔和底部手势条都让开了。"
	});
}
function Row({ to, title, sub, trail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "mb-2 flex items-center gap-3 rounded-3xl border border-stroke bg-surface px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-base font-semibold",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block text-sm text-muted",
					children: sub
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm text-faint",
				children: trail
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-faint" })
		]
	});
}
function CategoriesPage() {
	const categories = useNotes((s) => s.categories);
	const notes = useNotes((s) => s.notes);
	const addCategory = useNotes((s) => s.addCategory);
	const renameCategory = useNotes((s) => s.renameCategory);
	const moveCategory = useNotes((s) => s.moveCategory);
	const deleteCategory = useNotes((s) => s.deleteCategory);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [rename, setRename] = (0, import_react.useState)(null);
	const [drop, setDrop] = (0, import_react.useState)(null);
	const list = [...categories].sort((a, b) => a.order - b.order);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "分类",
			backTo: "/me"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "没有记录的分类不会出现在首页筛选里。删分类不会删记录。"
				}),
				list.map((c, index) => {
					const count = notes.filter((n) => !n.deletedAt && n.categoryId === c.id).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center gap-2 rounded-3xl border border-stroke bg-surface px-3 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "min-w-0 flex-1 text-left",
								onClick: () => {
									setError(null);
									setRename({
										id: c.id,
										name: c.name
									});
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-base font-medium",
									children: c.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-faint",
									children: count === 0 ? "没有记录" : `${count} 条`
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center",
								"aria-label": "上移",
								disabled: index === 0,
								onClick: () => moveCategory(c.id, -1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center",
								"aria-label": "下移",
								disabled: index === list.length - 1,
								onClick: () => moveCategory(c.id, 1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center text-danger",
								"aria-label": "删除分类",
								onClick: () => setDrop({
									id: c.id,
									name: c.name
								}),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
							})
						]
					}, c.id);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-primary mt-3",
					onClick: () => {
						setError(null);
						setCreating(true);
					},
					children: "新建分类"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NameDialog, {
			open: creating,
			title: "新建分类",
			error,
			onClose: () => setCreating(false),
			onSubmit: (name) => {
				const err = addCategory(name);
				if (err) setError(err);
				else setCreating(false);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NameDialog, {
			open: rename != null,
			title: "重命名分类",
			initial: rename?.name ?? "",
			error,
			onClose: () => setRename(null),
			onSubmit: (name) => {
				if (!rename) return;
				const err = renameCategory(rename.id, name);
				if (err) setError(err);
				else setRename(null);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
			open: drop != null,
			title: "删除这个分类？",
			body: "删除分类后，其中的记录会变为未分类，记录不会被删除。",
			confirm: "删除分类",
			onClose: () => setDrop(null),
			onConfirm: () => {
				if (drop) deleteCategory(drop.id);
				setDrop(null);
			}
		})
	] });
}
function TagsPage() {
	const tags = useNotes((s) => s.tags);
	const notes = useNotes((s) => s.notes);
	const secrets = useNotes((s) => s.secrets);
	const addTag = useNotes((s) => s.addTag);
	const renameTag = useNotes((s) => s.renameTag);
	const moveTag = useNotes((s) => s.moveTag);
	const deleteTag = useNotes((s) => s.deleteTag);
	const mergeTags = useNotes((s) => s.mergeTags);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [rename, setRename] = (0, import_react.useState)(null);
	const [drop, setDrop] = (0, import_react.useState)(null);
	const [merge, setMerge] = (0, import_react.useState)(null);
	const list = [...tags].sort((a, b) => a.order - b.order);
	function used(id) {
		let n = 0;
		for (const note of notes) {
			if (note.deletedAt) continue;
			if (note.type === "password") {
				if (secrets[note.id]?.tagIds.includes(id)) n += 1;
			} else if (note.tagIds.includes(id)) n += 1;
		}
		return n;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "标签",
			backTo: "/me"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "删标签不会删记录。合并后，原来的标签不再单独存在。"
				}),
				list.map((t, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 rounded-3xl border border-stroke bg-surface px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "min-w-0 flex-1 text-left",
								onClick: () => {
									setError(null);
									setRename({
										id: t.id,
										name: t.name
									});
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-base font-medium",
									children: t.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-faint",
									children: [used(t.id), " 条"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center",
								"aria-label": "上移",
								disabled: index === 0,
								onClick: () => moveTag(t.id, -1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center",
								"aria-label": "下移",
								disabled: index === list.length - 1,
								onClick: () => moveTag(t.id, 1),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-11 place-items-center text-danger",
								"aria-label": "删除标签",
								onClick: () => setDrop(t),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
							})
						]
					}), list.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-1 text-sm text-primary",
						onClick: () => setMerge(t.id),
						children: "合并到其他标签"
					}) : null]
				}, t.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-primary mt-3",
					onClick: () => {
						setError(null);
						setCreating(true);
					},
					children: "新建标签"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NameDialog, {
			open: creating,
			title: "新建标签",
			error,
			onClose: () => setCreating(false),
			onSubmit: (name) => {
				const err = addTag(name);
				if (err) setError(err);
				else setCreating(false);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NameDialog, {
			open: rename != null,
			title: "重命名标签",
			initial: rename?.name ?? "",
			error,
			onClose: () => setRename(null),
			onSubmit: (name) => {
				if (!rename) return;
				const err = renameTag(rename.id, name);
				if (err) setError(err);
				else setRename(null);
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
			open: drop != null,
			title: "删除这个标签？",
			body: "删除标签不会删除记录。",
			confirm: "删除标签",
			onClose: () => setDrop(null),
			onConfirm: () => {
				if (drop) deleteTag(drop.id);
				setDrop(null);
			}
		}),
		merge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4",
			role: "dialog",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-lg rounded-3xl bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "合并到"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 mb-3 text-sm text-muted",
						children: [
							"带「",
							list.find((t) => t.id === merge)?.name,
							"」的记录会改挂到选中的标签。影响约 ",
							used(merge),
							" 条。"
						]
					}),
					list.filter((t) => t.id !== merge).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-quiet mb-2",
						onClick: () => {
							mergeTags(merge, t.id);
							setMerge(null);
						},
						children: t.name
					}, t.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-primary",
						onClick: () => setMerge(null),
						children: "取消"
					})
				]
			})
		}) : null
	] });
}
function TrashPage() {
	const notes = useNotes((s) => s.notes);
	const restore = useNotes((s) => s.restore);
	const purge = useNotes((s) => s.purge);
	const [drop, setDrop] = (0, import_react.useState)(null);
	const list = notes.filter((n) => n.deletedAt).sort((a, b) => (b.deletedAt ?? "").localeCompare(a.deletedAt ?? ""));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "最近删除",
			backTo: "/me"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-10",
			children: [list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "最近删除是空的。"
			}) : null, list.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 rounded-3xl border border-stroke bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-medium",
						children: n.type === "password" ? n.displayName.trim() || "账户密码记录" : noteTitle(n)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-faint",
						children: [
							TYPE_LABEL[n.type],
							" · ",
							n.deletedAt ? formatWhen(n.deletedAt) : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "chip",
							onClick: () => restore(n.id),
							children: "恢复"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "chip",
							onClick: () => setDrop(n.id),
							children: "彻底删除"
						})]
					})
				]
			}, n.id))]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
			open: drop != null,
			title: "彻底删除？",
			body: "彻底删除后不能恢复。",
			confirm: "彻底删除",
			onClose: () => setDrop(null),
			onConfirm: () => {
				if (drop) purge(drop);
				setDrop(null);
			}
		})
	] });
}
function VaultPage() {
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
	const [a, setA] = (0, import_react.useState)("");
	const [b, setB] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [wipe, setWipe] = (0, import_react.useState)(false);
	async function finish() {
		if (afterVault === "new-password") {
			setAfterVault(null);
			const id = await createNote("password");
			if (id) {
				await navigate({
					to: "/notes/$noteId",
					params: { noteId: id },
					replace: true
				});
				return;
			}
		}
		if (router.history.canGoBack()) router.history.back();
		else await navigate({ to: "/me" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Frame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "保险库",
			backTo: "/me"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 text-sm leading-relaxed text-muted",
					children: "账户密码用主密码加密后存在本机。忘记主密码就解不开，只能删掉这些密码记录。切到后台大约一分钟会重新锁定。"
				}),
				!vault ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (e) => {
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
						setupVault(a).then(async (ok) => {
							setBusy(false);
							if (!ok) setError("未能保存到本机");
							else {
								showToast("主密码已设置");
								await finish();
							}
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "password",
							value: a,
							placeholder: "主密码",
							onChange: (e) => setA(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "password",
							value: b,
							placeholder: "再输入一次",
							onChange: (e) => setB(e.target.value)
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-sm text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "btn-primary",
							disabled: busy,
							children: "设置主密码"
						})
					]
				}) : null,
				vault && !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (e) => {
						e.preventDefault();
						setBusy(true);
						unlockVault(a).then(async (ok) => {
							setBusy(false);
							if (!ok) setError("主密码不正确");
							else {
								showToast("已解锁");
								await finish();
							}
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "password",
							value: a,
							placeholder: "主密码",
							onChange: (e) => setA(e.target.value)
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-sm text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "btn-primary",
							disabled: busy || a.length === 0,
							children: "解锁"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "btn-danger mt-3",
							onClick: () => setWipe(true),
							children: "删除全部密码记录"
						})
					]
				}) : null,
				vault && unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (e) => {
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
						changeVaultPassword(a).then((ok) => {
							setBusy(false);
							if (!ok) setError("未能保存到本机");
							else {
								setA("");
								setB("");
								showToast("主密码已更改");
							}
						});
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "btn-quiet mb-4",
							onClick: () => lockVault(),
							children: "立即锁定"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm text-muted",
							children: "更改主密码"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "password",
							value: a,
							placeholder: "新主密码",
							onChange: (e) => setA(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mb-3",
							type: "password",
							value: b,
							placeholder: "再输入一次",
							onChange: (e) => setB(e.target.value)
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-3 text-sm text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: "btn-primary",
							disabled: busy,
							children: "更改主密码"
						})
					]
				}) : null
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
			open: wipe,
			title: "删除全部密码记录？",
			body: "这些账户密码会从本机去掉，主密码也会清掉。其他笔记不受影响。",
			confirm: "删除",
			onClose: () => setWipe(false),
			onConfirm: () => {
				wipePasswords();
				setWipe(false);
				showToast("密码记录已删除");
			}
		})
	] });
}
//#endregion
export { VaultPage as a, TrashPage as i, MePage as n, TagsPage as r, CategoriesPage as t };
