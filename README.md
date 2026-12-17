# 授業質問・解決Q&A

学生同士で質問と回答を共有するExpressアプリです。質問の投稿・一覧・詳細・編集・削除、回答の投稿・削除、キーワードとカテゴリによる検索ができます。

## セットアップと起動

1. Node.jsとPostgreSQLを用意し、PostgreSQLにこのアプリ専用の空のデータベース `qa_db` を作成します。このプロジェクトでは Node.js 24 と Prisma 6.19.3 を使用しています。
2. `.env.example` を参考に、`.env` の `DATABASE_URL` を用意したデータベースの接続先に設定します。
3. プロジェクトのディレクトリで以下を実行します。

   ```sh
   npm ci
   npx prisma generate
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
npm start
```

## 本番用データベースに切り替える場合

本番用PostgreSQLを用意し、実行環境の `DATABASE_URL` を本番の接続先に設定します。必要なTLS設定は接続先の指定に従います。運用データがある場合はバックアップを取得してから、`npx prisma migrate deploy` でマイグレーションを適用します。ローカルの投稿データも引き継ぐ場合は別途移行します。
