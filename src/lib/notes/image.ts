import { uid } from "./format";
import type { Attachment } from "./types";

export async function readImageFile(file: File): Promise<Attachment> {
  if (file.type && !file.type.startsWith("image/")) throw new Error("不支持这种图片");
  if (file.type === "image/heic" || file.type === "image/heif") throw new Error("不支持这种图片");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("不支持这种图片");
  const maxEdge = 1280;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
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
  let quality = 0.72;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > 900_000 && quality > 0.4) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  return {
    id: uid(),
    fileName: file.name || "图片.jpg",
    mimeType: "image/jpeg",
    dataUrl,
    caption: "",
  };
}
