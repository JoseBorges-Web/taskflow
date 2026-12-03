// Supabase project configuration

const supabaseUrl = "https://qnlltdzpqympgplvykua.supabase.co";
const supabaseKey = "sb_publishable_y-pEHJwB7Zl-cqXaW6KhNg_pPAspcxK";

// Initialize Supabase client

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// Test initialization

console.log("TaskFlow carregado");
// console.log("Supabase client:", supabaseClient);

// Weekly navigation elements

const previousWeekButton = document.getElementById("previous-week");
const weekLabel = document.getElementById("week-label");
const nextWeekButton = document.getElementById("next-week");

// Reference date for weekly navigation

let currentDate = new Date();

// Get the dates of the selected week

function getWeekDates(){

    // Calculate the number of days since Monday

    const daysSinceMonday = (currentDate.getDay() + 6) % 7;

    // Calculate the current week's Monday

    const monday = new Date(currentDate);

    monday.setDate(currentDate.getDate() - daysSinceMonday);

    // Calculate the current week's Sunday

    const sunday = new Date(monday);

    sunday.setDate(monday.getDate() + 6);

    return{
        monday: monday,
        sunday: sunday
    };
}

// Get all seven dates of the selected week

function getWeekDays(){

    const weekDates = getWeekDates();
    const days = [];

    for (let i = 0; i < 7; i++){
        const day = new Date(weekDates.monday);
        day.setDate(day.getDate() + i);
        days.push(day);
    }

    return days;
}

// console.log(getWeekDays());

// Navigate to the next week

function goToNextWeek(){
    currentDate.setDate(currentDate.getDate() + 7);

    updateWeek();
}

// Listen for clicks on the next week button

nextWeekButton.addEventListener("click", goToNextWeek);

// Navigate to the previous week

function goToPreviousWeek() {
    currentDate.setDate(currentDate.getDate() - 7);
    
    updateWeek();
}

// Listen for clicks on the previous week button

previousWeekButton.addEventListener("click", goToPreviousWeek);

// Update the displayed week

function updateWeek(){
    updateWeekHeader();
    updateDayDates();
    displayWeeklyTasks();
}

// Update the week header

function updateWeekHeader(){

    const weekDates = getWeekDates();

    // Format Monday's date

    const formattedMonday = weekDates.monday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedMonday);

    // Format Sunday's date

    const formattedSunday = weekDates.sunday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedSunday);

    // Display the current week

    weekLabel.textContent = `${formattedMonday} - ${formattedSunday} ${weekDates.sunday.getFullYear()}`;
}

// Update the week day dates

function updateDayDates(){

    const weekDays = getWeekDays();
    const dayDateElements = document.querySelectorAll(".day-date");

    // Loop through the week days
    
    for (let i = 0; i < 7; i++){

        // Format the date

        const formattedDate = weekDays[i].toLocaleDateString("pt-PT",{
            day: "numeric",
            month: "short"
        });

        // Display the date in the HTML

        dayDateElements[i].textContent = formattedDate;

    }
}


// ==============================
// Weekly Planner DOM Elements
// ==============================

// Get weekly statistics elements

const totalTasksElement = document.getElementById("total-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const pendingTasksElement = document.getElementById("pending-tasks");
const progressPercentageElement = document.getElementById("progress-percentage");

// ==============================
// Task Data and Editing State
// ==============================

let weeklyTasksCache = [];
let editingTaskId = null;
let isLoadingTasks = false;

// ==============================
// Weekly Statistics
// ==============================

// Update weekly task statistics

function updateWeeklyStatistics() {

    // Get all task items from the weekly planner

    const taskItems = document.querySelectorAll(
        "#monday-tasks .task-item, " +
        "#tuesday-tasks .task-item, " +
        "#wednesday-tasks .task-item, " +
        "#thursday-tasks .task-item, " +
        "#friday-tasks .task-item, " +
        "#saturday-tasks .task-item, " +
        "#sunday-tasks .task-item"
    );

    // Calculate total tasks

    const totalTasks = taskItems.length;

    // Calculate completed tasks

    const completedTasks = Array.from(taskItems).filter(taskItem =>
        taskItem.dataset.completed === "true"
    ).length;

    // Calculate pending tasks

    const pendingTasks = totalTasks - completedTasks;

    // Calculate weekly progress

    const progress = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    // Update total tasks

    totalTasksElement.textContent = totalTasks;

    // Update completed tasks

    completedTasksElement.textContent = completedTasks;

    // Update pending tasks

    pendingTasksElement.textContent = pendingTasks;

    // Update progress percentage

    progressPercentageElement.textContent = `${progress}%`;

}

// Get task template
const taskTemplate = document.getElementById("task-template");

// Get weekly task lists
const mondayTasks = document.getElementById("monday-tasks");
const tuesdayTasks = document.getElementById("tuesday-tasks");
const wednesdayTasks = document.getElementById("wednesday-tasks");
const thursdayTasks = document.getElementById("thursday-tasks");
const fridayTasks = document.getElementById("friday-tasks");
const saturdayTasks = document.getElementById("saturday-tasks");
const sundayTasks = document.getElementById("sunday-tasks");

// Initialize the weekly header and day labels

updateWeek();

// ==============================
// Weekly Task List Selection
// ==============================

// Get task list for a specific date

function getTaskListByDate(taskDate) {

    // Get the dates of the current week

    const weekDays = getWeekDays();

    // Get weekly task lists

    const taskLists = [
        mondayTasks,
        tuesdayTasks,
        wednesdayTasks,
        thursdayTasks,
        fridayTasks,
        saturdayTasks,
        sundayTasks
    ];

    // Loop through the weekly dates

    for (let i = 0; i < weekDays.length; i++) {

        // Format the date using local date values

        const year = weekDays[i].getFullYear();
        const month = String(weekDays[i].getMonth() + 1).padStart(2, "0");
        const day = String(weekDays[i].getDate()).padStart(2, "0");

        const formattedDate = `${year}-${month}-${day}`;

        // Match the task date with the weekly date

        if (formattedDate === taskDate) {

            // Return the corresponding task list

            return taskLists[i];

        }

    }

    // Return null if the date is outside the current week

    return null;

}

// ==============================
// Task Category Data
// ==============================

// Get category information

function getCategoryData(category) {

    // Define category information
    const categories = {

        work: {
            name: "Trabalho",
            icon: "fa-briefcase",
            className: "category-work"
        },

        study: {
            name: "Estudo",
            icon: "fa-graduation-cap",
            className: "category-study"
        },

        personal: {
            name: "Pessoal",
            icon: "fa-user",
            className: "category-personal"
        },

        health: {
            name: "Saúde",
            icon: "fa-heart-pulse",
            className: "category-health"
        },

        home: {
            name: "Casa",
            icon: "fa-house",
            className: "category-home"
        },

        finance: {
            name: "Finanças",
            icon: "fa-wallet",
            className: "category-finance"
        },

        leisure: {
            name: "Lazer",
            icon: "fa-gamepad",
            className: "category-leisure"
        },

        other: {
            name: "Outra",
            icon: "fa-tag",
            className: "category-other"
        }

    };

    // Return the requested category information
    return categories[category] || categories.other;

}

// ==============================
// Task Rendering
// ==============================

// Create a task HTML element

function renderTask(task) {

    // Clone the task template

    const taskElement = taskTemplate.content.cloneNode(true);

    // Get the task item

    const taskItem = taskElement.querySelector(".task-item");

    // Store task start time in the HTML element

    taskItem.dataset.startTime = task.startTime;
    taskItem.dataset.taskId = String(task.id ?? "");

    // Get task UI elements

    const taskDescription = taskElement.querySelector(".task-description");
    const taskNotes = taskElement.querySelector(".task-notes");
    const taskCheckbox = taskElement.querySelector(".task-checkbox");
    const taskCategory = taskElement.querySelector(".task-category");
    const taskCategoryIcon = taskElement.querySelector(".task-category-icon");
    const taskCategoryName = taskElement.querySelector(".task-category-name");
    const taskTime = taskElement.querySelector(".task-time-value");

    // Set task description

    taskDescription.textContent = task.title;

    // Set task notes

    taskNotes.textContent = task.notes || "";
    taskNotes.hidden = !task.notes;

    // Set task completion status

    taskCheckbox.checked = task.completed;
    taskItem.classList.toggle("completed", task.completed);
    taskItem.dataset.completed = String(task.completed);

    // Handle task completion

    taskCheckbox.addEventListener("change", async () => {

        // Update task completion status

        task.completed = taskCheckbox.checked;

        // Update task HTML element

        taskItem.dataset.completed = String(task.completed);
        taskItem.classList.toggle("completed", task.completed);

        // Persist completion state when the task is stored in Supabase

        if (task.id) {
            const { error } = await supabaseClient
                .from("tasks")
                .update({ completed: task.completed })
                .eq("id", task.id);

            if (error) {
                taskCheckbox.checked = !task.completed;
                task.completed = !task.completed;
                taskItem.dataset.completed = String(task.completed);
                taskItem.classList.toggle("completed", task.completed);
                console.error("Failed to update task completion:", error.message);
                return;
            }
        }

        // Refresh task visibility and statistics

        filterWeeklyTasks();
        updateWeeklyStatistics();

    });

    // Set task date

    taskItem.dataset.date = task.date;

    // Set task time

    taskTime.textContent = `${task.startTime} - ${task.endTime}`;

    // Set task category

    const categoryData = getCategoryData(task.category);

    // Set category icon

    taskCategoryIcon.className = `fa-solid ${categoryData.icon} task-category-icon`;

    // Set category name

    taskCategoryName.textContent = task.category === "other"
        ? task.customCategory
        : categoryData.name;

    // Set category color

    taskCategory.classList.add(categoryData.className);

    // Return the task element

    return taskElement;

}

// ==============================
// Supabase Task Data Helpers
// ==============================

// Convert a database row into the application's task object
function mapDatabaseTask(row) {
    return {
        id: row.id,
        title: row.title,
        date: row.task_date,
        startTime: row.start_time,
        endTime: row.end_time,
        category: row.category || "other",
        customCategory: row.custom_category || "",
        notes: row.description || "",
        completed: Boolean(row.completed)
    };
}

// Retrieve all tasks belonging to the signed-in user
async function fetchUserTasks() {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("id, user_id, title, description, task_date, start_time, end_time, completed, category, custom_category")
        .eq("user_id", user.id)
        .order("task_date", { ascending: true })
        .order("start_time", { ascending: true });

    if (error) {
        console.error("Failed to load tasks:", error.message);
        return [];
    }
    return (data || []).map(mapDatabaseTask);
}

// ==============================
// Weekly Task Counters
// ==============================

// Update the task count for each day of the week

function updateDailyTaskCounters() {

    const dayTaskLists = [
        "monday-tasks",
        "tuesday-tasks",
        "wednesday-tasks",
        "thursday-tasks",
        "friday-tasks",
        "saturday-tasks",
        "sunday-tasks"
    ];

    dayTaskLists.forEach(listId => {

        const taskList = document.getElementById(listId);

        if (!taskList) return;

        const dayCard = taskList.closest(".day-card");
        const counter = dayCard?.querySelector(".day-task-count");

        if (!counter) return;

        // Count all tasks, including filtered or completed tasks

        const taskCount = taskList.querySelectorAll(".task-item").length;

        // Update the visible counter text

        counter.textContent = taskCount === 1
            ? "1 tarefa"
            : `${taskCount} tarefas`;

        // Update the accessibility label

        counter.setAttribute(
            "aria-label",
            `${taskCount} ${taskCount === 1 ? "tarefa" : "tarefas"} neste dia`
        );

    });

}

// Render the tasks for the selected week from the cache

function displayWeeklyTasks() {
    const lists = [mondayTasks, tuesdayTasks, wednesdayTasks, thursdayTasks, fridayTasks, saturdayTasks, sundayTasks];
    lists.forEach(list => { if (list) list.replaceChildren(); });

    const weekDays = getWeekDays();
    const dates = weekDays.map(day => {
        const y = day.getFullYear();
        const m = String(day.getMonth() + 1).padStart(2, "0");
        const d = String(day.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    });

    weeklyTasksCache
        .filter(task => dates.includes(task.date))
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
        .forEach(task => addTaskToWeeklyPlanner(task, false));

    filterWeeklyTasks();
    updateDailyTaskCounters();
    updateWeeklyStatistics();
}

// Load task data after authentication changes
async function loadTasksForSession(session) {
    if (isLoadingTasks) return;
    isLoadingTasks = true;
    try {
        weeklyTasksCache = session ? await fetchUserTasks() : [];
        displayWeeklyTasks();
    } finally {
        isLoadingTasks = false;
    }
}

// Persist a new task and return its database record
async function saveNewTask(task) {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("É necessário iniciar sessão para guardar tarefas.");

    const payload = {
        user_id: user.id, title: task.title, description: task.notes || null,
        task_date: task.date, start_time: task.startTime, end_time: task.endTime,
        completed: Boolean(task.completed), category: task.category,
        custom_category: task.customCategory || null
    };
    const { data, error } = await supabaseClient.from("tasks").insert(payload).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Update an existing task record
async function saveTaskUpdate(task) {
    const payload = {
        title: task.title, description: task.notes || null, task_date: task.date,
        start_time: task.startTime, end_time: task.endTime, category: task.category,
        custom_category: task.customCategory || null, completed: Boolean(task.completed)
    };
    const { data, error } = await supabaseClient.from("tasks")
        .update(payload).eq("id", task.id).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Delete a task from Supabase
async function deleteStoredTask(taskId) {
    const { error } = await supabaseClient.from("tasks").delete().eq("id", taskId);
    if (error) throw error;
}

// ==============================
// Weekly Task Insertion
// ==============================

// Insert task into the weekly planner

function addTaskToWeeklyPlanner(task, refresh = true) {

    // Get the task list for the task date

    const taskList = getTaskListByDate(task.date);

    // Check if the task date belongs to the current week

    if (!taskList) {
        return false;
    }

    // Create the task HTML element

    const taskElement = renderTask(task);

    // Get the task item from the document fragment

    const newTaskItem = taskElement.querySelector(".task-item");

    // Get existing task items

    const existingTasks = taskList.querySelectorAll(".task-item");

    // Find the correct insertion position

    const nextTask = Array.from(existingTasks).find(existingTask => 
        existingTask.dataset.startTime > task.startTime
    );

    // Insert task in chronological order

    taskList.insertBefore(taskElement, nextTask || null);

    // Apply active task filter

    filterWeeklyTasks();

    // Update daily task counters

    updateDailyTaskCounters();

    // Update weekly statistics when requested

    if (refresh) updateWeeklyStatistics();

    // Confirm task insertion

    return true;

}

// ==============================
// Task Filtering
// ==============================

// Get task filter buttons

const taskFilterButtons = document.querySelectorAll(".task-filter");

// Store the active task filter

let currentTaskFilter = "all";

// Filter tasks in the weekly planner

function filterWeeklyTasks() {

    // Get all task items

    const taskItems = document.querySelectorAll(".task-item");

    // Loop through task items

    taskItems.forEach(taskItem => {

        // Get task completion status

        const isCompleted = taskItem.dataset.completed === "true";

        // Determine task visibility

        const isVisible = currentTaskFilter === "all"
            || (currentTaskFilter === "pending" && !isCompleted)
            || (currentTaskFilter === "completed" && isCompleted);

        // Update task visibility

        taskItem.hidden = !isVisible;

    });

}

// Handle task filter button clicks

taskFilterButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Update active filter

        currentTaskFilter = button.dataset.filter;

        // Update button states

        taskFilterButtons.forEach(filterButton => {

            const isActive = filterButton === button;

            filterButton.classList.toggle("active", isActive);
            filterButton.setAttribute("aria-pressed", String(isActive));

        });

        // Apply task filter

        filterWeeklyTasks();

    });

});

