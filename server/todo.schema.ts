import { z } from "zod";

export const todoSchema = z.object({
  id: z.number(),
  content: z.string().min(1),
  isDone: z.boolean(),
  dueTime: z.coerce.date().nullable(),
});

//schema.pick：指定したフィールドだけを残す
export const createTodoSchema = todoSchema.pick({
  content: true,
  dueTime: true,
});

//schema.omit：指定したフィールドを除外する
export const updateTodoSchema = todoSchema.omit({ id: true });

export type Todo = z.infer<typeof todoSchema>;
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
