import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// 各テスト後にレンダリング結果を破棄する（自動クリーンアップ）
afterEach(() => {
  cleanup();
});