// ==============================
// Custom Task Category
// ==============================

// Get custom category UI elements

const taskCategory = document.getElementById("task-category");
const customCategoryContainer = document.getElementById("custom-category-container");
const customCategoryInput = document.getElementById("custom-category");
const addTaskForm = document.getElementById("add-task-form");

// Reset task form on page load

addTaskForm.reset();
customCategoryContainer.hidden = true;
customCategoryInput.required = false;

// Handle custom category visibility

taskCategory.addEventListener("change", () => {

    const isCustomCategory = taskCategory.value === "other";

    customCategoryContainer.hidden = !isCustomCategory;
    customCategoryInput.required = isCustomCategory;

    if (!isCustomCategory) {
        customCategoryInput.value = "";
    }

});

// Get task form validation elements

const taskTitle = document.getElementById("task-title");
const taskDate = document.getElementById("task-date");
const startTime = document.getElementById("start-time");
const endTime = document.getElementById("end-time");
const formError = document.getElementById("form-error");

// ==============================
// Task Form Validation
// ==============================

// Validate task time

function validateTaskTime() {

    if (endTime.value <= startTime.value) {

        formError.textContent = "A hora de fim deve ser posterior à hora de início.";

        return false;

    }

    formError.textContent = "";

    return true;

}

// ==============================
// Task Creation
// ==============================

// Create task object from form data

function createTask() {

    // Collect task form data
    const task = {

        title: taskTitle.value.trim(),
        date: taskDate.value,
        startTime: startTime.value,
        endTime: endTime.value,
        category: taskCategory.value,
        customCategory: customCategoryInput.value.trim(),
        notes: document.getElementById("task-notes").value.trim(),
        completed: false

    };

    // Return task object
    return task;

}

// ==============================
// Task Form Submission
// ==============================

// Handle task form submission

addTaskForm.addEventListener("submit", async (event) => {

    // Prevent the default form submission behavior

    event.preventDefault();

    console.log("Form submission detected");

        // Validate task description

    if (taskTitle.value.trim() === "") {

        // Display validation error message

        formError.textContent = "Por favor, introduza a descrição da tarefa.";

        // Stop form submission

        return;

    }

    // Validate task time

    if (!validateTaskTime()) {
        return;
    }

    // Create task object

    const task = createTask();

    // Save the task to Supabase, then refresh the weekly planner

    try {
        if (editingTaskId !== null) {
            task.id = editingTaskId;
            task.completed = weeklyTasksCache.find(item => String(item.id) === String(editingTaskId))?.completed || false;
            const savedTask = await saveTaskUpdate(task);
            weeklyTasksCache = weeklyTasksCache.map(item => String(item.id) === String(savedTask.id) ? savedTask : item);
            editingTaskId = null;
        } else {
            const savedTask = await saveNewTask(task);
            weeklyTasksCache.push(savedTask);
        }
        displayWeeklyTasks();
    } catch (error) {
        formError.textContent = error.message || "Não foi possível guardar a tarefa.";
        console.error("Task save error:", error);
        return;
    }

    // Reset task form and restore the default submit button label

    addTaskForm.reset();
    addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-plus"></i> Adicionar tarefa';
    editingTaskId = null;

    // Hide custom category field

    customCategoryContainer.hidden = true;
    customCategoryInput.required = false;

    // Clear validation error

    formError.textContent = "";

});

