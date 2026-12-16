const root = ReactDOM.createRoot(document.getElementById("root"));

function MainMenu() {
   return (
      <>
         <p><LogoutButton/></p>
         <h1>Main Menu</h1>
         <p>
            <button onClick={openPage.bind(null, "cook.html")}>
               PvP Cook
            </button>
         </p>
         <p>
            <button onClick={openPage.bind(null, "leaderboard.html")}>
               Leaderboard
            </button>
         </p>
         <p>
            <button onClick={openPage.bind(null, "account.html")}>
               Account
            </button>
         </p>
      </>
   );
}

root.render(<MainMenu/>);