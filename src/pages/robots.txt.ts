import { withBase } from "@cloudflare/nimbus-docs/runtime";
import { config } from "virtual:nimbus/config";

export const prerender = true;

// 政策：本站的目的是讓 OAuth 中文資料容易被找到與引用，所以對 AI 爬蟲全部
// 允許（訓練、搜尋、使用者觸發的抓取皆是）。爬蟲只會套用最符合自己的那一組
// 規則，不會再回頭看 `*`，因此每一組都要自己帶 Allow 與 Content-Signal。
// 不在這份清單的爬蟲，一律適用最後的 `*`（同樣是全部允許）。
//
// Content Signals (https://contentsignals.org): edit the values to match your
// policy. If you set any signal to "no", paste the policy text from that site
// above the first block so the restriction is an express reservation.
const CONTENT_SIGNAL = "Content-Signal: ai-train=yes, search=yes, ai-input=yes";

const AI_CRAWLERS: { vendor: string; agents: string[] }[] = [
  { vendor: "OpenAI", agents: ["GPTBot", "OAI-SearchBot", "ChatGPT-User"] },
  {
    vendor: "Anthropic",
    agents: ["ClaudeBot", "Claude-SearchBot", "Claude-User"],
  },
  { vendor: "Perplexity", agents: ["PerplexityBot", "Perplexity-User"] },
  // Google-Extended、Applebot-Extended 只是 robots.txt 的控制權杖，不會真的
  // 來抓取；它們決定 Googlebot／Applebot 抓到的內容能否用於生成式 AI（例如
  // 模型訓練），不影響是否出現在搜尋結果。
  { vendor: "Google", agents: ["Google-Extended"] },
  { vendor: "Apple", agents: ["Applebot-Extended"] },
  { vendor: "Common Crawl", agents: ["CCBot"] },
];

export function GET() {
  const body = [
    ...AI_CRAWLERS.flatMap(({ vendor, agents }) => [
      `# ${vendor}`,
      ...agents.map(agent => `User-agent: ${agent}`),
      CONTENT_SIGNAL,
      "Allow: /",
      "",
    ]),
    "# 其他所有爬蟲",
    "User-agent: *",
    CONTENT_SIGNAL,
    "Allow: /",
    "",
    `Sitemap: ${new URL(withBase("/sitemap-index.xml", import.meta.env.BASE_URL), config.site).href}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
