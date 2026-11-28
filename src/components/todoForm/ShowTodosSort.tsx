import { TodoType } from "@/types";
import useShowTodosSort from "./hooks/useShowTodosSort";

export interface ShowTodosSortType {
  todos: TodoType[];
  setTodos: React.Dispatch<React.SetStateAction<TodoType[]>>;
}

const ShowTodosSort = (props: ShowTodosSortType) => {
  const { handleSortTodos } = useShowTodosSort(props);
  return (
    <div>
      <select onChange={(e) => handleSortTodos(e.target.value)} className="border mb-2 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600">
        <option >手動</option>
        <option >作成日 昇順</option>
        <option >作成日 降順</option>
        <option >タイトル 昇順</option>
        <option >タイトル 降順</option>
        <option >優先度 高い順</option>
        <option >優先度 低い順</option>
        <option >期限 近い順</option>
      </select>
    </div>);
};

export default ShowTodosSort;