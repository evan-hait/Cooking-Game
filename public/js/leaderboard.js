const { useState, useEffect } = React;
const root = ReactDOM.createRoot(document.getElementById("root"));

function Leaderboard() {
   let [entries, setEntries] = useState([]);

   useEffect(() => {
      fetch("/leaderboard")
      .then((res) => res.json())
      .then((data) => setEntries(data))
      .catch((error) => alert("Error: "+error));
   }, []);

   return (
      <>
         <p><MainMenuButton/></p>
         <p><LogoutButton/></p>
         <h1>Leaderboard</h1>
         <table>
            <tbody>
               <tr><th>Rank</th><th>Username</th><th>Wins</th></tr>
               {entries.map((entry, i) => (
                  <tr key={i}><td>{entry.rank}</td><td>{entry.username}</td><td>{entry.wins}</td></tr>
               ))}
            </tbody>
         </table>
      </>
   );
}

root.render(<Leaderboard/>);