// ==============================
// Task Edit and Delete Actions
// ==============================

// Handle task action buttons through delegation
document.addEventListener("click", async (event) => {
    const taskItem = event.target.closest(".task-item");
    if (!taskItem) return;
    const taskId = taskItem.dataset.taskId;
    if (!taskId) return;

    if (event.target.closest(".task-delete-button")) {
        if (!confirm("Queres eliminar esta tarefa?")) return;
        try {
            await deleteStoredTask(taskId);
            weeklyTasksCache = weeklyTasksCache.filter(task => String(task.id) !== String(taskId));
            displayWeeklyTasks();
        } catch (error) {
            console.error("Task deletion error:", error.message);
            alert("Não foi possível eliminar a tarefa.");
        }
    }

    if (event.target.closest(".task-edit-button")) {
        const task = weeklyTasksCache.find(item => String(item.id) === String(taskId));
        if (!task) return;
        editingTaskId = task.id;
        taskTitle.value = task.title;
        taskDate.value = task.date;
        taskCategory.value = task.category;
        customCategoryInput.value = task.customCategory || "";
        customCategoryContainer.hidden = task.category !== "other";
        customCategoryInput.required = task.category === "other";
        startTime.value = task.startTime;
        endTime.value = task.endTime;
        document.getElementById("task-notes").value = task.notes || "";
        formError.textContent = "";
        addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar alterações';
        addTaskForm.scrollIntoView({ behavior: "smooth", block: "center" });
    }
});

// ==============================
// Authentication Session
// ==============================

// Get authentication UI elements

const authButton = document.getElementById("auth-button");
const userPanel = document.getElementById("user-panel");
const userName = document.getElementById("user-name");
const logoutButton = document.getElementById("logout-button");

// Update authentication UI

function updateAuthUI(session) {

    if (session) {
        authButton.classList.add("d-none");
        userPanel.classList.remove("d-none");

        const fullName = session.user.user_metadata?.full_name;

        if (userName) {
            userName.textContent = `Utilizador: ${fullName || session.user.email}`;
            userName.classList.remove("d-none");
        }

        // Load saved avatar and task data
        loadAvatar(session.user.id);
        loadTasksForSession(session);

    } else {
        authButton.classList.remove("d-none");
        userPanel.classList.add("d-none");

        if (userName) {
            userName.classList.add("d-none");
            userName.textContent = "";
        }
        weeklyTasksCache = [];
        displayWeeklyTasks();
    }
}

// Logout user

async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Error logging out:", error.message);
        return;
    }

    console.log("User logged out successfully!");
}

// Logout button event listener

logoutButton.addEventListener("click", logoutUser);

// Get avatar UI elements

const userAvatar = document.getElementById("user-avatar");
const avatarOptions = document.querySelectorAll(".avatar-option");

// Update user avatar

function updateAvatar(iconName) {
    userAvatar.className = `fa-solid ${iconName}`;
}

// Save user avatar to profile

async function saveAvatar(iconName) {
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        console.error("No authenticated user found.");
        return;
    }

    const { error } = await supabaseClient
        .from("profiles")
        .update({ avatar_icon: iconName })
        .eq("id", user.id);

    if (error) {
        console.error("Error saving avatar:", error.message);
        return;
    }

    console.log("Avatar saved successfully!");
}

// Load user avatar from profile

async function loadAvatar(userId) {
    const { data, error } = await supabaseClient
        .from("profiles")
        .select("avatar_icon")
        .eq("id", userId)
        .single();

    if (error) {
        console.error("Error loading avatar:", error.message);
        return;
    }

    if (data?.avatar_icon) {
        updateAvatar(data.avatar_icon);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");

            if (option.dataset.avatarIcon === data.avatar_icon) {
                option.classList.add("selected");
            }
        });
    }
}

// Handle avatar selection

avatarOptions.forEach(function(button) {
    button.addEventListener("click", async function() {
        const iconName = button.dataset.avatarIcon;

        // Update the sidebar avatar

        updateAvatar(iconName);

        // Save avatar to Supabase

        await saveAvatar(iconName);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        // Close avatar modal

        const avatarModal = document.getElementById("avatar-modal");
        const modalInstance = bootstrap.Modal.getInstance(avatarModal);

        modalInstance.hide();
    });
});

// Listen for authentication state changes

supabaseClient.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session);
});

// Clear login fields when auth modal closes

const authModalElement = document.getElementById("auth-modal");

authModalElement.addEventListener("hidden.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// Clear login fields when auth modal opens

authModalElement.addEventListener("show.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// ==============================
// Authentication Modal
// ==============================

// Get authentication modal elements
const authModalTitle = document.getElementById("auth-modal-title");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchButton = document.getElementById("auth-switch-button");
const authFeedback = document.getElementById("auth-feedback");

// Get login form fields

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

// Handle login form submission

loginForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    // Authenticate user with Supabase

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    // Handle login errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Close login modal after successful authentication
    const authModal = document.getElementById("auth-modal");
    const modalInstance = bootstrap.Modal.getOrCreateInstance(authModal);

    modalInstance.hide();

    // Display login success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Sessão iniciada com sucesso!";

});

// Get registration form fields

const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");

// Switch between login and registration modes

function switchAuthMode() {

    const isLoginMode = !loginForm.classList.contains("d-none");

    loginForm.classList.toggle("d-none");
    registerForm.classList.toggle("d-none");

    if (isLoginMode) {
        authModalTitle.textContent = "Criar conta";
        authSwitchText.textContent = "Já tens conta?";
        authSwitchButton.textContent = "Iniciar sessão";
    } else {
        authModalTitle.textContent = "Iniciar sessão";
        authSwitchText.textContent = "Ainda não tens conta?";
        authSwitchButton.textContent = "Registar";
    }

    authFeedback.textContent = "";
    authFeedback.className = "";
}

// Handle registration form submission

registerForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const fullName = registerName.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    // Register user with Supabase

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                full_name: fullName
            }
        }
    });

    // Handle registration errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Display registration success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Registo efetuado! Verifica o teu email para confirmares a conta.";

    // Reset registration form

    registerForm.reset();

});

// Add event listener to authentication switch button

authSwitchButton.addEventListener("click", switchAuthMode);

// Initialize session and task loading
(async function initializeTaskFlow() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    updateAuthUI(session);
    if (session) await loadTasksForSession(session);
    else displayWeeklyTasks();
})();


// Weekly navigation elements// Supabase project configuration

const supabaseUrl = "https://qnlltdzpqympgplvykua.supabase.co";
const supabaseKey = "sb_publishable_y-pEHJwB7Zl-cqXaW6KhNg_pPAspcxK";

// Initialize Supabase client

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// Test initialization

console.log("TaskFlow carregado");
// console.log("Supabase client:", supabaseClient);

// Weekly navigation elements

const previousWeekButton = document.getElementById("previous-week");
const weekLabel = document.getElementById("week-label");
const nextWeekButton = document.getElementById("next-week");

// Reference date for weekly navigation

let currentDate = new Date();

// Get the dates of the selected week

function getWeekDates(){

    // Calculate the number of days since Monday

    const daysSinceMonday = (currentDate.getDay() + 6) % 7;

    // Calculate the current week's Monday

    const monday = new Date(currentDate);

    monday.setDate(currentDate.getDate() - daysSinceMonday);

    // Calculate the current week's Sunday

    const sunday = new Date(monday);

    sunday.setDate(monday.getDate() + 6);

    return{
        monday: monday,
        sunday: sunday
    };
}

// Get all seven dates of the selected week

function getWeekDays(){

    const weekDates = getWeekDates();
    const days = [];

    for (let i = 0; i < 7; i++){
        const day = new Date(weekDates.monday);
        day.setDate(day.getDate() + i);
        days.push(day);
    }

    return days;
}

// console.log(getWeekDays());

// Navigate to the next week

function goToNextWeek(){
    currentDate.setDate(currentDate.getDate() + 7);

    updateWeek();
}

// Listen for clicks on the next week button

nextWeekButton.addEventListener("click", goToNextWeek);

// Navigate to the previous week

function goToPreviousWeek() {
    currentDate.setDate(currentDate.getDate() - 7);
    
    updateWeek();
}

// Listen for clicks on the previous week button

previousWeekButton.addEventListener("click", goToPreviousWeek);

// Update the displayed week

function updateWeek(){
    updateWeekHeader();
    updateDayDates();
    displayWeeklyTasks();
}

// Update the week header

function updateWeekHeader(){

    const weekDates = getWeekDates();

    // Format Monday's date

    const formattedMonday = weekDates.monday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedMonday);

    // Format Sunday's date

    const formattedSunday = weekDates.sunday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedSunday);

    // Display the current week

    weekLabel.textContent = `${formattedMonday} - ${formattedSunday} ${weekDates.sunday.getFullYear()}`;
}

// Update the week day dates

function updateDayDates(){

    const weekDays = getWeekDays();
    const dayDateElements = document.querySelectorAll(".day-date");

    // Loop through the week days
    
    for (let i = 0; i < 7; i++){

        // Format the date

        const formattedDate = weekDays[i].toLocaleDateString("pt-PT",{
            day: "numeric",
            month: "short"
        });

        // Display the date in the HTML

        dayDateElements[i].textContent = formattedDate;

    }
}


// ==============================
// Weekly Planner DOM Elements
// ==============================

// Get weekly statistics elements

