import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { TodoType } from "@/types";
import StatsDashboard from "./StatsDashboard";
import KanbanBoard from "./KanbanBoard";
import TodoMetaPanel from "./TodoMetaPanel";

const base = (o: Partial<TodoType> = {}): TodoType => ({
  id: "t1", index: 0, text: "買い物", createAt: new Date(), updateAt: new Date(),
  completed: false, uid: "u1", memo: "", deadLine: new Date(0), ...o,
});

describe("統計ダッシュボード", () => {
  it("完了率と件数を表示する", () => {
    render(<StatsDashboard todos={[base({ completed: true }), base({ id: "t2" })]} />);
    expect(screen.getByText(/完了率50%/)).toBeInTheDocument();
    expect(screen.getByText(/全2件/)).toBeInTheDocument();
  });
  it("タスクが無ければ何も表示しない", () => {
    const { container } = render(<StatsDashboard todos={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("カンバンビュー", () => {
  it("未完了・期限超過・完了済みに振り分ける", () => {
    const past = new Date(Date.now() - 86400000);
    render(<KanbanBoard todos={[
      base({ text: "通常タスク" }),
      base({ id: "t2", text: "遅れたタスク", deadLine: past }),
      base({ id: "t3", text: "終わったタスク", completed: true }),
    ]} />);
    expect(screen.getByText("未完了（1）")).toBeInTheDocument();
    expect(screen.getByText("期限超過（1）")).toBeInTheDocument();
    expect(screen.getByText("完了済み（1）")).toBeInTheDocument();
    expect(screen.getByText("遅れたタスク")).toBeInTheDocument();
  });
});

describe("メタパネル（優先度・サブタスク）", () => {
  it("優先度変更で onUpdateTodoMeta が呼ばれる", async () => {
    const fn = vi.fn();
    render(<TodoMetaPanel todo={base()} onUpdateTodoMeta={fn} />);
    await userEvent.selectOptions(screen.getByLabelText("優先度"), "high");
    expect(fn).toHaveBeenCalledWith("t1", { priority: "high" });
  });
  it("サブタスクを追加できる", async () => {
    const fn = vi.fn();
    render(<TodoMetaPanel todo={base()} onUpdateTodoMeta={fn} />);
    await userEvent.type(screen.getByLabelText("サブタスクを追加"), "牛乳");
    await userEvent.click(screen.getByRole("button", { name: "追加" }));
    expect(fn).toHaveBeenCalledWith("t1", { subtasks: [expect.objectContaining({ text: "牛乳", completed: false })] });
  });
});
