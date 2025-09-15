
      // ==== Simple To-Do App ====
      const STORAGE_KEY = "todo-tasks-v1";
      let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      let filter = "all";

      // Elements
      const listEl = document.getElementById("list");
      const newTaskInput = document.getElementById("new-task");
      const addForm = document.getElementById("add-form");
      const countEl = document.getElementById("count");
      const totalEl = document.getElementById("total");
      const filterButtons = document.querySelectorAll(
        ".filter-btn[data-filter]"
      );
      const clearCompletedBtn = document.getElementById("clear-completed");
      const exportBtn = document.getElementById("export-btn");

      // Utilities
      const save = () =>
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      const uid = () => Date.now() + Math.floor(Math.random() * 1000);

      // Initial render
      render();

      // Add task
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = newTaskInput.value.trim();
        if (!text) return;
        tasks.unshift({
          id: uid(),
          text,
          completed: false,
          created: new Date().toISOString(),
        });
        newTaskInput.value = "";
        save();
        render();
      });

      // Keyboard: Enter on input already handled by form; Esc to clear input
      newTaskInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") newTaskInput.value = "";
      });

      // Delegated clicks for task actions
      listEl.addEventListener("click", (e) => {
        const t = e.target;
        const taskEl = t.closest(".task");
        if (!taskEl) return;
        const id = taskEl.dataset.id;
        if (t.closest(".check")) {
          toggleComplete(id);
        } else if (t.closest(".del")) {
          removeTask(id);
        } else if (t.closest(".edit")) {
          beginEdit(id, taskEl);
        }
      });

      // Double-click to edit quickly
      listEl.addEventListener("dblclick", (e) => {
        const taskEl = e.target.closest(".task");
        if (!taskEl) return;
        const id = taskEl.dataset.id;
        beginEdit(id, taskEl);
      });

      // Filters
      filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          filterButtons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          filter = btn.dataset.filter;
          render();
        });
      });

      clearCompletedBtn.addEventListener("click", () => {
        const any = tasks.some((t) => t.completed);
        if (!any) return;
        tasks = tasks.filter((t) => !t.completed);
        save();
        render();
      });

      exportBtn.addEventListener("click", () => {
        console.log("ToDo Export:", tasks);
        alert("Tasks exported to the browser console.");
      });

      // CRUD helpers
      function toggleComplete(id) {
        tasks = tasks.map((t) =>
          t.id == id ? { ...t, completed: !t.completed } : t
        );
        save();
        render();
      }
      function removeTask(id) {
        tasks = tasks.filter((t) => t.id != id);
        save();
        render();
      }

      function beginEdit(id, taskEl) {
        const task = tasks.find((t) => t.id == id);
        if (!task) return;
        // Replace text span with input
        const textSpan = taskEl.querySelector(".task-text");
        const input = document.createElement("input");
        input.value = task.text;
        input.className = "edit-input";
        input.setAttribute("aria-label", "Edit task");
        textSpan.replaceWith(input);
        input.focus();
        // Put cursor to end
        input.selectionStart = input.selectionEnd = input.value.length;

        const commit = () => {
          const val = input.value.trim();
          if (val) {
            tasks = tasks.map((t) => (t.id == id ? { ...t, text: val } : t));
            save();
          }
          render();
        };
        const cancel = () => render();

        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            commit();
          } else if (e.key === "Escape") {
            cancel();
          }
        });
        input.addEventListener("blur", commit);
      }

      // Render tasks
      function render() {
        // Apply filter
        let visible = tasks.slice();
        if (filter === "active") visible = visible.filter((t) => !t.completed);
        else if (filter === "completed")
          visible = visible.filter((t) => t.completed);

        // Update counters
        const activeCount = tasks.filter((t) => !t.completed).length;
        countEl.textContent = activeCount;
        totalEl.textContent = tasks.length;

        // Empty state
        if (visible.length === 0) {
          listEl.innerHTML = `<div class="empty">No tasks here — add one above ✨</div>`;
          return;
        }

        // Build items
        listEl.innerHTML = "";
        visible.forEach((task) => {
          const item = document.createElement("div");
          item.className = "task" + (task.completed ? " completed" : "");
          item.dataset.id = task.id;
          item.innerHTML = `
          <div class="check ${
            task.completed ? "completed" : ""
          }" title="Toggle complete" role="button" aria-pressed="${
            task.completed
          }">
            ${
              task.completed
                ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>'
            }
          </div>

          <div class="task-body">
            <div style="min-width:0">
              <div class="task-text" title="${escapeHtml(
                task.text
              )}">${escapeHtml(task.text)}</div>
              <div class="task-meta">${new Date(
                task.created
              ).toLocaleString()}</div>
            </div>
          </div>

          <div class="actions">
            <button class="icon-btn edit" title="Edit task" aria-label="Edit task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 21v-3.8L14.6 5.6a2 2 0 0 1 2.8 0l0 0a2 2 0 0 1 0 2.8L5.8 20.998H3z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button class="icon-btn del" title="Delete task" aria-label="Delete task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 6h18" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M10 11v6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M14 11v6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
            </button>
          </div>
        `;
          listEl.appendChild(item);
        });
      }

      // Escape HTML for insertion
      function escapeHtml(str) {
        return String(str).replace(
          /[&<>"']/g,
          (s) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#39;",
            }[s])
        );
      }

      // initial focus
      newTaskInput.focus();

      // Simple demo seed if empty (optional)
      if (tasks.length === 0) {
        tasks = [
          {
            id: uid(),
            text: "Welcome — try adding a task!",
            completed: false,
            created: new Date().toISOString(),
          },
          {
            id: uid(),
            text: "Double-click to edit or click edit icon",
            completed: false,
            created: new Date().toISOString(),
          },
        ];
        save();
        render();
      }
    