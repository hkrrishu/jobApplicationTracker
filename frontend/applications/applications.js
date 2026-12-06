const applicationsUrl = "http://localhost:3000/applications";
const statusOptions = [
  "Applied",
  "Online Assessment",
  "Interviewing",
  "Offered",
  "Rejected",
];
const rowsPerPage = 10;

const applicationTableBody = document.getElementById("applicationTableBody");
const applicationCount = document.getElementById("applicationCount");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const resultsSummary = document.getElementById("resultsSummary");
const pagination = document.getElementById("pagination");
const emptyState = document.getElementById("emptyState");
const applicationDialog = document.getElementById("applicationDialog");
const applicationForm = document.getElementById("applicationForm");
const formMessage = document.getElementById("formMessage");
const saveApplicationButton = document.getElementById("saveApplicationButton");

let applications = [];
let currentPage = 1;
let editingOriginalStatus = null;

const getToken = () => localStorage.getItem("token");

const getRequestConfig = () => ({
  headers: {
    Authorization: getToken(),
  },
});

const getErrorMessage = (error, defaultMessage) => {
  return error.response?.data?.message || defaultMessage;
};

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "—";
  }

  const dateParts = String(dateValue).split("-");
  if (dateParts.length === 3) {
    return `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}`;
  }

  return dateValue;
};

const getFilteredApplications = () => {
  const searchTerm = searchInput.value.trim().toLowerCase();

  if (!searchTerm) {
    return applications;
  }

  return applications.filter((application) => {
    return [
      application.companyName,
      application.post,
      application.status,
      application.note,
    ].some((value) => String(value || "").toLowerCase().includes(searchTerm));
  });
};

const addCell = (row, text, className) => {
  const cell = document.createElement("td");
  cell.textContent = text || "—";

  if (className) {
    cell.className = className;
  }

  row.appendChild(cell);
  return cell;
};

const createStatusSelect = (application) => {
  const select = document.createElement("select");
  select.className = "status-select";
  select.setAttribute("aria-label", `Status for ${application.companyName}`);

  const availableStatuses = [...statusOptions];
  if (application.status && !availableStatuses.includes(application.status)) {
    availableStatuses.push(application.status);
  }

  availableStatuses.forEach((status) => {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = status;
    option.selected = status === application.status;
    select.appendChild(option);
  });

  select.addEventListener("change", () => updateStatus(application.id, select.value));
  return select;
};

const createAttachmentLink = (application) => {
  const cell = document.createElement("td");

  if (!application.attachments) {
    cell.textContent = "—";
    return cell;
  }

  try {
    const attachmentUrl = new URL(application.attachments);
    if (attachmentUrl.protocol !== "https:") {
      cell.textContent = "Unavailable";
      return cell;
    }

    cell.appendChild(createAttachmentButton(application, attachmentUrl.href));
  } catch (error) {
    cell.appendChild(createAttachmentButton(application));
  }

  return cell;
};

const createAttachmentButton = (application, directUrl) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "small-button";
  button.textContent = "View file";
  button.setAttribute("aria-label", `Open attachment for ${application.companyName}`);
  button.addEventListener("click", () => openAttachment(application, directUrl));
  return button;
};

const createActionButton = (label, className, action, application) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.setAttribute("aria-label", `${label} ${application.companyName} application`);
  button.addEventListener("click", action);
  return button;
};

const renderApplications = () => {
  const filteredApplications = getFilteredApplications();
  const totalApplications = filteredApplications.length;
  const totalPages = Math.max(1, Math.ceil(totalApplications / rowsPerPage));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const firstIndex = (currentPage - 1) * rowsPerPage;
  const currentApplications = filteredApplications.slice(firstIndex, firstIndex + rowsPerPage);

  applicationTableBody.replaceChildren();
  emptyState.hidden = totalApplications !== 0;
  document.querySelector(".application-table").hidden = totalApplications === 0;
  applicationCount.textContent = `${applications.length} ${applications.length === 1 ? "application" : "applications"}`;

  if (totalApplications === 0) {
    resultsSummary.textContent = applications.length === 0
      ? ""
      : "No applications match your search.";
  } else {
    resultsSummary.textContent = `Showing ${firstIndex + 1}–${Math.min(firstIndex + rowsPerPage, totalApplications)} of ${totalApplications}`;
  }

  currentApplications.forEach((application) => {
    const row = document.createElement("tr");
    addCell(row, application.companyName, "company-cell");
    addCell(row, application.post, "role-cell");
    addCell(row, formatDate(application.applyDate));

    const statusCell = document.createElement("td");
    statusCell.appendChild(createStatusSelect(application));
    row.appendChild(statusCell);

    addCell(row, application.note, "note-cell");
    row.appendChild(createAttachmentLink(application));

    const actionsCell = document.createElement("td");
    actionsCell.appendChild(createActionButton(
      "Edit",
      "small-button",
      () => openEditDialog(application),
      application,
    ));
    actionsCell.appendChild(createActionButton(
      "Delete",
      "small-button delete-button",
      () => deleteApplication(application),
      application,
    ));
    row.appendChild(actionsCell);
    applicationTableBody.appendChild(row);
  });

  renderPagination(totalPages);
};

