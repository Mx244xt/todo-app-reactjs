import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

const ThrowingComponent = () => {
  throw new Error("テスト用の例外");
};

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("子が例外を投げたら真っ白にせずフォールバックを表示する", () => {
    // React と ErrorBoundary 自身のエラーログを抑制する
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    expect(screen.getByText("エラーが発生しました")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "再読み込み" })).toBeInTheDocument();
  });

  it("例外がなければ子をそのまま表示する", () => {
    render(
      <ErrorBoundary>
        <p>通常表示</p>
      </ErrorBoundary>
    );
    expect(screen.getByText("通常表示")).toBeInTheDocument();
  });
});