const totalTasksElement = document.getElementById("total-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const pendingTasksElement = document.getElementById("pending-tasks");
const progressPercentageElement = document.getElementById("progress-percentage");

// ==============================
// Task Data and Editing State
// ==============================

let weeklyTasksCache = [];
let editingTaskId = null;
let isLoadingTasks = false;

// ==============================
// Weekly Statistics
// ==============================

// Update weekly task statistics

function updateWeeklyStatistics() {

    // Get all task items from the weekly planner

    const taskItems = document.querySelectorAll(
        "#monday-tasks .task-item, " +
        "#tuesday-tasks .task-item, " +
        "#wednesday-tasks .task-item, " +
        "#thursday-tasks .task-item, " +
        "#friday-tasks .task-item, " +
        "#saturday-tasks .task-item, " +
        "#sunday-tasks .task-item"
    );

    // Calculate total tasks

    const totalTasks = taskItems.length;

    // Calculate completed tasks

    const completedTasks = Array.from(taskItems).filter(taskItem =>
        taskItem.dataset.completed === "true"
    ).length;

    // Calculate pending tasks

    const pendingTasks = totalTasks - completedTasks;

    // Calculate weekly progress

    const progress = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    // Update total tasks

    totalTasksElement.textContent = totalTasks;

    // Update completed tasks

    completedTasksElement.textContent = completedTasks;

    // Update pending tasks

    pendingTasksElement.textContent = pendingTasks;

    // Update progress percentage

    progressPercentageElement.textContent = `${progress}%`;

}

// Get task template
const taskTemplate = document.getElementById("task-template");

// Get weekly task lists
const mondayTasks = document.getElementById("monday-tasks");
const tuesdayTasks = document.getElementById("tuesday-tasks");
const wednesdayTasks = document.getElementById("wednesday-tasks");
const thursdayTasks = document.getElementById("thursday-tasks");
const fridayTasks = document.getElementById("friday-tasks");
const saturdayTasks = document.getElementById("saturday-tasks");
const sundayTasks = document.getElementById("sunday-tasks");

// Initialize the weekly header and day labels

updateWeek();

// ==============================
// Weekly Task List Selection
// ==============================

// Get task list for a specific date

function getTaskListByDate(taskDate) {

    // Get the dates of the current week

    const weekDays = getWeekDays();

    // Get weekly task lists

    const taskLists = [
        mondayTasks,
        tuesdayTasks,
        wednesdayTasks,
        thursdayTasks,
        fridayTasks,
        saturdayTasks,
        sundayTasks
    ];

    // Loop through the weekly dates

    for (let i = 0; i < weekDays.length; i++) {

        // Format the date using local date values

        const year = weekDays[i].getFullYear();
        const month = String(weekDays[i].getMonth() + 1).padStart(2, "0");
        const day = String(weekDays[i].getDate()).padStart(2, "0");

        const formattedDate = `${year}-${month}-${day}`;

        // Match the task date with the weekly date

        if (formattedDate === taskDate) {

            // Return the corresponding task list

            return taskLists[i];

        }

    }

    // Return null if the date is outside the current week

    return null;

}

// ==============================
// Task Category Data
// ==============================

// Get category information

function getCategoryData(category) {

    // Define category information
    const categories = {

        work: {
            name: "Trabalho",
            icon: "fa-briefcase",
            className: "category-work"
        },

        study: {
            name: "Estudo",
            icon: "fa-graduation-cap",
            className: "category-study"
        },

        personal: {
            name: "Pessoal",
            icon: "fa-user",
            className: "category-personal"
        },

        health: {
            name: "Saúde",
            icon: "fa-heart-pulse",
            className: "category-health"
        },

        home: {
            name: "Casa",
            icon: "fa-house",
            className: "category-home"
        },

        finance: {
            name: "Finanças",
            icon: "fa-wallet",
            className: "category-finance"
        },

        leisure: {
            name: "Lazer",
            icon: "fa-gamepad",
            className: "category-leisure"
        },

        other: {
            name: "Outra",
            icon: "fa-tag",
            className: "category-other"
        }

    };

    // Return the requested category information
    return categories[category] || categories.other;

}

// ==============================
// Task Rendering
// ==============================

// Create a task HTML element

function renderTask(task) {

    // Clone the task template

    const taskElement = taskTemplate.content.cloneNode(true);

    // Get the task item

    const taskItem = taskElement.querySelector(".task-item");

    // Store task start time in the HTML element

    taskItem.dataset.startTime = task.startTime;
    taskItem.dataset.taskId = String(task.id ?? "");

    // Get task UI elements

    const taskDescription = taskElement.querySelector(".task-description");
    const taskNotes = taskElement.querySelector(".task-notes");
    const taskCheckbox = taskElement.querySelector(".task-checkbox");
    const taskCategory = taskElement.querySelector(".task-category");
    const taskCategoryIcon = taskElement.querySelector(".task-category-icon");
    const taskCategoryName = taskElement.querySelector(".task-category-name");
    const taskTime = taskElement.querySelector(".task-time-value");

    // Set task description

    taskDescription.textContent = task.title;

    // Set task notes

    taskNotes.textContent = task.notes || "";
    taskNotes.hidden = !task.notes;

    // Set task completion status

    taskCheckbox.checked = task.completed;
    taskItem.classList.toggle("completed", task.completed);
    taskItem.dataset.completed = String(task.completed);

    // Handle task completion

    taskCheckbox.addEventListener("change", async () => {

        // Update task completion status

        task.completed = taskCheckbox.checked;

        // Update task HTML element

        taskItem.dataset.completed = String(task.completed);
        taskItem.classList.toggle("completed", task.completed);

        // Persist completion state when the task is stored in Supabase

        if (task.id) {
            const { error } = await supabaseClient
                .from("tasks")
                .update({ completed: task.completed })
                .eq("id", task.id);

            if (error) {
                taskCheckbox.checked = !task.completed;
                task.completed = !task.completed;
                taskItem.dataset.completed = String(task.completed);
                taskItem.classList.toggle("completed", task.completed);
                console.error("Failed to update task completion:", error.message);
                return;
            }
        }

        // Refresh task visibility and statistics

        filterWeeklyTasks();
        updateWeeklyStatistics();

    });

    // Set task date

    taskItem.dataset.date = task.date;

    // Set task time

    taskTime.textContent = `${task.startTime} - ${task.endTime}`;

    // Set task category

    const categoryData = getCategoryData(task.category);

    // Set category icon

    taskCategoryIcon.className = `fa-solid ${categoryData.icon} task-category-icon`;

    // Set category name

    taskCategoryName.textContent = task.category === "other"
        ? task.customCategory
        : categoryData.name;

    // Set category color

    taskCategory.classList.add(categoryData.className);

    // Return the task element

    return taskElement;

}

// ==============================
// Supabase Task Data Helpers
// ==============================

// Convert a database row into the application's task object
function mapDatabaseTask(row) {
    return {
        id: row.id,
        title: row.title,
        date: row.task_date,
        startTime: row.start_time,
        endTime: row.end_time,
        category: row.category || "other",
        customCategory: row.custom_category || "",
        notes: row.description || "",
        completed: Boolean(row.completed)
    };
}

// Retrieve all tasks belonging to the signed-in user
async function fetchUserTasks() {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("id, user_id, title, description, task_date, start_time, end_time, completed, category, custom_category")
        .eq("user_id", user.id)
        .order("task_date", { ascending: true })
        .order("start_time", { ascending: true });

    if (error) {
        console.error("Failed to load tasks:", error.message);
        return [];
    }
    return (data || []).map(mapDatabaseTask);
}

// ==============================
// Weekly Task Counters
// ==============================

// Update the task count for each day of the week

function updateDailyTaskCounters() {

    const dayTaskLists = [
        "monday-tasks",
        "tuesday-tasks",
        "wednesday-tasks",
        "thursday-tasks",
        "friday-tasks",
        "saturday-tasks",
        "sunday-tasks"
    ];

    dayTaskLists.forEach(listId => {

        const taskList = document.getElementById(listId);

        if (!taskList) return;

        const dayCard = taskList.closest(".day-card");
        const counter = dayCard?.querySelector(".day-task-count");

        if (!counter) return;

        // Count all tasks, including filtered or completed tasks

        const taskCount = taskList.querySelectorAll(".task-item").length;

        // Update the visible counter text

        counter.textContent = taskCount === 1
            ? "1 tarefa"
            : `${taskCount} tarefas`;

        // Update the accessibility label

        counter.setAttribute(
            "aria-label",
            `${taskCount} ${taskCount === 1 ? "tarefa" : "tarefas"} neste dia`
        );

    });

}

// Render the tasks for the selected week from the cache

function displayWeeklyTasks() {
    const lists = [mondayTasks, tuesdayTasks, wednesdayTasks, thursdayTasks, fridayTasks, saturdayTasks, sundayTasks];
    lists.forEach(list => { if (list) list.replaceChildren(); });

    const weekDays = getWeekDays();
    const dates = weekDays.map(day => {
        const y = day.getFullYear();
        const m = String(day.getMonth() + 1).padStart(2, "0");
        const d = String(day.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    });

    weeklyTasksCache
        .filter(task => dates.includes(task.date))
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
        .forEach(task => addTaskToWeeklyPlanner(task, false));

    filterWeeklyTasks();
    updateDailyTaskCounters();
    updateWeeklyStatistics();
}

// Load task data after authentication changes
async function loadTasksForSession(session) {
    if (isLoadingTasks) return;
    isLoadingTasks = true;
    try {
        weeklyTasksCache = session ? await fetchUserTasks() : [];
        displayWeeklyTasks();
    } finally {
        isLoadingTasks = false;
    }
}

// Persist a new task and return its database record
async function saveNewTask(task) {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("É necessário iniciar sessão para guardar tarefas.");

    const payload = {
        user_id: user.id, title: task.title, description: task.notes || null,
        task_date: task.date, start_time: task.startTime, end_time: task.endTime,
        completed: Boolean(task.completed), category: task.category,
        custom_category: task.customCategory || null
    };
    const { data, error } = await supabaseClient.from("tasks").insert(payload).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Update an existing task record
async function saveTaskUpdate(task) {
    const payload = {
        title: task.title, description: task.notes || null, task_date: task.date,
        start_time: task.startTime, end_time: task.endTime, category: task.category,
        custom_category: task.customCategory || null, completed: Boolean(task.completed)
    };
    const { data, error } = await supabaseClient.from("tasks")
        .update(payload).eq("id", task.id).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Delete a task from Supabase
async function deleteStoredTask(taskId) {
    const { error } = await supabaseClient.from("tasks").delete().eq("id", taskId);
    if (error) throw error;
}

// ==============================
// Weekly Task Insertion
// ==============================

// Insert task into the weekly planner

function addTaskToWeeklyPlanner(task, refresh = true) {

    // Get the task list for the task date

    const taskList = getTaskListByDate(task.date);

    // Check if the task date belongs to the current week

    if (!taskList) {
        return false;
    }

    // Create the task HTML element

    const taskElement = renderTask(task);

    // Get the task item from the document fragment

    const newTaskItem = taskElement.querySelector(".task-item");

    // Get existing task items

    const existingTasks = taskList.querySelectorAll(".task-item");

    // Find the correct insertion position

    const nextTask = Array.from(existingTasks).find(existingTask => 
        existingTask.dataset.startTime > task.startTime
    );

    // Insert task in chronological order

    taskList.insertBefore(taskElement, nextTask || null);

    // Apply active task filter

    filterWeeklyTasks();

    // Update daily task counters

    updateDailyTaskCounters();

    // Update weekly statistics when requested

    if (refresh) updateWeeklyStatistics();

    // Confirm task insertion

    return true;

}

// ==============================
// Task Filtering
// ==============================

// Get task filter buttons

const taskFilterButtons = document.querySelectorAll(".task-filter");

// Store the active task filter

let currentTaskFilter = "all";

// Filter tasks in the weekly planner

function filterWeeklyTasks() {

    // Get all task items

    const taskItems = document.querySelectorAll(".task-item");

    // Loop through task items

    taskItems.forEach(taskItem => {

        // Get task completion status

        const isCompleted = taskItem.dataset.completed === "true";

        // Determine task visibility

        const isVisible = currentTaskFilter === "all"
            || (currentTaskFilter === "pending" && !isCompleted)
            || (currentTaskFilter === "completed" && isCompleted);

        // Update task visibility

        taskItem.hidden = !isVisible;

    });

}

// Handle task filter button clicks

taskFilterButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Update active filter

        currentTaskFilter = button.dataset.filter;

        // Update button states

        taskFilterButtons.forEach(filterButton => {

            const isActive = filterButton === button;

            filterButton.classList.toggle("active", isActive);
            filterButton.setAttribute("aria-pressed", String(isActive));

        });

        // Apply task filter

        filterWeeklyTasks();

    });

});

