This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Commands

```bash
pnpm dev              # Start the Astro dev server (runs in the background; stop with `pnpm exec astro dev stop`)
pnpm deploy:staging   # Build with CLOUDFLARE_ENV=staging and deploy the hcrc-homepage-staging Worker
npx emdash types      # Regenerate TypeScript types from a running site
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, Cloudflare adapter, D1 and R2            |
| `wrangler.jsonc`         | Worker config. Top level = production (not deployed yet), `env.staging` = staging  |
| `src/worker.ts`          | Worker entry (from the @emdash-cms/cloudflare 1.6.0 template)                      |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Rules

- Environments use separate D1/R2 resources. Bindings are not inherited by `env.staging`; never point staging at the production database or bucket.
- Keep `emdash` and `@emdash-cms/cloudflare` on the same exact version.
- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- When Astro's cache is enabled, pass content-query hints to `Astro.cache.set(cacheHint)`. Use the `WithCacheHint` variants for site settings, menus, taxonomies, and widget areas rendered by cached routes.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## このサイトについて

八戸クリエイターズクラブの公開サイト。Claude Design で作った「HCRC Webサイト デザイン」を、EmDash の starter テンプレートの上に移したもの。

## ページ

| ページ               | パス             | 中身                                                                          |
| -------------------- | ---------------- | ----------------------------------------------------------------------------- |
| トップ               | `/`              | ファーストビュー、当クラブについて、メンバー、ジャム、直近のイベント3件、相談 |
| 当クラブについて     | `/about`         | ステートメント、ビジョン、ミッション、団体概要、相談フォーム（固定の文）      |
| イベント一覧         | `/events`        | これから（開催日が近い順）とこれまで（新しい順）                              |
| イベント詳細         | `/events/[slug]` | 固定項目＋本文ブロック。右の開催情報カードは固定項目から                      |
| プライバシーポリシー | `/privacy`       | 固定の文                                                                      |
| 固定ページ           | `/[slug]`        | `pages` コレクションの Portable Text                                          |

## スキーマ（seed/seed.json）

- `events`：`title`, `series`, `kind`（選択肢：ジャム／リリース）, `lead`, `reception`（受付中／締切）, `event_date`, `date_undecided`, `time_text`, `place`, `fee`, `main_image`, `apply_url`, `body`（blocks）
- `body` のブロック型：`text`, `callout`, `people`, `table`, `image`, `apply`, `links`。描画は `src/components/blocks/EventBlocks.astro` で振り分ける。型を足したらここにも足す。
- 受付状況の「終了」は保存しない。開催日（日にち未定なら月末）を過ぎたら `src/lib/events.ts` の `receptionOf()` が「終了」を返す。受付状況を出す所は必ずこれを通す。
- `members`：`name`, `kana`（並び順。よみ順だけで並べる）, `post`, `job`, `org`（所属）, `area`, `photo`, `links`。URL は持たない（`routable: false`）。
- `pages`：`title`, `content`
- メニュー：`primary`（ヘッダー）と `footer`。空の時は `src/lib/menu.ts` の既定の項目を出す。

## 見た目のルール

- 色・書体・余白は `src/styles/global.css` の変数で管理する。
- 色はデザインの値のまま（赤 `#C30D23`／`#D71618`、線 `#E8DADA`）。白文字と赤のコントラストは 7:1 に届かない。基準に合わせる時の目安は `global.css` のコメントにある。
- 本文は 16px 以上、リンクの下線は消さない。
- セクションに英字のラベル（ABOUT など）は付けない。日本語の見出しだけにする。見出しのない区切りには `.section-label`（18px）で日本語の小見出しを付ける。
- ブレークポイントは 768px。スマホ版デザイン（390px）は 767px 以下に当てる。
