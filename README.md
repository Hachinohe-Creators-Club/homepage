# 八戸クリエイターズクラブ 公開サイト

Astro と EmDash（CMS）で作った、八戸クリエイターズクラブの公開サイトです。イベントとメンバーは EmDash の管理画面で編集します。デザインは Claude Design の「HCRC Webサイト デザイン」を元にしています。

## 動かし方

```bash
pnpm install
pnpm dev
```

- サイト：http://localhost:4321
- 管理画面：http://localhost:4321/\_emdash/admin

ポートが使われている時は、空いている番号にずれます。起動時に出る URL を見てください。dev サーバーはバックグラウンドに残るので、止める時は `pnpm exec astro dev stop` を実行します。

ローカルでも Cloudflare と同じ仕組み（D1・R2 の模擬）で動きます。データは `.wrangler/state/` に入ります。初回は管理画面でセットアップを済ませると、`seed/seed.json` のスキーマが入ります。サンプルのイベント・メンバーも、セットアップの画面で選べば入ります。

## デプロイ

Cloudflare Workers に置きます。データベースは D1、画像などの保存先は R2 です。設定は `wrangler.jsonc` にあります。

### ステージング

```bash
pnpm exec wrangler login   # 初回だけ。ブラウザで Cloudflare にログインする
pnpm deploy:staging
```

`hcrc-homepage-staging` という Worker になり、URL は `https://hcrc-homepage-staging.<アカウントのサブドメイン>.workers.dev` です。D1（`hcrc-homepage-staging`）と R2（`hcrc-homepage-media-staging`）は、無ければ初回のデプロイで作られます。

- ステージングは URL を知っていれば誰でも見られます。検索エンジンには載せないよう、全ページに `noindex` を付けています。
- 初回のデプロイ後、すぐに管理画面（`/_emdash/admin`）でセットアップを済ませてください。最初にセットアップを終えた人が管理者になります。
- seed のスキーマが入るのは、セットアップ前の最初のアクセスの時だけです。その後のスキーマの変更は、管理画面か `emdash schema` で行います。
- 空の DB への初回デプロイや、EmDash の版を上げた時は、EmDash の内部テーブルのマイグレーションが要ります。Worker が自動で当てきれずに 503 を返す時は、手元から当てます（D1 の書き込み権限のある API トークンが要ります）。

```bash
CLOUDFLARE_ENV=staging PUBLIC_SITE_ENV=staging pnpm build   # .emdash/migrations.json を作る
pnpm exec emdash migrate --status --wrangler-config wrangler.jsonc --wrangler-env staging
pnpm exec emdash migrate --wrangler-config wrangler.jsonc --wrangler-env staging
```

`--status` に「Migration lock: held since …」と出て先に進まない時は、[止まったロックの外し方](https://docs.emdashcms.com/deployment/core-migrations/#release-a-stuck-migration-lock)を見てください。

### 本番

まだ用意していません。`wrangler.jsonc` の一番上の設定が本番用です（D1 `hcrc-homepage`、R2 `hcrc-homepage-media`）。

## ページ

| ページ               | パス             | 編集する場所                                                 |
| -------------------- | ---------------- | ------------------------------------------------------------ |
| トップ               | `/`              | メンバー・イベントは管理画面、ほかは `src/pages/index.astro` |
| 当クラブについて     | `/about`         | `src/pages/about.astro`                                      |
| イベント一覧         | `/events`        | 管理画面の「イベント」                                       |
| イベント詳細         | `/events/[slug]` | 管理画面の「イベント」                                       |
| プライバシーポリシー | `/privacy`       | `src/pages/privacy.astro`                                    |
| 固定ページ           | `/[slug]`        | 管理画面の「固定ページ」                                     |

## イベントの項目

固定項目は、シリーズ名・回数、タイトル、種別ラベル、リード文、受付状況、開催日、時間、会場、参加費、メイン画像、申込URLです。詳細ページの開催情報カードと申込ボタンは、この固定項目から表示します。

種別ラベルは選択肢（ジャム・リリース）から選びます。選択肢は管理画面から足せます。

受付状況は「受付中」か「締切」を選びます。開催日を過ぎると、自動で「終了」と表示されます。

開催日が今日以降のイベントは「これからのイベント」、それより前は「これまでのイベント」に並びます。日にちが決まっていない時は「日にちが未定」にチェックを入れると、一覧では年月だけを出し、その月の末日まで「これから」に残ります。

本文は、次のブロックを自由に並べて作ります。

- テキスト：見出しと本文
- お知らせ：短い注意書き
- 人物：役割・名前・所属・紹介文・写真・リンク（複数人）
- 表：項目名と内容の行
- 画像：画像（代替テキストも入れる）とキャプション
- 申込：見出しと説明。ボタンの文言と押せるかどうかは、受付状況で切り替わる
- リンク集：ラベルとURL（複数）

## メンバーの項目

名前、よみ、役職、職種、所属（会社・屋号）、活動エリア、プロフィール画像、リンクです。トップでは、よみ順に並びます。

## 構成

- 実行環境：Cloudflare Workers（`@astrojs/cloudflare`、入口は `src/worker.ts`）
- データベース：Cloudflare D1
- 画像などの保存先：Cloudflare R2
- `emdash` と `@emdash-cms/cloudflare` は同じ版（1.6.0）に固定しています。上げる時は両方そろえて、`src/worker.ts` を同じ版のテンプレートに合わせてください。
- 色・書体・余白：`src/styles/global.css`

## 未対応

- 相談フォームの送信先が決まっていません。`src/components/ConsultForm.astro` の TODO を見てください。
- フッターの「会員ログイン」のリンク先が `#member-login` のままです。
- 「当クラブについて」の返信日数（`[__]営業日`）と、プライバシーポリシーの制定日は、デザインの空欄のままです。
