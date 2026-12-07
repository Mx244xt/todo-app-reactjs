# 依存アップデート再見積もり調査

- 調査日: 2026-12-07
- 対象: todo-app-reactjs（フロントのみ）。API 別リポ `todo-app-firebase-api` はローカルに無いため**対象外**（API 側の依存・世代ずれは未確認のまま残る）
- 方法: `package.json` / `package-lock.json` の実測、`npm outdated` / `npm view`（2026-12-07 実施）、`src/` 全体の grep 実測、公式アップグレードガイドを優先した破壊的変更の確認
- コード変更はしていない（本書は調査文書）

## 1. 結論の要約

| 項目 | 結論 |
|---|---|
| 再見積もり総時間 | **約 12 時間（幅 8〜14 時間）**。内訳は §6 |
| 前提見積もり 13〜20 時間との差 | 上限が下がる。理由は実測で手作業ポイントが前提より大幅に少なかったため（§6.2）。ただし前提に API 側・本番デプロイ・実機確認まで含まれていた場合は、その分は本見積もりの対象外 |
| 「dark: 62 箇所」の検証 | **正しかった**。数え方の違いだった：行数では 35 行、出現回数（トークン数）では **62 件 / 14 ファイル**（§3.1） |
| 最大のリスク | コードの書き換え量ではなく、Tailwind v4 の「黙って見た目が変わる」変更（特にデフォルトのボーダー色）に対する目視確認 |
| 推奨 | 一括ではなく **4 PR の段階実施**（§7）。特に Tailwind v4 と React 19 は別 PR に分ける |

前提条件: Node v24.22.1 / npm 10.9.4（実測。Tailwind アップグレードツールの要件 Node 20+ を満たす）。

## 2. 依存の一覧（現行 → 最新安定版）

「現行」は `package-lock.json` のインストール済みバージョン（`package.json` の指定範囲と併記）。最新は 2026-12-07 の `npm view` / `npm outdated` 実測。

### 2.1 メジャー更新があるもの

| パッケージ | 指定範囲 | インストール済み | 最新安定版 | 破壊的変更の要点 |
|---|---|---|---|---|
| react / react-dom | ^18.2.0 | 18.3.1 | **19.3.1** | §4 参照。本リポへの実影響はほぼ型のみ |
| @types/react / @types/react-dom | ^18.2.24 / ^18.2.8 | 18.3.32 / 18.3.7 | **19.3.3 / 19.3.0** | React 本体と同時に上げる。グローバル JSX 名前空間の廃止、`useRef` 引数必須化 |
| tailwindcss | ^3.3.3 | 3.4.19 | **4.3.5** | §3 参照。パッケージ構成も変わる（`@tailwindcss/postcss` または `@tailwindcss/vite` が必要、autoprefixer は不要になる） |
| date-fns | ^2.30.0 | 2.30.0 | **4.4.0** | 2 メジャー分。v3: 型の全面刷新、定数 export の分離（`date-fns/constants`）、引数の暗黙変換の廃止。v4: 破壊的変更は型のみ＋ESM-first 化。本リポの使用は 4 ファイル・4 関数（`format` / `add` / `isEqual` / `differenceInMinutes`）で、いずれも影響対象外と確認 |
| @dnd-kit/sortable | ^7.0.2 | 7.0.2 | **10.0.0** | 8.0.0 / 9.0.0 / 10.0.0 はいずれも変更履歴上はパッチ相当（core の依存更新とバグ修正）で、API 変更なし。ただしメジャー番号が 3 つ進むため動作確認は必要。使用箇所は 5 ファイル（`DndContext` / `SortableContext` / `useSortable`） |
| @types/uuid | ^9.0.4 | 9.0.8 | 10.0.0 | **上げるのではなく削除を推奨**。uuid 本体が型定義を同梱しており、@types/uuid は stub（npm の deprecated 説明でも「不要」と明記）。uuid 本体は 14.0.3 で最新 |

### 2.2 メジャー更新がないもの（範囲内または最新）