const renderPagination = (totalPages) => {
  pagination.replaceChildren();

  if (totalPages <= 1 || getFilteredApplications().length === 0) {
    return;
  }

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "page-button";
  previousButton.textContent = "Previous";
  previousButton.disabled = currentPage === 1;
  previousButton.addEventListener("click", () => {
    currentPage -= 1;
    renderApplications();
  });
  pagination.appendChild(previousButton);

  for (let page = 1; page <= totalPages; page += 1) {
    const pageButton = document.createElement("button");
    pageButton.type = "button";
    pageButton.className = "page-button";
    pageButton.textContent = page;
    if (page === currentPage) {
      pageButton.setAttribute("aria-current", "page");
    }
    pageButton.addEventListener("click", () => {
      currentPage = page;
      renderApplications();
    });
    pagination.appendChild(pageButton);
  }

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "page-button";
  nextButton.textContent = "Next";
  nextButton.disabled = currentPage === totalPages;
  nextButton.addEventListener("click", () => {
    currentPage += 1;
    renderApplications();
  });
  pagination.appendChild(nextButton);
};

const loadApplications = async () => {
  if (!getToken()) {
    window.location.href = "../login/login.html";
    return;
  }

  pageMessage.textContent = "";

  try {
    const response = await axios.get(`${applicationsUrl}/all`, getRequestConfig());
    applications = response.data.applications || [];
    renderApplications();
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "../login/login.html";
      return;
    }

    applicationCount.textContent = "Unable to load applications";
    pageMessage.textContent = getErrorMessage(error, "Could not load your applications. Please try again.");
  }
};

const showDialog = () => {
  applicationDialog.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("companyName").focus();
};

const closeDialog = () => {
  applicationDialog.hidden = true;
  document.body.style.overflow = "";
  formMessage.textContent = "";
};

const openAddDialog = () => {
  applicationForm.reset();
  editingOriginalStatus = null;
  document.getElementById("applicationId").value = "";
  document.getElementById("currentAttachment").textContent = "PDF files up to 5 MB are supported.";
  document.getElementById("dialogTitle").textContent = "Add application";
  saveApplicationButton.textContent = "Save application";
  formMessage.textContent = "";
  updateInterviewDateField();
  showDialog();
};

const openEditDialog = (application) => {
  applicationForm.reset();
  editingOriginalStatus = application.status || "Applied";
  document.getElementById("applicationId").value = application.id;
  document.getElementById("companyName").value = application.companyName || "";
  document.getElementById("post").value = application.post || "";
  document.getElementById("applyDate").value = application.applyDate || "";
  document.getElementById("note").value = application.note || "";
  document.getElementById("currentAttachment").textContent = application.attachments
    ? "Upload a PDF to replace the current attachment, or leave this field empty to keep it."
    : "PDF files up to 5 MB are supported.";

  const statusField = document.getElementById("status");
  if (
    application.status &&
    !statusOptions.includes(application.status) &&
    !Array.from(statusField.options).some((option) => option.value === application.status)
  ) {
    const option = document.createElement("option");
    option.value = application.status;
    option.textContent = application.status;
    statusField.appendChild(option);
  }
  statusField.value = application.status || "Applied";
  updateInterviewDateField();

  document.getElementById("dialogTitle").textContent = "Edit application";
  saveApplicationButton.textContent = "Save changes";
  formMessage.textContent = "";
  showDialog();
};

const updateInterviewDateField = () => {
  const statusField = document.getElementById("status");
  const dateField = document.getElementById("interviewDate");
  const dateContainer = document.getElementById("interviewDateField");
  const needsInterviewDate = statusField.value === "Interviewing" && editingOriginalStatus !== "Interviewing";
  dateContainer.hidden = !needsInterviewDate;
  dateField.required = needsInterviewDate;
};

