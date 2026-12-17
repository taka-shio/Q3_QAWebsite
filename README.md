# 授業質問・解決Q&A

学生同士で質問と回答を共有するExpressアプリです。質問の投稿・一覧・詳細・編集・削除、回答の投稿・削除、キーワードとカテゴリによる検索ができます。

ユーザー登録とログインをすると、自分がログイン中に投稿した質問でベストアンサーを選べます。回答へのいいねの追加・取り消しもできます。以前の質問やゲストの質問も引き続き表示されます。

## セットアップと起動

1. Node.jsとPostgreSQLを用意し、PostgreSQLにこのアプリ専用の空のデータベース `qa_db` を作成します。このプロジェクトでは Node.js 24 と Prisma 6.19.3 を使用しています。
2. `.env.example` を参考に、`.env` の `DATABASE_URL` と `DATABASE_URL_UNPOOLED` にローカルDBの接続先を設定します。ローカルで接続プールを使わない場合は同じURLを指定します。
3. プロジェクトのディレクトリで以下を実行します。

   ```sh
   npm ci
   npx prisma migrate deploy
   npm start
   ```

4. ブラウザで <http://localhost:3000> を開きます。

## この作業環境の専用DB

作業時に `.local-postgres` 内へ検証用の PostgreSQL を作成しました。Mac上の同じ作業環境で再利用する場合は、サーバーが停止していれば次のコマンドで起動します。

```sh
pg_ctl -D .local-postgres -l .local-postgres/server.log -o '-h 127.0.0.1 -p 55432 -k ""' start
```

既存の `.env` を保持するため、この専用DBを使う場合は起動するターミナルで接続先を指定します。認証はループバック接続専用のローカル検証設定です。

```sh
export DATABASE_URL='postgresql://qa_local@127.0.0.1:55432/qa_db?schema=public'
export DATABASE_URL_UNPOOLED="$DATABASE_URL"
npm run build
npx prisma migrate deploy
npm start
```

## Vercel と Neon を使う場合

- Vercelの環境変数に、アプリ用のプール接続 `DATABASE_URL` と、Prisma CLI用の直接接続 `DATABASE_URL_UNPOOLED` を設定します。2つとも同じNeonブランチとデータベースを指定します。
- 対象のNeonブランチに接続する環境で `npx prisma migrate status` を実行し、初期マイグレーションが未適用でテーブルも未作成であれば `npx prisma migrate deploy` を実行します。すでにテーブルや投稿がある場合は、接続先と移行履歴を確認してから作業してください。
- 初期マイグレーションで作成されるのはテーブルです。ローカルの質問・回答も引き継ぐ場合は、データを別途移行します。Vercelのビルドでは `npm run build` がPrisma Clientを生成します。
