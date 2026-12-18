const express = require("express");
const http = require("http");
const fs = require("fs");
const { WebSocketServer } = require("ws");
const app = express();

const web_files = express.static("public");
app.use(web_files);

app.use(async (req, res) => {
    let body = "";
    for await (const chunk of req) {
        body += chunk;
    }

    const data = JSON.parse(fs.readFileSync("accounts.json"));
    const target = data.accounts.find((a) => String(a.id) === req.headers.authorization);

    if (req.method === "POST" && req.url === "/register") {
        const id = data.nextId++;
        data.accounts.push({ ...JSON.parse(body), id });
        fs.writeFileSync("accounts.json", JSON.stringify(data));
        res.end();
    } else if (req.method === "POST" && req.url === "/login") {
        const login = JSON.parse(body);
        const account = data.accounts.find((a) => a.username === login.username && a.password === login.password);
        if (account) {
            res.end(JSON.stringify({ token: account.id }));
        } else {
            res.writeHead(401).end();
        }
    } else if (req.method === "GET" && req.url === "/account") {
        if (target) {
            res.end(JSON.stringify({ username: target.username }));
        } else {
            res.writeHead(401).end();
        }
    } else {
        res.writeHead(404).end();
    }
});

const server = http.createServer(app);
const websocket = new WebSocketServer({ server });

server.listen(process.env.PORT || 3000, () => console.log("http://localhost:3000"));