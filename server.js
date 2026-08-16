const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

io.on("connection", (socket) => {

    console.log("User connected:", socket.id);

    socket.on("join-room", (roomId) => {

        const users = io.sockets.adapter.rooms.get(roomId);
        const userCount = users ? users.size : 0;

      
        if (userCount >= 2) {
            socket.emit("room-full");
            return;
        }

        socket.join(roomId);
        socket.emit("joined-room");

        if (userCount === 1) {
            socket.to(roomId).emit("other-user-joined");
        }
    });

    socket.on("offer", (data) => {
        socket.to(data.roomId).emit("offer", data.offer);
    });

    socket.on("answer", (data) => {
        socket.to(data.roomId).emit("answer", data.answer);
    });

    socket.on("ice-candidate", (data) => {
        socket.to(data.roomId).emit("ice-candidate", data.candidate);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });

});

server.listen(3000, () => {
    console.log("Signal server running on port 3000");
});
