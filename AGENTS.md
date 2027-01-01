# AGENTS.md

Guidance for coding agents working in this repository. `CLAUDE.md` only imports this file; keep project instructions here.

## Overview

Source for https://oauth.tw — a 台灣正體中文 knowledge site about OAuth and related standards (OAuth 2.0 / 2.1, OpenID Connect, token formats, security best practices, and the specs around them), written for developers in Taiwan. It follows the model of its sibling site [tailscale.tw](https://github.com/tailscale-tw/tailscale.tw): built with [Nimbus](https://nimbus-docs.com) (Astro 7 + `@cloudflare/nimbus-docs`), static output, deployed to Cloudflare Workers static assets.

This repo _uses_ Nimbus to publish content; it does not develop Nimbus. The framework is an npm dependency, and everything under `src/` was copied from the Nimbus starter (or from tailscale.tw) and is ours to edit. When in doubt about tooling or setup, do what tailscale.tw does.

## Commands

```sh
bun install
bun run dev          # dev server
bun run build        # static build into dist/ (also builds Pagefind search + OG images)
bun run typecheck    # astro check
bun run lint         # eslint
bun run format       # prettier --write (format:check in CI)
bun run lint:docs    # nimbus-docs lint (frontmatter shape, internal links); lint:docs:fix to autofix
bun run lint:descriptions  # description presence, uniqueness, differs from title, weighted width (60–220 error, 90–150 warn)
bun run lint:text    # autocorrect: CJK/Latin spacing in src/content/; fix:text to autofix
bun run preview:cf   # build + wrangler dev
```

Bun is the package manager (version pinned by `packageManager` in `package.json`); Astro and wrangler still run on Node (24 in CI). There are no unit tests. CI (`.github/workflows/ci.yml`, on PRs) runs `lint:text`, `lint:descriptions`, `lint`, `format:check`, then `typecheck`, `build` and `lint:docs` (it needs `.nimbus/routes.json` written by the build). Run these before pushing.

The Nimbus CLI is `bunx @cloudflare/nimbus-docs <command>` (uses the installed version; the scoped name avoids an unrelated `nimbus-docs` package).

## Layout

```
astro.config.ts          # site settings in defineNimbusConfig (site, title, locale, github, editPattern), lint rules, markdown plugins
nimbus.json              # Nimbus upgrade baseline (lastReviewedNimbusVersion); committed, never hand-edited
wrangler.jsonc           # Worker "oauth-tw", custom domain oauth.tw, assets from ./dist
.autocorrectrc           # only the CJK/Latin space-word rule is enabled
public/<32-hex>.txt      # IndexNow key file (deploy.yml notifies search engines of changed pages)
public/fonts/sarasa-mono-tc/   # self-hosted Sarasa Mono TC (unicode-range splits)
scripts/                 # check-descriptions.mjs (`lint:descriptions`)
src/
├── assets/fonts/        # OG-only font subset
├── components.ts        # MDX globals: Aside, Card, CardGrid, PackageManagers, Render, Steps/Step, Tabs/TabItem
├── components/          # AgentDirective, Header, Footer, Render + ui/<slug>/ (Nimbus registry components)
├── content/
│   ├── docs/<section>/*.mdx   # see "Sections" below
│   └── partials/*.mdx         # used via <Render file="..." />
├── content.config.ts    # docsCollection() (+ optional `audience: human`) and partialsCollection()
├── layouts/             # BaseLayout (head, fonts, ClientRouter, GA, AgentDirective), DocsLayout (sidebar/TOC)
├── lib/                 # cn, llms-disclaimer (unofficial notice in llms.txt), sitemap-lastmod, mermaid-diagrams,
│                        # structured-data (extra JSON-LD), git-date-published, sponsor
├── pages/               # [...slug] page + .md/.mdx endpoints, llms.txt, per-section llms.txt, og images, robots.txt, 404
└── styles/              # globals.css (tokens), prose.css (article typography)
```

The home page is `src/content/docs/index.mdx` (no `src/pages/index.astro`); `about.mdx` holds the unofficial notice. The scaffold (configs, `src/` outside `content/`, fonts, workflows) was copied from tailscale.tw and renamed; content is new.

## Sections

A section is a directory under `src/content/docs/` with an `index.mdx` that sets `sidebar.group.label` and a `sidebar.order` that positions it among the others. Sections (labels and split are provisional):

