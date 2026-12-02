/* =========================================
   ALL TASKS PAGE
   Supabase configuration and initialization
========================================= */

const supabaseUrl = "https://qnlltdzpqympgplvykua.supabase.co";
const supabaseKey = "sb_publishable_y-pEHJwB7Zl-cqXaW6KhNg_pPAspcxK";
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

/* =========================================
   DOM ELEMENTS AND PAGE STATE
========================================= */

const tableBody = document.getElementById("all-tasks-table-body");
const monthLabel = document.getElementById("month-label");
const emptyMessage = document.getElementById("empty-tasks-message");
const allCount = document.getElementById("all-tasks-count");
const pendingCount = document.getElementById("pending-tasks-count");
const completedCount = document.getElementById("completed-tasks-count");
const filterButtons = document.querySelectorAll(".task-filter");

let currentMonth = new Date();
currentMonth.setDate(1);
let taskCache = [];
let currentFilter = "all";
let currentUserId = null;
let editingTaskId = null;

const categoryLabels = {
    work: "Trabalho",
    study: "Estudo",
    personal: "Pessoal",
    health: "Saúde",
    home: "Casa",
    finance: "Finanças",
    leisure: "Lazer",
    other: "Outra"
};

const categoryClasses = {
    work: "category-work",
    study: "category-study",
    personal: "category-personal",
    health: "category-personal",
    home: "category-work",
    finance: "category-finance",
    leisure: "category-personal",
    other: "category-default"
};

/* =========================================
   DATE AND TASK HELPERS
========================================= */

function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getCategoryName(task) {
    if (task.category === "other") return task.custom_category || "Outra";
    return categoryLabels[task.category] || task.category || "Sem categoria";
}

function formatTaskDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const weekday = date.toLocaleDateString("pt-PT", { weekday: "short" }).replace(".", "");
    return `${day}/${month} (${weekday})`;
}

function taskBelongsToMonth(task) {
    const taskDate = new Date(`${task.task_date}T12:00:00`);
    return taskDate.getFullYear() === currentMonth.getFullYear()
        && taskDate.getMonth() === currentMonth.getMonth();
}

function sortTasks(tasks) {
    return [...tasks].sort((a, b) =>
        a.task_date.localeCompare(b.task_date)
        || (a.start_time || "").localeCompare(b.start_time || "")
        || a.title.localeCompare(b.title, "pt-PT")
    );
}

/* =========================================
   SUPABASE TASK DATA
========================================= */

async function fetchTasksForUser(userId) {
    if (!userId) return [];

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("id, user_id, title, description, task_date, start_time, end_time, completed, category, custom_category")
        .eq("user_id", userId)
        .order("task_date", { ascending: true })
        .order("start_time", { ascending: true });

    if (error) {
        console.error("Unable to load tasks:", error.message);
        showPageMessage("Não foi possível carregar as tarefas. Tenta novamente.");
        return [];
    }
    return data || [];
}

async function insertTask(taskData) {
    const payload = {
        user_id: currentUserId,
        title: taskData.title,
        description: taskData.description || null,
        task_date: taskData.task_date,
        start_time: taskData.start_time,
        end_time: taskData.end_time,
        completed: false,
        category: taskData.category,
        custom_category: taskData.custom_category || null
    };

    const { data, error } = await supabaseClient.from("tasks").insert(payload).select().single();
    if (error) throw error;
    return data;
}

async function updateTask(taskId, taskData) {
    const payload = {
        title: taskData.title,
        description: taskData.description || null,
        task_date: taskData.task_date,
        start_time: taskData.start_time,
        end_time: taskData.end_time,
        category: taskData.category,
        custom_category: taskData.custom_category || null
    };

    const { data, error } = await supabaseClient
        .from("tasks")
        .update(payload)
        .eq("id", taskId)
        .eq("user_id", currentUserId)
        .select().single();
    if (error) throw error;
    return data;
}

