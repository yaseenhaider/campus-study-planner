const PRIORITIES = new Set(["low", "medium", "high"]);
const FILTERS = new Set(["all", "active", "completed"]);

export function validateTaskInput(input) {
  const errors = [];
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const subject = typeof input?.subject === "string" ? input.subject.trim() : "";
  const dueDate = input?.dueDate ?? "";
  const priority = input?.priority ?? "medium";

  if (!title) errors.push("Enter a task name.");
  if (title.length > 100) errors.push("Task names must be 100 characters or fewer.");
  if (subject.length > 60) errors.push("Subjects must be 60 characters or fewer.");
  if (!PRIORITIES.has(priority)) errors.push("Choose a valid priority.");
  if (dueDate && !isValidDate(dueDate)) errors.push("Enter a valid due date.");
  return errors;
}

export function createTask(input, { id = globalThis.crypto.randomUUID(), now = new Date() } = {}) {
  const errors = validateTaskInput(input);
  if (errors.length) throw new TypeError(errors.join(" "));

  return {
    id,
    title: input.title.trim(),
    subject: (input.subject ?? "").trim(),
    dueDate: input.dueDate ?? "",
    priority: input.priority ?? "medium",
    completed: false,
    createdAt: now.toISOString()
  };
}

export function toggleTask(task) {
  if (!task || typeof task !== "object" || typeof task.completed !== "boolean") {
    throw new TypeError("A task with a completion status is required.");
  }
  return { ...task, completed: !task.completed };
}

export function filterTasks(tasks, filter = "all", query = "") {
  if (!Array.isArray(tasks)) throw new TypeError("Tasks must be an array.");
  if (!FILTERS.has(filter)) throw new TypeError("Choose a valid task filter.");

  const normalizedQuery = String(query).trim().toLocaleLowerCase();
  return tasks.filter((task) => {
    const matchesStatus = filter === "all" ||
      (filter === "completed" ? task.completed : !task.completed);
    const searchable = `${task.title} ${task.subject}`.toLocaleLowerCase();
    return matchesStatus && searchable.includes(normalizedQuery);
  });
}

export function getTaskStats(tasks, now = new Date()) {
  if (!Array.isArray(tasks)) throw new TypeError("Tasks must be an array.");
  const today = toDateKey(now);
  const completed = tasks.filter((task) => task.completed).length;
  const overdue = tasks.filter((task) =>
    !task.completed && task.dueDate && isValidDate(task.dueDate) && task.dueDate < today
  ).length;

  return {
    total: tasks.length,
    active: tasks.length - completed,
    completed,
    overdue
  };
}

export function formatDueDate(dateString) {
  if (!dateString) return "No due date";
  if (!isValidDate(dateString)) return "Invalid date";
  const date = new Date(`${dateString}T12:00:00Z`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function toDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.valueOf())) throw new TypeError("A valid date is required.");
  return date.toISOString().slice(0, 10);
}
