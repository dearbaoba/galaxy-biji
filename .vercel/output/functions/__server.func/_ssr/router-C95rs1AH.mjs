import { i as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, S as useRouter, Y as require_react, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as TriangleAlert, l as NotebookPen, r as UserRound, t as X, v as ChevronLeft } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-C95rs1AH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var textEncoder = new TextEncoder();
var textDecoder = new TextDecoder();
function bytesToB64(bytes) {
	let s = "";
	for (const b of bytes) s += String.fromCharCode(b);
	return btoa(s);
}
function b64ToBytes(b64) {
	const s = atob(b64);
	const out = new Uint8Array(s.length);
	for (let i = 0; i < s.length; i += 1) out[i] = s.charCodeAt(i);
	return out;
}
async function deriveKey(password, salt) {
	const base = await crypto.subtle.importKey("raw", textEncoder.encode(password), "PBKDF2", false, ["deriveKey"]);
	return crypto.subtle.deriveKey({
		name: "PBKDF2",
		salt,
		iterations: 12e4,
		hash: "SHA-256"
	}, base, {
		name: "AES-GCM",
		length: 256
	}, false, ["encrypt", "decrypt"]);
}
async function encryptJson(key, data) {
	const iv = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12));
	const ct = await crypto.subtle.encrypt({
		name: "AES-GCM",
		iv
	}, key, textEncoder.encode(JSON.stringify(data)));
	return {
		iv: bytesToB64(iv),
		ct: bytesToB64(new Uint8Array(ct))
	};
}
async function decryptJson(key, blob) {
	const iv = b64ToBytes(blob.iv);
	const ct = b64ToBytes(blob.ct);
	const plain = await crypto.subtle.decrypt({
		name: "AES-GCM",
		iv
	}, key, ct);
	return JSON.parse(textDecoder.decode(plain));
}
async function makeVault(password) {
	const salt = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16));
	const key = await deriveKey(password, salt);
	const check = await encryptJson(key, "vault-ok");
	return {
		salt: bytesToB64(salt),
		checkIv: check.iv,
		checkCt: check.ct,
		key
	};
}
async function openVault(password, vault) {
	try {
		const key = await deriveKey(password, b64ToBytes(vault.salt));
		return await decryptJson(key, {
			iv: vault.checkIv,
			ct: vault.checkCt
		}) === "vault-ok" ? key : null;
	} catch {
		return null;
	}
}
function isPasswordPlain(value) {
	if (!value || typeof value !== "object") return false;
	const v = value;
	return Array.isArray(v.entries) && Array.isArray(v.blocks) && typeof v.displayName === "string";
}
function parseMoney(raw) {
	const s = raw.trim();
	if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
	const [i, f = ""] = s.split(".");
	return BigInt(i) * 100n + BigInt(f.padEnd(2, "0"));
}
function formatMoney(cents) {
	const neg = cents < 0n;
	const v = neg ? -cents : cents;
	const i = v / 100n;
	const f = (v % 100n).toString().padStart(2, "0");
	return `${neg ? "-" : ""}${i}.${f}`;
}
function isValidAmount(raw) {
	return parseMoney(raw) !== null;
}
var TYPE_LABEL = {
	text: "文字",
	expense: "费用",
	password: "账户密码",
	profile: "个人信息",
	checklist: "清单"
};
var TYPE_BADGE = {
	text: "文",
	expense: "费",
	password: "密",
	profile: "个",
	checklist: "清"
};
function uid() {
	return crypto.randomUUID();
}
function nowIso() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function today() {
	const d = /* @__PURE__ */ new Date();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${d.getFullYear()}-${m}-${day}`;
}
function formatWhen(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const now = /* @__PURE__ */ new Date();
	const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
	const diff = Math.round((start(now) - start(d)) / 864e5);
	const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
	if (diff === 0) return `今天 ${hm}`;
	if (diff === 1) return "昨天";
	return `${d.getMonth() + 1}月${d.getDate()}日`;
}
function normalizeBlocks(blocks) {
	const cleaned = blocks.map((b) => b.type === "paragraph" ? {
		...b,
		text: b.text.replace(/\u00a0/g, " ").replace(/\s+$/g, "")
	} : b);
	const empty = (b) => b.type === "paragraph" && !b.text.trim();
	let s = 0;
	let e = cleaned.length;
	while (s < e && empty(cleaned[s])) s += 1;
	while (e > s && empty(cleaned[e - 1])) e -= 1;
	return cleaned.slice(s, e);
}
function plainFromBlocks(blocks) {
	return blocks.filter((b) => b.type === "paragraph").map((b) => b.text.trim()).filter(Boolean).join("\n");
}
function blocksToCopy(blocks) {
	return blocks.map((b) => {
		if (b.type === "paragraph") return b.text;
		return b.caption.trim() ? `[图片：${b.caption.trim()}]` : "[图片]";
	}).filter((line) => line.trim() || line.startsWith("[图片")).join("\n");
}
function firstImage(note, secret) {
	if (note.type === "password") {
		if (!secret) return void 0;
		const block = secret.blocks.find((b) => b.type === "image");
		if (!block || block.type !== "image") return void 0;
		return secret.attachments.find((a) => a.id === block.attachmentId);
	}
	const block = note.blocks.find((b) => b.type === "image");
	if (!block || block.type !== "image") return void 0;
	return note.attachments.find((a) => a.id === block.attachmentId);
}
function expenseTotals(entries) {
	const map = /* @__PURE__ */ new Map();
	for (const e of entries) {
		const cents = parseMoney(e.amount);
		if (cents == null) continue;
		const currency = (e.currency || "CNY").toUpperCase();
		map.set(currency, (map.get(currency) ?? 0n) + cents);
	}
	return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([currency, cents]) => ({
		currency,
		cents,
		text: formatMoney(cents)
	}));
}
function expenseSummary(entries) {
	const n = entries.length;
	const totals = expenseTotals(entries);
	if (totals.length === 0) return n === 0 ? "还没有费用" : `${n} 条 · 金额待补`;
	return `${n} 条 · ${totals.map((t) => `${t.currency} ${t.text}`).join(" · ")}`;
}
function checkSummary(entries) {
	const total = entries.length;
	const done = entries.filter((e) => e.done).length;
	return `已勾选 ${done} · 未勾选 ${total - done} · 共 ${total}`;
}
function profileSums(entries) {
	const groups = /* @__PURE__ */ new Map();
	for (const e of entries) {
		if (e.valueType !== "number") continue;
		const name = e.name.trim();
		if (!name) continue;
		const list = groups.get(name) ?? [];
		list.push(e);
		groups.set(name, list);
	}
	const out = [];
	for (const [name, list] of groups) {
		if (list.some((e) => e.sensitive)) {
			out.push({
				name,
				text: "",
				hidden: true,
				skipped: false
			});
			continue;
		}
		let sum = 0n;
		let skipped = false;
		let any = false;
		for (const e of list) {
			const cents = parseMoney(e.value.trim());
			if (cents == null) {
				if (e.value.trim()) skipped = true;
				continue;
			}
			any = true;
			sum += cents;
		}
		if (!any && !skipped) continue;
		out.push({
			name,
			text: any ? formatMoney(sum) : "",
			hidden: false,
			skipped
		});
	}
	return out;
}
function noteTitle(note, secret) {
	if (note.type === "password") return (secret?.displayName || note.displayName).trim() || "账户密码记录";
	const title = note.title.trim();
	if (title) return title;
	if (note.type === "text") {
		const line = plainFromBlocks(note.blocks).split("\n")[0]?.trim();
		if (line) return line.slice(0, 40);
	}
	if (note.type === "checklist") {
		const text = note.entries.find((e) => e.text.trim())?.text.trim();
		if (text) return text;
	}
	if (note.type === "profile") {
		const field = note.entries.find((e) => !e.sensitive && e.value.trim());
		if (field) return field.value.trim();
	}
	const cap = note.blocks.find((b) => b.type === "image" && b.caption.trim());
	if (cap && cap.type === "image") return cap.caption.trim();
	return "无标题";
}
function noteSubtitle(note, secret) {
	if (note.type === "password") {
		if (!secret) return `保险库已锁定 · 含 ${note.entryCount} 条账户`;
		const first = secret.entries.find((e) => e.service.trim())?.service.trim();
		return first ? `${secret.entries.length} 条 · ${first}` : `${secret.entries.length} 条账户`;
	}
	if (note.type === "text") {
		const text = plainFromBlocks(note.blocks).replace(/\n/g, " ");
		const hasImage = note.blocks.some((b) => b.type === "image");
		if (text && hasImage) return `${text.slice(0, 42)} · 含图文`;
		if (text) return text.slice(0, 48);
		if (hasImage) return "含图片";
		return "空白正文";
	}
	if (note.type === "expense") return expenseSummary(note.entries);
	if (note.type === "checklist") return checkSummary(note.entries);
	const sensitive = note.entries.some((e) => e.sensitive);
	return `${note.entries.length} 条${sensitive ? " · 敏感字段已遮罩" : ""}`;
}
function noteMeta(note, categories, unlocked) {
	const label = TYPE_LABEL[note.type];
	const time = formatWhen(note.updatedAt);
	if (note.type === "password" && !unlocked) return [label, time].filter(Boolean).join(" · ");
	return [
		label,
		categories.find((c) => c.id === note.categoryId)?.name,
		time
	].filter(Boolean).join(" · ");
}
function searchBlob(note, secret) {
	if (note.type === "password") {
		const bits = [note.displayName];
		if (secret) {
			bits.push(secret.displayName);
			for (const e of secret.entries) bits.push(e.service, e.username, e.url, e.note);
			bits.push(plainFromBlocks(secret.blocks));
		}
		return bits.join("\n").toLowerCase();
	}
	const bits = [note.title, plainFromBlocks(note.blocks)];
	if (note.type === "expense") for (const e of note.entries) bits.push(e.subject, e.counterparty, e.paymentMethod, e.note, e.amount, e.currency);
	else if (note.type === "checklist") for (const e of note.entries) bits.push(e.text);
	else if (note.type === "profile") for (const e of note.entries) {
		bits.push(e.name);
		if (!e.sensitive) bits.push(e.value);
	}
	return bits.join("\n").toLowerCase();
}
function noteMatches(note, filters, secret, unlocked) {
	if (note.deletedAt) return false;
	if (filters.type !== "all" && note.type !== filters.type) return false;
	const lockedPassword = note.type === "password" && !unlocked;
	if (filters.category !== "all") {
		if (lockedPassword) return false;
		if (filters.category === "none") {
			if (note.categoryId) return false;
		} else if (note.categoryId !== filters.category) return false;
	}
	if (filters.tagIds.length > 0) {
		const tags = note.type === "password" ? secret?.tagIds ?? [] : note.tagIds;
		if (lockedPassword) return false;
		if (!filters.tagIds.every((id) => tags.includes(id))) return false;
	}
	const q = filters.query.trim().toLowerCase();
	if (q && !searchBlob(note, secret).includes(q)) return false;
	return true;
}
function visibleCategories(categories, notes, unlockedIds) {
	return categories.filter((c) => notes.some((n) => {
		if (n.deletedAt) return false;
		if (n.type === "password" && !unlockedIds.has(n.id)) return false;
		return n.categoryId === c.id;
	})).sort((a, b) => a.order - b.order);
}
function showUncategorized(notes, unlockedIds) {
	return notes.some((n) => {
		if (n.deletedAt || n.categoryId) return false;
		if (n.type === "password" && !unlockedIds.has(n.id)) return false;
		return true;
	});
}
function visibleTags(tags, notes, secrets) {
	const used = /* @__PURE__ */ new Set();
	for (const n of notes) {
		if (n.deletedAt) continue;
		if (n.type === "password") for (const id of secrets[n.id]?.tagIds ?? []) used.add(id);
		else for (const id of n.tagIds) used.add(id);
	}
	return tags.filter((t) => used.has(t.id)).sort((a, b) => a.order - b.order);
}
function sameName(a, b) {
	return a.trim().toLowerCase() === b.trim().toLowerCase();
}
var BOOK = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <rect width="960" height="540" fill="#2C2C2E"/>
    <rect x="150" y="70" width="310" height="400" rx="10" fill="#3A3544"/>
    <rect x="500" y="70" width="310" height="400" rx="10" fill="#242426"/>
    <path d="M480 70v400" stroke="#B7AEC8" stroke-width="6"/>
    <path d="M190 150h230M190 200h190M190 250h230M190 300h150" stroke="#E8E6E3" stroke-width="8" stroke-linecap="round"/>
    <path d="M540 150h230M540 200h180M540 250h230M540 300h140" stroke="#A6A3A0" stroke-width="8" stroke-linecap="round"/>
  </svg>`);