| パッケージ | インストール済み | 最新 | 備考 |
|---|---|---|---|
| @dnd-kit/core | 6.3.1 | 6.3.1 | 最新。sortable 10 の peer（^6.3.0）を満たす |
| @dnd-kit/utilities | 3.2.2 | 3.2.2 | 最新 |
| react-router-dom | 7.18.7 | 7.18.7 | 最新（すでに v7） |
| react-hook-form | 7.92.0 | 7.93.0 | 範囲内の patch。peer は React ^19 を含む |
| @hookform/resolvers | 7.0.9 | 7.0.12 | 範囲内の patch。zod ^3.25 / ^4 両対応 |
| zod | 4.6.7 | 4.6.7 | 最新（すでに v4） |
| react-toastify | 11.2.0 | 11.2.0 | 最新。peer は React ^18 \|\| ^19 |
| react-cookie | 8.1.2 | 8.1.2 | 最新。peer は React >=16.3 |
| uuid | 14.0.3 | 14.0.3 | 最新 |
| vite | 8.4.0 | 8.4.1 | 範囲内の patch |
| @vitejs/plugin-react | 6.3.0 | 6.3.1 | 範囲内の patch |
| typescript | 7.0.2 | 7.0.2 | 最新 |
| vitest | 5.1.2 | 5.1.2 | 最新 |
| jsdom | 31.0.1 | 31.0.1 | 最新 |
| @testing-library/react | 16.3.3 | 16.3.3 | 最新。peer は React ^18 \|\| ^19 |
| @testing-library/jest-dom | 8.0.0 | 8.0.0 | 最新 |
| @testing-library/user-event | 14.6.13 | 14.6.14 | 範囲内の patch |
| @types/node | 26.6.11 | （範囲内） | 開発用のみ |
| autoprefixer / postcss | 10.7.1 / 8.5.34 | 最新 | Tailwind v4 化に伴い autoprefixer は削除対象、postcss は `@tailwindcss/postcss` 方式を選んだ場合のみ残る |

つまり、実質的なメジャー移行は **React 19 系・Tailwind 4・date-fns 4・@dnd-kit/sortable 10 の 4 件**だけであり、それ以外は範囲内 patch の取り込みで済む。

## 3. Tailwind v4 移行の影響（実測）

### 3.1 `dark:` の実測と「62 箇所」の検証

| 数え方 | 結果 |
|---|---|
| `dark:` を含む行数（`grep -c` の合計） | 35 行 |
| `dark:` の出現回数（トークン数） | **62 件** |
| ファイル数 | 14 ファイル |

前提の「約 62 箇所」はトークン数としては正確だった。前回の全アプリ調査の「35 件」は行数カウントだったため少なく見えた。

内訳（プロパティ別）: `dark:bg-*` 21 件、`dark:text-*` 21 件、`dark:border-*` 18 件、`dark:lg:bg-*` 1 件、`dark:hover:text-*` 1 件。

ファイル別の出現数（多い順）: TodoBody.tsx 9、TodoMetaPanel.tsx 9、Todo.tsx 8、KanbanBoard.tsx 5、TodoInputFrom.tsx 4、SearchTodos.tsx 4、StatsDashboard.tsx 4、InputForm.tsx 4、InputPassword.tsx 4、ShowCompletedDropdown.tsx 3、ShowTodosSort.tsx 3、FormBody.tsx 2、DarkModeToggle.tsx 2、Title.tsx 1。

**重要な点**: 62 件すべてを手で直す必要はない。v4 で必要なのは「クラス方式ダークモードの定義を 1 行移す」ことだけであり、ユーティリティ側の記述はそのまま使える：

- 現行: `tailwind.config.cjs` の `darkMode: "class"` ＋ `useDarkMode` が `<html>` に `dark` クラスを付け外し
- v4: config の `darkMode` は無効になるため、CSS 側に `@custom-variant dark (&:where(.dark, .dark *));` を 1 行書く。書き忘れると `dark:` が OS 設定（prefers-color-scheme）に連動するようになり、トグルが効かなくなる（ビルドは通るため気づきにくい）

