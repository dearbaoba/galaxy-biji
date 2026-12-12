import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { normalizeBlocks } from "@/lib/notes/format";
import type { Attachment, Block } from "@/lib/notes/types";
import { ConfirmDialog } from "./ui";

export type DocHandle = { insertImage: (att: Attachment) => void };

function makeFigure(att: Attachment): HTMLElement {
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

function fill(root: HTMLElement, blocks: Block[], attachments: Attachment[]) {
  root.replaceChildren();
  const list = blocks.length > 0 ? blocks : [{ type: "paragraph" as const, text: "" }];
  for (const block of list) {
    if (block.type === "paragraph") {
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
      } else {
        root.append(makeFigure({ ...att, caption: block.caption || att.caption }));
      }
    }
  }
}

function readBlocks(root: HTMLElement): Block[] {
  const blocks: Block[] = [];
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (text.trim()) blocks.push({ type: "paragraph", text });
      continue;
    }
    if (!(node instanceof HTMLElement)) continue;
    if (node.tagName === "FIGURE") {
      const id = node.dataset.attachmentId;
      if (id) blocks.push({ type: "image", attachmentId: id, caption: node.dataset.caption ?? "" });
      continue;
    }
    if (node.dataset.missing === "1") continue;
    blocks.push({ type: "paragraph", text: (node.innerText ?? "").replace(/\n$/, "") });
  }
  return normalizeBlocks(blocks);
}

function placeCaret(el: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

function insertFigureAtCaret(root: HTMLElement, att: Attachment) {
  const fig = makeFigure(att);
  const sel = window.getSelection();
  let block: HTMLElement | null = null;
  if (sel && sel.rangeCount > 0 && root.contains(sel.anchorNode)) {
    let n: Node | null = sel.anchorNode;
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
    const range = sel!.getRangeAt(0);
    const split = document.createRange();
    split.setStart(range.startContainer, range.startOffset);
    split.setEnd(block, block.childNodes.length);
    const frag = split.extractContents();
    if (frag.textContent) {
      tail.replaceChildren(frag);
    }
    if (!block.textContent) block.append(document.createElement("br"));
    block.after(fig, tail);
  } else if (block) {
    block.after(fig, tail);
  } else {
    if (root.childNodes.length === 0) {
      const p = document.createElement("p");
      p.append(document.createElement("br"));
      root.append(p);
    }
    root.append(fig, tail);
  }
  placeCaret(tail);
}

type Props = {
  blocks: Block[];
  attachments: Attachment[];
  onBlocks: (blocks: Block[]) => void;
  onCaption: (id: string, caption: string) => void;
  onRemove: (id: string) => void;
  onOpen: (src: string) => void;
  onPasteFile: (file: File) => void;
  compact?: boolean;
};

export const DocEditor = forwardRef<DocHandle, Props>(function DocEditor(props, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const seeded = useRef(props);

  useLayoutEffect(() => {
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

  useImperativeHandle(ref, () => ({
    insertImage(att) {
      const root = rootRef.current;
      if (!root) return;
      root.classList.remove("is-empty");
      insertFigureAtCaret(root, att);
      emit();
    },
  }));

  return (
    <>
      <div
        ref={rootRef}
        className={props.compact ? "doc doc-compact is-empty" : "doc is-empty"}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="正文"
        suppressContentEditableWarning
        onInput={(e) => {
          const t = e.target;
          if (t instanceof HTMLInputElement && t.dataset.captionInput) {
            const fig = t.closest("figure");
            if (fig instanceof HTMLElement && fig.dataset.attachmentId) {
              fig.dataset.caption = t.value;
              props.onCaption(fig.dataset.attachmentId, t.value);
            }
          }
          emit();
        }}
        onClick={(e) => {
          const el = e.target;
          if (!(el instanceof HTMLElement)) return;
          if (el.closest("[data-remove]")) {
            e.preventDefault();
            const fig = el.closest("figure");
            const id = fig instanceof HTMLElement ? fig.dataset.attachmentId : undefined;
            if (id) setPending(id);
            return;
          }
          if (el instanceof HTMLImageElement) props.onOpen(el.currentSrc || el.src);
        }}
        onPaste={(e) => {
          const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
          if (!file) return;
          e.preventDefault();
          props.onPasteFile(file);
        }}
      />
      <ConfirmDialog
        open={pending != null}
        title="移除这张图片？"
        body="只从正文拿掉这张图，前后的文字会留下来。"
        confirm="移除"
        onClose={() => setPending(null)}
        onConfirm={() => {
          const id = pending;
          setPending(null);
          const root = rootRef.current;
          if (!id || !root) return;
          root.querySelector(`figure[data-attachment-id="${CSS.escape(id)}"]`)?.remove();
          props.onRemove(id);
          emit();
        }}
      />
    </>
  );
});
