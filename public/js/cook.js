const { useState, useEffect } = React;
const root = ReactDOM.createRoot(document.getElementById("root"));
const token = sessionStorage.getItem("token");
const me = Number(token);

// Station rows: ingredients on top, cooking and assembly below
const views = {
   Burger: [["Bun", "Patty", "Cheese", "Mayonnaise"], ["Grill", "Assembly"]],
   Pizza: [["Dough", "Pizza Sauce", "Cheese", "Pepperoni"], ["Oven", "Assembly"]],
   Stew: [["Water", "Potato", "Carrot", "Beef"], ["Stove", "Pot"]]
};

const recipes = {
   Burger: [
      { click: "Patty", text: "Click Patty to pick up a patty" },
      { click: "Grill", text: "Click Grill to move the patty there" },
      { click: "Grill", text: "Click Grill to flip the patty", wait: [5, 6] },
      { click: "Grill", text: "Click Grill to move the patty to Assembly", wait: [5, 6] },
      { click: "Bun", text: "Click Bun" },
      { click: "Patty", text: "Click Patty" },
      { click: "Cheese", text: "Click Cheese" },
      { click: "Mayonnaise", text: "Click Mayonnaise" }
   ],
   Pizza: [
      { click: "Dough", text: "Click Dough to move it to Assembly" },
      { click: "Assembly", text: "Click Assembly to flatten the dough" },
      { click: "Pizza Sauce", text: "Click Pizza Sauce" },
      { click: "Cheese", text: "Click Cheese" },
      { click: "Pepperoni", text: "Click Pepperoni" },
      { click: "Oven", text: "Click Oven to move the pizza there" },
      { click: "Oven", text: "Click Oven to remove the pizza", wait: [10, 12] }
   ],
   Stew: [
      { click: "Water", text: "Click Water and add it to the Pot" },
      { click: "Potato", text: "Click Potato and add it to the Pot" },
      { click: "Carrot", text: "Click Carrot and add it to the Pot" },
      { click: "Beef", text: "Click Beef and add it to the Pot" },
      { click: "Pot", text: "Click Pot to pick up the pot" },
      { click: "Stove", text: "Click Stove to move the pot there" },
      { click: "Stove", text: "Click Stove to remove the pot", wait: [12, 14] }
   ]
};

let websocket = null;

function newDish() {
   return { step: 0, at: Date.now() };
}

function newDishes() {
   return { Burger: newDish(), Pizza: newDish(), Stew: newDish() };
}

function endText(game) {
   if (game.left)
      return "The other player gave up. Congrats!";
   if (game.winner === me)
      return "You completed all 5 orders first! You win!";
   return "Your opponent completed all 5 orders first. You lose.";
}

// Join PvP game
function playLive(showGame) {
   let url = (location.protocol === "https:" ? "wss://" : "ws://") + location.host;
   websocket = new WebSocket(url);

   websocket.onopen = () => {
      websocket.send(JSON.stringify({ type: "join", token: token }));
   };

   websocket.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "game") {
         showGame(msg.game);
      }
   };
}

// Cook page
function Cook() {
   let [game, setGame] = useState(null);
   let [served, setServed] = useState([]);
   let [selected, setSelected] = useState(null);
   let [dishes, setDishes] = useState(newDishes);
   let [message, setMessage] = useState("");
   let [now, setNow] = useState(Date.now());
   let [flash, setFlash] = useState(null);
   let over = game !== null && game.over !== null;
   let started = game !== null && game.start !== null;
   let current = selected === null ? null : game.orders[selected];

   // Start game
   useEffect(() => {
      playLive(setGame);
   }, []);

   // Update station timers
   useEffect(() => {
      if (started && !over) {
         setNow(Date.now());
         let loop = setInterval(() => setNow(Date.now()), 100);
         return () => clearInterval(loop);
      }
   }, [started, over]);

   // Wrong flash
   function highlight(name) {
      setFlash(name);
      setTimeout(() => setFlash(null), 500);
   }

   function stationLabel(button) {
      let state = dishes[current];
      let step = recipes[current][state.step];
      if (!step || !step.wait || step.click !== button)
         return button;
      let [min, max] = step.wait;
      let elapsed = (now - state.at) / 1000;
      return button + (elapsed < min ? " (ready in " + Math.ceil(min - elapsed) + "s)" : " (now! " + Math.ceil(max - elapsed) + "s left)");
   }

   // Do the next step if correct
   function press(button) {
      let state = dishes[current];
      let step = recipes[current][state.step];
      if (!step)
         return;
      let elapsed = (Date.now() - state.at) / 1000;

      if (step.wait && elapsed > step.wait[1]) {
         highlight(button);
         setMessage("Overcooked! Restart!");
      } else if (step.click !== button) {
         highlight(button);
         setMessage("Wrong, you donut!");
      } else if (step.wait && elapsed < step.wait[0]) {
         highlight(button);
         setMessage("Not yet!");
      } else {
         setDishes({ ...dishes, [current]: { step: state.step + 1, at: Date.now() } });
         setMessage("");
      }
   }

   // Pick a ticket
   function selectTicket(i) {
      setSelected(i);
      setMessage("");
   }

   // Serve finished dish
   function serve() {
      if (websocket.readyState !== WebSocket.OPEN)
         return;
      if (selected === null) {
         setMessage("Click a ticket first.");
      } else if (dishes[current].step < recipes[current].length) {
         setMessage("This dish is not finished.");
      } else {
         websocket.send(JSON.stringify({ type: "serve" }));
         setServed(served.concat(selected));
         setDishes({ ...dishes, [current]: newDish() });
         setSelected(null);
         setMessage(current + " served!");
      }
   }

   // Restart current dish
   function restart() {
      if (selected !== null) {
         setDishes({ ...dishes, [current]: newDish() });
      }
   }

   function flashClass(name) {
      return flash === name ? "wrong" : "";
   }

   return (
      <>
         <p><MainMenuButton/></p>
         <p><LogoutButton/></p>
         <h1>PvP Cook</h1>
         <p>Rules: The first player to complete all 5 customer orders wins. Select a ticket, then follow the recipe. Click the cooking station when it says "now!" to avoid burning your food. Restart to throw away and redo the current dish.</p>
         <p>{!started && "Waiting..."}</p>
         <p>{over && endText(game)}</p>
         {started && (
            <div>
               <p>
                  Tickets:
                  {game.orders.map((order, i) => (
                     <button key={i} disabled={over || served.includes(i)} onClick={selectTicket.bind(null, i)}>
                        Ticket {i + 1}: {order}{served.includes(i) ? " ✔" : ""}
                     </button>
                  ))}
               </p>
               {current && views[current].map((row, r) => (
                  <p key={r}>
                     {row.map((button) => (
                        <button key={button} className={flashClass(button)} disabled={over} onClick={press.bind(null, button)}>
                           {stationLabel(button)}
                        </button>
                     ))}
                  </p>
               ))}
               <ol>
                  {current && recipes[current].concat({ text: "Click Serve" }).map((step, i) => (
                     <li key={i}>{step.text}</li>
                  ))}
               </ol>
               <p>
                  <button disabled={over} onClick={serve}>Serve</button>
                  <button disabled={over} onClick={restart}>Restart</button>
               </p>
               <p>{message}</p>
            </div>
         )}
      </>
   );
}

root.render(<Cook/>);