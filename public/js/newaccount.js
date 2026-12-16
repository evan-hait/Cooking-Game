const { useState } = React;
const root = ReactDOM.createRoot(document.getElementById("root"));

function NewAccount() {
   let [username, setUsername] = useState("");
   let [password, setPassword] = useState("");

   function create() {
      if (username && password) {
         let body = JSON.stringify({ username: username, password: password });
         fetch("/register", { method: "POST", body: body })
         .then((res) => res.json())
         .then((data) => {
            sessionStorage.setItem("token", data.token);
            openPage("mainmenu.html");
         })
         .catch((error) => alert("Error: "+error));
      } else {
         alert("Please enter both a username and a password.");
      }
   }

   return (
      <>
         <h1>Create Account</h1>
         <p><label>Username: <input value={username} onChange={(event) => setUsername(event.target.value)}/></label></p>
         <p><label>Password: <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}/></label></p>
         <p>
            <button onClick={create}>
               Create Account
            </button>
         </p>
      </>
   );
}

root.render(<NewAccount/>);