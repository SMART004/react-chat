import moment from "moment";

export function formatMessageTime(dateString: string): string {

  const date = moment(dateString);
  const now = moment();

  // Même jour → HH:mm
  if (now.isSame(date, "day")) {
    return date.format("HH:mm");
  }

  // Hier → "Hier"
  if (moment().subtract(1, "day").isSame(date, "day")) {
    return "Hier";
  }

  // Plus ancien → DD/MM/YYYY
  return date.format("DD/MM/YYYY");
}

// utils/chunkDownloader.ts
export async function downloadByChunks(url: string, onProgress?: (p: number) => void, chunkSize = 1024*1024) {
  // 1) HEAD-like request to get size (fetch with method HEAD may be blocked by CORS; server must allow HEAD or GET with Range 0-0)
  const headResp = await fetch(`http://localhost:8084/api/message${url}`, { method: "HEAD" });
  if (!headResp.ok) throw new Error("Cannot get file info");

  const totalStr = headResp.headers.get("content-length");
  let total = totalStr ? parseInt(totalStr, 10) : NaN;
  if (isNaN(total)) {
    // fallback: try request 0-0 range
    const r0 = await fetch(`http://localhost:8084/api/message${url}`, { headers: { Range: "bytes=0-0" } });
    const cr = r0.headers.get("content-range"); // bytes 0-0/12345
    if (cr) {
      const match = cr.match(/\/(\d+)$/);
      if (match) total = parseInt(match[1], 10);
    }
  }

  if (!total || total <= 0) {
    // fallback to simple fetch
    const resp = await fetch(`http://localhost:8084/api/message${url}`);
    if (!resp.ok) throw new Error("Download failed");
    const blob = await resp.blob();
    onProgress?.(1);
    return blob;
  }

  const parts: Uint8Array[] = [];
  let downloaded = 0;

  for (let start = 0; start < total; start += chunkSize) {
    const end = Math.min(start + chunkSize - 1, total - 1);
    const resp = await fetch(`http://localhost:8084/api/message${url}`, {
      headers: { Range: `bytes=${start}-${end}` },
    });
    if (!(resp.ok || resp.status === 206)) throw new Error(`Chunk fetch failed: ${resp.status}`);
    const arrayBuffer = await resp.arrayBuffer();
    parts.push(new Uint8Array(arrayBuffer));
    downloaded += arrayBuffer.byteLength;
    onProgress?.(downloaded / total);
  }

  // assemble
  const blob = new Blob(parts, { type: headResp.headers.get("content-type") || undefined });
  return blob;
}

export const parseJwt = (token:any) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};