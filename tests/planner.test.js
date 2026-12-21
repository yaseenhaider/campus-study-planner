import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  createTask,
  filterTasks,
  formatDueDate,
  getTaskStats,
  toggleTask,
  validateTaskInput
} from "../src/planner.js";

const fixtures = JSON.parse(
  await readFile(new URL("./fixtures/tasks.json", import.meta.url), "utf8")
);

test("validateTaskInput accepts a valid task and trims its text", () => {
  assert.deepEqual(validateTaskInput({
    title: "  Study recursion ",
    subject: " CS ",
    dueDate: "2026-12-24",
    priority: "high"
  }), []);
});

test("validateTaskInput reports missing title and invalid field values", () => {
  assert.deepEqual(validateTaskInput({
    title: " ",
    subject: "a".repeat(61),
    dueDate: "2026-02-30",
    priority: "urgent"
  }), [
    "Enter a task name.",
    "Subjects must be 60 characters or fewer.",
    "Choose a valid priority.",
    "Enter a valid due date."
  ]);
});

test("validateTaskInput rejects non-object input and overlong titles", () => {
  assert.deepEqual(validateTaskInput(null), ["Enter a task name."]);
  assert.ok(validateTaskInput({ title: "x".repeat(101) }).includes(
    "Task names must be 100 characters or fewer."
  ));
});

test("createTask trims values and creates a fresh active task", () => {
  const task = createTask(
    { title: "  Read chapter  ", subject: " Biology ", priority: "low" },
    { id: "task-1", now: new Date("2026-12-21T12:00:00.000Z") }
  );
  assert.deepEqual(task, {
    id: "task-1",
    title: "Read chapter",
    subject: "Biology",
    dueDate: "",
    priority: "low",
    completed: false,
    createdAt: "2026-12-21T12:00:00.000Z"
  });
});

test("createTask rejects invalid input instead of creating malformed data", () => {
  assert.throws(() => createTask({ title: "" }, { id: "bad" }), {
    name: "TypeError",
    message: "Enter a task name."
  });
});

test("toggleTask returns a copy and flips completion in both directions", () => {
  const original = fixtures[0];
  const completed = toggleTask(original);
  assert.equal(completed.completed, true);
  assert.equal(original.completed, false);
  assert.equal(toggleTask(completed).completed, false);
});

test("toggleTask rejects malformed tasks", () => {
  assert.throws(() => toggleTask(null), /task with a completion status/);
  assert.throws(() => toggleTask({ completed: "no" }), /task with a completion status/);
});

test("filterTasks combines state and case-insensitive title or subject search", () => {
  assert.deepEqual(filterTasks(fixtures, "active", "DATA"), [fixtures[0]]);
  assert.deepEqual(filterTasks(fixtures, "completed"), [fixtures[1]]);
  assert.deepEqual(filterTasks(fixtures, "all", "paper"), [fixtures[1]]);
  assert.deepEqual(filterTasks(fixtures, "all", "missing"), []);
});

test("filterTasks handles empty search and rejects bad arguments", () => {
  assert.deepEqual(filterTasks(fixtures), fixtures);
  assert.throws(() => filterTasks({}, "all"), /Tasks must be an array/);
  assert.throws(() => filterTasks(fixtures, "archived"), /valid task filter/);
});

test("getTaskStats counts open, completed, and overdue tasks using the supplied day", () => {
  assert.deepEqual(getTaskStats(fixtures, new Date("2026-12-21T08:00:00.000Z")), {
    total: 3,
    active: 2,
    completed: 1,
    overdue: 1
  });
});

test("getTaskStats returns zeroes for an empty list and rejects an invalid date", () => {
  assert.deepEqual(getTaskStats([], new Date("2026-12-21T00:00:00.000Z")), {
    total: 0,
    active: 0,
    completed: 0,
    overdue: 0
  });
  assert.throws(() => getTaskStats([], new Date("invalid")), /valid date is required/);
  assert.throws(() => getTaskStats(null), /Tasks must be an array/);
});

test("formatDueDate handles a valid date, empty date, and invalid date", () => {
  assert.equal(formatDueDate("2026-12-24"), "Dec 24, 2026");
  assert.equal(formatDueDate(""), "No due date");
  assert.equal(formatDueDate("2026-02-30"), "Invalid date");
});
