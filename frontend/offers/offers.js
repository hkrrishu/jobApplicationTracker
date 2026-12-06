const apiUrl = "http://localhost:3000/offers";
const rowsPerPage = 10;
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const pageMessage = document.getElementById("pageMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("offerForm");
const backdrop = document.getElementById("dialogBackdrop");
let offers = [];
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

const filteredOffers = () => {
  const search = searchInput.value.trim().toLowerCase();
  return offers.filter((offer) => `${offer.companyName} ${offer.post}`.toLowerCase().includes(search));
};

const renderOffers = () => {
  const filtered = filteredOffers();
  const pageCount = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  currentPage = Math.min(currentPage, pageCount);
  const start = (currentPage - 1) * rowsPerPage;
  tableBody.replaceChildren();
  document.getElementById("itemCount").textContent = `${offers.length} ${offers.length === 1 ? "offer" : "offers"}`;
  document.getElementById("itemsTable").hidden = filtered.length === 0;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("resultsSummary").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + rowsPerPage, filtered.length)} of ${filtered.length}`
    : offers.length ? "No offers match your search." : "";

  filtered.slice(start, start + rowsPerPage).forEach((offer) => {
    const row = document.createElement("tr");
    [offer.companyName, offer.post, dateLabel(offer.lastDate)].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value || "—";
      row.appendChild(cell);
    });
    const actions = document.createElement("td");
    actions.appendChild(makeButton("Edit", "button-small", () => openEditDialog(offer)));
    actions.appendChild(makeButton("Delete", "button-small button-delete", () => deleteOffer(offer)));
    row.appendChild(actions);
    tableBody.appendChild(row);
  });

  const pagination = document.getElementById("pagination");
  pagination.replaceChildren();
  if (pageCount > 1) {
    for (let page = 1; page <= pageCount; page += 1) {
      const button = makeButton(String(page), "", () => {
        currentPage = page;
        renderOffers();
      });
      if (page === currentPage) button.setAttribute("aria-current", "page");
      pagination.appendChild(button);
    }
  }
};

const loadOffers = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }
  try {
    const response = await axios.get(apiUrl, requestConfig());
    offers = response.data.offers || [];
    renderOffers();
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
  document.getElementById("dialogTitle").textContent = "Add offer";
  document.getElementById("saveButton").textContent = "Save offer";
  openDialog();
};

const openEditDialog = (offer) => {
  form.reset();
  document.getElementById("itemId").value = offer.id;
  document.getElementById("companyName").value = offer.companyName || "";
  document.getElementById("post").value = offer.post || "";
  document.getElementById("lastDate").value = dateLabel(offer.lastDate) === "—" ? "" : dateLabel(offer.lastDate);
  document.getElementById("dialogTitle").textContent = "Edit offer";
  document.getElementById("saveButton").textContent = "Save changes";
  openDialog();
};

const deleteOffer = async (offer) => {
  if (!window.confirm(`Delete the offer from ${offer.companyName}?`)) return;
  try {
    await axios.delete(`${apiUrl}/${offer.id}`, requestConfig());
    offers = offers.filter((item) => String(item.id) !== String(offer.id));
    pageMessage.className = "feature-message success";
    pageMessage.textContent = "Offer deleted.";
    renderOffers();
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
    lastDate: document.getElementById("lastDate").value,
  };
  try {
    if (id) await axios.put(`${apiUrl}/${id}`, data, requestConfig());
    else await axios.post(apiUrl, data, requestConfig());
    closeDialog();
    pageMessage.className = "feature-message success";
    pageMessage.textContent = id ? "Offer updated." : "Offer added.";
    await loadOffers();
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
  renderOffers();
});

loadOffers();