async function removeTask(taskId) {
    const { error } = await supabaseClient.from("tasks")
        .delete().eq("id", taskId).eq("user_id", currentUserId);
    if (error) throw error;
}

/* =========================================
   MONTH NAVIGATION AND FILTER COUNTS
========================================= */

function renderMonthLabel() {
    monthLabel.textContent = currentMonth.toLocaleDateString("pt-PT", {
        month: "long", year: "numeric"
    });
}

function updateFilterCounts(monthTasks) {
    const completed = monthTasks.filter(task => Boolean(task.completed)).length;
    const pending = monthTasks.length - completed;
    allCount.textContent = `(${monthTasks.length})`;
    pendingCount.textContent = `(${pending})`;
    completedCount.textContent = `(${completed})`;
}

function getVisibleTasks(monthTasks) {
    if (currentFilter === "pending") return monthTasks.filter(task => !task.completed);
    if (currentFilter === "completed") return monthTasks.filter(task => task.completed);
    return monthTasks;
}

/* =========================================
   TASK TABLE RENDERING
========================================= */

function showPageMessage(message) {
    emptyMessage.classList.remove("d-none");
    emptyMessage.querySelector("p").textContent = message;
}

function createTableCell(content) {
    const cell = document.createElement("td");
    if (content instanceof Node) cell.append(content);
    else cell.textContent = content;
    return cell;
}

function createCategoryLabel(task) {
    const label = document.createElement("span");
    label.className = `task-category-label ${categoryClasses[task.category] || "category-default"}`;
    label.textContent = getCategoryName(task);
    return label;
}

function createStatusLabel(task) {
    const label = document.createElement("span");
    label.className = `task-status-label ${task.completed ? "status-completed" : "status-pending"}`;
    const icon = document.createElement("i");
    icon.className = task.completed ? "fa-regular fa-circle-check" : "fa-regular fa-circle";
    const text = document.createElement("span");
    text.textContent = task.completed ? "Concluída" : "Por concluir";
    label.append(icon, text);
    return label;
}

function createActionButton(action, iconClass, label, extraClass = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `task-action-button ${extraClass}`;
    button.dataset.action = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    const icon = document.createElement("i");
    icon.className = iconClass;
    button.append(icon);
    return button;
}

function renderTaskRow(task) {
    const row = document.createElement("tr");
    row.dataset.taskId = task.id;

    const dateIcon = document.createElement("i");
    dateIcon.className = "fa-regular fa-calendar";
    const dateText = document.createElement("span");
    dateText.textContent = formatTaskDate(task.task_date);
    const dateCell = document.createElement("td");
    dateCell.append(dateIcon, dateText);

    const timeIcon = document.createElement("i");
    timeIcon.className = "fa-regular fa-clock";
    const timeText = document.createElement("span");
    timeText.textContent = `${(task.start_time || "").slice(0, 5)} – ${(task.end_time || "").slice(0, 5)}`;
    const timeCell = document.createElement("td");
    timeCell.append(timeIcon, timeText);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.append(createActionButton("edit", "fa-solid fa-pen", "Editar tarefa"));
    if (!task.completed) {
        actions.append(createActionButton("delete", "fa-solid fa-trash", "Eliminar tarefa", "task-delete-button"));
    }
    actionsCell.append(actions);

    row.append(
        dateCell,
        timeCell,
        createTableCell(task.title),
        createTableCell(createCategoryLabel(task)),
        createTableCell(createStatusLabel(task)),
        actionsCell
    );
    return row;
}

function renderTasks() {
    renderMonthLabel();
    tableBody.replaceChildren();

    const monthTasks = sortTasks(taskCache.filter(taskBelongsToMonth));
    updateFilterCounts(monthTasks);
    const visibleTasks = getVisibleTasks(monthTasks);

    if (!visibleTasks.length) {
        showPageMessage(currentFilter === "all"
            ? "Não existem tarefas para este mês."
            : "Não existem tarefas para este filtro.");
        return;
    }

    emptyMessage.classList.add("d-none");
    visibleTasks.forEach(task => tableBody.append(renderTaskRow(task)));
}