// ==============================
// Custom Task Category
// ==============================

// Get custom category UI elements

const taskCategory = document.getElementById("task-category");
const customCategoryContainer = document.getElementById("custom-category-container");
const customCategoryInput = document.getElementById("custom-category");
const addTaskForm = document.getElementById("add-task-form");

// Reset task form on page load

addTaskForm.reset();
customCategoryContainer.hidden = true;
customCategoryInput.required = false;

// Handle custom category visibility

taskCategory.addEventListener("change", () => {

    const isCustomCategory = taskCategory.value === "other";

    customCategoryContainer.hidden = !isCustomCategory;
    customCategoryInput.required = isCustomCategory;

    if (!isCustomCategory) {
        customCategoryInput.value = "";
    }

});

// Get task form validation elements

const taskTitle = document.getElementById("task-title");
const taskDate = document.getElementById("task-date");
const startTime = document.getElementById("start-time");
const endTime = document.getElementById("end-time");
const formError = document.getElementById("form-error");

// ==============================
// Task Form Validation
// ==============================

// Validate task time

function validateTaskTime() {

    if (endTime.value <= startTime.value) {

        formError.textContent = "A hora de fim deve ser posterior à hora de início.";

        return false;

    }

    formError.textContent = "";

    return true;

}

// ==============================
// Task Creation
// ==============================

// Create task object from form data

function createTask() {

    // Collect task form data
    const task = {

        title: taskTitle.value.trim(),
        date: taskDate.value,
        startTime: startTime.value,
        endTime: endTime.value,
        category: taskCategory.value,
        customCategory: customCategoryInput.value.trim(),
        notes: document.getElementById("task-notes").value.trim(),
        completed: false

    };

    // Return task object
    return task;

}

// ==============================
// Task Form Submission
// ==============================

// Handle task form submission

addTaskForm.addEventListener("submit", async (event) => {

    // Prevent the default form submission behavior

    event.preventDefault();

    console.log("Form submission detected");

        // Validate task description

    if (taskTitle.value.trim() === "") {

        // Display validation error message

        formError.textContent = "Por favor, introduza a descrição da tarefa.";

        // Stop form submission

        return;

    }

    // Validate task time

    if (!validateTaskTime()) {
        return;
    }

    // Create task object

    const task = createTask();

    // Save the task to Supabase, then refresh the weekly planner

    try {
        if (editingTaskId !== null) {
            task.id = editingTaskId;
            task.completed = weeklyTasksCache.find(item => String(item.id) === String(editingTaskId))?.completed || false;
            const savedTask = await saveTaskUpdate(task);
            weeklyTasksCache = weeklyTasksCache.map(item => String(item.id) === String(savedTask.id) ? savedTask : item);
            editingTaskId = null;
        } else {
            const savedTask = await saveNewTask(task);
            weeklyTasksCache.push(savedTask);
        }
        displayWeeklyTasks();
    } catch (error) {
        formError.textContent = error.message || "Não foi possível guardar a tarefa.";
        console.error("Task save error:", error);
        return;
    }

    // Reset task form and restore the default submit button label

    addTaskForm.reset();
    addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-plus"></i> Adicionar tarefa';
    editingTaskId = null;

    // Hide custom category field

    customCategoryContainer.hidden = true;
    customCategoryInput.required = false;

    // Clear validation error

    formError.textContent = "";

});

// ==============================
// Task Edit and Delete Actions
// ==============================

// Handle task action buttons through delegation
document.addEventListener("click", async (event) => {
    const taskItem = event.target.closest(".task-item");
    if (!taskItem) return;
    const taskId = taskItem.dataset.taskId;
    if (!taskId) return;

    if (event.target.closest(".task-delete-button")) {
        if (!confirm("Queres eliminar esta tarefa?")) return;
        try {
            await deleteStoredTask(taskId);
            weeklyTasksCache = weeklyTasksCache.filter(task => String(task.id) !== String(taskId));
            displayWeeklyTasks();
        } catch (error) {
            console.error("Task deletion error:", error.message);
            alert("Não foi possível eliminar a tarefa.");
        }
    }

    if (event.target.closest(".task-edit-button")) {
        const task = weeklyTasksCache.find(item => String(item.id) === String(taskId));
        if (!task) return;
        editingTaskId = task.id;
        taskTitle.value = task.title;
        taskDate.value = task.date;
        taskCategory.value = task.category;
        customCategoryInput.value = task.customCategory || "";
        customCategoryContainer.hidden = task.category !== "other";
        customCategoryInput.required = task.category === "other";
        startTime.value = task.startTime;
        endTime.value = task.endTime;
        document.getElementById("task-notes").value = task.notes || "";
        formError.textContent = "";
        addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar alterações';
        addTaskForm.scrollIntoView({ behavior: "smooth", block: "center" });
    }
});

// ==============================
// Authentication Session
// ==============================

// Get authentication UI elements

const authButton = document.getElementById("auth-button");
const userPanel = document.getElementById("user-panel");
const userName = document.getElementById("user-name");
const logoutButton = document.getElementById("logout-button");

// Update authentication UI

function updateAuthUI(session) {

    if (session) {
        authButton.classList.add("d-none");
        userPanel.classList.remove("d-none");

        const fullName = session.user.user_metadata?.full_name;

        if (userName) {
            userName.textContent = `Utilizador: ${fullName || session.user.email}`;
            userName.classList.remove("d-none");
        }

        // Load saved avatar and task data
        loadAvatar(session.user.id);
        loadTasksForSession(session);

    } else {
        authButton.classList.remove("d-none");
        userPanel.classList.add("d-none");

        if (userName) {
            userName.classList.add("d-none");
            userName.textContent = "";
        }
        weeklyTasksCache = [];
        displayWeeklyTasks();
    }
}

// Logout user

async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Error logging out:", error.message);
        return;
    }

    console.log("User logged out successfully!");
}

// Logout button event listener

logoutButton.addEventListener("click", logoutUser);

// Get avatar UI elements

const userAvatar = document.getElementById("user-avatar");
const avatarOptions = document.querySelectorAll(".avatar-option");

// Update user avatar

function updateAvatar(iconName) {
    userAvatar.className = `fa-solid ${iconName}`;
}

// Save user avatar to profile

async function saveAvatar(iconName) {
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        console.error("No authenticated user found.");
        return;
    }

    const { error } = await supabaseClient
        .from("profiles")
        .update({ avatar_icon: iconName })
        .eq("id", user.id);

    if (error) {
        console.error("Error saving avatar:", error.message);
        return;
    }

    console.log("Avatar saved successfully!");
}

