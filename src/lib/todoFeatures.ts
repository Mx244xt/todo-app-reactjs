import type { TodoType, Priority, Recurrence, Subtask } from "@/types";

// 第2段階で追加した拡張フィールド（優先度・タグ・繰り返し・サブタスク）の純粋ロジック。
// 既存のサーバーAPI（別リポ）はこれらのフィールドを保存しないため、
// クライアント側メタ保存（todoMeta.ts）と組み合わせて使う。
// すべて任意フィールドとして扱い、未設定の既存タスクでも壊れない（後方互換）。

export const PRIORITIES: Priority[] = ["high", "medium", "low"];
export const PRIORITY_LABEL: Record<Priority, string> = { high: "高", medium: "中", low: "低" };
export const RECURRENCE_LABEL: Record<Recurrence, string> = {
  none: "なし", daily: "毎日", weekly: "毎週", monthly: "毎月",
};

export const normalizePriority = (t: TodoType): Priority => t.priority ?? "medium";
export const normalizeTags = (t: TodoType): string[] => t.tags ?? [];
export const normalizeSubtasks = (t: TodoType): Subtask[] => t.subtasks ?? [];
export const normalizeRecurrence = (t: TodoType): Recurrence => t.recurrence ?? "none";

const priorityWeight: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
export const sortByPriority = (todos: TodoType[], direction: "asc" | "desc" = "asc"): TodoType[] => {
  const sorted = [...todos].sort((a, b) => priorityWeight[normalizePriority(a)] - priorityWeight[normalizePriority(b)]);
  return direction === "asc" ? sorted : sorted.reverse();
};

export type DeadlineStatus = "none" | "overdue" | "today" | "soon" | "future";
const DAY_MS = 24 * 60 * 60 * 1000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// 期限リマインド判定: 完了済み・期限なし（epoch）は "none"
export const getDeadlineStatus = (todo: TodoType, now: Date = new Date()): DeadlineStatus => {
  if (todo.completed) return "none";
  const dl = new Date(todo.deadLine);
  if (isNaN(dl.getTime()) || dl.getTime() <= 0) return "none";
  const diffDays = Math.floor((startOfDay(dl) - startOfDay(now)) / DAY_MS);
  if (diffDays < 0) return "overdue";
  if (diffDays === 0) return "today";
  if (diffDays <= 3) return "soon";
  return "future";
};
export const DEADLINE_LABEL: Record<Exclude<DeadlineStatus, "none" | "future">, string> = {
  overdue: "期限超過", today: "今日が期限", soon: "期限間近",
};

export const nextRecurrenceDate = (base: Date, recurrence: Recurrence): Date | null => {
  if (recurrence === "none") return null;
  const d = new Date(base);
  if (recurrence === "daily") d.setDate(d.getDate() + 1);
  else if (recurrence === "weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d;
};

// 繰り返しタスクを完了した際に生成する次回分（期限が無い場合は今日を起点にする）
export const createRecurringNext = (todo: TodoType, newId: string, now: Date = new Date()): TodoType | null => {
  const recurrence = normalizeRecurrence(todo);
  if (recurrence === "none") return null;
  const base = new Date(todo.deadLine);
  const baseValid = !isNaN(base.getTime()) && base.getTime() > 0;
  const next = nextRecurrenceDate(baseValid ? base : now, recurrence);
  if (!next) return null;
  return {
    ...todo,
    id: newId,
    completed: false,
    createAt: now,
    updateAt: now,
    deadLine: next,
    subtasks: normalizeSubtasks(todo).map((s) => ({ ...s, completed: false })),
  };
};

export const collectTags = (todos: TodoType[]): string[] =>
  [...new Set(todos.flatMap((t) => normalizeTags(t)))].sort((a, b) => a.localeCompare(b, "ja"));
export const filterByTag = (todos: TodoType[], tag: string): TodoType[] =>
  tag === "" ? todos : todos.filter((t) => normalizeTags(t).includes(tag));
export const parseTags = (input: string): string[] =>
  [...new Set(input.split(/[,、\s]+/).map((s) => s.trim()).filter(Boolean))];

export const subtaskProgress = (todo: TodoType): { done: number; total: number } => {
  const subs = normalizeSubtasks(todo);
  return { done: subs.filter((s) => s.completed).length, total: subs.length };
};

export interface TodoStats {
  total: number; completed: number; active: number; completionRate: number;
  overdue: number; dueToday: number;
  byPriority: Record<Priority, { total: number; completed: number }>;
}
export const computeStats = (todos: TodoType[], now: Date = new Date()): TodoStats => {
  const byPriority = { high: { total: 0, completed: 0 }, medium: { total: 0, completed: 0 }, low: { total: 0, completed: 0 } } as TodoStats["byPriority"];
  let overdue = 0, dueToday = 0;
  for (const t of todos) {
    const p = normalizePriority(t);
    byPriority[p].total += 1;
    if (t.completed) byPriority[p].completed += 1;
    const s = getDeadlineStatus(t, now);
    if (s === "overdue") overdue += 1;
    if (s === "today") dueToday += 1;
  }
  const completed = todos.filter((t) => t.completed).length;
  return {
    total: todos.length, completed, active: todos.length - completed,
    completionRate: todos.length === 0 ? 0 : Math.round((completed / todos.length) * 100),
    overdue, dueToday, byPriority,
  };
};
