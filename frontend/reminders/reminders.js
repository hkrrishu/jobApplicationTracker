const apiUrl = "http://localhost:3000/reminders";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("reminderForm");
const backdrop = document.getElementById("dialogBackdrop");
let reminders = [];
let currentPage = 1;

const requestConfig = () => ({ headers: { Authorization: localStorage.getItem("token") } });
const showError = (error) => error.response?.data?.message || "Something went wrong. Please try again.";

const makeButton = (label, className, action) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
};

const filteredReminders = () => {
  const search = searchInput.value.trim().toLowerCase();
  return reminders.filter((reminder) => `${reminder.title} ${reminder.note}`.toLowerCase().includes(search));
};

const renderReminders = () => {
  const filtered = filteredReminders();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${reminders.length} ${reminders.length === 1 ? "reminder" : "reminders"}`;
  document.getElementById("itemsTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : reminders.length ? "No reminders match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((reminder) => {
    const row = document.createElement("tr");
    [reminder.title, reminder.reminderDate, reminder.note, reminder.isSent ? "Sent" : "Pending"].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value || "—";
      row.appendChild(cell);
    });
    const actions = document.createElement("td");
    actions.appendChild(makeButton("Edit", "button-small", () => openEditDialog(reminder)));
    actions.appendChild(makeButton("Delete", "button-small button-delete", () => deleteReminder(reminder)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });

  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount > 1) {
    for (let page = 1; page <= pageCount; page += 1) {
      const button = makeButton(String(page), "", () => {
        currentPage = page;
        renderReminders();
      });
      if (page === currentPage) button.setAttribute("aria-current", "page");
      pagination.appendChild(button);
    }
  }
};

const loadReminders = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    reminders = response.data.reminders || [];
    renderReminders();
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "../login/login.html";
      return;
    }
    pageMessage.textContent = showError(error);
  }
};

const openDialog = () => {
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("title").focus();
};

const closeDialog = () => {
  backdrop.hidden = true;
  document.body.style.overflow = "";
  formMessage.textContent = "";
};

const openAddDialog = () => {
  form.reset();
  document.getElementById("itemId").value = "";
  document.getElementById("dialogTitle").textContent = "Add reminder";
  document.getElementById("saveButton").textContent = "Save reminder";
  openDialog();
};

const openEditDialog = (reminder) => {
  form.reset();
  document.getElementById("itemId").value = reminder.id;
  document.getElementById("title").value = reminder.title || "";
  document.getElementById("reminderDate").value = reminder.reminderDate || "";
  document.getElementById("note").value = reminder.note || "";
  document.getElementById("dialogTitle").textContent = "Edit reminder";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const deleteReminder = async (reminder) => {
  if (!window.confirm(`Delete the reminder “${reminder.title}”?`)) return;
  try {
    await axios.delete(`${apiUrl}/${reminder.id}`, requestConfig());
    reminders = reminders.filter((item) => String(item.id) !== String(reminder.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Reminder deleted.";
    renderReminders();
  } catch (error) {
    pageMessage.className = "feature-message";
    pageMessage.textContent = showError(error);
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  const id = document.getElementById("itemId").value;
  const data = {
    title: document.getElementById("title").value.trim(),
    reminderDate: document.getElementById("reminderDate").value,
    note: document.getElementById("note").value.trim(),
  };
  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Reminder updated." : "Reminder added.";
    await loadReminders();
  } catch (error) {
    formMessage.textContent = showError(error);
  }
});

document.getElementById("addButton").addEventListener("click", openAddDialog);
document.getElementById("closeButton").addEventListener("click", closeDialog);
document.getElementById("cancelButton").addEventListener("click", closeDialog);
backdrop.addEventListener("click", (event) => {
  if (event.target === backdrop) closeDialog();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !backdrop.hidden) closeDialog();
});
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderReminders();
});

loadReminders();
