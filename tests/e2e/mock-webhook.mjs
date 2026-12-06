// Stands in for the client's booking webhook during end-to-end tests.
// POST /hook stores a booking request; GET /requests lists what arrived.
import { createServer } from "node:http";

const port = Number(process.env.MOCK_WEBHOOK_PORT ?? 4010);
const received = [];

createServer((req, res) => {
  if (req.method === "POST" && req.url === "/hook") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      received.push(JSON.parse(body));
      res.writeHead(204).end();
    });
    return;
  }
  if (req.method === "GET" && req.url === "/requests") {
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(received));
    return;
  }
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200).end("ok");
    return;
  }
  res.writeHead(404).end();
}).listen(port, () => console.log(`mock webhook on :${port}`));
