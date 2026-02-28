import { WebSocketServer, WebSocket } from "ws";

//creates a variable to hold the server(Global WebSocket Reference)
let wss: WebSocketServer;

//function to initialize websocket server reference 
export const initWebSocket = (server: WebSocketServer) => {
  wss = server;
};

//main method to broadcast available seats to all the users

export const broadcastSeatUpdate = (messId: number, availableSeats: number) => {
  if (!wss) return;

  const payload = JSON.stringify({
    type: "SEAT_UPDATE",
    messId,
    availableSeats,
  });

  wss.clients.forEach((client: WebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};