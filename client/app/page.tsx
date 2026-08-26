"use client";
import { useState, useEffect } from "react";
import { Clock, ClockPlus, ChevronDown } from "lucide-react";
import { useTodos } from "./useTodos.js";
import type { Todo } from "./actions";

// Date の Input の defaultValue は「年-月-日T時:分」というフォーマットが必要です
const formatDateForInput = (date: Date | null): string => {
  if (date === null) return "";
  const d = new Date(date);

  const year = String(d.getFullYear());
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};
// dueTime の表示
const dateOptions: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  weekday: "narrow",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
};

function Title() {
  return <h1 className="text-4xl font-bold mt-4 p-4 ">Todo List</h1>;
}

function TodoInput({
  formAction,
}: {
  formAction: (payload: FormData) => void;
}) {
  return (
    <form className="flex items-center gap-2" action={formAction}>
      <input
        className="border border-gray-300 px-10 py-1.5 text-lg rounded-sm field-sizing:content max-w-125 cursor-pointer"
        type="text"
        placeholder="タスクを入力する"
        name="task"
      />
      <input
        type="datetime-local"
        name="dueTime"
        className="border border-gray-300 px-4 py-1.5 rounded-sm text-lg cursor-pointer"
      />
      <button
        className="border border-gray-300 px-3 py-1 rounded-sm active:scale-95 text-lg cursor-pointer"
        type="submit"
      >
        送信
      </button>
    </form>
  );
}

function TaskItem({
  todo,
  onDelete,
  editingId,
  editingDueTimeId,
  onStartEditContent: onStartEdit,
  onSaveEdit,
  onStartEditDueTime,
}: {
  todo: Todo;
  onDelete: (id: number, content: string) => void;
  editingId: number | null;
  editingDueTimeId: number | null;
  onStartEditContent: (id: number) => void;
  onSaveEdit: (
    id: number,
    content: string,
    isDone: boolean,
    dueTime: Date | null,
  ) => void;
  onStartEditDueTime: (id: number) => void;
}) {
  const handleSaveContent = (
    event:
      | React.FocusEvent<HTMLInputElement>
      | React.KeyboardEvent<HTMLInputElement>,
  ) => {
    onSaveEdit(todo.id, event.currentTarget.value, todo.isDone, todo.dueTime);
  };
  const handleToggleIsDone = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSaveEdit(
      todo.id,
      todo.content,
      event.currentTarget.checked,
      todo.dueTime,
    );
  };
  const handleSaveDueTime = (
    event:
      | React.FocusEvent<HTMLInputElement>
      | React.KeyboardEvent<HTMLInputElement>,
  ) => {
    onSaveEdit(
      todo.id,
      todo.content,
      todo.isDone,
      new Date(event.currentTarget.value),
    );
  };

  return (
    <li className="flex items-start gap-4 border border-gray-300 p-3 rounded-lg mb-1 bg-gray-100 w-120">
      <div className="flex-1 flex-col flex gap-1">
        <div className="flex items-start gap-2">
          {/* checkbox の block */}
          <input
            type="checkbox"
            checked={todo.isDone}
            onChange={handleToggleIsDone}
            className="form-checkbox h-5 w-5 text-blue-500 cursor-pointer shrink-0 mt-1"
          />
          {/* todo.content の block */}
          {editingId === todo.id && (
            <input
              autoFocus
              defaultValue={todo.content}
              className="border border-gray-300 px-2 py-1 rounded-sm flex-1"
              onBlur={handleSaveContent}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  handleSaveContent(event);
                }
              }}
            />
          )}
          {editingId !== todo.id && (
            <p
              onClick={() => {
                onStartEdit(todo.id);
              }}
              className="cursor-pointer break-all flex-1 text-lg"
            >
              {todo.content}
            </p>
          )}
        </div>
        <div className="pl-6.5 flex-1">
          {editingDueTimeId === todo.id && (
            <input
              autoFocus
              defaultValue={formatDateForInput(todo.dueTime)}
              type="datetime-local"
              className="border border-gray-300 px-2 py-1 rounded-sm"
              onBlur={handleSaveDueTime}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  handleSaveDueTime(event);
                }
              }}
            ></input>
          )}
          {editingDueTimeId !== todo.id && todo.dueTime && (
            <time
              onClick={() => {
                onStartEditDueTime(todo.id);
              }}
              className="cursor-pointer text text-gray-500 inline-flex items-center gap-1"
            >
              <div className="flex items-center gap-1">
                <Clock size={16} />
                {new Date(todo.dueTime).toLocaleString(undefined, dateOptions)}
              </div>
            </time>
          )}
          {editingDueTimeId !== todo.id && !todo.dueTime && (
            <ClockPlus
              onClick={() => {
                onStartEditDueTime(todo.id);
              }}
              size={16}
              className="cursor-pointer text-gray-400"
            />
          )}
        </div>
      </div>
      {/* 削除ボタン の block */}
      <button
        onClick={() => onDelete(todo.id, todo.content)}
        className="border border-gray-300 px-2 py-1.5 rounded-sm active:scale-95 shrink-0 cursor-pointer"
      >
        削除
      </button>
    </li>
  );
}

