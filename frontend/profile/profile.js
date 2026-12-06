const profileUrl = "http://localhost:3000/user/profile";
const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("profileMessage");
const saveProfileButton = document.getElementById("saveProfileButton");

const requestConfig = () => ({ headers: { Authorization: localStorage.getItem("token") } });
const showError = (error) => error.response?.data?.message || "Something went wrong. Please try again.";

const loadProfile = async () => {
  if (!localStorage.getItem("token")) {
    window.location.href = "../login/login.html";
    return;
  }

  try {
    const response = await axios.get(profileUrl, requestConfig());
    document.getElementById("name").value = response.data.user.name || "";
    document.getElementById("email").value = response.data.user.email || "";
    document.getElementById("phone").value = response.data.user.phone || "";
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "../login/login.html";
      return;
    }
    profileMessage.textContent = showError(error);
  }
};

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  profileMessage.className = "feature-message";
  profileMessage.textContent = "";
  saveProfileButton.disabled = true;

  const profile = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
  };

  try {
    const response = await axios.put(profileUrl, profile, requestConfig());
    localStorage.setItem("name", response.data.user.name);
    localStorage.setItem("email", response.data.user.email);
    profileMessage.className = "feature-message success";
    profileMessage.textContent = response.data.message;
  } catch (error) {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "../login/login.html";
      return;
    }
    profileMessage.textContent = showError(error);
  } finally {
    saveProfileButton.disabled = false;
  }
});

loadProfile();
