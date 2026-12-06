const apiUrl = "http://localhost:3000";
const token = localStorage.getItem("token");
const pageMessage = document.getElementById("pageMessage");
let interviews = [];
let calendarDate = new Date();

if (!token) {
  window.location.href = "login/login.html";
}

const requestConfig = () => ({ headers: { Authorization: token } });
const showError = (error) => error.response?.data?.message || "Unable to load your dashboard. Please try again.";
const dateParts = (value) => {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) };
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : { year: date.getFullYear(), month: date.getMonth(), day: date.getDate() };
};
const formatDate = (value, options = { month: "short", day: "numeric" }) => {
  const parts = dateParts(value);
  if (!parts) return "Date not set";
  return new Date(parts.year, parts.month, parts.day).toLocaleDateString(undefined, options);
};
const escapeClass = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const handleRequestError = (error) => {
  if (error.response?.status === 401) {
    ["token", "userId", "name", "email"].forEach((key) => localStorage.removeItem(key));
    window.location.href = "login/login.html";
    return;
  }
  pageMessage.textContent = showError(error);
};

const renderApplications = (applications) => {
  document.getElementById("applicationTotal").textContent = applications.length;
  const positiveStatuses = applications.filter((application) => ["Interviewing", "Offered"].includes(application.status)).length;
  const responseRate = applications.length ? Math.round((positiveStatuses / applications.length) * 100) : 0;
  document.getElementById("responseRate").textContent = `${responseRate}%`;

  const recentList = document.getElementById("recentApplications");
  recentList.replaceChildren();
  if (!applications.length) {
    recentList.innerHTML = '<p class="empty-text">No applications yet. <a href="applications/applications.html">Add your first application</a>.</p>';
    return;
  }

  applications.slice(0, 5).forEach((application) => {
    const row = document.createElement("div");
    row.className = "recent-item";
    const avatar = document.createElement("div");
    avatar.className = "company-avatar";
    avatar.textContent = (application.companyName || "?").trim().charAt(0).toUpperCase();
    const details = document.createElement("div");
    details.className = "recent-details";
    const company = document.createElement("strong");
    company.textContent = application.companyName || "Company";
    const role = document.createElement("span");
    role.textContent = `${application.post || "Role"} · Applied ${formatDate(application.applyDate)}`;
    details.append(company, role);
    const status = document.createElement("span");
    status.className = `status-pill ${escapeClass(application.status)}`;
    status.textContent = application.status || "Applied";
    row.append(avatar, details, status);
    recentList.appendChild(row);
  });
};

const renderUpcomingInterviews = () => {
  const container = document.getElementById("upcomingInterviews");
  container.replaceChildren();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = interviews
    .filter((interview) => {
      const parts = dateParts(interview.interviewDate);
      return parts && new Date(parts.year, parts.month, parts.day) >= today;
    })
    .sort((first, second) => String(first.interviewDate).localeCompare(String(second.interviewDate)))
    .slice(0, 3);

  if (!upcoming.length) {
    const empty = document.createElement("p");
    empty.className = "empty-text";
    empty.textContent = "No upcoming interviews scheduled.";
    container.appendChild(empty);
    document.getElementById("upcomingInterviewText").textContent = "No upcoming interviews";
    return;
  }

  document.getElementById("upcomingInterviewText").textContent = `${upcoming.length} upcoming interview${upcoming.length === 1 ? "" : "s"}`;
  upcoming.forEach((interview) => {
    const row = document.createElement("div");
    row.className = "upcoming-item";
    const company = document.createElement("strong");
    company.textContent = interview.companyName || interview.post || "Interview";
    const date = document.createElement("span");
    date.textContent = formatDate(interview.interviewDate);
    row.append(company, date);
    container.appendChild(row);
  });
};

