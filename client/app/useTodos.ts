"use client";

import { useEffect, useOptimistic, useState, startTransition } from "react";
import { addTodo, deleteCompletedTodos, deleteTodo, editTodo } from "./actions";
import type { Todo } from "./actions";

type TodoAction =
  | { type: "add"; todo: Todo }
  | { type: "delete"; id: number }
  | { type: "deleteCompleted" }
  | {
      type: "edit";
      editId: number;
      content: string;
      isDone: boolean;
      dueTime: Date | null;
    };

function todosReducer(currentTodos: Todo[], action: TodoAction) {
  switch (action.type) {
    case "add":
      return [...currentTodos, action.todo];
    case "delete":
      return currentTodos.filter((todo) => todo.id !== action.id);
    case "deleteCompleted":
      return currentTodos.filter((todo) => !todo.isDone);
    case "edit":
      return currentTodos.map((todo) =>
        todo.id === action.editId
          ? {
              ...todo,
              content: action.content,
              isDone: action.isDone,
              dueTime: action.dueTime,
            }
          : todo,
      );
  }
}
export function useTodos() {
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
    const isConfirmed = confirm("完了済みのタスクを全部削除しますか？");

    if (isConfirmed) {
      startTransition(async () => {
        updateOptimisticTodos({ type: "deleteCompleted" });
        const result = await deleteCompletedTodos(todos);
        setTodos(result.todos);
      });
    }
  };

  const handleSaveEdit = (
    id: number,
    content: string,
    isDone: boolean,
    dueTime: Date | null,
  ) => {
    startTransition(async () => {
      updateOptimisticTodos({
        type: "edit",
        editId: id,
        content: content,
        isDone,
        dueTime,
      });
      const result = await editTodo(todos, id, content, isDone, dueTime);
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

  return {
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
  };
}
