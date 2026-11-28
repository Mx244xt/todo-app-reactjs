import { TodoType } from "@/types";
import { ShowTodoStateType } from "../ShowCompletedDropdown";
import { filterByTag } from "../../../lib/todoFeatures";

// キーワード検索：タスク名とメモを対象に、大文字小文字を区別せず部分一致で絞り込む
export const filterByKeyword = (todos: TodoType[], keyword: string): TodoType[] => {
  const normalized = keyword.trim().toLowerCase();
  if (normalized === "") return todos;
  return todos.filter((todo) =>
    todo.text.toLowerCase().includes(normalized) ||
    (todo.memo ?? "").toLowerCase().includes(normalized)
  );
};

const useShowCompletedDropdown = ({ todos, setDropDownState, setShowTodos }: ShowTodoStateType) => {

  // 完了状態フィルタとキーワード検索を組み合わせて表示対象を決める
  const handleFilterTodos = (e: string, keyword: string = "", tag: string = "") => {
    setDropDownState(e);
    let filtered: TodoType[];
    switch (e) {
      case ("完了済み"):
        filtered = todos.filter((todo) => todo.completed == true);
        break;
      case ("未完了"):
        filtered = todos.filter((todo) => todo.completed == false);
        break;
      default:
        filtered = todos;
        break;
    }
    setShowTodos(filterByTag(filterByKeyword(filtered, keyword), tag));
  };

  return { handleFilterTodos };
};

export default useShowCompletedDropdown;