function TaskList({
  todos,
  onDelete,
  editingId,
  editingDueTimeId,
  onStartEditContent: onStartEdit,
  onSaveEdit,
  onStartEditDueTime,
}: {
  todos: Todo[];
  onDelete: (id: number, content: string) => void;
  editingId: number | null;
  editingDueTimeId: number | null;
  onStartEditContent: (id: number) => void;
  onSaveEdit: (
    id: number,
    content: string,
    isDone: boolean,
    dueTime: Date | null,
  ) => void;
  onStartEditDueTime: (id: number) => void;
}) {
  return (
    <ul>
      {todos.map((todo) => (
        <TaskItem
          key={todo.id}
          todo={todo}
          onDelete={onDelete}
          editingId={editingId}
          editingDueTimeId={editingDueTimeId}
          onStartEditContent={onStartEdit}
          onSaveEdit={onSaveEdit}
          onStartEditDueTime={onStartEditDueTime}
        />
      ))}
    </ul>
  );
}

export default function TodoList() {
  const [isCompletedExpanded, setIsCompletedExpanded] = useState(true);
  const {
    handleAdd,
    activeTodos,
    handleDelete,
    editingId,
    editingDueTimeId,
    setEditingId,
    setEditingDueTimeId,
    handleSaveEdit,
    completedTodos,
    handleDeleteCompletedTodos,
    error,
  } = useTodos();

  useEffect(() => {
    if (error) {
      alert(error);
    }
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center p-4">
      <Title />
      <div className="flex flex-col items-center gap-4">
        <TodoInput formAction={handleAdd} />
        <TaskList
          todos={activeTodos}
          onDelete={handleDelete}
          editingId={editingId}
          editingDueTimeId={editingDueTimeId}
          onStartEditContent={setEditingId}
          onStartEditDueTime={setEditingDueTimeId}
          onSaveEdit={handleSaveEdit}
        />
        <div>
          <div className="bg-gray-200 border border-gray-300 w-120 py-1 rounded-sm flex flex-col gap-0 relative">
            <div className="absolute left-1/2 -translate-x-1/2">
              <button
                onClick={() => setIsCompletedExpanded(!isCompletedExpanded)}
                className="px-1 py-1 rounded-sm active:scale-95 cursor-pointer flex items-center justify-center"
                aria-expanded={isCompletedExpanded} // a11y（Accessibility）: 展開状態を通知
              >
                <span>完了済み({completedTodos.length})</span>
                <ChevronDown
                  className={`${isCompletedExpanded ? "rotate-180" : ""}`}
                  size={16}
                />
              </button>
            </div>
            <button
              onClick={handleDeleteCompletedTodos}
              className="border border-gray-300 px-1.5 py-1 rounded-sm active:scale-95 shrink-0 cursor-pointer mr-2 ml-auto"
            >
              一括削除
            </button>
          </div>
          {isCompletedExpanded && (
            <TaskList
              todos={completedTodos}
              onDelete={handleDelete}
              editingId={editingId}
              editingDueTimeId={editingDueTimeId}
              onStartEditContent={setEditingId}
              onStartEditDueTime={setEditingDueTimeId}
              onSaveEdit={handleSaveEdit}
            />
          )}
        </div>
      </div>
    </main>
  );
}
