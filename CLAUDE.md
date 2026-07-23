# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

すべての回答は日本語で回答します。

## コマンド

```bash
npm run dev      # 開発サーバー起動 (Next.js, http://localhost:3000)
npm run build    # 本番ビルド
npm run lint     # next lint (設定は .eslintrc.json)
npm test         # vitest run (全テストを一度だけ実行、watch なし)
```

単一テストファイルの実行: `npx vitest run lib/date.test.ts`

型チェック専用のスクリプトはない。`next build` およびエディタの TS サーバー(`tsconfig.json` の `strict: true`)が型チェックの経路となる。

CI (`.github/workflows/ci.yml`) は `main` への push と PR ごとに Node 22 上で実行され、`npm ci` → `npm run lint` → `npm test` の順に走る。

## アーキテクチャ

Next.js 15 (App Router) + React 19 で書かれた小規模な TODO アプリ。TypeScript の strict モードを使用。

- **`SPEC.md` が仕様の正典(ソース・オブ・トゥルース)**。`Todo` のデータ形状や各機能の詳細な挙動(追加時のバリデーション、完了切替=トグル方式、期限切れバッジの判定基準、フィルタ条件、優先度など)はここに定義されている。7章の優先度機能(`high`/`medium`/`low`、追加時指定・未指定時medium、一覧表示、優先度順ソート)は実装済み。挙動を実装・レビューする際は、コードだけから意図を推測せずまず `SPEC.md` を確認すること。
- **データ層 (`lib/store.ts`)**: 永続化は `data/todos.json` というフラットな JSON ファイルへの読み書きで、各操作のたびにファイル全体を読み込み・書き込みする(DB なし、ロックなし)。初回読み込み時にファイルが存在しない場合は、4件のサンプルタスクをシードして書き込む。CRUD 操作(`listTodos`, `addTodo`, `updateTodo`, `toggleTodo`, `deleteTodo`)はすべてここに集約されており、ファイルシステムに触れるのはこのモジュールのみ(API ルートが直接ファイルを読み書きすることはない)。
- **API 層 (`app/api/todos/`)**: 2つのルートファイルで構成される。
  - `route.ts` — `GET`(一覧取得)と `POST`(作成。`SPEC.md` の規定どおりタイトルのトリム・100文字制限・空文字拒否をバリデーション)。
  - `[id]/route.ts` — `PATCH`(`completed` をトグル。リクエストボディは無視)と `DELETE`。どちらも対象 id が存在しない場合は 404 を返す。Next.js 15 の非同期 `params`(`{ params }: { params: Promise<{ id: string }> }`)を使っているため、使用前に必ず `await params` すること。
- **UI (`app/page.tsx`)**: すべての状態(todos、追加フォームの入力値、フィルタ、エラー)を持つ単一のクライアントコンポーネント(`"use client"`)。API ルートへ素の `fetch` を行い、更新のたびに一覧を全件取り直す方式で、クライアント側のキャッシュや楽観的更新の仕組みは持たない。
- **`lib/date.ts`**: 純粋な日付ヘルパー関数(`todayStr`, `isOverdue`, `formatDue`)。store(シード時)と UI(期限切れバッジ表示、期限日のフォーマット)の両方から使われる。`isOverdue` が第二引数 `today` を注入可能にしているのは、`Date` をモックせずにテストできるようにするため。`isOverdue` は「期限日当日はまだ期限内」という SPEC.md 6章の定義どおり `dueDate < today` で判定する(期限日当日を期限切れに含めない)。
- **`lib/priority.ts`**: 優先度(`Priority` = `"high" | "medium" | "low"`)まわりの純粋関数。`normalizePriority` は未指定・不正値を `medium` にフォールボックする(API のバリデーションと、`lib/store.ts` の読み込み時に旧スキーマのデータをバックフィルする用途の両方で使用)。`sortByPriority` は high→medium→low 順の安定ソート(同一優先度内は作成順を維持)で、UI の「優先度順」ソートに使われる。ユニットテスト(`lib/date.test.ts`, `lib/priority.test.ts`)があるのはこの2モジュールのみ(いずれも純粋関数のみを対象にしている)。
- パスエイリアス `@/*` はリポジトリルートを指す(`tsconfig.json` 参照)。例: `@/lib/store`。
