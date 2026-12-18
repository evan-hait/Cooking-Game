const form = document.getElementById("login-form");
const error = document.getElementById("login-error");
const username = document.getElementById("username");
const password = document.getElementById("password");
const remember = document.getElementById("remember");

const savedUsername = localStorage.getItem("username");
if (savedUsername) {
    username.value = savedUsername;
    remember.checked = true;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const body = JSON.stringify({ username: username.value, password: password.value });
    const res = await fetch("/login", { method: "POST", body });
    if (res.ok) {
        const { token } = await res.json();
        sessionStorage.setItem("token", token);
        if (remember.checked) {
            localStorage.setItem("username", username.value);
        } else {
            localStorage.removeItem("username");
        }
        location.href = "mainmenu.html";
    } else {
        error.hidden = false;
    }
});