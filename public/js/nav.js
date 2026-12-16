function openPage(page) {
   location.href = page;
}

function checkLogin() {
   let open = ["/", "/index.html", "/newaccount.html"].includes(location.pathname);
   if (!open && !sessionStorage.getItem("token"))
      openPage("index.html");
}

window.addEventListener("pageshow", checkLogin);

function logout() {
   sessionStorage.removeItem("token");
   openPage("index.html");
}

function MainMenuButton() {
   return (
      <button onClick={openPage.bind(null, "mainmenu.html")}>
         Main Menu
      </button>
   );
}

function LogoutButton() {
   return (
      <button onClick={logout}>
         Logout
      </button>
   );
}