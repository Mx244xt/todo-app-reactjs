import type { TodoType } from "@/types";

// 拡張フィールド（優先度・タグ・繰り返し・サブタスク）のクライアント側保存。
// サーバーAPIが未対応のため localStorage に todo id 単位で保存し、取得時にマージする。
// これにより既存タスク・既存APIを一切壊さない（後方互換）。
const KEY = "todo-app-meta-v1";
export type TodoMeta = Pick<TodoType, "priority" | "tags" | "recurrence" | "subtasks">;
type MetaMap = Record<string, TodoMeta>;

export const loadMetaMap = (): MetaMap => {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MetaMap) : {};
  } catch { return {}; }
};
export const saveTodoMeta = (id: string, meta: TodoMeta): void => {
  try {
    const map = loadMetaMap();
    map[id] = meta;
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch { /* 保存失敗時はメモリ上の状態のみで継続 */ }
};
export const removeTodoMeta = (id: string): void => {
  try {
    const map = loadMetaMap();
    delete map[id];
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch { /* noop */ }
};
export const extractMeta = (todo: TodoType): TodoMeta => ({
  priority: todo.priority, tags: todo.tags, recurrence: todo.recurrence, subtasks: todo.subtasks,
});
export const applyMetaMap = (todos: TodoType[], map: MetaMap = loadMetaMap()): TodoType[] =>
  todos.map((t) => (map[t.id] ? { ...t, ...map[t.id] } : t));
