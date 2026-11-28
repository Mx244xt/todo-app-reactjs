import { TodoType } from '@/types';
import { useEffect, useState } from 'react';
import { AddTask, TodoList } from '.';
import { useBlockBrowserBack } from '../../hooks';
import FormBody from '../base/FormBody';
import ShowCompletedDropdown from './ShowCompletedDropdown';
import useShowCompletedDropdown from './hooks/useShowCompletedDropdown';
import useGetTodos from './hooks/useGetTodos';
import ShowTodosSort from './ShowTodosSort';
import SearchTodos from './SearchTodos';
import StatsDashboard from './StatsDashboard';
import KanbanBoard from './KanbanBoard';
import useFirebaseApi from '../../api/useFirebaseApi';
import { collectTags } from '../../lib/todoFeatures';
import { removeTodoMeta } from '../../lib/todoMeta';

const TodoBody = () => {
  const [todos, setTodos] = useState<TodoType[]>([]);
  const [showTodos, setShowTodos] = useState<TodoType[]>([]);
  const [dropDownState, setDropDownState] = useState("");
  const [searchText, setSearchText] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [view, setView] = useState<"list" | "kanban">("list");
  const { deleteTodo } = useFirebaseApi();
  const { handleFilterTodos } = useShowCompletedDropdown({ todos, setDropDownState, setShowTodos });
  const { errors, isLoading, clearErrors, todoNotFound } = useGetTodos({ setTodos });
  const { blockBrowserBack } = useBlockBrowserBack();
  blockBrowserBack();

  useEffect(() => {
    if (todos.length > 0) {
      return clearErrors("todoList");
    }
    todoNotFound();
  }, [todos]);

  useEffect(() => {
    handleFilterTodos(dropDownState, searchText, tagFilter);
  }, [todos, searchText, tagFilter]);

  // 完了タスクの一括削除（項目3）: サーバー削除を試み、ローカルからも除去する
  const handleDeleteCompleted = async () => {
    const completed = todos.filter((t) => t.completed);
    if (completed.length === 0) return;
    if (!window.confirm(`完了済みタスク${completed.length}件をすべて削除しますか？`)) return;
    await Promise.allSettled(completed.map((t) => deleteTodo({ uid: t.uid, id: t.id })));
    completed.forEach((t) => removeTodoMeta(t.id));
    setTodos(todos.filter((t) => !t.completed));
  };

  return (
    <FormBody title={null}>
      <div className="w-full max-w-xl absolute top-16 flex flex-col items-center" >
        <div className='w-full max-w-xl mt-5 px-5'>
          <div className='w-full px-8 py-6 bg-white dark:bg-gray-800 shadow-md rounded-lg'>
            <AddTask isLoading={isLoading} todos={todos} setTodos={setTodos} />
            <SearchTodos searchText={searchText} setSearchText={setSearchText} />
            <StatsDashboard todos={todos} />
            <div className='flex flex-row flex-wrap gap-2 mb-2 items-center'>
              <select aria-label="タグで絞り込む" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className="border dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600">
                <option value="">タグ: 全て</option>
                {collectTags(todos).map((tag) => <option key={tag} value={tag}>{tag}</option>)}
              </select>
              <select aria-label="表示切替" value={view} onChange={(e) => setView(e.target.value as "list" | "kanban")} className="border dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600">
                <option value="list">リスト表示</option>
                <option value="kanban">カンバン表示</option>
              </select>
              <button type="button" onClick={handleDeleteCompleted} disabled={!todos.some((t) => t.completed)}
                className="border rounded px-2 py-1 text-sm disabled:opacity-40 dark:border-gray-600 dark:text-gray-100">
                完了済みを一括削除
              </button>
            </div>
            <div className='flex flex-row justify-end'>
              <ShowCompletedDropdown todos={todos} setDropDownState={setDropDownState} setShowTodos={setShowTodos} searchText={searchText} />
              <ShowTodosSort todos={todos} setTodos={setTodos} />
            </div>
            {!isLoading && errors && <p className=' text-gray-400 flex justify-center'>{errors.todoList?.message}</p>}
            {!isLoading && todos.length > 0 && showTodos.length === 0 && <p className=' text-gray-400 flex justify-center'>条件に一致するタスクがありません</p>}
            {view === "kanban"
              ? <KanbanBoard todos={showTodos} />
              : <TodoList todos={todos} showTodos={showTodos} setTodos={setTodos} />}
          </div>
        </div>
      </div>
    </FormBody>
  );
};

export default TodoBody;