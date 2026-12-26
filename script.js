const STORAGE_KEY = "devtask_tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyTitle = document.getElementById("emptyTitle");
const emptyMessage = document.getElementById("emptyMessage");
const clearCompletedButton = document.getElementById("clearCompleted");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");
const taskSummary = document.getElementById("taskSummary");
const todayDate = document.getElementById("todayDate");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let currentFilter = "all";

// Load tasks safely from LocalStorage.
function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (!savedTasks) return [];

    const parsedTasks = JSON.parse(savedTasks);

    if (!Array.isArray(parsedTasks)) return [];

    return parsedTasks.filter((task) => {
      return (
        task &&
        typeof task.id === "string" &&
        typeof task.text === "string" &&
        typeof task.completed === "boolean"
      );
    });
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

// Save tasks to LocalStorage.
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks:", error);
    alert("Your tasks could not be saved. Please check your browser storage.");
  }
}

// Generate a unique ID for each task.
function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Add a new task.
function addTask(text) {
  const newTask = {
    id: generateId(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

// Toggle task completion.
function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// Delete a task.
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();
  renderTasks();
}

// Remove all completed tasks.
function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);

  saveTasks();
  renderTasks();
}

// Return tasks according to the selected filter.
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

// Update dashboard statistics.
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;

  totalCount.textContent = total;
  activeCount.textContent = active;
  completedCount.textContent = completed;

  taskSummary.textContent =
    `${active} ${active === 1 ? "task" : "tasks"} remaining`;

  clearCompletedButton.disabled = completed === 0;
  clearCompletedButton.style.opacity = completed === 0 ? "0.4" : "1";
}

// Update the empty-state message.
function updateEmptyState(filteredTasks) {
  const shouldShow = filteredTasks.length === 0;

  emptyState.hidden = !shouldShow;

  if (currentFilter === "active" && shouldShow && tasks.length > 0) {
    emptyTitle.textContent = "All caught up!";
    emptyMessage.textContent = "You have completed all your active tasks.";
  } else if (
    currentFilter === "completed" &&
    shouldShow &&
    tasks.length > 0
  ) {
    emptyTitle.textContent = "No completed tasks";
    emptyMessage.textContent = "Completed tasks will appear here.";
  } else {
    emptyTitle.textContent = "Nothing here yet";
    emptyMessage.textContent = "Add your first task and make progress today.";
  }
}

// Render tasks on the screen.
function renderTasks() {
  const filteredTasks = getFilteredTasks();

  taskList.replaceChildren();

  filteredTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    item.dataset.id = task.id;

    const checkButton = document.createElement("button");
    checkButton.type = "button";
    checkButton.className = "task-check";
    checkButton.dataset.action = "toggle";
    checkButton.setAttribute(
      "aria-label",
      task.completed ? "Mark task as active" : "Mark task as completed"
    );
    checkButton.setAttribute("aria-pressed", String(task.completed));
    checkButton.textContent = task.completed ? "✓" : "";

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

    item.append(checkButton, taskText, deleteButton);
    taskList.appendChild(item);
  });

  updateEmptyState(filteredTasks);
  updateStats();
}

// Handle form submission.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) {
    taskInput.focus();
    return;
  }

  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

// Handle task completion and deletion.
taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const item = button.closest(".task-item");

  if (!item) return;

  const id = item.dataset.id;
  const action = button.dataset.action;

  if (action === "toggle") {
    toggleTask(id);
  }

  if (action === "delete") {
    deleteTask(id);
  }
});

// Handle filter selection.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;

      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    renderTasks();
  });
});

// Clear completed tasks.
clearCompletedButton.addEventListener("click", () => {
  if (tasks.some((task) => task.completed)) {
    clearCompletedTasks();
  }
});

// Display today's date.
function displayDate() {
  todayDate.textContent = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date());
}

// Initialize the application.
displayDate();
renderTasks();