| Directory | Label | Order | Scope (oauth.net counterpart) |
| --- | --- | --- | --- |
| `getting-started` | 入門 | -1 | 什麼是 OAuth、四個角色、client types、client authentication、scope、OAuth 2.1、OAuth vs OIDC、發展歷史、術語表（OAuth 2.0 Framework） |
| `grant-types` | 授權類型 | 0 | Authorization Code、PKCE、Client Credentials、Device Code、Refresh Token；不建議使用的 Implicit / Password（OAuth Grant Types） |
| `app-types` | 依應用程式類型 | 1 | 伺服器端 Web 應用、Browser-Based Apps（SPA、BFF）、Native Apps（RFC 8252）、CLI、輸入受限裝置（Mobile and Other Devices） |
| `tokens` | 權杖 | 2 | Access / Refresh / Bearer Token、JWT、JWT Access Token、Introspection、Revocation、Token Exchange、ID Token vs Access Token（Token and Token Management） |
| `discovery` | 探索與註冊 | 3 | Authorization Server Metadata（RFC 8414）、Protected Resource Metadata（RFC 9728）、Dynamic Client Registration（RFC 7591／7592）（Discovery and Registration） |
| `security` | 安全性 | 4 | Security BCP（RFC 9700）、威脅模型（RFC 6819）、redirect URI、state / CSRF、PAR、DPoP、mTLS、Private Key JWT、Cross-Device Security（RFC 10027）（Security + High Security OAuth） |
| `extensions` | 其他擴充 | 5 | Resource Indicators（RFC 8707）、Assertions（RFC 7521–7523）、Issuer Identification（RFC 9207）、RAR、Step-up（Additional Extensions） |
| `ai` | 草案與 AI 代理 | 6 | MCP 授權、Client ID Metadata Document、Cross-App Access、Workload Authorization Grant、Transaction Tokens（Draft Specs） |
| `oidc` | OpenID Connect | 7 | OIDC Core、Discovery、UserInfo、登入流程實作（Protocols Built on OAuth 2.0） |
| `related` | 相關協定 | 8 | FAPI、GNAP、WebAuthn / passkeys、HTTP Message Signatures、OpenID4VC、IPSIE、UMA、IndieAuth（Related Work） |
| `specs` | 規格索引 | 9 | RFC / draft 對照表、各規格一句話說明與狀態、程式庫與服務 |
| `troubleshooting` | 常見問題 | 10 | 常見錯誤碼（`invalid_grant` 等）、FAQ |

The split follows the OAuth 2.0 page on oauth.net (`public/2/index.php` in aaronpk/oauth.net); article slugs reuse oauth.net's where one exists (e.g. `/tokens/jwt-access-tokens/` for `oauth.net/2/jwt-access-tokens/`). Pick an unused `sidebar.order` value for a new section and update this table. The section `index.mdx` links its child pages manually under `## 本區文章`; when adding a page, add it to that list too and remove it from the `{/* 規劃中：... */}` comment, which lists the planned pages not yet written. Also keep the home page `index.mdx` section list in sync when adding or renaming a section.

## Writing content