/* =========================================
   TASK FORM MODAL
   Create the form modal without modifying the page HTML
========================================= */

function createTaskModal() {
    const modalMarkup = `
        <div class="modal fade" id="all-task-form-modal" tabindex="-1" aria-labelledby="all-task-form-title" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title fs-5" id="all-task-form-title">Adicionar tarefa</h2>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
                    </div>
                    <div class="modal-body">
                        <div id="all-task-form-feedback" role="alert"></div>
                        <form id="all-task-form">
                            <div class="mb-3">
                                <label for="all-task-title" class="form-label">Descrição da tarefa *</label>
                                <input type="text" id="all-task-title" class="form-control" required maxlength="200">
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label for="all-task-date" class="form-label">Data *</label>
                                    <input type="date" id="all-task-date" class="form-control" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label for="all-task-category" class="form-label">Categoria *</label>
                                    <select id="all-task-category" class="form-select" required>
                                        <option value="" disabled selected>Selecionar categoria</option>
                                        <option value="work">Trabalho</option>
                                        <option value="study">Estudo</option>
                                        <option value="personal">Pessoal</option>
                                        <option value="health">Saúde</option>
                                        <option value="home">Casa</option>
                                        <option value="finance">Finanças</option>
                                        <option value="leisure">Lazer</option>
                                        <option value="other">Outra</option>
                                    </select>
                                </div>
                            </div>
                            <div class="mb-3 d-none" id="all-task-custom-category-container">
                                <label for="all-task-custom-category" class="form-label">Nome da categoria *</label>
                                <input type="text" id="all-task-custom-category" class="form-control" maxlength="80">
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label for="all-task-start-time" class="form-label">Hora de início *</label>
                                    <input type="time" id="all-task-start-time" class="form-control" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label for="all-task-end-time" class="form-label">Hora de fim *</label>
                                    <input type="time" id="all-task-end-time" class="form-control" required>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label for="all-task-description" class="form-label">Notas (opcional)</label>
                                <textarea id="all-task-description" class="form-control" rows="3" placeholder="Links, instruções ou apontamentos..."></textarea>
                            </div>
                            <div class="d-flex justify-content-end gap-2">
                                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
                                <button type="submit" class="btn btn-primary" id="all-task-save-button">Guardar tarefa</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>`;
    document.body.insertAdjacentHTML("beforeend", modalMarkup);
}

createTaskModal();
const taskModalElement = document.getElementById("all-task-form-modal");
const taskModal = bootstrap.Modal.getOrCreateInstance(taskModalElement);
const taskForm = document.getElementById("all-task-form");
const taskFormFeedback = document.getElementById("all-task-form-feedback");
const taskFormTitle = document.getElementById("all-task-form-title");
const taskSaveButton = document.getElementById("all-task-save-button");
const taskCustomCategoryContainer = document.getElementById("all-task-custom-category-container");
const taskCategoryInput = document.getElementById("all-task-category");
const taskCustomCategoryInput = document.getElementById("all-task-custom-category");

function resetTaskForm() {
    taskForm.reset();
    editingTaskId = null;
    taskFormTitle.textContent = "Adicionar tarefa";
    taskSaveButton.textContent = "Guardar tarefa";
    taskCustomCategoryContainer.classList.add("d-none");
    taskCustomCategoryInput.required = false;
    taskFormFeedback.textContent = "";
    taskFormFeedback.className = "";
}

taskCategoryInput.addEventListener("change", () => {
    const customSelected = taskCategoryInput.value === "other";
    taskCustomCategoryContainer.classList.toggle("d-none", !customSelected);
    taskCustomCategoryInput.required = customSelected;
    if (!customSelected) taskCustomCategoryInput.value = "";
});

taskModalElement.addEventListener("hidden.bs.modal", resetTaskForm);

document.getElementById("add-task-button").addEventListener("click", () => {
    resetTaskForm();
    taskModal.show();
});