const openAttachment = async (application, directUrl) => {
  const newWindow = window.open("about:blank", "_blank");

  if (!newWindow) {
    pageMessage.className = "message";
    pageMessage.textContent = "Allow pop-ups to open the attachment.";
    return;
  }

  try {
    let attachmentUrl = directUrl;
    if (!attachmentUrl) {
      const response = await axios.get(
        `${applicationsUrl}/${application.id}/attachment`,
        getRequestConfig(),
      );
      attachmentUrl = response.data.attachmentUrl;
    }

    const url = new URL(attachmentUrl);
    if (url.protocol !== "https:") {
      throw new Error("Attachment URL is invalid");
    }

    newWindow.location = url.href;
  } catch (error) {
    newWindow.close();
    pageMessage.className = "message";
    pageMessage.textContent = getErrorMessage(error, "Could not open this attachment.");
  }
};

const updateStatus = async (applicationId, status) => {
  const application = applications.find((item) => String(item.id) === String(applicationId));
  if (status === "Interviewing" && application?.status !== "Interviewing") {
    openEditDialog(application);
    document.getElementById("status").value = status;
    updateInterviewDateField();
    return;
  }

  try {
    await axios.put(`${applicationsUrl}/${applicationId}`, { status }, getRequestConfig());
    if (application) {
      application.status = status;
    }
    pageMessage.className = "message success";
    pageMessage.textContent = "Application status updated.";
    renderApplications();
  } catch (error) {
    pageMessage.className = "message";
    pageMessage.textContent = getErrorMessage(error, "Could not update the application status.");
    renderApplications();
  }
};

const deleteApplication = async (application) => {
  const confirmed = window.confirm(`Delete the application to ${application.companyName}?`);
  if (!confirmed) {
    return;
  }

  try {
    await axios.delete(`${applicationsUrl}/${application.id}`, getRequestConfig());
    applications = applications.filter((item) => String(item.id) !== String(application.id));
    pageMessage.className = "message success";
    pageMessage.textContent = "Application deleted.";
    renderApplications();
  } catch (error) {
    pageMessage.className = "message";
    pageMessage.textContent = getErrorMessage(error, "Could not delete the application.");
  }
};

applicationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  saveApplicationButton.disabled = true;

  const applicationId = document.getElementById("applicationId").value;
  const applicationData = {
    companyName: document.getElementById("companyName").value.trim(),
    post: document.getElementById("post").value.trim(),
    applyDate: document.getElementById("applyDate").value,
    status: document.getElementById("status").value,
    note: document.getElementById("note").value.trim(),
  };
  const formData = new FormData();
  Object.entries(applicationData).forEach(([field, value]) => formData.append(field, value));

  if (applicationData.status === "Interviewing" && editingOriginalStatus !== "Interviewing") {
    formData.append("interviewDate", document.getElementById("interviewDate").value);
  }

  const attachment = document.getElementById("attachments").files[0];
  if (attachment) {
    if (!/\.pdf$/i.test(attachment.name)) {
      formMessage.textContent = "Only PDF attachments are supported.";
      saveApplicationButton.disabled = false;
      return;
    }
    if (attachment.size > 5 * 1024 * 1024) {
      formMessage.textContent = "Attachment must be 5 MB or smaller.";
      saveApplicationButton.disabled = false;
      return;
    }
    formData.append("attachments", attachment);
  }

  try {
    if (applicationId) {
      await axios.put(`${applicationsUrl}/${applicationId}`, formData, getRequestConfig());
    } else {
      await axios.post(`${applicationsUrl}/add`, formData, getRequestConfig());
    }

    closeDialog();
    pageMessage.className = "message success";
    pageMessage.textContent = applicationId ? "Application updated." : "Application added.";
    await loadApplications();
  } catch (error) {
    formMessage.textContent = getErrorMessage(error, "Could not save the application. Please try again.");
  } finally {
    saveApplicationButton.disabled = false;
  }
});

document.getElementById("addApplicationButton").addEventListener("click", openAddDialog);
document.getElementById("emptyAddButton").addEventListener("click", openAddDialog);
document.getElementById("closeDialogButton").addEventListener("click", closeDialog);
document.getElementById("cancelDialogButton").addEventListener("click", closeDialog);
applicationDialog.addEventListener("click", (event) => {
  if (event.target === applicationDialog) {
    closeDialog();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !applicationDialog.hidden) {
    closeDialog();
  }
});
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderApplications();
});
document.getElementById("status").addEventListener("change", updateInterviewDateField);

loadApplications();
