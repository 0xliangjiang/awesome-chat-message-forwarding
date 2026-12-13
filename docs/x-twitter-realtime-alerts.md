# X (Twitter) 1–2 秒极速盯盘推送指南：同步到 Discord / Telegram / 飞书 / iPhone Bark

对美股期权交易员、Web3 Alpha 盯盘手和投研社群而言，盯紧核心大 V（甚至付费订阅专属推文与锁推私密号）的延迟直接决定盈亏。

---

## 一、主流 X 推文监控方案延迟与成本对比

| 方案 | 典型延迟 | 是否支持锁推/付费订阅号 | 成本与稳定性 |
|---|---|---|---|
| **X 官方 API（Basic / Pro）** | 秒级 ~ 分钟级 | 仅公开号 | $200 – $5,000 / 月，门槛极高 |
| **IFTTT / Zapier / 普通 RSS** | 5 – 15 分钟 | 不支持 | 延迟过大，基本无法用于交易信号 |
| **自建 RSSHub 定时轮询** | 30 – 120 秒 | 需自行维护 Cookie & 反爬 | 高频轮询极易触发 429 限频或封号 |
| **小铃铛 WebPush + 兜底轮询** | **1 – 2 秒** | **支持公开号 + 已开通订阅 + 已通过锁推号** | 低频安全、发推瞬间由推送通道唤醒抓取 |

---

## 二、为什么「小铃铛 WebPush」既快又不容易触发风控？

传统爬虫之所以容易被 X 限流，是因为必须每 5 秒盲目轮询一次 `UserTweets` 接口，99% 的请求都是空跑。

采用 **X 原生通知铃铛（WebPush）唤醒机制** 后：
1. 在 X 上关注目标博主并点亮主页右上角的小铃铛（🔔）；
2. 监听端通过长连接静默等待推送唤醒，**平时几乎零高频请求**；
3. 目标博主发推瞬间，1–2 秒内收到唤醒事件并立即拉取完整正文、原图/视频与引用推文；
4. 触发关键词过滤、美股/Web3 领域词表翻译，并分发到 Discord Webhook、Telegram、飞书群或 iPhone Bark 强提醒。

> **Discord Webhook 实用技巧**：X 推文正文自带 `t.co` 媒体短链，加上原帖链接后 Discord 会同时展开两张预览卡片导致内容重复 3 遍。发送 Webhook 时携带 `"flags": 4`（`SUPPRESS_EMBEDS`）即可只保留正文/译文 + 附件原图（可参考 `scripts/test-discord-webhook.sh`）。

---

## 三、开箱即用方案

如果不希望自己维护 Autopush 加密解密、代理池、Cookie 保活与多端投递，可以直接使用 **[LJForward X (Twitter) 监听与秒级极速盯盘包](https://ljforward.com/zh/plugins/x-realtime-push)**：

- **1–2 秒实时推送**：小铃铛 WebPush 唤醒 + 兜底轮询，兼顾速度与安全；
- **完整内容覆盖**：支持公开大 V、已开通的 X 付费订阅推文与已通过关注的私密锁推号，自动下载高清配图与视频；
- **交易场景专属增强**：美股期权 & Crypto/Web3 术语词表自动翻译、自动抑制 Discord 重复预览卡片、单规则支持同时推送最多 50 台 iPhone Bark。

### 延伸阅读
- [X (Twitter) 推文自动转发到飞书 / Telegram / 企业微信方案](https://ljforward.com/zh/solutions/x-twitter-to-feishu)
- [X 账号源接入配置图文教程](https://ljforward.com/zh/blog/x-source-guide)
- [美股期权资讯实时聚合方案](https://ljforward.com/zh/solutions/us-stock-message-forwarding)
- [Web3 / Crypto Alpha 情报同步方案](https://ljforward.com/zh/solutions/crypto-message-forwarding)
