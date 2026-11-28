import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TodoPropsType } from '../../types';
import TodoButton from './Todo/TodoButton';
import TodoCheckbox from './Todo/TodoCheckbox';
import TodoInputFrom from './Todo/TodoInputFrom';
import TodoSrot from './Todo/TodoSrot';
import useCompleted from './hooks/useCompleted';
import useDeleteTodo from './hooks/useDeleteTodo';
import useEditTodo from './hooks/useEditTodo';
import { format } from 'date-fns';
import TodoMetaPanel from './TodoMetaPanel';
import { DEADLINE_LABEL, getDeadlineStatus, normalizePriority, normalizeTags, subtaskProgress } from '../../lib/todoFeatures';

const Todo = ({ ...props }: TodoPropsType) => {

  const editProps = useEditTodo({ ...props });
  const completedProps = useCompleted({ ...props });
  const deleteProps = useDeleteTodo({ ...props });
  const sortProps = useSortable({
    id: props.todo.id
  });

  const transition = sortProps.transition;
  const style = {
    transform: CSS.Transform.toString(sortProps.transform),
    transition,
  };

  return (
    <>
      <form onSubmit={editProps.handleSubmit(editProps.handleSave)} ref={sortProps.setNodeRef} style={style} className='flex flex-col  bg-white dark:bg-gray-700 dark:text-gray-100 border-l-4 border-blue-500 rounded shadow relative'>
        <div className='flex items-center justify-between'>
          <TodoSrot
            id={props.todo.id}
            {...sortProps}
          />
          <TodoCheckbox
            {...completedProps}
          />
          <TodoInputFrom
            {...sortProps}
            {...completedProps}
            {...editProps}
          />
          <TodoButton
            {...editProps}
            {...completedProps}
            {...deleteProps} />
          <button type='button' onClick={() => editProps.setIsShowdrop(!editProps.isShowdrop)}>
            <img className='h-5 w-5' src='/images/information_icon.svg' alt='↓' />
          </button>
        </div>
        {(() => {
          const status = getDeadlineStatus(props.todo);
          const progress = subtaskProgress(props.todo);
          const tags = normalizeTags(props.todo);
          if (status === 'none' && tags.length === 0 && progress.total === 0 && normalizePriority(props.todo) !== 'high') return null;
          return (
            <div className='flex flex-wrap gap-1 px-2 pb-1 text-xs'>
              {status === 'overdue' && <span className='bg-red-500 text-white rounded px-1'>{DEADLINE_LABEL.overdue}</span>}
              {status === 'today' && <span className='bg-red-400 text-white rounded px-1'>{DEADLINE_LABEL.today}</span>}
              {status === 'soon' && <span className='bg-yellow-400 text-black rounded px-1'>{DEADLINE_LABEL.soon}</span>}
              {normalizePriority(props.todo) === 'high' && <span className='bg-orange-500 text-white rounded px-1'>優先度:高</span>}
              {tags.map((tag) => <span key={tag} className='bg-blue-100 dark:bg-blue-900 rounded px-1'>#{tag}</span>)}
              {progress.total > 0 && <span className='bg-gray-200 dark:bg-gray-600 rounded px-1'>サブタスク {progress.done}/{progress.total}</span>}
            </div>
          );
        })()}
        {editProps.isShowdrop &&
          <div className='flex  justify-between p-1 pl-2 border-t'>
            <div className=''>
              <p className='mr-2 text-base'>メモ</p>
              {!editProps.isEditing
                ? <p className='break-all text-sm pr-2'>{editProps.todoMemo}</p>
                : <input type="text" name='memo' onChange={(e) => editProps.handleChangeMemo(e)} className='border dark:bg-gray-600 dark:border-gray-500' value={editProps.todoMemo} />
              }
            </div>
            <div className=''>
              <p className='mr-2'>期日</p>
              {!editProps.isEditing
                ? <p>{editProps.todoDate > new Date(0) ? format(editProps.todoDate, 'yyyy年MM月dd日') : null}</p>
                : <input type="date" className='border dark:bg-gray-600 dark:border-gray-500' name="date" onChange={(e) => editProps.handleChangeDate(e)} disabled={!editProps.isEditing} value={editProps.todoDate > new Date(0) ? format(editProps.todoDate, 'yyyy-MM-dd') : ''} />
              }
              {editProps.isEditing ?
                <button type='button' className='ml-3' onClick={() => editProps.setTodoDate(new Date(0))}>x</button>
                : <></>
              }
            </div>
          </div>
        }
        {editProps.isShowdrop && <TodoMetaPanel todo={props.todo} onUpdateTodoMeta={props.onUpdateTodoMeta} />}
      </ form >
      <p className='text-red-400'>{editProps.errors.todo?.message}</p>
      <p className='text-red-400'>{completedProps.errors.todo?.message}</p>
    </>
  );
};

export default Todo;