var SEED_PASSWORD_ID = "6f1c2a90-0000-4000-8000-0000000000aa";
var SEED_PASSWORD_PLAIN = {
	displayName: "工作邮箱",
	tagIds: [],
	blocks: [],
	attachments: [],
	entries: [{
		id: "pe-0001",
		order: 0,
		service: "工作邮箱",
		username: "demo@example.com",
		password: "not-a-real-password",
		url: "https://example.com",
		note: "虚构，用来试保险库"
	}, {
		id: "pe-0002",
		order: 1,
		service: "备用邮箱",
		username: "backup@example.com",
		password: "also-not-real",
		url: "",
		note: ""
	}]
};
function seedPersisted() {
	const stamp = "2026-12-12T01:12:00.000Z";
	return {
		schemaVersion: 1,
		categories: [
			{
				id: "cat-work",
				name: "工作",
				order: 0
			},
			{
				id: "cat-life",
				name: "生活",
				order: 1
			},
			{
				id: "cat-home",
				name: "家庭",
				order: 2
			},
			{
				id: "cat-trip",
				name: "旅行",
				order: 3
			}
		],
		tags: [
			{
				id: "tag-read",
				name: "阅读",
				order: 0
			},
			{
				id: "tag-habit",
				name: "习惯",
				order: 1
			},
			{
				id: "tag-claim",
				name: "报销",
				order: 2
			}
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
				attachments: [{
					id: "att-book",
					fileName: "书页.svg",
					mimeType: "image/svg+xml",
					dataUrl: `data:image/svg+xml;charset=utf-8,${BOOK}`,
					caption: "书页照片"
				}],
				blocks: [
					{
						type: "paragraph",
						text: "长期主义不是短期忍耐，而是把每天可复利的小事坚持下去。"
					},
					{
						type: "image",
						attachmentId: "att-book",
						caption: "书页照片"
					},
					{
						type: "paragraph",
						text: "把目标拆成可检查的节奏，比一次想做完更重要。"
					}
				]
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
				blocks: [{
					type: "paragraph",
					text: "周六上午松山湖散步，下午把要买的东西一次写完。"
				}, {
					type: "paragraph",
					text: "不按页写，想到哪记到哪。"
				}]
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
						note: "工作日午餐"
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
						note: ""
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
						note: ""
					}
				]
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
					{
						id: "ck-1",
						order: 0,
						text: "证件复印件",
						done: true
					},
					{
						id: "ck-2",
						order: 1,
						text: "充电器",
						done: true
					},
					{
						id: "ck-3",
						order: 2,
						text: "常用药",
						done: false
					},
					{
						id: "ck-4",
						order: 3,
						text: "围巾",
						done: false
					},
					{
						id: "ck-5",
						order: 4,
						text: "少量现金",
						done: false
					}
				]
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
					{
						id: "pf-1",
						order: 0,
						name: "姓名",
						valueType: "text",
						value: "陈晓",
						sensitive: false
					},
					{
						id: "pf-2",
						order: 1,
						name: "联系电话",
						valueType: "phone",
						value: "13800000000",
						sensitive: false
					},
					{
						id: "pf-3",
						order: 2,
						name: "证件号",
						valueType: "text",
						value: "440000199001010000",
						sensitive: true
					},
					{
						id: "pf-4",
						order: 3,
						name: "备用金",
						valueType: "number",
						value: "1200.00",
						sensitive: false
					},
					{
						id: "pf-5",
						order: 4,
						name: "备用金",
						valueType: "number",
						value: "800.00",
						sensitive: false
					}
				]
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
				cipher: null
			}
		]
	};
}
var KEY = "notes-app-v1";
var toastTimer = 0;
function readStorage() {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (!data || !Array.isArray(data.notes) || !Array.isArray(data.categories)) return null;
		return data;
	} catch {
		return null;
	}
}
function writeStorage(data) {
	if (typeof localStorage === "undefined") return false;
	try {
		localStorage.setItem(KEY, JSON.stringify(data));
		return true;
	} catch {
		return false;
	}
}
function pick(s) {
	return {
		schemaVersion: 1,
		categories: s.categories,
		tags: s.tags,
		notes: s.notes,
		vault: s.vault
	};
}
function stampNote(note) {
	return {
		...note,
		updatedAt: nowIso(),
		revision: note.revision + 1
	};
}
async function sealPlain(key, plain) {
	return {
		cipher: await encryptJson(key, plain),
		entryCount: plain.entries.length,
		displayName: plain.displayName.trim()
	};
}
var useNotes = create((set, get) => ({
	...seedPersisted(),
	ready: false,
	vaultKey: null,
	secrets: {},
	filters: {
		type: "all",
		category: "all",
		tagIds: [],
		query: ""
	},
	toast: null,
	afterVault: null,
	saveError: null,
	boot: () => {
		if (get().ready) return;
		const stored = readStorage();
		const data = stored ?? seedPersisted();
		if (!stored) writeStorage(data);
		set({
			...data,
			ready: true
		});
	},
	showToast: (message) => {
		window.clearTimeout(toastTimer);
		set({ toast: message });
		toastTimer = window.setTimeout(() => set({ toast: null }), 2800);
	},
	setFilters: (patch) => set({ filters: {
		...get().filters,
		...patch
	} }),
	setAfterVault: (afterVault) => set({ afterVault }),
	createNote: async (type) => {
		const id = uid();
		const createdAt = nowIso();
		const base = {
			id,
			categoryId: null,
			title: "",
			createdAt,
			updatedAt: createdAt,
			deletedAt: null,
			revision: 1,
			tagIds: [],
			blocks: [],
			attachments: []
		};
		let note;
		if (type === "text") note = {
			...base,
			type
		};
		else if (type === "expense") note = {
			...base,
			type,
			entries: []
		};
		else if (type === "checklist") note = {
			...base,
			type,
			entries: []
		};
		else if (type === "profile") note = {
			...base,
			type,
			entries: []
		};
		else {
			const key = get().vaultKey;
			if (!key) return null;
			const plain = {
				displayName: "",
				tagIds: [],
				blocks: [],
				attachments: [],
				entries: [{
					id: uid(),
					order: 0,
					service: "",
					username: "",
					password: "",
					url: "",
					note: ""
				}]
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
				cipher: sealed.cipher
			};
			const notes = [note, ...get().notes];
			if (!writeStorage({
				...pick(get()),
				notes
			})) return null;
			set({
				notes,
				secrets: {
					...get().secrets,
					[id]: plain
				}
			});
			return id;
		}
		const notes = [note, ...get().notes];
		if (!writeStorage({
			...pick(get()),
			notes
		})) return null;
		set({
			notes,
			saveError: null
		});
		return id;
	},
	updateNote: (note) => {
		if (note.type === "password") return false;
		const notes = get().notes.map((n) => n.id === note.id ? stampNote(note) : n);
		if (!writeStorage({
			...pick(get()),
			notes
		})) {
			set({ saveError: "未能保存到本机" });
			return false;
		}
		set({
			notes,
			saveError: null
		});
		return true;
	},
	savePassword: async (id, plain) => {
		const key = get().vaultKey;
		const current = get().notes.find((n) => n.id === id && n.type === "password");
		if (!key || !current) return false;
		const sealed = await sealPlain(key, plain);
		const notes = get().notes.map((n) => n.id === id && n.type === "password" ? stampNote({
			...n,
			displayName: sealed.displayName,
			entryCount: sealed.entryCount,
			cipher: sealed.cipher
		}) : n);
		if (!writeStorage({
			...pick(get()),
			notes
		})) {
			set({ saveError: "未能保存到本机" });
			return false;
		}
		set({
			notes,
			secrets: {
				...get().secrets,
				[id]: plain
			},
			saveError: null
		});
		return true;
	},
	softDelete: (id) => {
		const notes = get().notes.map((n) => n.id === id ? {
			...n,
			deletedAt: nowIso(),
			updatedAt: nowIso()
		} : n);
		if (!writeStorage({
			...pick(get()),
			notes
		})) return false;
		const secrets = { ...get().secrets };
		delete secrets[id];
		set({
			notes,
			secrets
		});
		return true;
	},
	restore: (id) => {
		const notes = get().notes.map((n) => n.id === id ? {
			...n,
			deletedAt: null,
			updatedAt: nowIso()
		} : n);
		if (!writeStorage({
			...pick(get()),
			notes
		})) return false;
		set({ notes });
		return true;
	},
	purge: (id) => {
		const notes = get().notes.filter((n) => n.id !== id);
		if (!writeStorage({
			...pick(get()),
			notes
		})) return false;
		const secrets = { ...get().secrets };
		delete secrets[id];
		set({
			notes,
			secrets
		});
		return true;
	},
	addCategory: (name) => {
		const trimmed = name.trim();
		if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
		if (get().categories.some((c) => sameName(c.name, trimmed))) return "已有同名分类";
		const order = get().categories.reduce((m, c) => Math.max(m, c.order), -1) + 1;
		const categories = [...get().categories, {
			id: uid(),
			name: trimmed,
			order
		}];
		if (!writeStorage({
			...pick(get()),
			categories
		})) return "未能保存到本机";
		set({ categories });
		return null;
	},
	renameCategory: (id, name) => {
		const trimmed = name.trim();
		if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
		if (get().categories.some((c) => c.id !== id && sameName(c.name, trimmed))) return "已有同名分类";
		const categories = get().categories.map((c) => c.id === id ? {
			...c,
			name: trimmed
		} : c);
		if (!writeStorage({
			...pick(get()),
			categories
		})) return "未能保存到本机";
		set({ categories });
		return null;
	},
	moveCategory: (id, dir) => {
		const list = [...get().categories].sort((a, b) => a.order - b.order);
		const i = list.findIndex((c) => c.id === id);
		const j = i + dir;
		if (i < 0 || j < 0 || j >= list.length) return;
		const a = list[i];
		const b = list[j];
		const categories = get().categories.map((c) => {
			if (c.id === a.id) return {
				...c,
				order: b.order
			};
			if (c.id === b.id) return {
				...c,
				order: a.order
			};
			return c;
		});
		if (!writeStorage({
			...pick(get()),
			categories
		})) return;
		set({ categories });
	},
	deleteCategory: (id) => {
		const categories = get().categories.filter((c) => c.id !== id);
		const notes = get().notes.map((n) => n.categoryId === id ? {
			...n,
			categoryId: null
		} : n);
		if (!writeStorage({
			...pick(get()),
			categories,
			notes
		})) return false;
		set({
			categories,
			notes
		});
		return true;
	},
	addTag: (name) => {
		const trimmed = name.trim();
		if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
		if (get().tags.some((t) => sameName(t.name, trimmed))) return "已有同名标签";
		const order = get().tags.reduce((m, t) => Math.max(m, t.order), -1) + 1;
		const tags = [...get().tags, {
			id: uid(),
			name: trimmed,
			order
		}];
		if (!writeStorage({
			...pick(get()),
			tags
		})) return "未能保存到本机";
		set({ tags });
		return null;
	},
	renameTag: (id, name) => {
		const trimmed = name.trim();
		if (!trimmed || trimmed.length > 20) return "名称不能为空，且最多 20 字";
		if (get().tags.some((t) => t.id !== id && sameName(t.name, trimmed))) return "已有同名标签";
		const tags = get().tags.map((t) => t.id === id ? {
			...t,
			name: trimmed
		} : t);
		if (!writeStorage({
			...pick(get()),
			tags
		})) return "未能保存到本机";
		set({ tags });
		return null;
	},
	moveTag: (id, dir) => {
		const list = [...get().tags].sort((a, b) => a.order - b.order);
		const i = list.findIndex((t) => t.id === id);
		const j = i + dir;
		if (i < 0 || j < 0 || j >= list.length) return;
		const a = list[i];
		const b = list[j];
		const tags = get().tags.map((t) => {
			if (t.id === a.id) return {
				...t,
				order: b.order
			};
			if (t.id === b.id) return {
				...t,
				order: a.order
			};
			return t;
		});
		if (!writeStorage({
			...pick(get()),
			tags
		})) return;
		set({ tags });
	},
	deleteTag: (id) => {
		const tags = get().tags.filter((t) => t.id !== id);
		const notes = get().notes.map((n) => n.type === "password" ? n : {
			...n,
			tagIds: n.tagIds.filter((x) => x !== id)
		});
		const secrets = { ...get().secrets };
		for (const key of Object.keys(secrets)) {
			const plain = secrets[key];
			if (!plain) continue;
			secrets[key] = {
				...plain,
				tagIds: plain.tagIds.filter((x) => x !== id)
			};
		}
		if (!writeStorage({
			...pick(get()),
			tags,
			notes
		})) return false;
		set({
			tags,
			notes,
			secrets
		});
		if (get().vaultKey) resealSecrets(get, set);
		return true;
	},
	mergeTags: async (fromId, intoId) => {
		if (fromId === intoId) return false;
		const tags = get().tags.filter((t) => t.id !== fromId);
		const swap = (ids) => {
			const next = ids.map((id) => id === fromId ? intoId : id);
			return [...new Set(next)];
		};
		const notes = get().notes.map((n) => n.type === "password" ? n : {
			...n,
			tagIds: swap(n.tagIds)
		});
		const secrets = { ...get().secrets };
		for (const key of Object.keys(secrets)) {
			const plain = secrets[key];
			if (!plain) continue;
			secrets[key] = {
				...plain,
				tagIds: swap(plain.tagIds)
			};
		}
		if (!writeStorage({
			...pick({
				...get(),
				tags,
				notes
			}),
			tags,
			notes
		})) return false;
		set({
			tags,
			notes,
			secrets
		});
		if (get().vaultKey) await resealSecrets(get, set);
		return true;
	},
	setupVault: async (password) => {
		if (password.trim().length < 4) return false;
		const made = await makeVault(password);
		const vault = {
			salt: made.salt,
			checkIv: made.checkIv,
			checkCt: made.checkCt
		};
		const secrets = {};
		const notes = [];
		for (const note of get().notes) {
			if (note.type !== "password" || note.cipher) {
				notes.push(note);
				continue;
			}
			const plain = note.id === "6f1c2a90-0000-4000-8000-0000000000aa" ? SEED_PASSWORD_PLAIN : emptyPlain(note.displayName);
			const sealed = await sealPlain(made.key, plain);
			secrets[note.id] = plain;
			notes.push(stampNote({
				...note,
				displayName: sealed.displayName,
				entryCount: sealed.entryCount,
				cipher: sealed.cipher
			}));
		}
		if (!writeStorage({
			...pick(get()),
			vault,
			notes
		})) return false;
		set({
			vault,
			notes,
			vaultKey: made.key,
			secrets,
			saveError: null
		});
		return true;
	},
	unlockVault: async (password) => {
		const vault = get().vault;
		if (!vault) return false;
		const key = await openVault(password, vault);
		if (!key) return false;
		const secrets = {};
		for (const note of get().notes) {
			if (note.type !== "password" || !note.cipher || note.deletedAt) continue;
			try {
				const plain = await decryptJson(key, note.cipher);
				if (isPasswordPlain(plain)) secrets[note.id] = plain;
			} catch {}
		}
		set({
			vaultKey: key,
			secrets
		});
		return true;
	},
	lockVault: () => set({
		vaultKey: null,
		secrets: {}
	}),
	changeVaultPassword: async (nextPassword) => {
		if (!get().vaultKey || nextPassword.trim().length < 4) return false;
		const made = await makeVault(nextPassword);
		const notes = [];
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
				updatedAt: nowIso()
			});
		}
		const vault = {
			salt: made.salt,
			checkIv: made.checkIv,
			checkCt: made.checkCt
		};
		if (!writeStorage({
			...pick(get()),
			vault,
			notes
		})) return false;
		set({
			vault,
			notes,
			vaultKey: made.key
		});
		return true;
	},
	wipePasswords: () => {
		const notes = get().notes.filter((n) => n.type !== "password");
		if (!writeStorage({
			...pick(get()),
			notes,
			vault: null
		})) return false;
		set({
			notes,
			vault: null,
			vaultKey: null,
			secrets: {}
		});
		return true;
	},
	setPasswordCategory: (id, categoryId) => {
		const notes = get().notes.map((n) => n.id === id && n.type === "password" ? {
			...n,
			categoryId,
			updatedAt: nowIso()
		} : n);
		if (!writeStorage({
			...pick(get()),
			notes
		})) return false;
		set({ notes });
		return true;
	}
}));
function emptyPlain(displayName) {
	return {
		displayName,
		tagIds: [],
		blocks: [],
		attachments: [],
		entries: []
	};
}
async function resealSecrets(get, set) {
	const key = get().vaultKey;
	if (!key) return;
	const secrets = get().secrets;
	const notes = await Promise.all(get().notes.map(async (note) => {
		if (note.type !== "password") return note;
		const plain = secrets[note.id];
		if (!plain) return note;
		const sealed = await sealPlain(key, plain);
		return {
			...note,
			displayName: sealed.displayName,
			entryCount: sealed.entryCount,
			cipher: sealed.cipher,
			updatedAt: nowIso()
		};
	}));
	if (!writeStorage({
		...pick(get()),
		notes
	})) return;
	set({ notes });
}
function NotesBoot() {
	const boot = useNotes((s) => s.boot);
	(0, import_react.useEffect)(() => {
		boot();
	}, [boot]);
	return null;
}
function VaultWatcher() {
	const lockVault = useNotes((s) => s.lockVault);
	const unlocked = useNotes((s) => s.vaultKey != null);
	(0, import_react.useEffect)(() => {
		if (!unlocked) return;
		let timer = 0;
		const onVis = () => {
			window.clearTimeout(timer);
			if (document.hidden) timer = window.setTimeout(() => lockVault(), 6e4);
		};
		document.addEventListener("visibilitychange", onVis);
		return () => {
			document.removeEventListener("visibilitychange", onVis);
			window.clearTimeout(timer);
		};
	}, [unlocked, lockVault]);
	return null;
}
function ToastHost() {
	const toast = useNotes((s) => s.toast);
	if (!toast) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "toast-host pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-lg rounded-2xl bg-fg px-4 py-3 text-sm leading-snug text-bg shadow-lg",
			children: toast
		})
	});
}
async function copyText(text, toast, secret = false) {
	try {
		await navigator.clipboard.writeText(text);
		toast(secret ? "已复制，60 秒后清除剪贴板（若内容未变）" : "已复制");
		if (secret) window.setTimeout(async () => {
			try {
				if (await navigator.clipboard.readText() === text) await navigator.clipboard.writeText("");
			} catch {}
		}, 6e4);
	} catch {
		toast("未能复制");
	}
}
function Frame({ children, nav }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-dvh w-full max-w-lg flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1",
			children
		}), nav ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, { current: nav }) : null]
	});
}
function BottomNav({ current }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const notesOn = current === "notes" || path === "/";
	const meOn = current === "me" || path.startsWith("/me") || path === "/categories" || path === "/tags" || path === "/trash" || path === "/vault";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		className: "safe-bottom sticky bottom-0 z-30 flex border-t border-line bg-surface",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/",
			className: `flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${notesOn && current === "notes" ? "text-primary" : "text-faint"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, { className: "size-5" }), "记录"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/me",
			className: `flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${meOn && current === "me" ? "text-primary" : "text-faint"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "size-5" }), "我的"]
		})]
	});
}
function TopBar({ title, backTo, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "safe-top sticky top-0 z-20 flex h-14 items-center gap-1 bg-bg/95 px-1 backdrop-blur",
		children: [
			backTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: backTo,
				className: "grid size-11 place-items-center text-fg",
				"aria-label": "返回",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-3" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "min-w-0 flex-1 truncate text-xl font-semibold",
				children: title
			}),
			action ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-11" })
		]
	});
}
function ConfirmDialog({ open, title, body, confirm, danger = true, onConfirm, onClose }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center",
		role: "dialog",
		"aria-modal": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg rounded-3xl bg-surface p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed text-muted",
					children: body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-quiet",
						onClick: onClose,
						children: "取消"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: danger ? "btn-danger" : "btn-primary",
						onClick: onConfirm,
						children: confirm
					})]
				})
			]
		})
	});
}
function NameDialog({ open, title, initial = "", error, onClose, onSubmit }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-overlay fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center",
		role: "dialog",
		"aria-modal": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "w-full max-w-lg rounded-3xl bg-surface p-5",
			onSubmit: (e) => {
				e.preventDefault();
				const data = new FormData(e.currentTarget);
				onSubmit(String(data.get("name") ?? ""));
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "name",
					defaultValue: initial,
					className: "field mt-4",
					autoFocus: true,
					maxLength: 20,
					placeholder: "名称"
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-quiet",
						onClick: onClose,
						children: "取消"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "btn-primary",
						children: "确定"
					})]
				})
			]
		})
	});
}
function Lightbox({ src, onClose }) {
	if (!src) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex flex-col bg-black",
		role: "dialog",
		"aria-label": "大图",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "safe-top flex justify-end",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "grid size-11 place-items-center text-fg",
				onClick: onClose,
				"aria-label": "关闭",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-6" })
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			className: "min-h-0 flex-1 object-contain"
		})]
	});
}
function StatusLine({ status, onRetry }) {
	if (status === "idle") return null;
	if (status === "failed") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mb-3 flex items-center justify-between rounded-2xl bg-danger-bg px-4 py-3 text-sm text-danger",
		children: ["未能保存到本机", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "font-semibold",
			onClick: onRetry,
			children: "重试"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-3 text-sm text-muted",
		children: "已保存到本机"
	});
}
var styles_default = "/assets/styles-DwJ43Cl5.css";
var Route$7 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: "笔记" },
			{
				name: "theme-color",
				content: "#121212"
			},
			{
				name: "description",
				content: "文字、费用、账户密码、个人信息和清单，记在这台设备上。"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: Root
});
function Root() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "zh-CN",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesBoot, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VaultWatcher, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastHost, {})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
var $$splitComponentImporter$6 = () => import("./routes-CRsvhlNW.mjs");
var Route$6 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./categories-B4_HwVLx.mjs");
var Route$5 = createFileRoute("/categories")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./me-D2HS-HgD.mjs");
var Route$4 = createFileRoute("/me")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./tags-CJCfqX9C.mjs");
var Route$3 = createFileRoute("/tags")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./trash-D-76quaO.mjs");
var Route$2 = createFileRoute("/trash")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./vault-CnlioBPR.mjs");
var Route$1 = createFileRoute("/vault")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./notes._noteId-9MkvBra0.mjs");
var Route = createFileRoute("/notes/$noteId")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$6.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$7
	}),
	CategoriesRoute: Route$5.update({
		id: "/categories",
		path: "/categories",
		getParentRoute: () => Route$7
	}),
	MeRoute: Route$4.update({
		id: "/me",
		path: "/me",
		getParentRoute: () => Route$7
	}),
	TagsRoute: Route$3.update({
		id: "/tags",
		path: "/tags",
		getParentRoute: () => Route$7
	}),
	TrashRoute: Route$2.update({
		id: "/trash",
		path: "/trash",
		getParentRoute: () => Route$7
	}),
	VaultRoute: Route$1.update({
		id: "/vault",
		path: "/vault",
		getParentRoute: () => Route$7
	}),
	NotesNoteIdRoute: Route.update({
		id: "/notes/$noteId",
		path: "/notes/$noteId",
		getParentRoute: () => Route$7
	})
};
var routeTree = Route$7._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { isValidAmount as A, showUncategorized as C, visibleTags as D, visibleCategories as E, TYPE_BADGE as O, profileSums as S, uid as T, normalizeBlocks as _, Lightbox as a, noteSubtitle as b, TopBar as c, blocksToCopy as d, checkSummary as f, formatWhen as g, firstImage as h, Frame as i, TYPE_LABEL as k, copyText as l, expenseTotals as m, Route as n, NameDialog as o, expenseSummary as p, ConfirmDialog as r, StatusLine as s, router_exports as t, useNotes as u, noteMatches as v, today as w, noteTitle as x, noteMeta as y };
