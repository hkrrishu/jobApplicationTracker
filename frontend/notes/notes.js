const apiUrl = "http://localhost:3000/notes";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("noteForm");
const backdrop = document.getElementById("dialogBackdrop");
let notes = [];
let currentPage = 1;

const requestConfig = () => ({ headers: { Authorization: localStorage.getItem("token") } });
const showError = (error) => error.response?.data?.message || "Something went wrong. Please try again.";
const dateLabel = (date) => date ? new Date(date).toLocaleDateString() : "—";

const makeButton = (label, className, action) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
};

const filteredNotes = () => {
  const search = searchInput.value.trim().toLowerCase();
  return notes.filter((note) => note.content.toLowerCase().includes(search));
};

const renderNotes = () => {
  const filtered = filteredNotes();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
  document.getElementById("itemsTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : notes.length ? "No notes match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((note) => {
    const row = document.createElement("tr");
    const content = document.createElement("td");
    content.textContent = note.content;
    row.appendChild(content);
    const status = document.createElement("td");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(note.completed);
    checkbox.setAttribute("aria-label", `Mark note ${note.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", () => updateNote(note, { completed: checkbox.checked }));
    status.appendChild(checkbox);
    status.append(` ${note.completed ? "Done" : "To do"}`);
    row.appendChild(status);
    const created = document.createElement("td");
    created.textContent = dateLabel(note.createdAt);
    row.appendChild(created);
    const actions = document.createElement("td");
    actions.appendChild(makeButton("Edit", "button-small", () => openEditDialog(note)));
    actions.appendChild(makeButton("Delete", "button-small button-delete", () => deleteNote(note)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });

  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount > 1) {
    for (let page = 1; page <= pageCount; page += 1) {
      const button = makeButton(String(page), "", () => {
        currentPage = page;
        renderNotes();
      });
      if (page === currentPage) button.setAttribute("aria-current", "page");
      pagination.appendChild(button);
    }
  }
};

const loadNotes = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    notes = response.data.notes || [];
    renderNotes();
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
  document.getElementById("content").focus();
};

const closeDialog = () => {
  backdrop.hidden = true;
  document.body.style.overflow = "";
  formMessage.textContent = "";
};

const openAddDialog = () => {
  form.reset();
  document.getElementById("itemId").value = "";
  document.getElementById("dialogTitle").textContent = "Add note";
  document.getElementById("saveButton").textContent = "Save note";
  openDialog();
};

const openEditDialog = (note) => {
  form.reset();
  document.getElementById("itemId").value = note.id;
  document.getElementById("content").value = note.content;
  document.getElementById("completed").checked = Boolean(note.completed);
  document.getElementById("dialogTitle").textContent = "Edit note";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const updateNote = async (note, updates) => {
  try {
    await axios.put(`${apiUrl}/${note.id}`, { content: note.content, ...updates }, requestConfig());
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Note updated.";
    await loadNotes();
  } catch (error) {
    pageMessage.className = "feature-message";
    pageMessage.textContent = showError(error);
    renderNotes();
  }
};

const deleteNote = async (note) => {
  if (!window.confirm("Delete this note?")) return;
  try {
    await axios.delete(`${apiUrl}/${note.id}`, requestConfig());
    notes = notes.filter((item) => String(item.id) !== String(note.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Note deleted.";
    renderNotes();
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
    content: document.getElementById("content").value.trim(),
    completed: document.getElementById("completed").checked,
  };
  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Note updated." : "Note added.";
    await loadNotes();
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
  renderNotes();
});

loadNotes();
