import { useState } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TodoType } from "@/types";
import useTodos from "./useTodos";

const createTodo = (o: Partial<TodoType> = {}): TodoType => ({
  id: "todo-1", index: 0, text: "繰り返しタスク", createAt: new Date(), updateAt: new Date(),
  completed: false, uid: "test-uid", memo: "", deadLine: new Date(), ...o,
});
const useHarness = (initial: TodoType[]) => {
  const [todos, setTodos] = useState<TodoType[]>(initial);
  const { todos: _t, ...api } = useTodos({ todos, setTodos });
  return { todos, ...api };
};

describe("第2段階: useTodos拡張", () => {
  it("繰り返しタスクを完了すると次回分が自動生成される", () => {
    const { result } = renderHook(() => useHarness([createTodo({ recurrence: "weekly" })]));
    act(() => { result.current.onCompletedTodo("todo-1", true); });
    expect(result.current.todos).toHaveLength(2);
    expect(result.current.todos.filter((t) => !t.completed)).toHaveLength(1);
    expect(result.current.todos.find((t) => !t.completed)?.recurrence).toBe("weekly");
  });
  it("繰り返しなしでは生成されない", () => {
    const { result } = renderHook(() => useHarness([createTodo()]));
    act(() => { result.current.onCompletedTodo("todo-1", true); });
    expect(result.current.todos).toHaveLength(1);
  });
  it("完了タスクの一括削除", () => {
    const { result } = renderHook(() => useHarness([
      createTodo({ id: "a", completed: true }), createTodo({ id: "b" }),
    ]));
    act(() => { result.current.onDeleteCompletedTodos(); });
    expect(result.current.todos.map((t) => t.id)).toEqual(["b"]);
  });
  it("メタ更新で優先度とタグが反映される", () => {
    const { result } = renderHook(() => useHarness([createTodo()]));
    act(() => { result.current.onUpdateTodoMeta("todo-1", { priority: "high", tags: ["仕事"] }); });
    expect(result.current.todos[0].priority).toBe("high");
    expect(result.current.todos[0].tags).toEqual(["仕事"]);
  });
});