// Load user avatar from profile

async function loadAvatar(userId) {
    const { data, error } = await supabaseClient
        .from("profiles")
        .select("avatar_icon")
        .eq("id", userId)
        .single();

    if (error) {
        console.error("Error loading avatar:", error.message);
        return;
    }

    if (data?.avatar_icon) {
        updateAvatar(data.avatar_icon);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");

            if (option.dataset.avatarIcon === data.avatar_icon) {
                option.classList.add("selected");
            }
        });
    }
}

// Handle avatar selection

avatarOptions.forEach(function(button) {
    button.addEventListener("click", async function() {
        const iconName = button.dataset.avatarIcon;

        // Update the sidebar avatar

        updateAvatar(iconName);

        // Save avatar to Supabase

        await saveAvatar(iconName);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        // Close avatar modal

        const avatarModal = document.getElementById("avatar-modal");
        const modalInstance = bootstrap.Modal.getInstance(avatarModal);

        modalInstance.hide();
    });
});

// Listen for authentication state changes

supabaseClient.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session);
});

// Clear login fields when auth modal closes

const authModalElement = document.getElementById("auth-modal");

authModalElement.addEventListener("hidden.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// Clear login fields when auth modal opens

authModalElement.addEventListener("show.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// ==============================
// Authentication Modal
// ==============================

// Get authentication modal elements
const authModalTitle = document.getElementById("auth-modal-title");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchButton = document.getElementById("auth-switch-button");
const authFeedback = document.getElementById("auth-feedback");

// Get login form fields

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

// Handle login form submission

loginForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    // Authenticate user with Supabase

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    // Handle login errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Close login modal after successful authentication
    const authModal = document.getElementById("auth-modal");
    const modalInstance = bootstrap.Modal.getOrCreateInstance(authModal);

    modalInstance.hide();

    // Display login success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Sessão iniciada com sucesso!";

});

// Get registration form fields

const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");

// Switch between login and registration modes

function switchAuthMode() {

    const isLoginMode = !loginForm.classList.contains("d-none");

    loginForm.classList.toggle("d-none");
    registerForm.classList.toggle("d-none");

    if (isLoginMode) {
        authModalTitle.textContent = "Criar conta";
        authSwitchText.textContent = "Já tens conta?";
        authSwitchButton.textContent = "Iniciar sessão";
    } else {
        authModalTitle.textContent = "Iniciar sessão";
        authSwitchText.textContent = "Ainda não tens conta?";
        authSwitchButton.textContent = "Registar";
    }

    authFeedback.textContent = "";
    authFeedback.className = "";
}

// Handle registration form submission

registerForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const fullName = registerName.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    // Register user with Supabase

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                full_name: fullName
            }
        }
    });

    // Handle registration errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Display registration success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Registo efetuado! Verifica o teu email para confirmares a conta.";

    // Reset registration form

    registerForm.reset();

});

// Add event listener to authentication switch button

authSwitchButton.addEventListener("click", switchAuthMode);

// Initialize session and task loading
(async function initializeTaskFlow() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    updateAuthUI(session);
    if (session) await loadTasksForSession(session);
    else displayWeeklyTasks();
})();


const previousWeekButton = document.getElementById("previous-week");
const weekLabel = document.getElementById("week-label");
const nextWeekButton = document.getElementById("next-week");

// Reference date for weekly navigation

let currentDate = new Date();

// Get the dates of the selected week

function getWeekDates(){

    // Calculate the number of days since Monday

    const daysSinceMonday = (currentDate.getDay() + 6) % 7;

    // Calculate the current week's Monday

    const monday = new Date(currentDate);

    monday.setDate(currentDate.getDate() - daysSinceMonday);

    // Calculate the current week's Sunday

    const sunday = new Date(monday);

    sunday.setDate(monday.getDate() + 6);

    return{
        monday: monday,
        sunday: sunday
    };
}

// Get all seven dates of the selected week

function getWeekDays(){

    const weekDates = getWeekDates();
    const days = [];

    for (let i = 0; i < 7; i++){
        const day = new Date(weekDates.monday);
        day.setDate(day.getDate() + i);
        days.push(day);
    }

    return days;
}

// console.log(getWeekDays());

// Navigate to the next week

function goToNextWeek(){
    currentDate.setDate(currentDate.getDate() + 7);

    updateWeek();
}

// Listen for clicks on the next week button

nextWeekButton.addEventListener("click", goToNextWeek);

// Navigate to the previous week

function goToPreviousWeek() {
    currentDate.setDate(currentDate.getDate() - 7);
    
    updateWeek();
}

// Listen for clicks on the previous week button

previousWeekButton.addEventListener("click", goToPreviousWeek);

// Update the displayed week

function updateWeek(){
    updateWeekHeader();
    updateDayDates();
    displayWeeklyTasks();
}

// Update the week header

function updateWeekHeader(){

    const weekDates = getWeekDates();

    // Format Monday's date

    const formattedMonday = weekDates.monday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedMonday);

    // Format Sunday's date

    const formattedSunday = weekDates.sunday.toLocaleDateString("pt-PT", {
        day:"numeric",
        month:"short"
    });

    // console.log(formattedSunday);

    // Display the current week

    weekLabel.textContent = `${formattedMonday} - ${formattedSunday} ${weekDates.sunday.getFullYear()}`;
}

// Update the week day dates

function updateDayDates(){

    const weekDays = getWeekDays();
    const dayDateElements = document.querySelectorAll(".day-date");

    // Loop through the week days
    
    for (let i = 0; i < 7; i++){

        // Format the date

        const formattedDate = weekDays[i].toLocaleDateString("pt-PT",{
            day: "numeric",
            month: "short"
        });

        // Display the date in the HTML

        dayDateElements[i].textContent = formattedDate;

    }
}


// ==============================
// Weekly Planner DOM Elements
// ==============================

// Get weekly statistics elements

