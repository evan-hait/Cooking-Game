const { useState, useEffect } = React;
const root = ReactDOM.createRoot(document.getElementById("root"));

function Account() {
   let [account, setAccount] = useState(null);

   useEffect(() => {
      fetch("/account", { headers: { authorization: sessionStorage.getItem("token") } })
      .then((res) => res.json())
      .then((data) => setAccount(data))
      .catch((error) => alert("Error: "+error));
   }, []);

   let details = account || {};

   return (
      <>
         <p><MainMenuButton/></p>
         <p><LogoutButton/></p>
         <h1>Account</h1>
         <p>Username: {details.username}</p>
         <p>Wins: {details.wins}</p>
         <p>Losses: {details.losses}</p>
         <p>Leaderboard Rank: {details.rank}</p>
      </>
   );
}

root.render(<Account/>);