### 3.2 設定と記法の移行ポイント

| 箇所 | 実測 | 移行内容 |
|---|---|---|
| `tailwind.config.cjs` | `darkMode:"class"`、`content` 2 件、`theme.extend` は**空**、プラグイン**なし** | CSS-first 化は容易。カスタムテーマが無いため `@theme` への移植は実質ゼロ。`@config` で旧 config を読み続ける選択肢もある |
| `src/styles/index.css` | `@tailwind base/components/utilities` の 3 行＋ `body` / `html.dark body` の素の CSS 2 ルール | `@import "tailwindcss";` への置換（ツール自動）。素の CSS はそのまま |
| `@apply` / `@layer` / `theme()` | **0 件** | 移行障害なし |
| `postcss.config.cjs` | tailwindcss + autoprefixer | `@tailwindcss/postcss` 方式か `@tailwindcss/vite` 方式かの選択が必要（推奨は後述） |
| ブラウザ要件 | v4 は Safari 16.4+ / Chrome 111+ / Firefox 128+ 前提 | iPhone の Safari で使う本アプリでは、対象端末の iOS バージョン確認が前提条件になる（未確認事項） |

### 3.3 黙って見た目が変わる変更（目視確認の対象）

| 変更 | 実測該当数 | 内容 |
|---|---|---|
| デフォルトのボーダー色: `gray-200` → `currentColor` | 色指定のない `border` が **24 件**（色指定ありは 30 件） | v4 では色なし `border` が文字色になる。該当箇所を洗い出し、`border-gray-200` 等の明示が要るか 1 件ずつ目視で判断する。**本移行で一番手間とリスクがある部分** |
| `shadow` → `shadow-sm`、`shadow-sm` → `shadow-xs` への改名 | `shadow` 5 件、`shadow-sm` 1 件 | アップグレードツールが自動変換する。変換漏れがあると影が一段濃くなる |
| `rounded` → `rounded-sm` 等 | `rounded`（裸）19 件、`rounded-full` 2 件（影響なし）、`rounded-md/lg` 4 件（影響なし） | ツールが自動変換する |
| `ring` のデフォルト幅・色、`outline-none` の意味変更 | **0 件**（`ring-*`、`outline-none` ともに未使用） | 影響なし |
| 削除されたユーティリティ（`bg-opacity-*`、`flex-shrink-*`、`flex-grow`、`overflow-ellipsis`、`bg-gradient-to-*`） | **全て 0 件** | 影響なし |

公式アップグレードツール（`npx @tailwindcss/upgrade`、Node 20+）が依存・設定・テンプレートの書き換えの大部分を自動化する前提で見積もる。ツールが自動でやる部分を手作業として数えないことが、前提見積もりとの差の主因の 1 つ。

## 4. React 19 移行の影響（実測）

### 4.1 削除・非推奨 API の使用状況

`src/` 全体を grep し、React 19 で削除される API は**すべて 0 件**だった：

| 対象 | 件数 |
|---|---|
| `ReactDOM.render` / `hydrate` / `unmountComponentAtNode` / `findDOMNode` | 0（入口はすでに `ReactDOM.createRoot` を使用） |
| 文字列 ref、`propTypes`、関数コンポーネントの `defaultProps` | 0 |
| レガシー Context（`contextTypes` 等）、`react-dom/test-utils` | 0 |
| `forwardRef` | 0（残す場合も 19 では動作するが、本リポは未使用） |

JSX 変換はすでに新方式（`jsx: "react-jsx"`、`@vitejs/plugin-react`）であり、19 の必須要件を満たす。

### 4.2 型の破壊的変更の該当箇所

