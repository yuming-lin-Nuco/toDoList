"use client";

import { useEffect, useOptimistic, useState, startTransition } from "react";
import { addTodo, deleteCompletedTodos, deleteTodo, editTodo } from "./actions";
import { Clock, ClockPlus, ChevronDown } from "lucide-react";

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
        className="border border-gray-300 px-4 py-2 rounded-sm text-lg cursor-pointer"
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

interface Todo {
  id: number;
  content: string;
  isDone: boolean;
  dueTime: Date | null;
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
    newContent: string,
    isDone: boolean,
    dueTime: Date | null,
  ) => void;
  onStartEditDueTime: (id: number) => void;
}) {
  const dateOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "narrow",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };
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

  return (
    <ul className="">
      {todos.map((todo) => {
        const handleSaveContent = (
          event:
            | React.FocusEvent<HTMLInputElement>
            | React.KeyboardEvent<HTMLInputElement>,
        ) => {
          onSaveEdit(
            todo.id,
            event.currentTarget.value,
            todo.isDone,
            todo.dueTime,
          );
        };
        const handleToggleIsDone = (
          event: React.ChangeEvent<HTMLInputElement>,
        ) => {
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
          <li
            className="flex items-start gap-4 border border-gray-300 p-3 rounded-lg mb-1 bg-gray-100 w-120"
            key={todo.id}
          >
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
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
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
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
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
                      {new Date(todo.dueTime).toLocaleString(
                        undefined,
                        dateOptions,
                      )}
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
      })}
    </ul>
  );
}

type TodoAction =
  | { type: "add"; todo: Todo }
  | { type: "delete"; id: number }
  | { type: "deleteCompletedTodos" }
  | {
      type: "edit";
      editId: number;
      newContent: string;
      isDone: boolean;
      dueTime: Date | null;
    };

function todosReducer(currentTodos: Todo[], action: TodoAction) {
  switch (action.type) {
    case "add":
      return [...currentTodos, action.todo];
    case "delete":
      return currentTodos.filter((todo) => todo.id !== action.id);
    case "deleteCompletedTodos":
      return currentTodos.filter((todo) => todo.isDone !== true);
    case "edit":
      return currentTodos.map((todo) =>
        todo.id === action.editId
          ? {
              ...todo,
              content: action.newContent,
              isDone: action.isDone,
              dueTime: action.dueTime,
            }
          : todo,
      );
  }
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingDueTimeId, setEditingDueTimeId] = useState<number | null>(null);
  const [optimisticTodos, updateOptimisticTodos] = useOptimistic(
    todos,
    todosReducer,
  );
  const activeTodos = optimisticTodos.filter((todo) => !todo.isDone);
  const completedTodos = optimisticTodos.filter((todo) => todo.isDone);

  const [isCompletedExpanded, setIsCompletedExpanded] = useState(true);

  const handleAdd = async (formData: FormData) => {
    const taskContent = formData.get("task")?.toString() ?? "";
    const taskDueTimeString = formData.get("dueTime")?.toString();
    const taskDueTime = taskDueTimeString ? new Date(taskDueTimeString) : null;

    // サーバーがまだ本物の ID を発行していないため、楽観的な更新に使うために、一時的な仮の ID を作る
    // Date.now() は「1970年からの経過ミリ秒数」を返す大きな正の数値なので、
    // マイナスをつけることで、DB の本物の ID(正の整数)と絶対に被らないようにする
    const tempTodo: Todo = {
      id: -Date.now(),
      content: taskContent,
      isDone: false,
      dueTime: taskDueTime,
    };

    updateOptimisticTodos({ type: "add", todo: tempTodo });

    const result = await addTodo(todos, formData);

    if (result.error) {
      setError(result.error);
      return;
    }

    setError(null);
    setTodos(result.todos);
  };

  const handleDelete = (id: number, content: string) => {
    const isConfirmed = confirm(`「${content}」を削除しますか？`);

    if (isConfirmed) {
      startTransition(async () => {
        updateOptimisticTodos({ type: "delete", id });
        const result = await deleteTodo(todos, id);
        setTodos(result.todos);
      });
    }
  };

  const handleDeleteCompletedTodos = () => {
    const isConfirmed = confirm("完成したタスクを全部削除しますか？");

    if (isConfirmed) {
      startTransition(async () => {
        updateOptimisticTodos({ type: "deleteCompletedTodos" });
        const result = await deleteCompletedTodos(todos);
        setTodos(result.todos);
      });
    }
  };

  const handleSaveEdit = (
    id: number,
    newContent: string,
    isDone: boolean,
    dueTime: Date | null,
  ) => {
    startTransition(async () => {
      updateOptimisticTodos({
        type: "edit",
        editId: id,
        newContent,
        isDone,
        dueTime,
      });
      const result = await editTodo(todos, id, newContent, isDone, dueTime);
      setTodos(result.todos);
      setEditingId(null);
      setEditingDueTimeId(null);
    });
  };

  useEffect(() => {
    fetch("http://localhost:3001/api/todos")
      .then((res) => res.json())
      .then((data: Todo[]) => {
        setTodos(data);
      })
      .catch((err) => {
        console.error("初期データの読み込みに失敗しました", err);
        alert("初期データの読み込みに失敗しました");
      });
  }, []); // ページを開いた時の「最初の1回だけ」実行させるなら、[]と設定します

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
                <span>完成したタスク({completedTodos.length})</span>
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
