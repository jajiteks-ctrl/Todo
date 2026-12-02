
// =====================================
// DOM ELEMENTS
// =====================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const progressPercent = document.getElementById("progressPercent");
const progressBar = document.getElementById("progressBar");

const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");
const cancelBtn = document.getElementById("cancelBtn");

const themeBtn = document.getElementById("themeBtn");
const currentDate = document.getElementById("currentDate");
const taskCount = document.getElementById("taskCount");

const filterButtons = document.querySelectorAll(".filter-btn");


// =====================================
// APPLICATION STATE
// =====================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let editingTaskId = null;
let currentFilter = "all";


// =====================================
// LOCAL STORAGE
// =====================================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// =====================================
// DATE FORMATTING
// =====================================

function formatDate(date) {

    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// Display today's date

currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// =====================================
// ADD / UPDATE TASK
// =====================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;

    if (!title) {
        taskInput.focus();
        return;
    }

    const now = new Date().toISOString();

    // UPDATE EXISTING TASK

    if (editingTaskId !== null) {

        tasks = tasks.map(function(task) {

            if (task.id === editingTaskId) {

                return {
                    ...task,
                    title: title,
                    description: description,
                    priority: priority,
                    updatedAt: now
                };
            }

            return task;
        });

        editingTaskId = null;

    }

    // ADD NEW TASK

    else {

        const newTask = {

            id: crypto.randomUUID(),

            title: title,

            description: description,

            priority: priority,

            completed: false,

            createdAt: now,

            updatedAt: null
        };

        tasks.unshift(newTask);
    }

    saveTasks();

    resetForm();

    renderTasks();

});


// =====================================
// RESET FORM
// =====================================

function resetForm() {

    taskForm.reset();

    taskPriority.value = "Medium";

    editingTaskId = null;

    formTitle.textContent = "Create a Task";

    submitBtn.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Task';

    cancelBtn.hidden = true;
}


// =====================================
// EDIT TASK
// =====================================

function editTask(id) {

    const task = tasks.find(function(item) {
        return item.id === id;
    });

    if (!task) return;

    editingTaskId = id;

    taskInput.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    formTitle.textContent = "Update Task";

    submitBtn.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Task';

    cancelBtn.hidden = false;

    // Scroll to form

    document.querySelector(".form-panel").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    taskInput.focus();
}


// Cancel editing

cancelBtn.addEventListener("click", resetForm);


// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    if (editingTaskId === id) {
        resetForm();
    }

    saveTasks();

    renderTasks();
}


// =====================================
// COMPLETE / UNCOMPLETE TASK
// =====================================

function toggleTask(id, isCompleted) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {

            return {
                ...task,
                completed: isCompleted
            };
        }

        return task;
    });

    saveTasks();

    renderTasks();
}


// =====================================
// FILTER TASKS
// =====================================

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();

    });

});


// =====================================
// CREATE TASK ELEMENT
// =====================================

function createTaskElement(task) {

    const article = document.createElement("article");

    article.className = "task-item";

    if (task.completed) {
        article.classList.add("completed");
    }

    // Checkbox

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "task-checkbox";

    checkbox.checked = task.completed;

    checkbox.setAttribute("aria-label", "Mark task complete");

    checkbox.addEventListener("change", function() {
        toggleTask(task.id, checkbox.checked);
    });


    // Task content

    const content = document.createElement("div");

    content.className = "task-content";

    const title = document.createElement("h4");

    title.textContent = task.title;

    const description = document.createElement("p");

    description.textContent =
        task.description || "No description provided.";


    // Priority

    const priority = document.createElement("span");

    priority.className = `priority ${task.priority}`;

    priority.textContent = task.priority;


    // Dates

    const meta = document.createElement("div");

    meta.className = "task-meta";

    const created = document.createElement("span");

    created.innerHTML = '<i class="fa-regular fa-calendar-plus"></i> Added: ';

    created.append(document.createTextNode(formatDate(task.createdAt)));

    meta.appendChild(created);

    if (task.updatedAt) {

        const updated = document.createElement("span");

        updated.innerHTML = '<i class="fa-solid fa-pen"></i> Updated: ';

        updated.append(document.createTextNode(formatDate(task.updatedAt)));

        meta.appendChild(updated);
    }

    if (task.completed) {

        const status = document.createElement("span");

        status.innerHTML = '<i class="fa-solid fa-check-circle"></i> Completed';

        meta.appendChild(status);
    }

    content.append(title, description, priority, meta);


    // Action buttons

    const actions = document.createElement("div");

    actions.className = "task-actions";

    const editButton = document.createElement("button");

    editButton.className = "action-btn edit-btn";

    editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';

    editButton.title = "Edit Task";

    editButton.setAttribute("aria-label", "Edit task");

    editButton.addEventListener("click", function() {
        editTask(task.id);
    });


    const deleteButton = document.createElement("button");

    deleteButton.className = "action-btn delete-btn";

    deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';

    deleteButton.title = "Delete Task";

    deleteButton.setAttribute("aria-label", "Delete task");

    deleteButton.addEventListener("click", function() {
        deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);

    article.append(checkbox, content, actions);

    return article;
}


// =====================================
// DISPLAY TASKS
// =====================================

function renderTasks() {

    taskList.replaceChildren();

    let filteredTasks = tasks;

    if (currentFilter === "pending") {

        filteredTasks = tasks.filter(function(task) {
            return !task.completed;
        });

    }

    else if (currentFilter === "completed") {

        filteredTasks = tasks.filter(function(task) {
            return task.completed;
        });

    }

    // Empty state

    emptyState.hidden = filteredTasks.length !== 0;

    // Display tasks

    const fragment = document.createDocumentFragment();

    filteredTasks.forEach(function(task) {

        const taskElement = createTaskElement(task);

        fragment.appendChild(taskElement);

    });

    taskList.appendChild(fragment);

    // Total count

    taskCount.textContent =
        `${tasks.length} ${tasks.length === 1 ? "Task" : "Tasks"}`;

    // Update dashboard

    updateDashboard();
}


// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;

    progressPercent.textContent = `${progress}%`;

    progressBar.style.width = `${progress}%`;
}


// =====================================
// DARK / LIGHT MODE
// =====================================

function updateThemeButton() {

    const isDark = document.body.classList.contains("dark");

    themeBtn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i><span>Light Mode</span>'
        : '<i class="fa-solid fa-moon"></i><span>Dark Mode</span>';
}


// Load saved theme

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

updateThemeButton();


// Toggle theme

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("theme", theme);

    updateThemeButton();

});


// =====================================
// INITIALIZE APPLICATION
// =====================================

renderTasks();