function populateTaskForm(task) {
    resetTaskForm();
    editingTaskId = task.id;
    taskFormTitle.textContent = "Editar tarefa";
    taskSaveButton.textContent = "Guardar alterações";
    document.getElementById("all-task-title").value = task.title;
    document.getElementById("all-task-date").value = task.task_date;
    taskCategoryInput.value = task.category || "other";
    taskCustomCategoryInput.value = task.custom_category || "";
    taskCustomCategoryContainer.classList.toggle("d-none", task.category !== "other");
    taskCustomCategoryInput.required = task.category === "other";
    document.getElementById("all-task-start-time").value = (task.start_time || "").slice(0, 5);
    document.getElementById("all-task-end-time").value = (task.end_time || "").slice(0, 5);
    document.getElementById("all-task-description").value = task.description || "";
    taskModal.show();
}

taskForm.addEventListener("submit", async event => {
    event.preventDefault();
    taskFormFeedback.textContent = "";
    taskFormFeedback.className = "";

    const start = document.getElementById("all-task-start-time").value;
    const end = document.getElementById("all-task-end-time").value;
    if (end <= start) {
        taskFormFeedback.className = "alert alert-danger";
        taskFormFeedback.textContent = "A hora de fim deve ser posterior à hora de início.";
        return;
    }
    if (taskCategoryInput.value === "other" && !taskCustomCategoryInput.value.trim()) {
        taskFormFeedback.className = "alert alert-danger";
        taskFormFeedback.textContent = "Indica o nome da categoria personalizada.";
        return;
    }

    const taskData = {
        title: document.getElementById("all-task-title").value.trim(),
        task_date: document.getElementById("all-task-date").value,
        category: taskCategoryInput.value,
        custom_category: taskCustomCategoryInput.value.trim(),
        start_time: start,
        end_time: end,
        description: document.getElementById("all-task-description").value.trim()
    };

    taskSaveButton.disabled = true;
    try {
        if (editingTaskId !== null) await updateTask(editingTaskId, taskData);
        else await insertTask(taskData);
        taskCache = await fetchTasksForUser(currentUserId);
        renderTasks();
        taskModal.hide();
    } catch (error) {
        taskFormFeedback.className = "alert alert-danger";
        taskFormFeedback.textContent = error.message || "Não foi possível guardar a tarefa.";
        console.error("Task save failed:", error);
    } finally {
        taskSaveButton.disabled = false;
    }
});

/* =========================================
   TABLE ACTIONS
========================================= */

tableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const row = button.closest("tr[data-task-id]");
    const task = taskCache.find(item => String(item.id) === String(row?.dataset.taskId));
    if (!task) return;

    if (button.dataset.action === "edit") {
        populateTaskForm(task);
    } else if (button.dataset.action === "delete") {
        if (!confirm(`Queres eliminar a tarefa «${task.title}»?`)) return;
        button.disabled = true;
        try {
            await removeTask(task.id);
            taskCache = taskCache.filter(item => String(item.id) !== String(task.id));
            renderTasks();
        } catch (error) {
            console.error("Task deletion failed:", error.message);
            alert("Não foi possível eliminar a tarefa.");
            button.disabled = false;
        }
    }
});

/* =========================================
   FILTER BUTTONS AND MONTH NAVIGATION
========================================= */

filterButtons.forEach(button => button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => {
        const isActive = item === button;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
    });
    renderTasks();
}));

document.getElementById("previous-month").addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    renderTasks();
});

document.getElementById("next-month").addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    renderTasks();
});

/* =========================================
   AUTHENTICATION AND AVATAR
========================================= */

const authButton = document.getElementById("auth-button");
const userPanel = document.getElementById("user-panel");
const logoutButton = document.getElementById("logout-button");
const userAvatar = document.getElementById("user-avatar");
const avatarOptions = document.querySelectorAll(".avatar-option");
const authFeedback = document.getElementById("auth-feedback");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");
const authModalTitle = document.getElementById("auth-modal-title");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchButton = document.getElementById("auth-switch-button");
const authModalElement = document.getElementById("auth-modal");

