import { useState } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TodoType } from "@/types";
import useTodos from "./useTodos";

const createTodo = (overrides: Partial<TodoType> = {}): TodoType => ({
  id: "todo-1",
  index: 0,
  text: "サンプルタスク",
  createAt: new Date(),
  updateAt: new Date(),
  completed: false,
  uid: "test-uid",
  memo: "",
  deadLine: new Date(0),
  ...overrides,
});

// useTodos は todos と setTodos を外部から受け取るため、
// useState と組み合わせたハーネス経由で状態遷移を検証する
const useHarness = (initial: TodoType[]) => {
  const [todos, setTodos] = useState<TodoType[]>(initial);
  const { todos: _apiTodos, ...api } = useTodos({ todos, setTodos });
  return { todos, ...api };
};

describe("useTodos（タスク一覧の状態操作）", () => {
  it("onAddTodo でタスクが先頭に追加される", () => {
    const existing = createTodo({ id: "todo-1", text: "既存タスク" });
    const { result } = renderHook(() => useHarness([existing]));

    act(() => {
      result.current.onAddTodo(createTodo({ id: "todo-2", text: "新しいタスク" }));
    });

    expect(result.current.todos).toHaveLength(2);
    expect(result.current.todos[0].text).toBe("新しいタスク");
    expect(result.current.todos[1].text).toBe("既存タスク");
  });

  it("onDeleteTodo で指定したタスクだけが削除される", () => {
    const first = createTodo({ id: "todo-1", text: "タスク1" });
    const second = createTodo({ id: "todo-2", text: "タスク2" });
    const { result } = renderHook(() => useHarness([first, second]));

    act(() => {
      result.current.onDeleteTodo("todo-1");
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].id).toBe("todo-2");
  });

  it("onCompletedTodo で完了状態が切り替わる", () => {
    const target = createTodo({ id: "todo-1", completed: false });
    const { result } = renderHook(() => useHarness([target]));

    act(() => {
      result.current.onCompletedTodo("todo-1", true);
    });
    expect(result.current.todos[0].completed).toBe(true);

    act(() => {
      result.current.onCompletedTodo("todo-1", false);
    });
    expect(result.current.todos[0].completed).toBe(false);
  });

  it("onEditTodo でタスクのテキストが書き換わる", () => {
    const target = createTodo({ id: "todo-1", text: "編集前" });
    const { result } = renderHook(() => useHarness([target]));

    act(() => {
      result.current.onEditTodo("todo-1", "編集後");
    });

    expect(result.current.todos[0].text).toBe("編集後");
  });

  it("todoNotFound で「タスクはありません」のエラーが立つ", () => {
    const { result } = renderHook(() => useHarness([]));

    act(() => {
      result.current.todoNotFound();
    });

    expect(result.current.errors.todoList?.message).toBe("登録されているタスクはありません。");
  });
});
