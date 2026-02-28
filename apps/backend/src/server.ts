import http from "http";
import { WebSocketServer } from "ws";
import {app} from "./app";
import { initWebSocket } from "./webSocket/ws";

//we manually create a node http server and attach express to it 

const server = http.createServer(app);

//This attaches WebSocket server to the SAME HTTP server

const wss = new WebSocketServer({ server });
initWebSocket(wss);

wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});