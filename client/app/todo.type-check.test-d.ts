import { expectTypeOf } from "vitest";
import type { Todo as ClientTodo } from "./actions.js";
import type { Todo as ServerTodo } from "../../server/todo.schema.js";

expectTypeOf<ClientTodo>().toEqualTypeOf<ServerTodo>();
