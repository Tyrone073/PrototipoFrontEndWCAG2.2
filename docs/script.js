
// ELEMENTOS PRINCIPALES

const loginView = document.getElementById("loginView");
const appView = document.getElementById("appView");

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginMessage = document.getElementById("loginMessage");

const logoutButton = document.getElementById("logoutButton");

// ELEMENTOS DEL FORMULARIO DE TAREAS
const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");
const taskMessage = document.getElementById("taskMessage");

const allTasks = document.getElementById("allTasks");
const dashboardTasks = document.getElementById("dashboardTasks");

// ALMACENAMIENTO TEMPORAL DE TAREAS
// La aplicación comienza sin tareas registradas.
let tasks = [];
let nextTaskId = 1;

// INICIO DE SESIÓN DEMOSTRATIVO
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    loginEmail.classList.remove("is-invalid");
    loginPassword.classList.remove("is-invalid");
    loginMessage.textContent = "";

    let valid = true;

    if (!loginEmail.validity.valid || loginEmail.value.trim() === "") {
        loginEmail.classList.add("is-invalid");
        valid = false;
    }

    if (loginPassword.value.trim().length < 6) {
        loginPassword.classList.add("is-invalid");
        valid = false;
    }

    if (!valid) {
        loginMessage.textContent = "Revisa los campos indicados.";
        loginMessage.style.color = "#b02a37";
        return;
    }

    // Acceso de demostración: no almacena credenciales.
    loginView.hidden = true;
    appView.hidden = false;

    renderTasks();
    showView("dashboardView");
});

// NAVEGACIÓN ENTRE INTERFACES
const navigationButtons = document.querySelectorAll("[data-view]");

function showView(viewId) {
    document.querySelectorAll(".app-section").forEach(function (section) {
        section.hidden = section.id !== viewId;
    });

    document.querySelectorAll(".nav-link").forEach(function (button) {
        const isActive = button.dataset.view === viewId;

        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    const heading = document.querySelector(`#${viewId} h1`);

    if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus();
    }

    if (viewId === "newTaskView") {
        taskName.focus();
    }
}

navigationButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        showView(button.dataset.view);
    });
});

// CERRAR SESIÓN
logoutButton.addEventListener("click", function () {
    appView.hidden = true;
    loginView.hidden = false;

    loginForm.reset();
    loginMessage.textContent = "";

    loginEmail.classList.remove("is-invalid");
    loginPassword.classList.remove("is-invalid");

    loginEmail.focus();
});

// REGISTRAR NUEVA TAREA
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const fields = [taskName, taskSubject, taskDate];
    let valid = true;

    fields.forEach(function (field) {
        field.classList.remove("is-invalid");

        if (!field.value.trim() || !field.validity.valid) {
            field.classList.add("is-invalid");
            valid = false;
        }
    });

    // Verificar que el nombre tenga al menos 3 caracteres reales.
    if (taskName.value.trim().length < 3) {
        taskName.classList.add("is-invalid");
        valid = false;
    }

    if (!valid) {
        taskMessage.textContent = "Completa correctamente todos los campos.";
        taskMessage.style.color = "#b02a37";
        return;
    }

    // Crear y almacenar la nueva tarea.
    const newTask = {
        id: nextTaskId++,
        name: taskName.value.trim(),
        subject: taskSubject.value,
        date: taskDate.value,
        completed: false
    };

    tasks.push(newTask);

    // Actualizar tablas e indicadores.
    renderTasks();

    // Limpiar formulario.
    taskForm.reset();

    fields.forEach(function (field) {
        field.classList.remove("is-invalid");
    });

    taskMessage.textContent = "La tarea se registró correctamente.";
    taskMessage.style.color = "#176b4b";

    // Llevar al usuario a la lista para comprobar el registro.
    showView("tasksView");
});

// MOSTRAR TAREAS EN LAS INTERFACES
function renderTasks() {
    allTasks.replaceChildren();
    dashboardTasks.replaceChildren();

    tasks.forEach(function (task) {
        // Fila de Mis tareas.
        const row = document.createElement("tr");
        row.dataset.taskId = task.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = task.name;

        const subjectCell = document.createElement("td");
        subjectCell.textContent = task.subject;

        const dateCell = document.createElement("td");
        dateCell.textContent = task.date;

        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className = task.completed
            ? "status completed"
            : "status pending";

        status.textContent = task.completed
            ? "Completada"
            : "Pendiente";

        statusCell.appendChild(status);

        const actionCell = document.createElement("td");

        if (!task.completed) {
            const completeButton = document.createElement("button");

            completeButton.type = "button";
            completeButton.className = "btn btn-sm btn-success complete-task";
            completeButton.textContent = "Completar";
            completeButton.dataset.taskId = task.id;

            actionCell.appendChild(completeButton);
        } else {
            actionCell.textContent = "Finalizada";
        }

        row.append(
            nameCell,
            subjectCell,
            dateCell,
            statusCell,
            actionCell
        );

        allTasks.appendChild(row);

        // Fila de Actividad reciente.
        const dashboardRow = document.createElement("tr");

        const dashboardName = document.createElement("td");
        dashboardName.textContent = task.name;

        const dashboardSubject = document.createElement("td");
        dashboardSubject.textContent = task.subject;

        const dashboardDate = document.createElement("td");
        dashboardDate.textContent = task.date;

        const dashboardStatusCell = document.createElement("td");
        const dashboardStatus = document.createElement("span");

        dashboardStatus.className = task.completed
            ? "status completed"
            : "status pending";

        dashboardStatus.textContent = task.completed
            ? "Completada"
            : "Pendiente";

        dashboardStatusCell.appendChild(dashboardStatus);

        dashboardRow.append(
            dashboardName,
            dashboardSubject,
            dashboardDate,
            dashboardStatusCell
        );

        dashboardTasks.appendChild(dashboardRow);
    });

    updateCounters();
}

// COMPLETAR TAREAS
allTasks.addEventListener("click", function (event) {
    const button = event.target.closest(".complete-task");

    if (!button) return;

    const taskId = Number(button.dataset.taskId);

    const task = tasks.find(function (item) {
        return item.id === taskId;
    });

    if (!task || task.completed) return;

    task.completed = true;

    renderTasks();
});

// ACTUALIZAR CONTADORES
function updateCounters() {
    const pending = tasks.filter(function (task) {
        return !task.completed;
    }).length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;
    document.getElementById("totalCount").textContent = tasks.length;
}

// FECHA MÍNIMA PARA NUEVAS TAREAS
const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

taskDate.min = localToday;


// ESTADO INICIAL DE LA APLICACIÓN
loginView.hidden = false;
appView.hidden = true;

document.querySelectorAll(".app-section").forEach(function (section) {
    section.hidden = true;
});

renderTasks();

loginEmail.focus();
