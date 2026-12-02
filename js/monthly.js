// Monthly calendar and shared authentication features for TaskFlow

const supabaseUrl = "https://qnlltdzpqympgplvykua.supabase.co";
const supabaseKey = "sb_publishable_y-pEHJwB7Zl-cqXaW6KhNg_pPAspcxK";
const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

const calendarDays = document.getElementById("calendar-days");
const monthLabel = document.getElementById("month-label");
const dayTasksModalElement = document.getElementById("day-tasks-modal");
const dayTasksModal = bootstrap.Modal.getOrCreateInstance(dayTasksModalElement);
const dayTasksList = document.getElementById("day-tasks-list");
const selectedDayLabel = document.getElementById("selected-day-label");

let currentMonth = new Date();
currentMonth.setDate(1);
let tasksCache = [];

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

function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getCategoryLabel(task) {
    if (task.category === "other") return task.custom_category || "Outra";
    return categoryLabels[task.category] || task.category || "Sem categoria";
}

function renderCalendar() {
    calendarDays.replaceChildren();
    monthLabel.textContent = currentMonth.toLocaleDateString("pt-PT", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

    for (let i = 0; i < cellCount; i++) {
        const dayNumber = i - mondayOffset + 1;
        const cellDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dayNumber);
        const key = dateKey(cellDate);
        const dayTasks = tasksCache.filter(task => task.task_date === key);
        const cell = document.createElement(dayTasks.length ? "button" : "div");

        cell.className = "calendar-day";
        if (cellDate.getMonth() !== currentMonth.getMonth()) cell.classList.add("calendar-day-outside");
        if (dayTasks.length) cell.classList.add("calendar-day-has-tasks");
        if (dateKey(new Date()) === key) cell.classList.add("calendar-day-today");

        if (dayTasks.length) {
            cell.type = "button";
            cell.setAttribute("aria-label", `${cellDate.toLocaleDateString("pt-PT")}, ${dayTasks.length} tarefa(s)`);
            cell.addEventListener("click", () => openDayTasks(cellDate, dayTasks));
        }

        const number = document.createElement("span");
        number.className = "calendar-day-number";
        number.textContent = String(cellDate.getDate());
        cell.append(number);

        if (dayTasks.length) {
            const indicators = document.createElement("div");
            indicators.className = "calendar-day-indicators";

            if (dayTasks.some(task => !task.completed)) {
                const dot = document.createElement("span");
                dot.className = "calendar-dot dot-pending";
                dot.title = "Tarefas por concluir";
                indicators.append(dot);
            }
            if (dayTasks.some(task => task.completed)) {
                const dot = document.createElement("span");
                dot.className = "calendar-dot dot-completed";
                dot.title = "Tarefas concluídas";
                indicators.append(dot);
            }
            cell.append(indicators);

            const count = document.createElement("span");
            count.className = "calendar-task-count";
            count.textContent = `${dayTasks.length} tarefa${dayTasks.length === 1 ? "" : "s"}`;
            cell.append(count);
        }
        calendarDays.append(cell);
    }
}

function openDayTasks(date, dayTasks) {
    selectedDayLabel.textContent = date.toLocaleDateString("pt-PT", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    dayTasksList.replaceChildren();

    [...dayTasks].sort((a, b) => (a.start_time || "").localeCompare(b.start_time || "")).forEach(task => {
        const item = document.createElement("article");
        item.className = `monthly-task-item ${task.completed ? "task-is-completed" : "task-is-pending"}`;

        const title = document.createElement("h3");
        title.className = "monthly-task-title";
        title.textContent = task.title;

        const time = document.createElement("p");
        time.className = "monthly-task-time";
        time.textContent = task.start_time
            ? `${task.start_time.slice(0, 5)}${task.end_time ? ` – ${task.end_time.slice(0, 5)}` : ""}`
            : "Sem horário";

        const category = document.createElement("p");
        category.className = "monthly-task-category";
        category.textContent = getCategoryLabel(task);

        const status = document.createElement("span");
        status.className = `monthly-task-status ${task.completed ? "status-completed" : "status-pending"}`;
        status.textContent = task.completed ? "Concluída" : "Por concluir";

        item.append(title, time, category, status);
        dayTasksList.append(item);
    });

    dayTasksModal.show();
}

async function loadMonthlyTasks(userId) {
    if (!userId) {
        tasksCache = [];
        renderCalendar();
        return;
    }

    const { data, error } = await supabaseClient.from("tasks")
        .select("id, title, task_date, start_time, end_time, completed, category, custom_category")
        .eq("user_id", userId)
        .order("task_date", { ascending: true });

    if (error) {
        console.error("Error loading calendar tasks:", error.message);
        tasksCache = [];
    } else {
        tasksCache = data || [];
    }
    renderCalendar();
}

document.getElementById("previous-month").addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    renderCalendar();
});
document.getElementById("next-month").addEventListener("click", () => {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    renderCalendar();
});

// Authentication and avatar UI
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
    if (error) console.error(error.message);
});

supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateAuthUI(session);
    // Pass the user ID directly from the session to avoid querying auth from within this callback.
    loadMonthlyTasks(session?.user?.id);
});

authModalElement.addEventListener("hidden.bs.modal", () => {
    loginEmail.value = "";
    loginPassword.value = "";
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});
authModalElement.addEventListener("show.bs.modal", () => {
    authFeedback.textContent = "";
    authFeedback.className = "mt-3";
});

loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const { error } = await supabaseClient.auth.signInWithPassword({
        email: loginEmail.value.trim(),
        password: loginPassword.value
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

(async function initializeMonthlyPage() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    if (error) console.error("Unable to retrieve session:", error.message);
    updateAuthUI(session);
    await loadMonthlyTasks(session?.user?.id);
})();
