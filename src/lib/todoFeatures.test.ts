import { describe, expect, it } from "vitest";
import type { TodoType } from "@/types";
import {
  collectTags, computeStats, createRecurringNext, filterByTag, getDeadlineStatus,
  nextRecurrenceDate, parseTags, sortByPriority, subtaskProgress,
} from "./todoFeatures";
import { applyMetaMap, extractMeta, loadMetaMap, saveTodoMeta } from "./todoMeta";

const base = (overrides: Partial<TodoType> = {}): TodoType => ({
  id: "t1", index: 0, text: "タスク", createAt: new Date(), updateAt: new Date(),
  completed: false, uid: "u1", memo: "", deadLine: new Date(0), ...overrides,
});
const now = new Date(2026, 10, 28, 12, 0, 0);
const days = (n: number) => new Date(now.getTime() + n * 86400000);

describe("期限ステータス", () => {
  it("期限なし・完了済みは none", () => {
    expect(getDeadlineStatus(base(), now)).toBe("none");
    expect(getDeadlineStatus(base({ deadLine: days(-1), completed: true }), now)).toBe("none");
  });
  it("過去=overdue / 当日=today / 3日以内=soon / それ以降=future", () => {
    expect(getDeadlineStatus(base({ deadLine: days(-1) }), now)).toBe("overdue");
    expect(getDeadlineStatus(base({ deadLine: now }), now)).toBe("today");
    expect(getDeadlineStatus(base({ deadLine: days(2) }), now)).toBe("soon");
    expect(getDeadlineStatus(base({ deadLine: days(10) }), now)).toBe("future");
  });
});

describe("優先度・タグ・サブタスク", () => {
  it("優先度ソートは高→中→低、未設定は中として扱う", () => {
    const list = [base({ id: "a", priority: "low" }), base({ id: "b" }), base({ id: "c", priority: "high" })];
    expect(sortByPriority(list).map((t) => t.id)).toEqual(["c", "b", "a"]);
  });
  it("タグ収集・フィルタ・パース", () => {
    const list = [base({ id: "a", tags: ["仕事"] }), base({ id: "b", tags: ["買い物", "仕事"] })];
    expect(collectTags(list)).toEqual(["仕事", "買い物"]);
    expect(filterByTag(list, "買い物").map((t) => t.id)).toEqual(["b"]);
    expect(parseTags("仕事、 買い物 仕事")).toEqual(["仕事", "買い物"]);
  });
  it("サブタスク進捗", () => {
    expect(subtaskProgress(base({ subtasks: [{ id: "s1", text: "x", completed: true }, { id: "s2", text: "y", completed: false }] }))).toEqual({ done: 1, total: 2 });
    expect(subtaskProgress(base())).toEqual({ done: 0, total: 0 });
  });
});

describe("繰り返し", () => {
  it("次回日付: daily/weekly/monthly、noneはnull", () => {
    expect(nextRecurrenceDate(now, "none")).toBeNull();
    expect(nextRecurrenceDate(now, "daily")?.getDate()).toBe(29);
    expect(nextRecurrenceDate(now, "weekly")?.getDate()).toBe(5);
    expect(nextRecurrenceDate(now, "monthly")?.getMonth()).toBe(11);
  });
  it("完了時に次回分を生成しサブタスクは未完了にリセット", () => {
    const t = base({ recurrence: "weekly", deadLine: now, completed: true, subtasks: [{ id: "s1", text: "x", completed: true }] });
    const next = createRecurringNext(t, "new-id", now);
    expect(next?.id).toBe("new-id");
    expect(next?.completed).toBe(false);
    expect(next?.subtasks?.[0].completed).toBe(false);
    expect(createRecurringNext(base(), "x", now)).toBeNull();
  });
});

describe("統計", () => {
  it("完了率・期限件数・優先度別集計", () => {
    const list = [
      base({ id: "a", completed: true, priority: "high" }),
      base({ id: "b", deadLine: days(-1) }),
      base({ id: "c", deadLine: now }),
      base({ id: "d" }),
    ];
    const s = computeStats(list, now);
    expect(s.total).toBe(4); expect(s.completed).toBe(1); expect(s.completionRate).toBe(25);
    expect(s.overdue).toBe(1); expect(s.dueToday).toBe(1);
    expect(s.byPriority.high).toEqual({ total: 1, completed: 1 });
    expect(computeStats([]).completionRate).toBe(0);
  });
});

describe("メタ保存（後方互換）", () => {
  it("localStorageへ保存し取得時にマージできる。メタ無しタスクは不変", () => {
    const t = base({ priority: "high", tags: ["仕事"] });
    saveTodoMeta(t.id, extractMeta(t));
    expect(loadMetaMap()["t1"].priority).toBe("high");
    const merged = applyMetaMap([base({ text: "既存" }), base({ id: "other", text: "他" })]);
    expect(merged[0].priority).toBe("high");
    expect(merged[1].priority).toBeUndefined();
  });
});