const totalTasksElement = document.getElementById("total-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const pendingTasksElement = document.getElementById("pending-tasks");
const progressPercentageElement = document.getElementById("progress-percentage");

// ==============================
// Task Data and Editing State
// ==============================

let weeklyTasksCache = [];
let editingTaskId = null;
let isLoadingTasks = false;

// ==============================
// Weekly Statistics
// ==============================

// Update weekly task statistics

function updateWeeklyStatistics() {

    // Get all task items from the weekly planner

    const taskItems = document.querySelectorAll(
        "#monday-tasks .task-item, " +
        "#tuesday-tasks .task-item, " +
        "#wednesday-tasks .task-item, " +
        "#thursday-tasks .task-item, " +
        "#friday-tasks .task-item, " +
        "#saturday-tasks .task-item, " +
        "#sunday-tasks .task-item"
    );

    // Calculate total tasks

    const totalTasks = taskItems.length;

    // Calculate completed tasks

    const completedTasks = Array.from(taskItems).filter(taskItem =>
        taskItem.dataset.completed === "true"
    ).length;

    // Calculate pending tasks

    const pendingTasks = totalTasks - completedTasks;

    // Calculate weekly progress

    const progress = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    // Update total tasks

    totalTasksElement.textContent = totalTasks;

    // Update completed tasks

    completedTasksElement.textContent = completedTasks;

    // Update pending tasks

    pendingTasksElement.textContent = pendingTasks;

    // Update progress percentage

    progressPercentageElement.textContent = `${progress}%`;

}

// Get task template
const taskTemplate = document.getElementById("task-template");

// Get weekly task lists
const mondayTasks = document.getElementById("monday-tasks");
const tuesdayTasks = document.getElementById("tuesday-tasks");
const wednesdayTasks = document.getElementById("wednesday-tasks");
const thursdayTasks = document.getElementById("thursday-tasks");
const fridayTasks = document.getElementById("friday-tasks");
const saturdayTasks = document.getElementById("saturday-tasks");
const sundayTasks = document.getElementById("sunday-tasks");

// Initialize the weekly header and day labels

updateWeek();

// ==============================
// Weekly Task List Selection
// ==============================

// Get task list for a specific date

function getTaskListByDate(taskDate) {

    // Get the dates of the current week

    const weekDays = getWeekDays();

    // Get weekly task lists

    const taskLists = [
        mondayTasks,
        tuesdayTasks,
        wednesdayTasks,
        thursdayTasks,
        fridayTasks,
        saturdayTasks,
        sundayTasks
    ];

    // Loop through the weekly dates

    for (let i = 0; i < weekDays.length; i++) {

        // Format the date using local date values

        const year = weekDays[i].getFullYear();
        const month = String(weekDays[i].getMonth() + 1).padStart(2, "0");
        const day = String(weekDays[i].getDate()).padStart(2, "0");

        const formattedDate = `${year}-${month}-${day}`;

        // Match the task date with the weekly date

        if (formattedDate === taskDate) {

            // Return the corresponding task list

            return taskLists[i];

        }

    }

    // Return null if the date is outside the current week

    return null;

}

// ==============================
// Task Category Data
// ==============================

// Get category information

function getCategoryData(category) {

    // Define category information
    const categories = {

        work: {
            name: "Trabalho",
            icon: "fa-briefcase",
            className: "category-work"
        },

        study: {
            name: "Estudo",
            icon: "fa-graduation-cap",
            className: "category-study"
        },

        personal: {
            name: "Pessoal",
            icon: "fa-user",
            className: "category-personal"
        },

        health: {
            name: "Saúde",
            icon: "fa-heart-pulse",
            className: "category-health"
        },

        home: {
            name: "Casa",
            icon: "fa-house",
            className: "category-home"
        },

        finance: {
            name: "Finanças",
            icon: "fa-wallet",
            className: "category-finance"
        },

        leisure: {
            name: "Lazer",
            icon: "fa-gamepad",
            className: "category-leisure"
        },

        other: {
            name: "Outra",
            icon: "fa-tag",
            className: "category-other"
        }

    };

    // Return the requested category information
    return categories[category] || categories.other;

}

// ==============================
// Task Rendering
// ==============================

// Create a task HTML element

function renderTask(task) {

    // Clone the task template

    const taskElement = taskTemplate.content.cloneNode(true);

    // Get the task item

    const taskItem = taskElement.querySelector(".task-item");

    // Store task start time in the HTML element

    taskItem.dataset.startTime = task.startTime;
    taskItem.dataset.taskId = String(task.id ?? "");

    // Get task UI elements

    const taskDescription = taskElement.querySelector(".task-description");
    const taskNotes = taskElement.querySelector(".task-notes");
    const taskCheckbox = taskElement.querySelector(".task-checkbox");
    const taskCategory = taskElement.querySelector(".task-category");
    const taskCategoryIcon = taskElement.querySelector(".task-category-icon");
    const taskCategoryName = taskElement.querySelector(".task-category-name");
    const taskTime = taskElement.querySelector(".task-time-value");

    // Set task description

    taskDescription.textContent = task.title;

    // Set task notes

    taskNotes.textContent = task.notes || "";
    taskNotes.hidden = !task.notes;

    // Set task completion status

    taskCheckbox.checked = task.completed;
    taskItem.classList.toggle("completed", task.completed);
    taskItem.dataset.completed = String(task.completed);

    // Handle task completion

    taskCheckbox.addEventListener("change", async () => {

        // Update task completion status

        task.completed = taskCheckbox.checked;

        // Update task HTML element

        taskItem.dataset.completed = String(task.completed);
        taskItem.classList.toggle("completed", task.completed);

        // Persist completion state when the task is stored in Supabase

        if (task.id) {
            const { error } = await supabaseClient
                .from("tasks")
                .update({ completed: task.completed })
                .eq("id", task.id);

            if (error) {
                taskCheckbox.checked = !task.completed;
                task.completed = !task.completed;
                taskItem.dataset.completed = String(task.completed);
                taskItem.classList.toggle("completed", task.completed);
                console.error("Failed to update task completion:", error.message);
                return;
            }
        }

        // Refresh task visibility and statistics

        filterWeeklyTasks();
        updateWeeklyStatistics();

    });

    // Set task date

    taskItem.dataset.date = task.date;

    // Set task time

    taskTime.textContent = `${task.startTime} - ${task.endTime}`;

    // Set task category

    const categoryData = getCategoryData(task.category);

    // Set category icon

    taskCategoryIcon.className = `fa-solid ${categoryData.icon} task-category-icon`;

    // Set category name

    taskCategoryName.textContent = task.category === "other"
        ? task.customCategory
        : categoryData.name;

    // Set category color

    taskCategory.classList.add(categoryData.className);

    // Return the task element

    return taskElement;

}

// ==============================
// Supabase Task Data Helpers
// ==============================

// Convert a database row into the application's task object
function mapDatabaseTask(row) {
    return {
        id: row.id,
        title: row.title,
        date: row.task_date,
        startTime: row.start_time,
        endTime: row.end_time,
        category: row.category || "other",
        customCategory: row.custom_category || "",
        notes: row.description || "",
        completed: Boolean(row.completed)
    };
}

// Retrieve all tasks belonging to the signed-in user
async function fetchUserTasks() {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) return [];

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("id, user_id, title, description, task_date, start_time, end_time, completed, category, custom_category")
        .eq("user_id", user.id)
        .order("task_date", { ascending: true })
        .order("start_time", { ascending: true });

    if (error) {
        console.error("Failed to load tasks:", error.message);
        return [];
    }
    return (data || []).map(mapDatabaseTask);
}

// ==============================
// Weekly Task Counters
// ==============================

// Update the task count for each day of the week

function updateDailyTaskCounters() {

    const dayTaskLists = [
        "monday-tasks",
        "tuesday-tasks",
        "wednesday-tasks",
        "thursday-tasks",
        "friday-tasks",
        "saturday-tasks",
        "sunday-tasks"
    ];

    dayTaskLists.forEach(listId => {

        const taskList = document.getElementById(listId);

        if (!taskList) return;

        const dayCard = taskList.closest(".day-card");
        const counter = dayCard?.querySelector(".day-task-count");

        if (!counter) return;

        // Count all tasks, including filtered or completed tasks

        const taskCount = taskList.querySelectorAll(".task-item").length;

        // Update the visible counter text

        counter.textContent = taskCount === 1
            ? "1 tarefa"
            : `${taskCount} tarefas`;

        // Update the accessibility label

        counter.setAttribute(
            "aria-label",
            `${taskCount} ${taskCount === 1 ? "tarefa" : "tarefas"} neste dia`
        );

    });

}

// Render the tasks for the selected week from the cache

function displayWeeklyTasks() {
    const lists = [mondayTasks, tuesdayTasks, wednesdayTasks, thursdayTasks, fridayTasks, saturdayTasks, sundayTasks];
    lists.forEach(list => { if (list) list.replaceChildren(); });

    const weekDays = getWeekDays();
    const dates = weekDays.map(day => {
        const y = day.getFullYear();
        const m = String(day.getMonth() + 1).padStart(2, "0");
        const d = String(day.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    });

    weeklyTasksCache
        .filter(task => dates.includes(task.date))
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
        .forEach(task => addTaskToWeeklyPlanner(task, false));

    filterWeeklyTasks();
    updateDailyTaskCounters();
    updateWeeklyStatistics();
}

// Load task data after authentication changes
async function loadTasksForSession(session) {
    if (isLoadingTasks) return;
    isLoadingTasks = true;
    try {
        weeklyTasksCache = session ? await fetchUserTasks() : [];
        displayWeeklyTasks();
    } finally {
        isLoadingTasks = false;
    }
}

// Persist a new task and return its database record
async function saveNewTask(task) {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("É necessário iniciar sessão para guardar tarefas.");

    const payload = {
        user_id: user.id, title: task.title, description: task.notes || null,
        task_date: task.date, start_time: task.startTime, end_time: task.endTime,
        completed: Boolean(task.completed), category: task.category,
        custom_category: task.customCategory || null
    };
    const { data, error } = await supabaseClient.from("tasks").insert(payload).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Update an existing task record
async function saveTaskUpdate(task) {
    const payload = {
        title: task.title, description: task.notes || null, task_date: task.date,
        start_time: task.startTime, end_time: task.endTime, category: task.category,
        custom_category: task.customCategory || null, completed: Boolean(task.completed)
    };
    const { data, error } = await supabaseClient.from("tasks")
        .update(payload).eq("id", task.id).select().single();
    if (error) throw error;
    return mapDatabaseTask(data);
}

// Delete a task from Supabase
async function deleteStoredTask(taskId) {
    const { error } = await supabaseClient.from("tasks").delete().eq("id", taskId);
    if (error) throw error;
}

// ==============================
// Weekly Task Insertion
// ==============================

// Insert task into the weekly planner

function addTaskToWeeklyPlanner(task, refresh = true) {

    // Get the task list for the task date

    const taskList = getTaskListByDate(task.date);

    // Check if the task date belongs to the current week

    if (!taskList) {
        return false;
    }

    // Create the task HTML element

    const taskElement = renderTask(task);

    // Get the task item from the document fragment

    const newTaskItem = taskElement.querySelector(".task-item");

    // Get existing task items

    const existingTasks = taskList.querySelectorAll(".task-item");

    // Find the correct insertion position

    const nextTask = Array.from(existingTasks).find(existingTask => 
        existingTask.dataset.startTime > task.startTime
    );

    // Insert task in chronological order

    taskList.insertBefore(taskElement, nextTask || null);

    // Apply active task filter

    filterWeeklyTasks();

    // Update daily task counters

    updateDailyTaskCounters();

    // Update weekly statistics when requested

    if (refresh) updateWeeklyStatistics();

    // Confirm task insertion

    return true;

}

// ==============================
// Task Filtering
// ==============================

// Get task filter buttons

const taskFilterButtons = document.querySelectorAll(".task-filter");

// Store the active task filter

let currentTaskFilter = "all";

// Filter tasks in the weekly planner

function filterWeeklyTasks() {

    // Get all task items

    const taskItems = document.querySelectorAll(".task-item");

    // Loop through task items

    taskItems.forEach(taskItem => {

        // Get task completion status

        const isCompleted = taskItem.dataset.completed === "true";

        // Determine task visibility

        const isVisible = currentTaskFilter === "all"
            || (currentTaskFilter === "pending" && !isCompleted)
            || (currentTaskFilter === "completed" && isCompleted);

        // Update task visibility

        taskItem.hidden = !isVisible;

    });

}

// Handle task filter button clicks

taskFilterButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Update active filter

        currentTaskFilter = button.dataset.filter;

        // Update button states

        taskFilterButtons.forEach(filterButton => {

            const isActive = filterButton === button;

            filterButton.classList.toggle("active", isActive);
            filterButton.setAttribute("aria-pressed", String(isActive));

        });

        // Apply task filter

        filterWeeklyTasks();

    });

});

// ==============================
// Custom Task Category
// ==============================

// Get custom category UI elements

const taskCategory = document.getElementById("task-category");
const customCategoryContainer = document.getElementById("custom-category-container");
const customCategoryInput = document.getElementById("custom-category");
const addTaskForm = document.getElementById("add-task-form");

// Reset task form on page load

