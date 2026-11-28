import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

// 回帰テスト: 新規訪問（未ログイン・クッキーなし）でトップページが表示されること。
// 以前は CookiesProvider 未配置のため useCookies が
// "Missing <CookiesProvider>" を投げ、画面が真っ白になっていた。
describe("App（新規訪問）", () => {
  it("例外なくログイン画面が表示される", () => {
    render(<App />);
    expect(screen.getByText("メールアドレス")).toBeInTheDocument();
    expect(screen.getByText("パスワード")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ログイン" })).toBeInTheDocument();
  });
});
