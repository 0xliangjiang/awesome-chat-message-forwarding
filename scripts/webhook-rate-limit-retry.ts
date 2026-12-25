/**
 * Zero-dependency webhook delivery helper handling pseudo-HTTP-200 rate limits:
 * - Feishu / Lark custom bot: code === 11232 (~5 req/s, 100/min)
 * - WeCom group bot: errcode === 45009 (20/min)
 * - DingTalk custom bot: errcode === 130101 (20/min)
 *
 * Full protocol explanation:
 * https://ljforward.com/glossary/feishu-webhook-11232-rate-limit
 */

export type WebhookPlatform = "feishu" | "wecom" | "dingtalk";

export interface DeliveryOutcome {
  ok: boolean;
  attempts: number;
  httpStatus: number;
  businessCode?: number;
  bodyText: string;
}

const RATE_LIMIT_CODES: Record<WebhookPlatform, Set<number>> = {
  feishu: new Set([11232, 9499]),
  wecom: new Set([45009]),
  dingtalk: new Set([130101]),
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseBusinessCode(bodyText: string): number | undefined {
  try {
    const parsed = JSON.parse(bodyText) as Record<string, unknown>;
    const raw = parsed.code ?? parsed.StatusCode ?? parsed.errcode;
    return typeof raw === "number" ? raw : undefined;
  } catch {
    return undefined;
  }
}

export async function postWebhookWithFullJitter(
  platform: WebhookPlatform,
  webhookUrl: string,
  payload: unknown,
  opts: { maxAttempts?: number; baseDelayMs?: number; maxDelayMs?: number } = {},
): Promise<DeliveryOutcome> {
  const maxAttempts = opts.maxAttempts ?? 5;
  const baseDelayMs = opts.baseDelayMs ?? 1200;
  const maxDelayMs = opts.maxDelayMs ?? 30_000;

  let lastStatus = 0;
  let lastCode: number | undefined;
  let lastBody = "";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    lastStatus = res.status;
    lastBody = await res.text();
    lastCode = parseBusinessCode(lastBody);

    const isSuccess = res.ok && (lastCode === undefined || lastCode === 0);
    if (isSuccess) {
      return { ok: true, attempts: attempt, httpStatus: lastStatus, businessCode: lastCode, bodyText: lastBody };
    }

    const isRateLimited =
      res.status === 429 ||
      res.status >= 500 ||
      (lastCode !== undefined && RATE_LIMIT_CODES[platform].has(lastCode));

    if (!isRateLimited || attempt === maxAttempts) {
      break;
    }

    // Exponential backoff with Full Jitter to prevent synchronized retry storms
    const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
    const jitteredMs = Math.floor(Math.random() * ceiling) + 250;
    await sleep(jitteredMs);
  }

  return { ok: false, attempts: maxAttempts, httpStatus: lastStatus, businessCode: lastCode, bodyText: lastBody };
}
