document.getElementById("register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    if (username && password) {
        await fetch("/register", { method: "POST", body: JSON.stringify({ username, password }) });
        location.href = "index.html";
    } else {
        alert("Please enter both a username and a password.");
    }
});