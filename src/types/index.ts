
export type Priority = "high" | "medium" | "low";
export type Recurrence = "none" | "daily" | "weekly" | "monthly";
export interface Subtask { id: string; text: string; completed: boolean; }

export interface TodoType {
  id: string;
  index: number;
  text: string;
  createAt: Date;
  updateAt: Date;
  completed: boolean;
  uid: string;
  memo: string;
  deadLine: Date;
  // 第2段階の拡張フィールド（すべて任意・後方互換。保存はクライアント側メタ）
  priority?: Priority;
  tags?: string[];
  recurrence?: Recurrence;
  subtasks?: Subtask[];
}

export interface TodoPropsTypes {
  todos: TodoType[];
  onAddTodo: (data: TodoType) => void;
}

export interface TodosStateType {
  todos: TodoType[];
  setTodos: React.Dispatch<React.SetStateAction<TodoType[]>>;
}

export interface TodoPropsType {
  todo: TodoType;
  onAddTodo: (data: TodoType) => void;
  onDeleteTodo: (id: string) => void;
  onCompletedTodo: (id: string, completed: boolean) => void;
  onEditTodo: (id: string, text: string) => void;
  onUpdateTodoMeta?: (id: string, partial: Partial<TodoType>) => void;
  onDeleteCompletedTodos?: () => void;
}

export interface ResponseTodoType {
  statusCode: number;
  todoList: string & TodoType & any;
  message: string;
}

export interface ResponseAccountType {
  statusCode: number;
  uid: string;
  message: string;
}

export interface CookiesType {
  uid?: string;
  loginTime?: number;
  elapsedTime?: number;
}