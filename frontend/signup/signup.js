const signupForm = document.getElementById("signupForm");
const message = document.getElementById("message");

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = e.target.name.value;
  const email = e.target.email.value;
  const phone = e.target.phone.value;
  const password = e.target.password.value;

  try {
    const response = await axios.post(
      "http://localhost:3000/user/signup",
      {
        name,
        email,
        phone,
        password,
      },
    );

    alert(response.data.message);

    window.location.href = "../login/login.html";
  } catch (err) {
    message.style.color = "red";

    message.innerText = err.response
      ? err.response.data.message
      : "Unable to connect to server";
  }
});