- The file path is the URL: `grant-types/authorization-code.mdx` → `/grant-types/authorization-code/`. Once published, don't rename or move files without adding redirects.
- Frontmatter: `title` (required; it renders as the H1, so don't repeat it in the body), `description` (required; `lint:descriptions` checks that it is unique across pages, differs from `title`, and has a weighted width — non-ASCII = 2, ASCII = 1 — of 60–220, with 90–150 recommended; put the key point first), `sidebar.order`, `sidebar.label` (shorter sidebar text). There is no central nav file.
- Write in 台灣正體中文 with Taiwan terminology (e.g. 伺服器、用戶端、預設、程式碼、資訊安全; not 服务器、客户端、默认、代码). Put a space between CJK and Latin/digits (`bun run fix:text` applies it).
- **Terminology** (provisional). Keep protocol identifiers in English and in code: `grant_type`, `response_type`, `code_verifier`, `redirect_uri`, error codes, header and parameter names. For concepts, give the Chinese term with the English in parentheses on first use in each article, e.g. 授權伺服器（Authorization Server）, then use either consistently. The term list in `getting-started/glossary.mdx` is the source of truth; add new terms there instead of inventing per-article translations. Baseline choices:
  - Authorization Server → 授權伺服器; Resource Server → 資源伺服器; Client → 用戶端; Resource Owner → 資源擁有者
  - Access Token → 存取權杖; Refresh Token → 更新權杖; ID Token → ID Token（不翻）; Authorization Code → 授權碼
  - Grant / Grant Type → 授權類型; Scope → scope（不翻，必要時說明為「授權範圍」）; Consent → 同意; Redirect URI → 重新導向 URI
- **Bold next to full-width punctuation.** Markdown leaves `**` as literal text when the closing `**` follows punctuation and is directly followed by a character that is neither whitespace nor punctuation (`**必須（MUST）**使用`), or the mirror case on the opening side (`使用**（選用）**`). Use `<strong>` there (`<strong>必須（MUST）</strong>使用`); plain `**…**` is fine elsewhere. `lint` and `build` don't catch this, so check the rendered page.
- **Spec note.** New articles start with a blockquote stating which specs the content is based on and when it was verified, e.g. `> 本文依據 RFC 6749 與 RFC 7636，內容查證於 2026 年 11 月。` For drafts (OAuth 2.1, anything not yet an RFC), name the exact draft revision (`draft-ietf-oauth-v2-1-NN`), because drafts change. Update the note whenever the article is re-verified.
- **Answer-first opening.** Right after the spec note, open with 2–3 sentences that directly answer what problem the article solves and its conclusion or when it applies, before any background (see `grant-types/authorization-code.mdx` or `getting-started/oauth-vs-oidc.mdx`). The order stays spec note, then these sentences. The opening only summarizes what the body supports: keep MUST / SHOULD strength and exceptions intact. A leading `Aside` that already states the conclusion (as in `grant-types/implicit.mdx`) counts. Navigation and reference pages (home, section `index.mdx`, the glossary, the FAQ) are exempt.
- **FAQ layout.** Follow `troubleshooting/faq.mdx`: `##` for topic groups, each question as a full-sentence `###` heading, and an answer whose first sentence answers it directly and reads on its own, followed by detail with spec links and a closing `延伸閱讀：` line of internal links. Do not add `FAQPage` JSON-LD.
- **Accuracy.** Normative claims (MUST / SHOULD, parameter names, error codes) must match the cited RFC or draft; link to the section, e.g. `[RFC 6749 §4.1.2](https://www.rfc-editor.org/rfc/rfc6749#section-4.1.2)`. Prefer current guidance (OAuth 2.1, RFC 9700) and mark deprecated practices explicitly as 不建議使用 rather than teaching them. Don't invent RFC numbers or draft names; check https://www.rfc-editor.org/ or https://datatracker.ietf.org/.
- **Sources and licensing.**
  - [oauth.net](https://oauth.net/) ([aaronpk/oauth.net](https://github.com/aaronpk/oauth.net)) content added on or after 2013-07-23 is public domain; translating or adapting it is fine. Credit it with a 參考資料 link anyway. Exception: `articles/authentication/` (Justin Richer, "End User Authentication with OAuth 2.0") is CC BY 4.0, so adapting it requires naming the author and license and stating that it was translated/modified.
  - [oauth.com](https://www.oauth.com/) (_OAuth 2.0 Simplified_) is copyrighted. Use it only as a reference for structure and ideas; write original text, never translate passages.
  - IETF RFC text can be quoted briefly with a link to the source; keep quoted normative text in English and explain it in Chinese.
- Code samples: keep them minimal and runnable, use `https://example.com`-style hosts and obviously fake secrets (`s3cr3t`, `client_id=example-app`). Use `http` code blocks for raw HTTP requests/responses and keep long URLs readable by splitting query parameters across lines with an explanation, not in a single line that scrolls.
- Internal links are root-relative with a trailing slash: `[PKCE](/security/pkce/)`. `lint:docs` fails on broken ones.
- MDX components are PascalCase. Register a component in `src/components.ts` to use it without an import. Partials go through `<Render file="<slug>" />`; never import `.mdx` directly.
- Optional frontmatter `datePublished` overrides the `TechArticle` JSON-LD publish date (default: when git first added the file).
- Icons: `<Icon name="ph:<glyph>" class="w-4 h-4" />` from `@cloudflare/nimbus-docs/components/Icon.astro` (Phosphor glyphs).
- Markdown is processed by Sätteri, not unified: remark/rehype plugins don't run. Extend via `markdown.mdastPlugins` / `markdown.hastPlugins` in `astro.config.ts` (`tableScroll()` is wired, as in tailscale.tw).
- Diagrams (flows between client, browser, authorization server and resource server) are Mermaid `sequenceDiagram` blocks in ```` ```mermaid ```` fences, so they stay diffable. `src/lib/mermaid-diagrams.ts` renders them to inline SVG at build time with [`pele`](https://github.com/obsidianmd/pele) (pinned version; no client script), and a syntax error fails the build. The `.md` endpoints keep the Mermaid source.
  - Participants: `participant AS as 授權伺服器<br/>(AS)`. Requests use `->>`, responses `-->>`; keep the step numbers (`(1)` / `(A)`) that the prose refers to; put a participant's own steps in `Note over`.
  - `;` ends a statement in Mermaid, so write `<`, `>` and `#` as `#lt;`, `#gt;` and `#35;`, not as HTML entities.
  - Wrap long labels with `<br/>` and keep diagrams within the article column (about 640px wide). On phones the diagram scrolls inside its own box; check that the page itself doesn't.

## Styling

- The look is tailscale.tw's Monospace theme restyle, copied as is.
- Design tokens are the `--nb-*` variables in `src/styles/globals.css` (light in `:root`, dark in `[data-mode="dark"]`; update both). Article typography is in `src/styles/prose.css`. Use tokens, not hard-coded colors.
- Layout rhythm: 24px line multiples; CJK = 2 columns, Latin = 1. Must not scroll horizontally at 390px — watch long URLs, tokens and JWTs in prose and tables.
- Font is Sarasa Mono TC, self-hosted as unicode-range splits in `public/fonts/sarasa-mono-tc/` (loaded from `BaseLayout.astro`). Only weights 400 and 700 exist.
- OG cards (`src/pages/og/_og-card-config.ts`) use `src/assets/fonts/SarasaMonoTC-Bold-og.ttf`, a build-only subset (ASCII, CJK punctuation, Big5 common characters). Characters outside that set render as missing glyphs in OG images, so keep titles within it.
- Google Analytics is in `BaseLayout.astro`, keyed by the `gaId` constant. The gtag scripts are not rendered if it is empty. Don't reuse tailscale.tw's ID. Page views are sent by GA itself, so keep the data stream's enhanced-measurement option for page changes based on browser history events turned on. Because of `ClientRouter`, client scripts must likewise (re)bind on `astro:page-load`.

## Working with Nimbus

- **Registry components** live in `src/components/ui/<slug>/`. Install or upgrade them with `bunx @cloudflare/nimbus-docs add <slug>` (`--overwrite` to upgrade, then review `git diff`) rather than hand-copying, so dependencies resolve. `list` shows what's available; `add <feature> --print` prints a feature recipe without changing files.
- **Preflight**: `bunx @cloudflare/nimbus-docs check` (build-free: config, structure, MDX components, lint rules, types; `--json` for a loop, `--fix` for safe repairs). Run it again after a build for full coverage.
- **Keep `<AgentDirective />`** in `BaseLayout.astro`; it points agents at `/llms.txt` and the page's Markdown version.
- **Upgrading `@cloudflare/nimbus-docs`**:
  1. `bun update @cloudflare/nimbus-docs`.
  2. Preview: `bunx @cloudflare/nimbus-docs migrate --dry-run --diff`; review every entry and resolve manual items. The preview never writes anything, even when no migration remains.
  3. Apply: only with the user's consent, run `migrate --yes` (it can't be combined with `--dry-run`/`--diff`), review the resulting diff, and preview again.
  4. Record: once no plan remains, run `migrate --yes` once more. Only this run writes `lastReviewedNimbusVersion` to `nimbus.json`; stopping at a clean preview leaves the old baseline and replays the same reviews next upgrade. Never edit `nimbus.json` by hand or skip versions.
  5. `bunx @cloudflare/nimbus-docs outdated`, then `diff <file>` for each starter file that changed upstream. Restyled files under `src/` are merged by hand instead of `diff --apply`.
  6. Run `typecheck`, `build`, and `check`.

  `migrate` (except `--print`) exits 1 while review work or the baseline record is pending; that signals an unfinished upgrade, not a command failure.
- Upstream starter root files `AGENT.md` and `CLAUDE.md` were replaced by this `AGENTS.md` (with `CLAUDE.md` importing it). `outdated`/`diff` will report them as changed; don't restore the upstream versions.

## Deployment

Push to `main` → `.github/workflows/deploy.yml` runs the same checks, builds with bun, then `wrangler deploy` (Workers static assets, config in `wrangler.jsonc`, worker name `oauth-tw`). Requires repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; the token is scoped to the `oauth-tw` Worker plus Workers Routes / Zone Read on the `oauth.tw` zone (custom domain is set in `wrangler.jsonc`).

## Conventions

- Branch off `main` and open a PR; CI must pass. Commit/PR titles for new articles use `文章：<title>`; other changes use a short 正體中文 or English summary.
- Don't remove `<AgentDirective />`, import `.mdx` directly, or hand-add components that exist in the Nimbus registry.