| 対象 | 実測 | 対応 |
|---|---|---|
| グローバル `JSX.Element`（19 で `React.JSX.Element` へ移行が必要） | **6 件 / 2 ファイル**（`src/components/dialog/ModalButton.tsx` 1 件、`src/providers/ConfirmDialogContext.tsx` 5 件） | 型 codemod（`types-react-codemod preset-19`）で自動化可能。手作業でも 6 件のみ |
| `useRef` の引数必須化 | 該当 1 件（`useEditTodo.ts`）はすでに `useRef<HTMLInputElement \| null>(null)` と引数あり | 対応不要 |
| `React.FC` | 3 ファイル | 19 でも使用可能。書き換えは任意 |
| その他の型エラー | 未知数 | `tsc`（`npm run build` の前段）で検出する。`skipLibCheck: true` のため、ライブラリ側の型（例: dnd-kit の型定義が旧 JSX 名前空間を参照する問題）は表面化しにくい設定になっている |

### 4.3 依存ライブラリの React 19 対応状況（peerDependencies 実測）

| ライブラリ | React 19 対応 |
|---|---|
| @dnd-kit/core 6.3.1 / sortable 10.0.0 | peer は `react >=16.8.0` で 19 を含む |
| react-router-dom 7.18.7 | `react >=18` で 19 を含む |
| react-toastify 11.2.0 | `^18 \|\| ^19` 明示 |
| react-hook-form 7.93.0 | `^16.8 \|\| ^17 \|\| ^18 \|\| ^19` 明示 |
| @hookform/resolvers 7.0.12 | zod ^3.25 / ^4 対応。React 本体への peer 制約なし |
| react-cookie 8.1.2 | `react >=16.3.0` で 19 を含む |
| @testing-library/react 16.3.3 | `^18 \|\| ^19` 明示 |

**React 19 を止める依存は無い。** React 本体・型・sortable を同じ PR で上げるのが自然な組み合わせになる。

## 5. その他の確認事項

- テスト: 11 ファイル（`src/**/*.test.*`）。移行ごとの回帰確認は `npm test`（vitest）と `npm run build`（tsc + vite build）で回せる
- ソース規模: `src/` 86 ファイル・約 4,055 行。画面は 6 画面（TopPage / TodoFrom / CreateAccount / PasswordReset / SendPasswordReset / Error500）
- 目視確認の観点: 全画面 × ライト/ダーク、ドラッグ&ドロップ（並び替え・カンバン）、フォームのバリデーション表示、ログインまわりの Cookie 動作

## 6. 工数の再見積もり

### 6.1 内訳

| # | 作業 | 見積もり | 根拠 |
|---|---|---|---|
| 0 | 準備: ブランチ作成、移行前のテスト・ビルドが通ることの確認（ベースライン） | 0.5 h | 現行でも CI（test-and-build）があり、手順は定型 |
| 1 | 範囲内 patch の一括取り込み（@hookform/resolvers、react-hook-form、vite、@vitejs/plugin-react、@testing-library/user-event）＋ @types/uuid の削除 | 1.0 h | いずれも範囲内 patch または削除のみ。テストで確認 |
| 2 | date-fns 2.30 → 4.4 | 1.0 h | 使用は 4 ファイル・4 関数で影響対象外を確認済み。型チェックと日付表示の確認が中心 |
| 3 | React 19 一式（react / react-dom / @types/react / @types/react-dom / @dnd-kit/sortable 10） | 2.0〜2.5 h | 削除 API 0 件、型の手当ては `JSX.Element` 6 件＋ codemod。残りは未知の型エラー対応の余裕分 |
| 4 | Tailwind 4 | 3.0〜4.0 h | アップグレードツールの実行と差分レビュー 1 h、ダークモードの `@custom-variant` 移行と動作確認 0.5 h、色なし `border` 24 件の洗い出しと修正 1〜1.5 h、改名ユーティリティの変換漏れ確認 0.5 h、PostCSS / Vite プラグイン方式の選択と設定 0.5 h |
| 5 | テスト修正と目視確認 | 2.5〜3.0 h | 自動テスト 11 ファイルの実行・修正 1 h、6 画面 × ライト/ダーク＋ドラッグ・フォームの目視 1.5〜2 h |
| 6 | 予備（想定外の型エラー、ツールの変換漏れ、CI 待ち・再実行） | 1.0〜1.5 h | 全体の約 15% |
| | **合計** | **約 11〜13.5 h（中心 約 12 h、幅を持たせて 8〜14 h）** | 順調なら下限、ボーダー色の判断が長引くと上限 |

