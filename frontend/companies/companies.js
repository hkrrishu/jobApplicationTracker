const apiUrl = "http://localhost:3000/companies";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("companyForm");
const backdrop = document.getElementById("dialogBackdrop");
let companies = [];
let currentPage = 1;

const requestConfig = () => ({ headers: { Authorization: localStorage.getItem("token") } });
const showError = (error) => error.response?.data?.message || "Something went wrong. Please try again.";

const addCell = (row, value) => {
  const cell = document.createElement("td");
  cell.textContent = value || "—";
  row.appendChild(cell);
  return cell;
};

const filteredCompanies = () => {
  const search = searchInput.value.trim().toLowerCase();
  return companies.filter((company) => {
    return [company.companyName, company.industry, company.contactDetails]
      .some((value) => String(value || "").toLowerCase().includes(search));
  });
};

const renderPagination = (pageCount) => {
  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount <= 1) return;

  for (let page = 1; page <= pageCount; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = page;
    if (page === currentPage) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      currentPage = page;
      renderCompanies();
    });
    pagination.appendChild(button);
  }
};

const renderCompanies = () => {
  const filtered = filteredCompanies();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${companies.length} ${companies.length === 1 ? "company" : "companies"}`;
  document.getElementById("companiesTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : companies.length ? "No companies match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((company) => {
    const row = document.createElement("tr");
    addCell(row, company.companyName);
    addCell(row, company.industry);
    addCell(row, company.companySize ? Number(company.companySize).toLocaleString() : "—");
    addCell(row, company.contactDetails);
    addCell(row, company.note);
    const actions = document.createElement("td");
    actions.appendChild(makeActionButton("Edit", "button-small", () => openEditDialog(company)));
    actions.appendChild(makeActionButton("Delete", "button-small button-delete", () => deleteCompany(company)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });

  renderPagination(pageCount);
};

const makeActionButton = (label, className, action) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
};

const loadCompanies = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    companies = response.data.companies || [];
    renderCompanies();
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
  document.getElementById("dialogTitle").textContent = "Add company";
  document.getElementById("saveButton").textContent = "Save company";
  openDialog();
};

const openEditDialog = (company) => {
  form.reset();
  document.getElementById("itemId").value = company.id;
  document.getElementById("companyName").value = company.companyName || "";
  document.getElementById("industry").value = company.industry || "";
  document.getElementById("companySize").value = company.companySize || "";
  document.getElementById("contactDetails").value = company.contactDetails || "";
  document.getElementById("note").value = company.note || "";
  document.getElementById("dialogTitle").textContent = "Edit company";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const deleteCompany = async (company) => {
  if (!window.confirm(`Delete ${company.companyName} from your companies?`)) return;
  try {
    await axios.delete(`${apiUrl}/${company.id}`, requestConfig());
    companies = companies.filter((item) => String(item.id) !== String(company.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Company deleted.";
    renderCompanies();
  } catch (error) {
    pageMessage.className = "feature-message";
    pageMessage.textContent = showError(error);
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  const id = document.getElementById("itemId").value;
  const sizeValue = document.getElementById("companySize").value;
  const data = {
    companyName: document.getElementById("companyName").value.trim(),
    industry: document.getElementById("industry").value.trim(),
    companySize: sizeValue ? Number(sizeValue) : null,
    contactDetails: document.getElementById("contactDetails").value.trim(),
    note: document.getElementById("note").value.trim(),
  };

  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Company updated." : "Company added.";
    await loadCompanies();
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
  renderCompanies();
});

loadCompanies();
