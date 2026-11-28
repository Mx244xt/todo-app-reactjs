import type { TodoType } from "@/types";
import { format } from "date-fns";
import { getDeadlineStatus, normalizePriority, PRIORITY_LABEL } from "../../lib/todoFeatures";

// カンバンビュー（項目8）: 未完了／期限超過／完了済み の3列表示（読み取り専用）
const KanbanBoard = ({ todos }: { todos: TodoType[] }) => {
  const columns: Array<{ title: string; items: TodoType[] }> = [
    { title: "未完了", items: todos.filter((t) => !t.completed && getDeadlineStatus(t) !== "overdue") },
    { title: "期限超過", items: todos.filter((t) => !t.completed && getDeadlineStatus(t) === "overdue") },
    { title: "完了済み", items: todos.filter((t) => t.completed) },
  ];
  return (
    <div className="grid grid-cols-3 gap-2" aria-label="カンバンビュー">
      {columns.map((col) => (
        <div key={col.title} className="border rounded p-2 dark:border-gray-600 min-h-24">
          <p className="font-bold text-sm mb-2 dark:text-gray-100">{col.title}（{col.items.length}）</p>
          <ul className="space-y-2">
            {col.items.map((t) => (
              <li key={t.id} className="border rounded p-2 text-sm shadow-sm dark:border-gray-500 dark:text-gray-100">
                <p className="break-all">{t.text}</p>
                <p className="text-xs text-gray-500 dark:text-gray-300">
                  優先度{PRIORITY_LABEL[normalizePriority(t)]}
                  {new Date(t.deadLine).getTime() > 0 ? ` / ${format(new Date(t.deadLine), "MM/dd")}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
export default KanbanBoard;