function updateAuthUI(session) {
    if (session) {
        authButton.classList.add("d-none");
        userPanel.classList.remove("d-none");
        loadAvatar(session.user.id);
    } else {
        authButton.classList.remove("d-none");
        userPanel.classList.add("d-none");
        userAvatar.className = "fa-solid fa-user";
        avatarOptions.forEach(option => option.classList.remove("selected"));
    }
}

async function loadAvatar(userId) {
    const { data, error } = await supabaseClient.from("profiles")
        .select("avatar_icon").eq("id", userId).single();
    if (error) {
        console.warn("Unable to load avatar:", error.message);
        return;
    }
    if (data?.avatar_icon) {
        updateAvatar(data.avatar_icon);
        avatarOptions.forEach(option => option.classList.toggle("selected",
            option.dataset.avatarIcon === data.avatar_icon));
    }
}

function updateAvatar(iconName) {
    userAvatar.className = `fa-solid ${iconName}`;
}

async function saveAvatar(iconName) {
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) return;
    const { error } = await supabaseClient.from("profiles")
        .update({ avatar_icon: iconName }).eq("id", user.id);
    if (error) console.error("Unable to save avatar:", error.message);
}

avatarOptions.forEach(button => button.addEventListener("click", async () => {
    const iconName = button.dataset.avatarIcon;
    updateAvatar(iconName);
    avatarOptions.forEach(option => option.classList.toggle("selected", option === button));
    await saveAvatar(iconName);
    bootstrap.Modal.getOrCreateInstance(document.getElementById("avatar-modal")).hide();
}));

logoutButton.addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) console.error("Unable to sign out:", error.message);
});

/* =========================================
   LOGIN, REGISTRATION AND AUTH STATE
========================================= */

loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
    const { error } = await supabaseClient.auth.signInWithPassword({
        email: loginEmail.value.trim(), password: loginPassword.value
    });
    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }
    bootstrap.Modal.getOrCreateInstance(authModalElement).hide();
});

registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
    const { error } = await supabaseClient.auth.signUp({
        email: registerEmail.value.trim(),
        password: registerPassword.value,
        options: { data: { full_name: registerName.value.trim() } }
    });
    if (error) {
        authFeedback.className = "alert alert-danger";
        authFeedback.textContent = error.message;
        return;
    }
    authFeedback.className = "alert alert-success";
    authFeedback.textContent = "Registo efetuado! Verifica o teu email para confirmares a conta.";
    registerForm.reset();
});

authSwitchButton.addEventListener("click", () => {
    const loginMode = !loginForm.classList.contains("d-none");
    loginForm.classList.toggle("d-none");
    registerForm.classList.toggle("d-none");
    authModalTitle.textContent = loginMode ? "Criar conta" : "Iniciar sessão";
    authSwitchText.textContent = loginMode ? "Já tens conta?" : "Ainda não tens conta?";
    authSwitchButton.textContent = loginMode ? "Iniciar sessão" : "Registar";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

authModalElement.addEventListener("hidden.bs.modal", () => {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

supabaseClient.auth.onAuthStateChange((_event, session) => {
    currentUserId = session?.user?.id || null;
    updateAuthUI(session);
    // Pass the session user ID directly instead of querying auth inside the callback.
    refreshTasks(currentUserId);
});

async function refreshTasks(userId) {
    if (!userId) {
        taskCache = [];
        renderTasks();
        return;
    }
    taskCache = await fetchTasksForUser(userId);
    renderTasks();
}

/* =========================================
   PAGE INITIALIZATION
========================================= */

(async function initializeAllTasksPage() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    if (error) console.error("Unable to retrieve session:", error.message);
    currentUserId = session?.user?.id || null;
    updateAuthUI(session);
    await refreshTasks(currentUserId);
})();
