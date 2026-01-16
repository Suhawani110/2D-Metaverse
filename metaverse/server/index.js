import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import { ExpressPeerServer } from "peer";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// PeerJS server
const peerServer = ExpressPeerServer(server, { debug: true, path: "/" });
app.use("/peerjs", peerServer);

let players = {};
let peers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (pos) => {
    players[socket.id] = pos;
    io.emit("updatePlayers", players);
  });

  socket.on("move", (pos) => {
    players[socket.id] = pos;
    io.emit("updatePlayers", players);
  });

  socket.on("peerId", (id) => {
    peers[socket.id] = id;
    for (let sid in peers) {
      if (sid !== socket.id) io.to(sid).emit("callUser", id);
    }
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    delete peers[socket.id];
    io.emit("updatePlayers", players);
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
