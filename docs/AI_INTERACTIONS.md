# AI interaction log

This log records the AI-assisted project work and provides suggested prompts and captions. The suggested prompt text is not a transcript of separate prompts sent during this session, and no AI-conversation screenshots are attached yet. Capture genuine screenshots from the assistant conversations you use, save them in `docs/screenshots/`, and update this log before submission.

## 1. Project code generation

**Suggested prompt:** “Build a responsive, accessible campus study-planning web app using plain HTML, CSS, and JavaScript modules. Students should be able to create tasks with a subject, due date, and priority, complete and delete tasks, search/filter the list, view task totals, and persist data locally. Keep dependencies minimal and handle invalid input and storage errors.”

**Output summary:** The app has a responsive dashboard, task-entry dialog, search/filter controls, summary cards, local persistence, and validation. Task text is rendered with DOM `textContent` rather than interpolated as HTML.

**Screenshot and caption (capture required):** `docs/screenshots/01-code-generation.png` — “AI-assisted generation of the Campus Study Planner requirements and initial implementation.”

## 2. Function refactoring

**Suggested prompt:** “Refactor the task-list filtering function for readability and correctness. Keep it pure; combine completion-state and case-insensitive title/subject matching; validate unsupported filters and non-array input; preserve the existing return shape.”

**Output summary:** `filterTasks` now separates status matching from normalized search matching and fails explicitly for unsupported arguments. Tests cover each filter, case-insensitive subject search, empty search, and invalid inputs.

**Screenshot and caption (capture required):** `docs/screenshots/02-refactor.png` — “AI-assisted refactor of `filterTasks`, with its error handling and focused tests.”

## 3. Unit tests and test data

**Suggested prompt:** “Create Node.js built-in unit tests and representative JSON fixtures for task validation, creation, completion toggling, filtering, task statistics, and due-date formatting. Cover valid, boundary, and invalid inputs; avoid external test dependencies.”

**Output summary:** `tests/planner.test.js` contains 12 focused test cases across six exported functions. `tests/fixtures/tasks.json` supplies active, completed, overdue, and no-due-date examples.

**Screenshot and caption (capture required):** `docs/screenshots/03-tests.png` — “AI-assisted test cases and fixture data, followed by the passing `node --test` run.”

## 4. CI/CD pipeline

**Suggested prompt:** “Write a GitHub Actions pipeline for a dependency-free static Node.js app. Run lint, unit tests, build, and deploy in that order; deploy only pushes to main using GitHub Pages artifacts, least-privilege permissions, and a concurrency group.”

**Output summary:** `.github/workflows/ci-cd.yml` runs lint → test → build → deploy; pull requests run the first three jobs, while pushes to `main` can deploy `dist/` to Pages.

**Screenshot and caption (capture required):** `docs/screenshots/04-pipeline.png` — “AI-assisted workflow setup and the successful GitHub Actions job sequence.”

## Evidence checklist

- Replace/add the four suggested screenshot files with genuine captures from the AI assistant and CI run.
- Ensure each screenshot visibly shows enough context to identify the prompt/output and is readable.
- Keep any private tokens, account details, or unrelated personal information out of screenshots.
- Update captions and filenames above to match the evidence actually captured.

## Captured evidence

- `05-app-preview.png` — “Local rendering of the completed Campus Study Planner dashboard.”
- `04-pipeline.png` — “GitHub Actions run showing lint and test success, build success, and the deployment step blocked because Pages is not yet enabled.”
