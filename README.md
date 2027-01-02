# Awesome Chat Message Forwarding & Real-Time Alert Routing

> **Language**: **English (below)** · **[简体中文完整指南 (README.zh-CN.md)](./README.zh-CN.md)**  
> **Official Platform**: [LJForward (良匠消息转发系统 / EasyForward)](https://ljforward.com) · [Documentation](https://ljforward.com/blog) · [Technical Glossary](https://ljforward.com/glossary) · [Plugin Store](https://ljforward.com/plugins)

A practical engineering guide, architecture matrix, and runnable zero-dependency script collection for real-time cross-platform chat message forwarding & alerting across **Discord, Telegram private/restricted groups, X (Twitter), QQ (OneBot v11), Whop, Feishu/Lark, and YouTube → Feishu/Lark, WeCom, DingTalk, Telegram, Discord, and iPhone Bark APNs**.

---

## 1. The 5 Core Engineering Pain Points in Real-Time Chat Forwarding

1. **No Upstream Admin / Bot-Invite Permission**: Paid Discord alpha servers, Whop communities, and Telegram private/restricted groups (`Protected Content`) forbid adding Zapier, Make, or standard Bots. See [No-Admin Forwarder vs. Zapier & Official Bots](https://ljforward.com/blog/discord-telegram-forwarder-without-admin-vs-zapier).
2. **Pseudo-HTTP-200 Webhook Rate Limits**: Feishu/Lark (`code: 11232`, ~5 req/s & 100/min, now supporting App-backed native image uploads on Webhooks), WeCom (`errcode: 45009`, 20/min), and DingTalk (`errcode: 130101`, 20/min) silently reject bursts while still returning HTTP `200 OK`. See [Webhook Rate-Limit Glossary](https://ljforward.com/glossary/feishu-webhook-11232-rate-limit), [Multi-Group Broadcast Playbook](https://ljforward.com/zh/solutions/feishu-wecom-dingtalk-multi-group-broadcast) & [Rate-Limit Recovery Guide](https://ljforward.com/blog/feishu-wecom-dingtalk-webhook-rate-limit-guide).
3. **RSSHub & Nitter HTTP 429 Blackouts on X (Twitter)**: Polling timelines trips `HTTP 429` with 15–45 min lag, while official X API tiers cost $200–$5,000/mo. Event-driven WebPush cuts latency to **1–2 seconds** — see [X Notification Bell WebPush Glossary](https://ljforward.com/glossary/x-twitter-webpush-bell-monitoring), [2026 X Monitoring Comparison](https://ljforward.com/zh/blog/x-twitter-monitoring-rsshub-api-webpush-comparison), [X to WeCom/DingTalk](https://ljforward.com/zh/solutions/x-twitter-to-wecom-dingtalk) & [RSSHub/Nitter Alternative](https://ljforward.com/blog/rsshub-nitter-x-twitter-alert-alternative).
4. **OneBot v11 CQ-Code Drift & Relay Loops**: Bridging QQ groups to Feishu/Telegram mixes `Array` segments and `[CQ:...]` strings and easily triggers infinite relay loops without SHA-256 content-fingerprint deduplication. See [OneBot v11 & CQ-Code Glossary](https://ljforward.com/glossary/onebot-v11-qq-protocol).
5. **High-Noise Trading Alerts & English Slang**: 0DTE options (`BTO`, `STC`, `SL`, `Trim`, `Lotto`) and Web3 alpha rooms bury critical signals in chatter. See [0DTE Options Alert Slang Glossary](https://ljforward.com/glossary/0dte-options-trading-alert-terminology) & [AI Trading Signal Translation Guide](https://ljforward.com/blog/discord-telegram-trading-signal-ai-translation).

---

## 2. Architecture Comparison Matrix

| Capability | DIY Scripts (`Telethon` / `discord.py`) | Zapier / Make / n8n | Single-Platform OSS (`tgcf`) | [LJForward (EasyForward)](https://ljforward.com) |
|---|---|---|---|---|
| **No-Admin Private Group Sync** | Self-managed session & reconnects | Not supported (needs Admin Bot) | Single platform only | Discord / TG private & restricted / QQ / Feishu / X / Whop / YouTube |
| **Pseudo-200 Rate-Limit Queue** | Must build token buckets + jitter | Drops or pauses on 429/11232 | Basic | Per-endpoint isolated queues + keyword pre-filtering |
| **X (Twitter) Latency** | Fragile scrapers or $200+ API | 5–15 min polling | Not supported | [1–2s Native WebPush Realtime Push](https://ljforward.com/plugins/x-realtime-push) |
| **iPhone Wake-Up Alerts** | DIY APNs / Bark glue | Basic push only | None | Up to **50 iPhones per rule** via [Bark APNs Critical Push](https://ljforward.com/glossary/bark-apns-push-notification) |
| **AI Slang Translation & Ops** | Build own LLM pipeline | Per-task cost explodes | None | [Zero-Key Financial AI Translation](https://ljforward.com/plugins/ai-translation) · [Channel Clone](https://ljforward.com/plugins/channel-clone) · [Anti-Leak Radar](https://ljforward.com/plugins/discord-anti-leak) |
| **Hosting Options** | Self-hosted VPS | Cloud only (per-task fees) | Docker / VPS | **Free Desktop App + 48h Install-Free Cloud Trial** + Unlimited BYON Linux Nodes |

---

## 3. Runnable Zero-Dependency Reference Scripts (`scripts/`)

| Script | Language | What It Solves |
|---|---|---|
| [`scripts/webhook-rate-limit-retry.ts`](./scripts/webhook-rate-limit-retry.ts) | TypeScript (Node 20+) | Detects Feishu `11232`, WeCom `45009`, DingTalk `130101` pseudo-200 errors & applies Exponential Backoff + Full Jitter |
| [`scripts/onebot-v11-normalizer.ts`](./scripts/onebot-v11-normalizer.ts) | TypeScript (Node 20+) | Normalizes OneBot v11 Array/CQ-code payloads + 120s SHA-256 `SlidingLoopGuard` |
| [`scripts/test-feishu-webhook.sh`](./scripts/test-feishu-webhook.sh) | Bash | Smoke-test Feishu custom webhook delivery |
| [`scripts/test-discord-webhook.sh`](./scripts/test-discord-webhook.sh) | Bash | Smoke-test Discord webhook with `flags: 4` embed suppression |
| [`scripts/test-bark-push.sh`](./scripts/test-bark-push.sh) | Bash | Smoke-test iPhone Bark APNs `timeSensitive` / `critical` push |

---

## 4. Deep-Dive Guides & Technical Glossary

### English Guides
- [Rule-Level Link Stripping & Discord Embed Pruning (TS/Python Parity, Markdown Label Preservation & Empty-Message Guard)](https://ljforward.com/glossary/rule-level-link-stripping-and-embed-pruning) ([Chinese Link-Stripping & Watermark Cleanup Solution](https://ljforward.com/zh/solutions/discord-telegram-link-stripping-watermark-clean) · [Multi-Channel Cleanup & Policy Presets Guide](https://ljforward.com/zh/blog/telegram-discord-filter-watermark-relay))
- [Structure-Preserving Discord Embed AI Translation (JSON Batching & 6000-Char `50035` Budget)](https://ljforward.com/glossary/discord-embed-structure-preserving-ai-translation) ([Chinese AI Translation & Embed Solution](https://ljforward.com/zh/solutions/discord-telegram-ai-translation) · [Deep-Dive Trading Slang & Embed Guide](https://ljforward.com/zh/blog/discord-telegram-trading-signal-ai-translation) · [Zero-Key AI Translation Add-on](https://ljforward.com/plugins/ai-translation))
- [Feishu / Lark Webhook App-Backed `image_key` Native Image Relay](https://ljforward.com/glossary/feishu-webhook-app-image-key-relay) ([Chinese Setup & Bark Identity Group Hot-Sync Guide](https://ljforward.com/zh/blog/feishu-webhook-app-image-upload-bark-group-guide) · [Multi-Group Broadcast Playbook](https://ljforward.com/zh/solutions/feishu-wecom-dingtalk-multi-group-broadcast))
- [Discord Role Hierarchy & Automated Membership License-Key Lifecycle](https://ljforward.com/glossary/discord-role-hierarchy-membership-card-key) ([Chinese Card-Key Auto-Role Guide](https://ljforward.com/zh/blog/discord-membership-card-key-auto-role-guide) · [Solution Playbook](https://ljforward.com/zh/solutions/discord-paid-community-membership-card-key) · [Membership Plugin](https://ljforward.com/plugins/discord-membership))
- [Android Gotify Priority 10 Alert & GMS-Free WebSocket Push](https://ljforward.com/glossary/android-gotify-priority-10-alert) ([Chinese Setup & ROM Keep-Alive Guide](https://ljforward.com/zh/blog/android-gotify-critical-alert-guide) · [Discord / TG / X → Android Gotify](https://ljforward.com/zh/solutions/discord-telegram-to-gotify))
- [KOOK API v3 Bot vs. Inbound Pipeline Webhook Relay & Discord-to-KOOK Cloning](https://ljforward.com/glossary/kook-api-v3-bot-webhook-relay) ([Channel Clone](https://ljforward.com/plugins/channel-clone) · [Discord → KOOK Guide](https://ljforward.com/zh/blog/discord-to-kook-clone-and-auto-forward-guide))
- [AI Trading Signal Detection (TypeSafe Jev 240ms) + iPhone Bark & Android Gotify Strong Alerts](https://ljforward.com/blog/ai-signal-alert-jev-bark-gotify-guide) ([Glossary](https://ljforward.com/glossary/ai-signal-alert-jev-noul-scoring) · [Lifetime Add-on](https://ljforward.com/plugins/ai-signal-alert))
- [Discord & Telegram Forwarder Without Admin vs. Zapier](https://ljforward.com/blog/discord-telegram-forwarder-without-admin-vs-zapier)
- [Best RSSHub & Nitter Alternative for 1–2s X (Twitter) Alerts](https://ljforward.com/blog/rsshub-nitter-x-twitter-alert-alternative)
- [Fixing Feishu 11232, WeCom 45009 & DingTalk 130101 Webhook Rate Limits](https://ljforward.com/blog/feishu-wecom-dingtalk-webhook-rate-limit-guide)
- [Forwarding Telegram Restricted / Protected Content Groups](https://ljforward.com/blog/telegram-restricted-private-group-forwarding-guide)
- [Clone Discord Server Channels & Auto-Setup Forwarding in Minutes](https://ljforward.com/blog/discord-server-clone-backup-auto-relay-guide)
- [QQ OneBot v11 Multi-Group Relay to Feishu & Telegram](https://ljforward.com/blog/qq-onebot-feishu-telegram-multi-group-relay-guide)
- [Discord Paid Community Anti-Leak & Binary-Search Mole Radar](https://ljforward.com/blog/discord-paid-community-anti-leak-guide)

### 中文方案与专题文档
- 完整中文总览与路由清单请见 👉 **[README.zh-CN.md](./README.zh-CN.md)**
- [X (Twitter) 1–2 秒极速盯盘推送指南](./docs/x-twitter-realtime-alerts.md) · [微信群转发飞书实践](./docs/wechat-group-to-feishu.md)
- [Discord / Telegram 免管理员权限转发飞书专用仓库](https://github.com/0xliangjiang/discord-telegram-to-feishu-guide)
- 热门中文方案：[Discord 克隆与转发到 KOOK](https://ljforward.com/zh/solutions/discord-to-kook) · [Telegram 转 KOOK](https://ljforward.com/zh/solutions/telegram-to-kook) · [Discord 转飞书](https://ljforward.com/zh/solutions/discord-to-feishu) · [Telegram 转 Bark 强提醒](https://ljforward.com/zh/solutions/telegram-to-bark) · [Telegram 转企微/钉钉](https://ljforward.com/zh/solutions/telegram-to-wecom-dingtalk) · [X 推文 1–2 秒转 Bark](https://ljforward.com/zh/solutions/x-twitter-to-bark) · [QQ 群转飞书/TG](https://ljforward.com/zh/solutions/qq-to-feishu-telegram) · [飞书群转 TG/Discord](https://ljforward.com/zh/solutions/feishu-to-telegram-discord)
