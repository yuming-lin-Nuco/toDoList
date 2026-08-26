"use server";

// ⚠️ この型は server/todo.schema.ts の todoSchema と同期させること
// server 側で todoSchema を変更したら、ここも手動で合わせて更新する
export interface Todo {
  id: number;
  content: string;
  isDone: boolean;
  dueTime: Date | null;
}
interface TodoState {
  todos: Todo[];
  error: string | null;
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}ˇ${path}`,
    options,
  );
  if (!response.ok) {
    throw new Error("Server responded with an error");
  }
  return response.json();
}

export async function addTodo(
  prevTodos: Todo[],
  data: FormData,
): Promise<TodoState> {
  const newTask: string = data.get("task")?.toString() || "";
  const taskDueTimeString = data.get("dueTime")?.toString();
  const taskDueTime = taskDueTimeString ? new Date(taskDueTimeString) : null;

  if (newTask.trim() === "") {
    return {
      todos: prevTodos,
      error: "Task content cannot be empty.",
    };
  }

  try {
    const updatedTaskList: Todo[] = await fetchApi<Todo[]>("/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: newTask, dueTime: taskDueTime }),
    });

    return {
      todos: updatedTaskList,
      error: null,
    };
  } catch {
    return {
      todos: prevTodos,
      error: "Failed to add todo to the server.",
    };
  }
}

export async function deleteTodo(
  prevTodos: Todo[],
  todoId: number,
): Promise<TodoState> {
  try {
    const updatedTaskList: Todo[] = await fetchApi<Todo[]>(`/todos/${todoId}`, {
      method: "DELETE",
    });
    return {
      todos: updatedTaskList,
      error: null,
    };
  } catch {
    return {
      todos: prevTodos,
      error: "Failed to delete todo on the server.",
    };
  }
}

export async function deleteCompletedTodos(
  prevTodos: Todo[],
): Promise<TodoState> {
  try {
    const updatedTaskList: Todo[] = await fetchApi<Todo[]>(
      "/todos?isDone=true",
      {
        method: "DELETE",
      },
    );
    return {
      todos: updatedTaskList,
      error: null,
    };
  } catch {
    return {
      todos: prevTodos,
      error: "Failed to delete the completed todos on the server.",
    };
  }
}

export async function editTodo(
  prevTodos: Todo[],
  todoId: number,
  newContent: string,
  isDone: boolean,
  dueTime: Date | null,
): Promise<TodoState> {
  try {
    const updatedTaskList: Todo[] = await fetchApi<Todo[]>(`/todos/${todoId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: newContent,
        isDone: isDone,
        dueTime: dueTime,
      }),
    });
    return {
      todos: updatedTaskList,
      error: null,
    };
  } catch {
    return {
      todos: prevTodos,
      error: "Failed to edit todo on the server.",
    };
  }
}
