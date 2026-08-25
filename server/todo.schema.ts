import { z } from "zod";

export const createTodoSchema = z.object({
  content: z.string().min(1),
  dueTime: z.coerce.date().nullable(),
});

export const updateTodoSchema = z.object({
  content: z.string().min(1),
  isDone: z.boolean(),
  dueTime: z.coerce.date().nullable(),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
