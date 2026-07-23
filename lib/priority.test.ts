import { describe, it, expect } from "vitest";
import { normalizePriority, sortByPriority } from "./priority";
import type { Todo } from "./store";

describe("normalizePriority", () => {
  it("returns the value as-is when it is a valid priority", () => {
    expect(normalizePriority("high")).toBe("high");
    expect(normalizePriority("medium")).toBe("medium");
    expect(normalizePriority("low")).toBe("low");
  });

  it("defaults to medium when the value is undefined", () => {
    expect(normalizePriority(undefined)).toBe("medium");
  });

  it("defaults to medium when the value is an empty string", () => {
    expect(normalizePriority("")).toBe("medium");
  });

  it("defaults to medium when the value is an invalid string", () => {
    expect(normalizePriority("urgent")).toBe("medium");
  });

  it("defaults to medium when the value is not a string", () => {
    expect(normalizePriority(1)).toBe("medium");
    expect(normalizePriority(null)).toBe("medium");
  });
});

describe("sortByPriority", () => {
  function makeTodo(id: string, priority: Todo["priority"]): Todo {
    return {
      id,
      title: id,
      dueDate: null,
      completed: false,
      createdAt: `2026-07-0${id}`,
      priority,
    };
  }

  it("orders todos as high -> medium -> low", () => {
    const todos = [
      makeTodo("1", "low"),
      makeTodo("2", "high"),
      makeTodo("3", "medium"),
    ];

    expect(sortByPriority(todos).map((t) => t.id)).toEqual(["2", "3", "1"]);
  });

  it("keeps the original (creation) order within the same priority", () => {
    const todos = [
      makeTodo("1", "medium"),
      makeTodo("2", "high"),
      makeTodo("3", "medium"),
      makeTodo("4", "high"),
    ];

    expect(sortByPriority(todos).map((t) => t.id)).toEqual(["2", "4", "1", "3"]);
  });

  it("does not mutate the input array", () => {
    const todos = [makeTodo("1", "low"), makeTodo("2", "high")];
    const original = [...todos];

    sortByPriority(todos);

    expect(todos).toEqual(original);
  });
});
