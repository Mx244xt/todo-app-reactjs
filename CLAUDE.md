# Todoアプリ (todo-app-reactjs)

公開中のTodoアプリ。React + Firebase。本番: https://todo-app.mx244.com/

## 進め方
- 返答・ドキュメント・コメントは日本語
- 方針（2026-11-28 ユーザー指示）: AI駆動開発でリッチに改修していく
- 改修はブランチ + PR で進め、CI全通過を確認する
- prodブランチへのマージ（=本番デプロイ）とAWS設定変更は都度ユーザーの承認が必要
- 認証・APIに触る場合は影響範囲を先に報告する

## 構成
- React 18 + TypeScript + Vite 8、Tailwind 3、dnd-kit、react-hook-form + zod
- vite.config.ts で build.outDir = "build" に設定済み
- APIは別リポ Mx244xt/todo-app-firebase-api（AWS Lambda + API Gateway、Firebase連携）

## デプロイ
- prodブランチへpush → GitHub Actions (.github/workflows/main.yml) → npm run build → S3 `todo-app-react-mx244.com` (us-east-1) へ `build` をコピー
- デフォルトブランチは dev。main系の作業は dev を起点にする

## コマンド
- 開発: `npm run dev` / ビルド: `npm run build`（tsc && vite build）
