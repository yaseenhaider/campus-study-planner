import {
  createTask,
  filterTasks,
  formatDueDate,
  getTaskStats,
  toggleTask,
  validateTaskInput
} from "./planner.js";

const STORAGE_KEY = "studyflow.tasks.v1";
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const formError = document.querySelector("#form-error");
const searchInput = document.querySelector("#task-search");
const notice = document.querySelector("#storage-notice");
let tasks = loadTasks();
let activeFilter = "all";

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date());

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => {
      const selected = item.dataset.filter === activeFilter;
      item.classList.toggle("is-active", selected);
      item.classList.toggle("is-selected", selected);
      if (item.matches(".nav-item")) item.setAttribute("aria-current", selected ? "page" : "false");
    });
    render();
  });
});

document.querySelector("#open-task-form").addEventListener("click", openDialog);
document.querySelector("#empty-add-task").addEventListener("click", openDialog);
document.querySelector("#close-task-form").addEventListener("click", closeDialog);
document.querySelector("#cancel-task-form").addEventListener("click", closeDialog);
searchInput.addEventListener("input", render);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const input = {
    title: formData.get("title"),
    subject: formData.get("subject"),
    dueDate: formData.get("dueDate"),
    priority: formData.get("priority")
  };
  const errors = validateTaskInput(input);
  if (errors.length) {
    formError.textContent = errors[0];
    return;
  }

  tasks = [createTask(input), ...tasks];
  saveTasks();
  form.reset();
  formError.textContent = "";
  closeDialog();
  render();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const task = tasks.find((item) => item.id === button.dataset.id);
  if (!task) return;

  if (button.dataset.action === "toggle") {
    tasks = tasks.map((item) => item.id === task.id ? toggleTask(item) : item);
  } else if (button.dataset.action === "delete") {
    tasks = tasks.filter((item) => item.id !== task.id);
  }
  saveTasks();
  render();
});

function openDialog() {
  formError.textContent = "";
  dialog.showModal();
  form.elements.title.focus();
}

function closeDialog() {
  dialog.close();
}

function loadTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored) || stored.some((task) =>
      typeof task?.id !== "string" || typeof task?.title !== "string" ||
      typeof task?.completed !== "boolean"
    )) throw new TypeError("Saved task data is invalid.");
    return stored;
  } catch (error) {
    console.error("Could not read saved tasks:", error);
    notice.textContent = "Saved tasks could not be loaded. Your browser storage may be unavailable.";
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    notice.textContent = "";
  } catch (error) {
    console.error("Could not save tasks:", error);
    notice.textContent = "Changes could not be saved. Check your browser's available storage.";
  }
}

function render() {
  const visibleTasks = filterTasks(tasks, activeFilter, searchInput.value);
  const stats = getTaskStats(tasks);
  document.querySelector("#stat-total").textContent = stats.total;
  document.querySelector("#stat-active").textContent = stats.active;
  document.querySelector("#stat-completed").textContent = stats.completed;
  document.querySelector("#stat-overdue").textContent = stats.overdue;
  document.querySelector("#task-count").textContent = visibleTasks.length;
  taskList.replaceChildren(...visibleTasks.map(renderTask));
  emptyState.hidden = visibleTasks.length > 0;

  if (!tasks.length) {
    document.querySelector("#empty-title").textContent = "Your next chapter starts here.";
    document.querySelector("#empty-copy").textContent =
      "Add a task to turn that to-do list into a plan you can follow.";
  } else if (!visibleTasks.length) {
    document.querySelector("#empty-title").textContent = "No tasks found.";
    document.querySelector("#empty-copy").textContent = "Try another filter or search term.";
  }
}

function renderTask(task) {
  const card = document.createElement("article");
  card.className = `task-card${task.completed ? " is-completed" : ""}`;

  const check = document.createElement("button");
  check.className = "task-check";
  check.type = "button";
  check.dataset.action = "toggle";
  check.dataset.id = task.id;
  check.setAttribute("aria-pressed", String(task.completed));
  check.setAttribute("aria-label", task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`);
  const checkMark = document.createElement("span");
  checkMark.textContent = task.completed ? "✓" : "";
  check.append(checkMark);

  const main = document.createElement("div");
  main.className = "task-main";
  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;
  const meta = document.createElement("div");
  meta.className = "task-meta";
  if (task.subject) {
    const subject = document.createElement("span");
    subject.className = "task-subject";
    subject.textContent = task.subject;
    meta.append(subject);
  }
  if (task.dueDate) {
    const due = document.createElement("span");
    due.className = "task-due";
    due.textContent = `Due ${formatDueDate(task.dueDate)}`;
    if (!task.completed && task.dueDate < new Date().toISOString().slice(0, 10)) {
      due.classList.add("is-overdue");
    }
    meta.append(due);
  }
  main.append(title, meta);

  const priority = document.createElement("span");
  priority.className = `priority priority-${task.priority}`;
  priority.textContent = task.priority;
  const remove = document.createElement("button");
  remove.className = "delete-button";
  remove.type = "button";
  remove.dataset.action = "delete";
  remove.dataset.id = task.id;
  remove.setAttribute("aria-label", `Delete ${task.title}`);
  remove.textContent = "×";
  card.append(check, main, priority, remove);
  return card;
}

render();
