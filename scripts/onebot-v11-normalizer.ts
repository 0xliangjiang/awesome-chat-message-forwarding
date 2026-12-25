/**
 * Unified OneBot v11 group message normalizer (Array segments + CQ-code strings)
 * paired with a 120-second SHA-256 content-fingerprint SlidingLoopGuard.
 *
 * Protocol reference:
 * https://ljforward.com/glossary/onebot-v11-qq-protocol
 */
import crypto from "node:crypto";

export interface NormalizedGroupEvent {
  groupId: string;
  senderId: string;
  senderName: string;
  text: string;
  imageUrls: string[];
  replyMessageId?: string;
}

const CQ_TAG_RE = /\[CQ:([a-zA-Z0-9_]+)(?:,([^\]]*))?\]/g;

function unescapeCq(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#91;/g, "[")
    .replace(/&#93;/g, "]")
    .replace(/&#44;/g, ",");
}

export function normalizeOneBotGroupEvent(raw: Record<string, any>): NormalizedGroupEvent | null {
  if (raw?.post_type !== "message" || raw?.message_type !== "group") return null;
  if (raw.user_id && raw.self_id && String(raw.user_id) === String(raw.self_id)) return null;

  const textParts: string[] = [];
  const imageUrls: string[] = [];
  let replyMessageId: string | undefined;

  if (Array.isArray(raw.message)) {
    for (const seg of raw.message) {
      const data = seg?.data ?? {};
      if (seg?.type === "text" && typeof data.text === "string") {
        textParts.push(data.text);
      } else if (seg?.type === "at") {
        textParts.push(data.qq === "all" ? "@all " : `@${data.name || data.qq} `);
      } else if (seg?.type === "image" && typeof data.url === "string") {
        imageUrls.push(data.url);
      } else if (seg?.type === "reply" && data.id) {
        replyMessageId = String(data.id);
      }
    }
  } else {
    const str = String(raw.raw_message || raw.message || "");
    let last = 0;
    for (const match of str.matchAll(CQ_TAG_RE)) {
      const idx = match.index ?? 0;
      if (idx > last) textParts.push(unescapeCq(str.slice(last, idx)));
      const type = match[1];
      const params = Object.fromEntries(
        (match[2] || "")
          .split(",")
          .filter(Boolean)
          .map((kv) => {
            const pos = kv.indexOf("=");
            return pos > 0 ? [kv.slice(0, pos), unescapeCq(kv.slice(pos + 1))] : [kv, ""];
          }),
      );
      if (type === "at") textParts.push(params.qq === "all" ? "@all " : `@${params.qq || ""} `);
      else if (type === "image" && params.url) imageUrls.push(params.url);
      else if (type === "reply" && params.id) replyMessageId = params.id;
      last = idx + match[0].length;
    }
    if (last < str.length) textParts.push(unescapeCq(str.slice(last)));
  }

  const text = textParts.join("").trim();
  if (!text && imageUrls.length === 0) return null;

  const sender = raw.sender || {};
  return {
    groupId: String(raw.group_id || ""),
    senderId: String(raw.user_id || ""),
    senderName: String(sender.card || sender.nickname || raw.user_id || ""),
    text,
    imageUrls,
    replyMessageId,
  };
}

export class SlidingLoopGuard {
  private readonly seen = new Map<string, number>();

  constructor(private readonly ttlMs = 120_000) {}

  allowOnce(routeScope: string, ev: NormalizedGroupEvent, now = Date.now()): boolean {
    if (this.seen.size > 4096) {
      for (const [k, exp] of this.seen) {
        if (exp <= now) this.seen.delete(k);
      }
    }
    const canonical = ev.text.replace(/\s+/g, " ").trim().toLowerCase();
    const key = crypto
      .createHash("sha256")
      .update(`${routeScope}|${canonical}|${ev.imageUrls.length}`)
      .digest("hex");
    if ((this.seen.get(key) ?? 0) > now) return false;
    this.seen.set(key, now + this.ttlMs);
    return true;
  }
}
