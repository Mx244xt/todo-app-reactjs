import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Priority, Recurrence, TodoType } from "@/types";
import {
  normalizePriority, normalizeRecurrence, normalizeSubtasks, normalizeTags,
  parseTags, PRIORITIES, PRIORITY_LABEL, RECURRENCE_LABEL, subtaskProgress,
} from "../../lib/todoFeatures";

interface Props {
  todo: TodoType;
  onUpdateTodoMeta?: (id: string, partial: Partial<TodoType>) => void;
}

// 詳細パネル内の拡張フィールド編集（優先度・繰り返し・タグ・サブタスク）。
// 変更は即時にローカル状態＋localStorageメタへ反映される（サーバーAPI未対応フィールドのため）。
const TodoMetaPanel = ({ todo, onUpdateTodoMeta }: Props) => {
  const [tagInput, setTagInput] = useState(normalizeTags(todo).join(", "));
  const [subInput, setSubInput] = useState("");
  const subs = normalizeSubtasks(todo);
  const progress = subtaskProgress(todo);
  const update = (partial: Partial<TodoType>) => onUpdateTodoMeta?.(todo.id, partial);

  return (
    <div className="border-t p-2 pl-3 space-y-2 text-sm dark:text-gray-100">
      <div className="flex flex-wrap gap-3 items-center">
        <label>優先度
          <select aria-label="優先度" className="ml-1 border dark:bg-gray-600 dark:border-gray-500" value={normalizePriority(todo)}
            onChange={(e) => update({ priority: e.target.value as Priority })}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
          </select>
        </label>
        <label>繰り返し
          <select aria-label="繰り返し" className="ml-1 border dark:bg-gray-600 dark:border-gray-500" value={normalizeRecurrence(todo)}
            onChange={(e) => update({ recurrence: e.target.value as Recurrence })}>
            {(Object.keys(RECURRENCE_LABEL) as Recurrence[]).map((r) => <option key={r} value={r}>{RECURRENCE_LABEL[r]}</option>)}
          </select>
        </label>
        {progress.total > 0 && <span>サブタスク {progress.done}/{progress.total}</span>}
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor={`tags-${todo.id}`}>タグ</label>
        <input id={`tags-${todo.id}`} type="text" className="border flex-1 dark:bg-gray-600 dark:border-gray-500 px-1"
          value={tagInput} placeholder="カンマ区切り（例: 仕事, 買い物）"
          onChange={(e) => setTagInput(e.target.value)}
          onBlur={() => update({ tags: parseTags(tagInput) })} />
      </div>
      <div>
        <p className="mb-1">サブタスク</p>
        <ul className="space-y-1">
          {subs.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <input type="checkbox" checked={s.completed} aria-label={s.text}
                onChange={() => update({ subtasks: subs.map((x) => x.id === s.id ? { ...x, completed: !x.completed } : x) })} />
              <span className={s.completed ? "line-through text-gray-400" : ""}>{s.text}</span>
              <button type="button" aria-label="サブタスクを削除"
                onClick={() => update({ subtasks: subs.filter((x) => x.id !== s.id) })}>×</button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 mt-1">
          <input type="text" className="border flex-1 dark:bg-gray-600 dark:border-gray-500 px-1" value={subInput}
            placeholder="サブタスクを追加" aria-label="サブタスクを追加"
            onChange={(e) => setSubInput(e.target.value)} />
          <button type="button" onClick={() => {
            if (subInput.trim() === "") return;
            update({ subtasks: [...subs, { id: uuidv4(), text: subInput.trim(), completed: false }] });
            setSubInput("");
          }}>追加</button>
        </div>
      </div>
    </div>
  );
};
export default TodoMetaPanel;
