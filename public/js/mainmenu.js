const headers = { Authorization: sessionStorage.getItem("token") };

async function loginCheck() {
    const res = await fetch("/account", { headers });
    if (!res.ok) {
        location.href = "index.html";
    }
}

loginCheck();