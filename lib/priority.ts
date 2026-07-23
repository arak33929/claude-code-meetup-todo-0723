import type { Todo } from "./store";

export type Priority = "high" | "medium" | "low";

export const DEFAULT_PRIORITY: Priority = "medium";

const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function normalizePriority(value: unknown): Priority {
  if (value === "high" || value === "medium" || value === "low") {
    return value;
  }
  return DEFAULT_PRIORITY;
}

export function sortByPriority(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
}
