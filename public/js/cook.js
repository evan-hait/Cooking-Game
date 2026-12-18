const root = ReactDOM.createRoot(document.getElementById("root"));

let url = (location.protocol === "https:" ? "wss://" : "ws://") + location.host;
let websocket = new WebSocket(url);

const headers = { Authorization: sessionStorage.getItem("token") };

async function loginCheck() {
    const res = await fetch("/account", { headers });
    if (!res.ok) {
        location.href = "index.html";
    }
}

loginCheck();

function Cook() {
    return (
        <>
            <h1>PvP Cook</h1>
            <p>Rules: The first player to complete all 5 customer orders wins. Select a ticket, then follow the recipe. Click the cooking station when it says "now!" to avoid burning your food. Restart to throw away and redo the current dish.</p>
        </>
    );
}

root.render(<Cook/>);