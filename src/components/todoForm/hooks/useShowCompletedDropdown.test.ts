import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { TodoType } from "@/types";
import useShowCompletedDropdown, { filterByKeyword } from "./useShowCompletedDropdown";

const makeTodo = (overrides: Partial<TodoType>): TodoType => ({
  id: "id",
  index: 0,
  text: "",
  createAt: new Date(),
  updateAt: new Date(),
  completed: false,
  uid: "test-uid",
  memo: "",
  deadLine: new Date(0),
  ...overrides,
});

const todos: TodoType[] = [
  makeTodo({ id: "1", text: "買い物に行く", memo: "牛乳を買う", completed: false }),
  makeTodo({ id: "2", text: "レポート提出", memo: "", completed: true }),
  makeTodo({ id: "3", text: "牛乳パックを捨てる", memo: "", completed: false }),
];

describe("filterByKeyword", () => {
  it("空キーワードでは全件を返す", () => {
    expect(filterByKeyword(todos, "")).toHaveLength(3);
    expect(filterByKeyword(todos, "  ")).toHaveLength(3);
  });

  it("タスク名の部分一致で絞り込む", () => {
    const result = filterByKeyword(todos, "牛乳");
    expect(result.map((t) => t.id)).toEqual(["1", "3"]);
  });

  it("メモも検索対象になり、大文字小文字を区別しない", () => {
    const result = filterByKeyword(todos, "牛乳を買う");
    expect(result.map((t) => t.id)).toEqual(["1"]);
  });
});

describe("useShowCompletedDropdown", () => {
  const setup = () => {
    const setShowTodos = vi.fn();
    const setDropDownState = vi.fn();
    const { result } = renderHook(() =>
      useShowCompletedDropdown({ todos, setShowTodos, setDropDownState })
    );
    return { result, setShowTodos, setDropDownState };
  };

  it("完了状態フィルタとキーワード検索を組み合わせる", () => {
    const { result, setShowTodos } = setup();

    act(() => {
      result.current.handleFilterTodos("未完了", "牛乳");
    });

    const shown: TodoType[] = setShowTodos.mock.calls.at(-1)?.[0];
    expect(shown.map((t) => t.id)).toEqual(["1", "3"]);
  });

  it("完了済みフィルタにキーワードを重ねると一致なしもあり得る", () => {
    const { result, setShowTodos } = setup();

    act(() => {
      result.current.handleFilterTodos("完了済み", "牛乳");
    });

    const shown: TodoType[] = setShowTodos.mock.calls.at(-1)?.[0];
    expect(shown).toEqual([]);
  });

  it("キーワードなしでは従来どおり完了状態だけで絞り込む", () => {
    const { result, setShowTodos } = setup();

    act(() => {
      result.current.handleFilterTodos("完了済み");
    });

    const shown: TodoType[] = setShowTodos.mock.calls.at(-1)?.[0];
    expect(shown.map((t) => t.id)).toEqual(["2"]);
  });
});
