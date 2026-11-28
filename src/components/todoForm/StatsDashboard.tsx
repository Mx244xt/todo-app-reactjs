import type { TodoType } from "@/types";
import { computeStats, PRIORITY_LABEL } from "../../lib/todoFeatures";

// 統計ダッシュボード（項目9）: 完了率・期限状況・優先度別の簡易表示
const StatsDashboard = ({ todos }: { todos: TodoType[] }) => {
  const s = computeStats(todos);
  if (s.total === 0) return null;
  return (
    <section aria-label="統計" className="mb-3 p-3 border rounded dark:border-gray-600 text-sm dark:text-gray-100">
      <div className="flex flex-wrap gap-4">
        <span>全{s.total}件</span>
        <span>完了{s.completed}件（完了率{s.completionRate}%）</span>
        <span>未完了{s.active}件</span>
        <span className={s.overdue > 0 ? "text-red-500 font-bold" : ""}>期限超過{s.overdue}件</span>
        <span>今日が期限{s.dueToday}件</span>
      </div>
      <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-600 rounded" role="progressbar" aria-valuenow={s.completionRate} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-2 bg-blue-500 rounded" style={{ width: `${s.completionRate}%` }} />
      </div>
      <div className="flex flex-wrap gap-4 mt-2 text-gray-500 dark:text-gray-300">
        {(Object.keys(s.byPriority) as Array<keyof typeof s.byPriority>).map((p) => (
          <span key={p}>優先度{PRIORITY_LABEL[p]}: {s.byPriority[p].completed}/{s.byPriority[p].total}完了</span>
        ))}
      </div>
    </section>
  );
};
export default StatsDashboard;