addTaskForm.reset();
customCategoryContainer.hidden = true;
customCategoryInput.required = false;

// Handle custom category visibility

taskCategory.addEventListener("change", () => {

    const isCustomCategory = taskCategory.value === "other";

    customCategoryContainer.hidden = !isCustomCategory;
    customCategoryInput.required = isCustomCategory;

    if (!isCustomCategory) {
        customCategoryInput.value = "";
    }

});

// Get task form validation elements

const taskTitle = document.getElementById("task-title");
const taskDate = document.getElementById("task-date");
const startTime = document.getElementById("start-time");
const endTime = document.getElementById("end-time");
const formError = document.getElementById("form-error");

// ==============================
// Task Form Validation
// ==============================

// Validate task time

function validateTaskTime() {

    if (endTime.value <= startTime.value) {

        formError.textContent = "A hora de fim deve ser posterior à hora de início.";

        return false;

    }

    formError.textContent = "";

    return true;

}

// ==============================
// Task Creation
// ==============================

// Create task object from form data

function createTask() {

    // Collect task form data
    const task = {

        title: taskTitle.value.trim(),
        date: taskDate.value,
        startTime: startTime.value,
        endTime: endTime.value,
        category: taskCategory.value,
        customCategory: customCategoryInput.value.trim(),
        notes: document.getElementById("task-notes").value.trim(),
        completed: false

    };

    // Return task object
    return task;

}

// ==============================
// Task Form Submission
// ==============================

// Handle task form submission

addTaskForm.addEventListener("submit", async (event) => {

    // Prevent the default form submission behavior

    event.preventDefault();

    console.log("Form submission detected");

        // Validate task description

    if (taskTitle.value.trim() === "") {

        // Display validation error message

        formError.textContent = "Por favor, introduza a descrição da tarefa.";

        // Stop form submission

        return;

    }

    // Validate task time

    if (!validateTaskTime()) {
        return;
    }

    // Create task object

    const task = createTask();

    // Save the task to Supabase, then refresh the weekly planner

    try {
        if (editingTaskId !== null) {
            task.id = editingTaskId;
            task.completed = weeklyTasksCache.find(item => String(item.id) === String(editingTaskId))?.completed || false;
            const savedTask = await saveTaskUpdate(task);
            weeklyTasksCache = weeklyTasksCache.map(item => String(item.id) === String(savedTask.id) ? savedTask : item);
            editingTaskId = null;
        } else {
            const savedTask = await saveNewTask(task);
            weeklyTasksCache.push(savedTask);
        }
        displayWeeklyTasks();
    } catch (error) {
        formError.textContent = error.message || "Não foi possível guardar a tarefa.";
        console.error("Task save error:", error);
        return;
    }

    // Reset task form and restore the default submit button label

    addTaskForm.reset();
    addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-plus"></i> Adicionar tarefa';
    editingTaskId = null;

    // Hide custom category field

    customCategoryContainer.hidden = true;
    customCategoryInput.required = false;

    // Clear validation error

    formError.textContent = "";

});

// ==============================
// Task Edit and Delete Actions
// ==============================

// Handle task action buttons through delegation
document.addEventListener("click", async (event) => {
    const taskItem = event.target.closest(".task-item");
    if (!taskItem) return;
    const taskId = taskItem.dataset.taskId;
    if (!taskId) return;

    if (event.target.closest(".task-delete-button")) {
        if (!confirm("Queres eliminar esta tarefa?")) return;
        try {
            await deleteStoredTask(taskId);
            weeklyTasksCache = weeklyTasksCache.filter(task => String(task.id) !== String(taskId));
            displayWeeklyTasks();
        } catch (error) {
            console.error("Task deletion error:", error.message);
            alert("Não foi possível eliminar a tarefa.");
        }
    }

    if (event.target.closest(".task-edit-button")) {
        const task = weeklyTasksCache.find(item => String(item.id) === String(taskId));
        if (!task) return;
        editingTaskId = task.id;
        taskTitle.value = task.title;
        taskDate.value = task.date;
        taskCategory.value = task.category;
        customCategoryInput.value = task.customCategory || "";
        customCategoryContainer.hidden = task.category !== "other";
        customCategoryInput.required = task.category === "other";
        startTime.value = task.startTime;
        endTime.value = task.endTime;
        document.getElementById("task-notes").value = task.notes || "";
        formError.textContent = "";
        addTaskForm.querySelector('button[type="submit"]').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar alterações';
        addTaskForm.scrollIntoView({ behavior: "smooth", block: "center" });
    }
});

// ==============================
// Authentication Session
// ==============================

// Get authentication UI elements

const authButton = document.getElementById("auth-button");
const userPanel = document.getElementById("user-panel");
const userName = document.getElementById("user-name");
const logoutButton = document.getElementById("logout-button");

// Update authentication UI

function updateAuthUI(session) {

    if (session) {
        authButton.classList.add("d-none");
        userPanel.classList.remove("d-none");

        const fullName = session.user.user_metadata?.full_name;

        if (userName) {
            userName.textContent = `Utilizador: ${fullName || session.user.email}`;
            userName.classList.remove("d-none");
        }

        // Load saved avatar and task data
        loadAvatar(session.user.id);
        loadTasksForSession(session);

    } else {
        authButton.classList.remove("d-none");
        userPanel.classList.add("d-none");

        if (userName) {
            userName.classList.add("d-none");
            userName.textContent = "";
        }
        weeklyTasksCache = [];
        displayWeeklyTasks();
    }
}

// Logout user

async function logoutUser() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Error logging out:", error.message);
        return;
    }

    console.log("User logged out successfully!");
}

// Logout button event listener

logoutButton.addEventListener("click", logoutUser);

// Get avatar UI elements

const userAvatar = document.getElementById("user-avatar");
const avatarOptions = document.querySelectorAll(".avatar-option");

// Update user avatar

function updateAvatar(iconName) {
    userAvatar.className = `fa-solid ${iconName}`;
}

// Save user avatar to profile

async function saveAvatar(iconName) {
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        console.error("No authenticated user found.");
        return;
    }

    const { error } = await supabaseClient
        .from("profiles")
        .update({ avatar_icon: iconName })
        .eq("id", user.id);

    if (error) {
        console.error("Error saving avatar:", error.message);
        return;
    }

    console.log("Avatar saved successfully!");
}

// Load user avatar from profile

async function loadAvatar(userId) {
    const { data, error } = await supabaseClient
        .from("profiles")
        .select("avatar_icon")
        .eq("id", userId)
        .single();

    if (error) {
        console.error("Error loading avatar:", error.message);
        return;
    }

    if (data?.avatar_icon) {
        updateAvatar(data.avatar_icon);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");

            if (option.dataset.avatarIcon === data.avatar_icon) {
                option.classList.add("selected");
            }
        });
    }
}

// Handle avatar selection

avatarOptions.forEach(function(button) {
    button.addEventListener("click", async function() {
        const iconName = button.dataset.avatarIcon;

        // Update the sidebar avatar

        updateAvatar(iconName);

        // Save avatar to Supabase

        await saveAvatar(iconName);

        // Update selected avatar option

        avatarOptions.forEach(function(option) {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        // Close avatar modal

        const avatarModal = document.getElementById("avatar-modal");
        const modalInstance = bootstrap.Modal.getInstance(avatarModal);

        modalInstance.hide();
    });
});

// Listen for authentication state changes

supabaseClient.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session);
});

// Clear login fields when auth modal closes

const authModalElement = document.getElementById("auth-modal");

authModalElement.addEventListener("hidden.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// Clear login fields when auth modal opens

authModalElement.addEventListener("show.bs.modal", function() {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

// ==============================
// Authentication Modal
// ==============================

// Get authentication modal elements
const authModalTitle = document.getElementById("auth-modal-title");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchButton = document.getElementById("auth-switch-button");
const authFeedback = document.getElementById("auth-feedback");

// Get login form fields

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

// Handle login form submission

loginForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    // Authenticate user with Supabase

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    // Handle login errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Close login modal after successful authentication
    const authModal = document.getElementById("auth-modal");
    const modalInstance = bootstrap.Modal.getOrCreateInstance(authModal);

    modalInstance.hide();

    // Display login success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Sessão iniciada com sucesso!";

});

// Get registration form fields

const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");

// Switch between login and registration modes

function switchAuthMode() {

    const isLoginMode = !loginForm.classList.contains("d-none");

    loginForm.classList.toggle("d-none");
    registerForm.classList.toggle("d-none");

    if (isLoginMode) {
        authModalTitle.textContent = "Criar conta";
        authSwitchText.textContent = "Já tens conta?";
        authSwitchButton.textContent = "Iniciar sessão";
    } else {
        authModalTitle.textContent = "Iniciar sessão";
        authSwitchText.textContent = "Ainda não tens conta?";
        authSwitchButton.textContent = "Registar";
    }

    authFeedback.textContent = "";
    authFeedback.className = "";
}

// Handle registration form submission

registerForm.addEventListener("submit", async function(event) {

    // Prevent default form submission

    event.preventDefault();

    // Get form values

    const fullName = registerName.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;

    // Register user with Supabase

    
    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
            data: {
                full_name: fullName
            }
        }
    });


    // Handle registration errors

    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }

    // Display registration success message

    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Registo efetuado! Verifica o teu email para confirmares a conta.";

    // Reset registration form

    registerForm.reset();

});

// Add event listener to authentication switch button

authSwitchButton.addEventListener("click", switchAuthMode);

// Initialize session and task loading
(async function initializeTaskFlow() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    updateAuthUI(session);
    if (session) await loadTasksForSession(session);
    else displayWeeklyTasks();
})();