### 6.2 前提見積もり（13〜20 h）との差異

| 差の要因 | 内容 |
|---|---|
| `dark:` の手作業量の読み違い | 62 件は「定義 1 行＋全件の動作確認」の対象であって、62 件の書き換えではない。前提は書き換え量として数えていた可能性がある |
| React 側の実態 | 削除 API が 0 件、入口は `createRoot` 化済み、新 JSX 変換済みと、移行の前提作業がほぼ終わっていた |
| Tailwind config の単純さ | `theme.extend` が空・プラグインなし・`@apply` 0 件で、CSS-first 化の移植作業がほぼ無い |
| ツールの自動化を数えていない可能性 | 公式アップグレードツールが依存・設定・改名を自動化する分、手作業見積もりが膨らむ |
| 本見積もりの対象外 | API 別リポ、本番デプロイと公開後確認、実機（iPhone）での最終確認は含んでいない。前提にこれらが含まれていた場合、その分は差として残る（未確認） |

## 7. 推奨する進め方（段階実施・4 PR）

一括移行は、問題が起きたときに原因が「React か Tailwind か依存か」を切り分けられなくなるため推奨しない。

| 順 | PR | 内容 | ねらい |
|---|---|---|---|
| 1 | PR-A: patch 一括 | §6.1 の #1 | 一番低リスク。移行前に依存を新しくしておく |
| 2 | PR-B: date-fns 4 | §6.1 の #2 | 単独なら日付表示の確認だけで切り分けが簡単 |
| 3 | PR-C: React 19 一式 | §6.1 の #3（sortable 10 を含む） | 型の変更を 1 か所に閉じる。Tailwind とは混ぜない |
| 4 | PR-D: Tailwind 4 | §6.1 の #4 | 見た目の変更だけが差分になるようにし、目視確認に集中する。プラグインは `@tailwindcss/vite` 方式を第一候補とする（Vite 構成であり、postcss の依存を減らせるため。最終判断は実装時） |

各 PR で `npm test` と `npm run build` の通過を条件にし、PR-D のみ全画面のライト/ダーク目視チェックリストを付ける。

逆に、PR を分ける手間を避けたい場合は「PR-C と PR-D を分ける」だけは守ることを推奨する（この 2 つがリスクの本体で、残りは合わせても影響が小さい）。

## 8. 悩んだこと・未確認事項

- **「62 箇所」の数え方**: 行数（35）と出現回数（62）で結論が逆に見える。本書では両方を明記した。今後の見積もりでは出現回数を正とする
- **Tailwind v4 のブラウザ要件**: Safari 16.4+ が前提になる。利用端末（iPhone）の iOS / Safari バージョンで問題ないかは未確認。古い端末を対象に含めるなら v3 に留まる判断もありうる
- **色なし `border` 24 件の扱い**: 1 件ずつ「意図せず文字色になる」のか「もともと色指定が別クラスにある」のかは目視でしか判断できない。見積もりの幅（上限側）の主因
- **API 別リポ（todo-app-firebase-api）**: ローカルに無く対象外。フロントの React 19 化と API 側の世代ずれは直接は関係しないが、API 側の依存状況は別途調査が必要
- **@dnd-kit/sortable のメジャー 3 段**: 変更履歴上はパッチ相当の積み重ねだが、2024-12 以降リリースが止まっている（最新 10.0.0 は 2024-12-04）。新しい `@dnd-kit/react` 系への乗り換えは本見積もりの対象外（やる場合は別見積もり）
- **工数見積もりの性質**: 実測に基づく机上見積もりであり、実装時の未知の型エラーやツールの変換漏れで上限を超える可能性はある。特に Tailwind の目視確認は実施者の判断速度に依存する
- **本番反映**: 本書は移行作業のみの見積もりで、prod へのデプロイ・CloudFront 無効化・公開後確認の時間は含んでいない（既存の手順で回る前提）
