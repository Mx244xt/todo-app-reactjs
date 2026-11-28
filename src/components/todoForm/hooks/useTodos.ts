
import { TodoType, TodosStateType } from '@/types';
import { useForm } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { createRecurringNext } from '../../../lib/todoFeatures';
import { extractMeta, removeTodoMeta, saveTodoMeta } from '../../../lib/todoMeta';
import { useLoading } from '../../../hooks';
import { todoListType } from '../../../lib/validationShema';

const useTodos = ({ todos, setTodos }: TodosStateType) => {
  const { isLoading } = useLoading();
  const {
    formState: { errors },
    setError,
    clearErrors
  } = useForm<todoListType>({
  });

  const todoNotFound = () => setError("todoList", {
    type: "manual",
    message: "登録されているタスクはありません。",
  });

  const onAddTodo = (newTodo: TodoType) => {
    setTodos((todos) => [newTodo, ...todos]);
    clearErrors("todoList");
  };

  const onDeleteTodo = (id: string) => {
    removeTodoMeta(id);
    const updataTodos: TodoType[] = todos.filter((todo) => (
      todo.id !== id && todo
    ));
    setTodos(updataTodos);
  };

  // 完了タスクの一括削除（ローカル状態＋メタ。サーバー削除は呼び出し側コンポーネントが担う）
  const onDeleteCompletedTodos = () => {
    todos.filter((t) => t.completed).forEach((t) => removeTodoMeta(t.id));
    setTodos(todos.filter((t) => !t.completed));
  };

  const onCompletedTodo = (id: string, completed: boolean) => {
    const target = todos.find((todo) => todo.id === id);
    // 繰り返しタスクを完了したら次回分を自動生成する（項目6）
    const next = completed && target ? createRecurringNext(target, uuidv4()) : null;
    setTodos((prev) => {
      const updated = prev.map((todo) => (todo.id === id ? { ...todo, completed: completed } : todo));
      return next ? [next, ...updated] : updated;
    });
    if (next) saveTodoMeta(next.id, extractMeta(next));
  };

  // 拡張フィールド（優先度・タグ・繰り返し・サブタスク）の更新＋メタ保存
  const onUpdateTodoMeta = (id: string, partial: Partial<TodoType>) => {
    setTodos((prev) => prev.map((todo) => {
      if (todo.id !== id) return todo;
      const updated = { ...todo, ...partial };
      saveTodoMeta(id, extractMeta(updated));
      return updated;
    }));
  };

  const onEditTodo = (id: string, text: string) => {
    setTodos(
      todos.map((todo) => (todo.id === id ? { ...todo, text: text } : todo))
    );
  };

  return {
    todos,
    errors,
    isLoading,
    onAddTodo,
    onDeleteTodo,
    onDeleteCompletedTodos,
    onUpdateTodoMeta,
    onCompletedTodo,
    onEditTodo,
    setTodos,
    clearErrors,
    todoNotFound
  };
};

export default useTodos;