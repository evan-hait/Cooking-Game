const express = require("express");
const http = require("http");
const fs = require("fs");
const { WebSocketServer } = require("ws");
const app = express();

const web_files = express.static("public");
app.use(web_files);
app.use(express.json({ type: "*/*" }));

// Load account
app.use((req, res, next) => {
    req.data = parseAccounts();
    req.target = req.data.accounts.find((a) => String(a.id) === req.headers.authorization);
    next();
});

// Create account
app.post("/register", (req, res) => {
    const id = req.data.nextId++;
    req.data.accounts.push({ username: req.body.username, password: req.body.password, id: id });
    fs.writeFileSync("accounts.json", JSON.stringify(req.data));
    res.json({ token: id });
});

// Login
app.post("/login", (req, res) => {
    const account = req.data.accounts.find((a) => a.username === req.body.username && a.password === req.body.password);
    if (account) {
        res.json({ token: account.id });
    } else {
        res.status(401).end();
    }
});

// Leaderboard rankings
app.get("/leaderboard", (req, res) => {
    req.data.accounts.sort((a, b) => (b.wins || 0) - (a.wins || 0));
    res.json(req.data.accounts.map((a, i) => ({
        rank: i + 1,
        username: a.username,
        wins: a.wins || 0
    })));
});

// Require login
app.use("/account", (req, res, next) => {
    if (req.target) {
        next();
    } else {
        res.status(401).end();
    }
});

// Account details
app.get("/account", (req, res) => {
    req.data.accounts.sort((a, b) => (b.wins || 0) - (a.wins || 0));
    res.json({
        username: req.target.username,
        wins: req.target.wins || 0,
        losses: req.target.losses || 0,
        rank: req.data.accounts.indexOf(req.target) + 1
    });
});

const server = http.createServer(app);
const websocket = new WebSocketServer({ server });

const games = [];
const sockets = {};
const dishes = ["Burger", "Pizza", "Stew"];

function parseAccounts() {
    return JSON.parse(fs.readFileSync("accounts.json"));
}

function joinGame(socket, token) {
    const target = parseAccounts().accounts.find((a) => String(a.id) === String(token));
    if (target) {
        let game = games.find((g) => g.players.length === 1);
        if (game) {
            game.players.push(target.id);
            game.start = Date.now();
        } else {
            game = newGame(target.id);
        }
        socket.player = target.id;
        socket.game = game;
        sockets[target.id] = socket;
        sendGame(game);
    }
}

function leaveGame(socket) {
    const game = socket.game;
    if (game && !game.over) {
        if (game.start) {
            game.left = true;
            finish(game, game.players.find((p) => p !== socket.player));
        } else {
            games.splice(games.indexOf(game), 1);
        }
    }
}

function newGame(player) {
    const orders = [0, 1, 2, 3, 4].map(() => dishes[Math.floor(Math.random() * 3)]);
    const game = {
        players: [player],
        orders: orders,
        done: {},
        start: null,
        over: null
    };
    games.push(game);
    return game;
}

function sendGame(game) {
    const msg = JSON.stringify({ type: "game", game: game });
    game.players.forEach((p) => {
        if (sockets[p].readyState === 1) {
            sockets[p].send(msg);
        }
    });
}

function serveFood(game, player) {
    if (game && !game.over && game.start) {
        game.done[player] = (game.done[player] || 0) + 1;
        if (game.done[player] === 5) {
            finish(game, player);
        }
    }
}

// First to 5 wins
function finish(game, winner) {
    game.over = true;
    game.winner = winner;
    const data = parseAccounts();
    game.players.forEach((p) => {
        const account = data.accounts.find((a) => a.id === p);
        if (p === winner) {
            account.wins = (account.wins || 0) + 1;
        } else {
            account.losses = (account.losses || 0) + 1;
        }
    });
    fs.writeFileSync("accounts.json", JSON.stringify(data));
    sendGame(game);
}

// Live messages
websocket.on("connection", (socket) => {
    socket.on("message", (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.type === "join") {
            joinGame(socket, msg.token);
        } else if (msg.type === "serve") {
            serveFood(socket.game, socket.player);
        }
    });
    socket.on("close", () => leaveGame(socket));
});

const port = process.env.PORT || 3000;
server.listen(port, function() {
    console.log("Listening on http://localhost:" + port + "...");
});