const renderCalendar = () => {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  document.getElementById("calendarMonth").textContent = calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const grid = document.getElementById("calendarGrid");
  grid.replaceChildren();
  ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].forEach((day) => {
    const label = document.createElement("span");
    label.className = "calendar-day-name";
    label.textContent = day;
    grid.appendChild(label);
  });

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const today = new Date();
  const interviewDates = new Set(interviews.map((interview) => {
    const parts = dateParts(interview.interviewDate);
    return parts ? `${parts.year}-${parts.month}-${parts.day}` : "";
  }));

  for (let index = 0; index < 42; index += 1) {
    let dateYear = year;
    let dateMonth = month;
    let day = index - firstWeekday + 1;
    let outside = false;
    if (day < 1) {
      day = daysInPreviousMonth + day;
      dateMonth -= 1;
      outside = true;
      if (dateMonth < 0) { dateMonth = 11; dateYear -= 1; }
    } else if (day > daysInMonth) {
      day -= daysInMonth;
      dateMonth += 1;
      outside = true;
      if (dateMonth > 11) { dateMonth = 0; dateYear += 1; }
    }

    const cell = document.createElement("span");
    const isToday = dateYear === today.getFullYear() && dateMonth === today.getMonth() && day === today.getDate();
    const hasInterview = interviewDates.has(`${dateYear}-${dateMonth}-${day}`);
    cell.className = `calendar-date${outside ? " outside" : ""}${isToday ? " today" : ""}${hasInterview ? " has-interview" : ""}`;
    cell.textContent = day;
    if (hasInterview) cell.setAttribute("aria-label", `${dateYear}-${String(dateMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}, interview scheduled`);
    grid.appendChild(cell);
  }
};

const renderTodos = (notes) => {
  const list = document.getElementById("todoList");
  list.replaceChildren();
  const openNotes = notes.filter((note) => !note.completed).slice(0, 4);
  if (!openNotes.length) {
    const empty = document.createElement("p");
    empty.className = "empty-text";
    empty.textContent = notes.length ? "You’re all caught up." : "No tasks yet. Add one above.";
    list.appendChild(empty);
    return;
  }

  openNotes.forEach((note) => {
    const row = document.createElement("label");
    row.className = "todo-item";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", "Mark task complete");
    checkbox.addEventListener("change", async () => {
      checkbox.disabled = true;
      try {
        await axios.put(`${apiUrl}/notes/${note.id}`, { completed: true }, requestConfig());
        loadDashboard();
      } catch (error) {
        checkbox.checked = false;
        checkbox.disabled = false;
        handleRequestError(error);
      }
    });
    const text = document.createElement("span");
    text.textContent = note.content;
    row.append(checkbox, text);
    list.appendChild(row);
  });
};

const loadDashboard = async () => {
  if (!token) return;
  pageMessage.textContent = "";
  try {
    const [applicationResponse, interviewResponse, offerResponse, noteResponse] = await Promise.all([
      axios.get(`${apiUrl}/applications/all`, requestConfig()),
      axios.get(`${apiUrl}/interviews`, requestConfig()),
      axios.get(`${apiUrl}/offers`, requestConfig()),
      axios.get(`${apiUrl}/notes`, requestConfig()),
    ]);
    const applications = applicationResponse.data.applications || [];
    interviews = interviewResponse.data.interviews || [];
    const offers = offerResponse.data.offers || [];
    const notes = noteResponse.data.notes || [];
    document.getElementById("interviewTotal").textContent = interviews.length;
    document.getElementById("offerTotal").textContent = offers.length;
    renderApplications(applications);
    renderUpcomingInterviews();
    renderTodos(notes);
    renderCalendar();
  } catch (error) {
    handleRequestError(error);
  }
};

const name = localStorage.getItem("name") || "there";
document.getElementById("userName").textContent = name.split(" ")[0];
document.getElementById("userInitial").textContent = name.trim().charAt(0).toUpperCase() || "T";
document.getElementById("previousMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});
document.getElementById("nextMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});
document.getElementById("logoutButton").addEventListener("click", () => {
  ["token", "userId", "name", "email"].forEach((key) => localStorage.removeItem(key));
  window.location.href = "login/login.html";
});
document.getElementById("quickNoteForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.getElementById("quickNote");
  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  try {
    await axios.post(`${apiUrl}/notes`, { content: input.value.trim() }, requestConfig());
    input.value = "";
    await loadDashboard();
  } catch (error) {
    handleRequestError(error);
  } finally {
    button.disabled = false;
  }
});

renderCalendar();
loadDashboard();
