const apiUrl = "http://localhost:3000/applyLater";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("applyLaterForm");
const backdrop = document.getElementById("dialogBackdrop");
let savedJobs = [];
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

const filteredJobs = () => {
  const search = searchInput.value.trim().toLowerCase();
  return savedJobs.filter((job) => `${job.companyName} ${job.applyLink}`.toLowerCase().includes(search));
};

const renderPagination = (pageCount) => {
  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount <= 1) return;
  for (let page = 1; page <= pageCount; page += 1) {
    const button = makeButton(String(page), "", () => {
      currentPage = page;
      renderJobs();
    });
    if (page === currentPage) button.setAttribute("aria-current", "page");
    pagination.appendChild(button);
  }
};

const renderJobs = () => {
  const filtered = filteredJobs();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${savedJobs.length} ${savedJobs.length === 1 ? "saved job" : "saved jobs"}`;
  document.getElementById("itemsTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : savedJobs.length ? "No saved jobs match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((job) => {
    const row = document.createElement("tr");
    const company = document.createElement("td");
    company.textContent = job.companyName;
    row.appendChild(company);

    const linkCell = document.createElement("td");
    try {
      const url = new URL(job.applyLink);
      if (url.protocol === "https:" || url.protocol === "http:") {
        const link = document.createElement("a");
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open posting";
        linkCell.appendChild(link);
      } else {
        linkCell.textContent = "Invalid link";
      }
    } catch (error) {
      linkCell.textContent = "Invalid link";
    }
    row.appendChild(linkCell);

    const appliedCell = document.createElement("td");
    appliedCell.textContent = job.applied ? "Yes" : "No";
    row.appendChild(appliedCell);
    const actions = document.createElement("td");
    if (!job.applied) {
      actions.appendChild(makeButton("Mark applied", "button-small", () => updateJob(job, { applied: true })));
    }
    actions.appendChild(makeButton("Edit", "button-small", () => openEditDialog(job)));
    actions.appendChild(makeButton("Delete", "button-small button-delete", () => deleteJob(job)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });
  renderPagination(pageCount);
};

const loadJobs = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    savedJobs = response.data.applyLaters || [];
    renderJobs();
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
  document.getElementById("dialogTitle").textContent = "Save a job for later";
  document.getElementById("saveButton").textContent = "Save job";
  openDialog();
};

const openEditDialog = (job) => {
  form.reset();
  document.getElementById("itemId").value = job.id;
  document.getElementById("companyName").value = job.companyName || "";
  document.getElementById("applyLink").value = job.applyLink || "";
  document.getElementById("applied").checked = Boolean(job.applied);
  document.getElementById("dialogTitle").textContent = "Edit saved job";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const updateJob = async (job, updates) => {
  try {
    const data = { companyName: job.companyName, applyLink: job.applyLink, ...updates };
    await axios.put(`${apiUrl}/${job.id}`, data, requestConfig());
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Saved job updated.";
    await loadJobs();
  } catch (error) {
    pageMessage.className = "feature-message";
    pageMessage.textContent = showError(error);
  }
};

const deleteJob = async (job) => {
  if (!window.confirm(`Delete the saved job from ${job.companyName}?`)) return;
  try {
    await axios.delete(`${apiUrl}/${job.id}`, requestConfig());
    savedJobs = savedJobs.filter((item) => String(item.id) !== String(job.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Saved job deleted.";
    renderJobs();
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
    applyLink: document.getElementById("applyLink").value.trim(),
    applied: document.getElementById("applied").checked,
  };
  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Saved job updated." : "Job saved for later.";
    await loadJobs();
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
  renderJobs();
});

loadJobs();
