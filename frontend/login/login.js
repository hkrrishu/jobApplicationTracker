const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = e.target.email.value;
  const password = e.target.password.value;

  try {
    const response = await axios.post(
      "http://localhost:3000/user/login",
      {
        email,
        password,
      },
    );

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("userId", response.data.userId);
    localStorage.setItem("name", response.data.name);
    localStorage.setItem("email", response.data.email);

    window.location.href = "../index.html";
  } catch (err) {
    message.style.color = "red";

    message.innerText = err.response
      ? err.response.data.message
      : "Unable to connect to server";
  }
});