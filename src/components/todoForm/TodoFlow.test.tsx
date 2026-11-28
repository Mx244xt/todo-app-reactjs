import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Cookies, CookiesProvider } from "react-cookie";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TodoType } from "@/types";
import AddTask from "./AddTask";
import TodoList from "./TodoList";

// バックエンド API（useFirebaseApi）はモック化し、画面上の状態遷移だけを検証する
const apiMocks = vi.hoisted(() => ({
  addTodo: vi.fn(
    async (_props: { id: string; index: number; text: string; uid: string }) => ({
      statusCode: 200,
      todoList: "",
      message: "",
    })
  ),
  deleteTodo: vi.fn(async (_props: { uid: string; id: string }) => ({ statusCode: 200, todoList: "", message: "" })),
  checkedTodo: vi.fn(
    async (_props: { uid: string; id: string; completed: boolean }) => ({ statusCode: 200, todoList: "", message: "" })
  ),
  editTodo: vi.fn(
    async (_props: { uid: string; id: string; newText: string; memo: string; deadLine: Date }) => ({
      statusCode: 200,
      todoList: "",
      message: "",
    })
  ),
  getTodoList: vi.fn(async (_uid: string) => ({ statusCode: 200, todoList: [] as TodoType[], message: "" })),
  changeIndex: vi.fn(
    async (_props: { uid: string; id: string; index: number }[]) => ({ statusCode: 200, todoList: "", message: "" })
  ),
}));

vi.mock("../../api/useFirebaseApi", () => ({
  default: () => apiMocks,
}));

vi.mock("react-toastify", () => ({
  toast: {
    loading: () => "toast-id",
    update: vi.fn(),
    success: vi.fn(),
  },
  ToastContainer: () => null,
}));

// TodoBody の代わりに、状態を持つ最小構成（AddTask + TodoList）を組み立てる
const Harness = () => {
  const [todos, setTodos] = useState<TodoType[]>([]);
  return (
    <>
      <AddTask isLoading={false} todos={todos} setTodos={setTodos} />
      <TodoList todos={todos} showTodos={todos} setTodos={setTodos} />
    </>
  );
};

const renderHarness = () => {
  const cookies = new Cookies();
  cookies.set("uid", "test-uid");
  return render(
    <CookiesProvider cookies={cookies}>
      <MemoryRouter>
        <Harness />
      </MemoryRouter>
    </CookiesProvider>
  );
};

const addTaskViaForm = async (text: string) => {
  const user = userEvent.setup();
  const input = screen.getByPlaceholderText("タスクを入力する。");
  await user.type(input, text);
  await user.click(screen.getByRole("button", { name: /タスクの追加/ }));
  await screen.findByText(text);
  return user;
};

describe("Todo の中核フロー（追加・完了・削除）", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("フォームからタスクを追加すると一覧に表示される", async () => {
    renderHarness();

    await addTaskViaForm("買い物に行く");

    expect(screen.getByText("買い物に行く")).toBeInTheDocument();
    expect(apiMocks.addTodo).toHaveBeenCalledTimes(1);
    expect(apiMocks.addTodo.mock.calls[0][0]).toMatchObject({ text: "買い物に行く", uid: "test-uid" });
  });

  it("空のまま送信してもタスクは追加されない", async () => {
    renderHarness();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /タスクの追加/ }));

    expect(await screen.findByText("１文字以上入力してください。")).toBeInTheDocument();
    expect(apiMocks.addTodo).not.toHaveBeenCalled();
  });

  it("チェックボックスでタスクを完了にできる", async () => {
    renderHarness();
    const user = await addTaskViaForm("完了テスト");

    await user.click(screen.getByRole("checkbox"));

    await waitFor(() => {
      expect(screen.getByText("完了テスト")).toHaveClass("line-through");
    });
    expect(apiMocks.checkedTodo).toHaveBeenCalledTimes(1);
    expect(apiMocks.checkedTodo.mock.calls[0][0]).toMatchObject({ completed: true, uid: "test-uid" });
  });

  it("削除ボタンでタスクが一覧から消える", async () => {
    renderHarness();
    const user = await addTaskViaForm("削除テスト");

    await user.click(screen.getByRole("button", { name: "削除" }));

    await waitFor(() => {
      expect(screen.queryByText("削除テスト")).not.toBeInTheDocument();
    });
    expect(apiMocks.deleteTodo).toHaveBeenCalledTimes(1);
  });
});
