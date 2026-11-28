import { ShowTodosSortType } from "../ShowTodosSort";
import { sortByPriority } from "../../../lib/todoFeatures";

const useShowTodosSort = ({ todos, setTodos }: ShowTodosSortType) => {
  const sortedTodos = [...todos];

  const handleSortTodos = (e: string) => {
    switch (e) {
      case ("手動"):
        sortedTodos.sort((a, b) => a.index - b.index);
        break;
      case ("作成日 降順"):
        sortedTodos.sort((a, b) => new Date(b.updateAt).getSeconds() - new Date(a.updateAt).getSeconds());
        break;
      case ("作成日 昇順"):
        sortedTodos.sort((a, b) => new Date(a.updateAt).getSeconds() - new Date(b.updateAt).getSeconds());
        break;
      case ("タイトル 昇順"):
        sortedTodos.sort((a, b) => b.text.localeCompare(a.text));
        break;
      case ("タイトル 降順"):
        sortedTodos.sort((a, b) => a.text.localeCompare(b.text));
        break;
      case ("優先度 高い順"):
        setTodos(sortByPriority(todos, "asc"));
        return;
      case ("優先度 低い順"):
        setTodos(sortByPriority(todos, "desc"));
        return;
      case ("期限 近い順"):
        sortedTodos.sort((a, b) => {
          const ax = new Date(a.deadLine).getTime() || Number.MAX_SAFE_INTEGER;
          const bx = new Date(b.deadLine).getTime() || Number.MAX_SAFE_INTEGER;
          return (ax <= 0 ? Number.MAX_SAFE_INTEGER : ax) - (bx <= 0 ? Number.MAX_SAFE_INTEGER : bx);
        });
        break;
      default:
        sortedTodos.sort((a, b) => a.index - b.index);
        break;
    }
    setTodos(sortedTodos);
  };
  return { handleSortTodos };
};

export default useShowTodosSort;