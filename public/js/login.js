const { useState } = React;
const root = ReactDOM.createRoot(document.getElementById("root"));

const savedUsername = localStorage.getItem("username");

function Login() {
   let [username, setUsername] = useState(savedUsername || "");
   let [password, setPassword] = useState("");
   let [remember, setRemember] = useState(savedUsername !== null);

   function login() {
      let body = JSON.stringify({ username: username, password: password });
      fetch("/login", { method: "POST", body: body })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
         if (data) {
            sessionStorage.setItem("token", data.token);
            if (remember) {
               localStorage.setItem("username", username);
            } else {
               localStorage.removeItem("username");
            }
            openPage("mainmenu.html");
         } else {
            alert("Incorrect username or password.");
         }
      })
      .catch((error) => alert("Error: "+error));
   }

   return (
      <>
         <h1>Login</h1>
         <p><label>Username: <input value={username} onChange={(event) => setUsername(event.target.value)}/></label></p>
         <p><label>Password: <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}/></label></p>
         <p><label><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)}/> Remember username</label></p>
         <p>
            <button onClick={login}>
               Login
            </button>
         </p>
         <p>
            <button onClick={openPage.bind(null, "newaccount.html")}>
               Create Account
            </button>
         </p>
      </>
   );
}

root.render(<Login/>);