const apiUrl = "http://localhost:3000/interviews";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("interviewForm");
const backdrop = document.getElementById("dialogBackdrop");
let interviews = [];
let currentPage = 1;

const requestConfig = () => ({ headers: { Authorization: localStorage.getItem("token") } });
const showError = (error) => error.response?.data?.message || "Something went wrong. Please try again.";
const dateLabel = (date) => date ? String(date).split("T")[0] : "—";

const makeButton = (label, className, action) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
};

const filteredInterviews = () => {
  const search = searchInput.value.trim().toLowerCase();
  return interviews.filter((interview) => `${interview.companyName} ${interview.post}`.toLowerCase().includes(search));
};

const renderInterviews = () => {
  const filtered = filteredInterviews();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${interviews.length} ${interviews.length === 1 ? "interview" : "interviews"}`;
  document.getElementById("itemsTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : interviews.length ? "No interviews match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((interview) => {
    const row = document.createElement("tr");
    [interview.companyName, interview.post, dateLabel(interview.interviewDate)].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value || "—";
      row.appendChild(cell);
    });
    const actions = document.createElement("td");
    actions.appendChild(makeButton("Edit", "button-small", () => openEditDialog(interview)));
    actions.appendChild(makeButton("Delete", "button-small button-delete", () => deleteInterview(interview)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });

  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount > 1) {
    for (let page = 1; page <= pageCount; page += 1) {
      const button = makeButton(String(page), "", () => {
        currentPage = page;
        renderInterviews();
      });
      if (page === currentPage) button.setAttribute("aria-current", "page");
      pagination.appendChild(button);
    }
  }
};

const loadInterviews = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    interviews = response.data.interviews || [];
    renderInterviews();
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
  document.getElementById("companyName").focus();
};

const closeDialog = () => {
  backdrop.hidden = true;
  document.body.style.overflow = "";
  formMessage.textContent = "";
};

const openAddDialog = () => {
  form.reset();
  document.getElementById("itemId").value = "";
  document.getElementById("dialogTitle").textContent = "Add interview";
  document.getElementById("saveButton").textContent = "Save interview";
  openDialog();
};

const openEditDialog = (interview) => {
  form.reset();
  document.getElementById("itemId").value = interview.id;
  document.getElementById("companyName").value = interview.companyName || "";
  document.getElementById("post").value = interview.post || "";
  document.getElementById("interviewDate").value = dateLabel(interview.interviewDate) === "—" ? "" : dateLabel(interview.interviewDate);
  document.getElementById("dialogTitle").textContent = "Edit interview";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const deleteInterview = async (interview) => {
  if (!window.confirm(`Delete the interview with ${interview.companyName}?`)) return;
  try {
    await axios.delete(`${apiUrl}/${interview.id}`, requestConfig());
    interviews = interviews.filter((item) => String(item.id) !== String(interview.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Interview deleted.";
    renderInterviews();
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
    companyName: document.getElementById("companyName").value.trim(),
    post: document.getElementById("post").value.trim(),
    interviewDate: document.getElementById("interviewDate").value,
  };
  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Interview updated." : "Interview added.";
    await loadInterviews();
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
  renderInterviews();
});

loadInterviews();
