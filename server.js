import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import chatRoutes from "./routes/chat.routes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: [
    "https://whisper-ear.vercel.app",
    "http://localhost:5500"
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/chat", chatRoutes);

const io = new Server(server, {
  cors: { origin: "*" }
});

const onlineUsers = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("Unauthorized"));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.user.id;

  socket.join(userId);
  onlineUsers.set(userId, socket.id);

  io.emit("online_users", Array.from(onlineUsers.keys()));

  socket.on("send_message", (message) => {
    const { receiverId } = message;
    if (!receiverId) return;

    io.to(receiverId).emit("receive_message", message);

    io.to(userId).emit("message_delivered", {
      messageId: message.id
    });

    io.to(receiverId).emit("refresh_recent");
    io.to(userId).emit("refresh_recent");
  });

  socket.on("typing", ({ receiverId }) => {
    socket.to(receiverId).emit("typing", { senderId: userId });
  });

  socket.on("stop_typing", ({ receiverId }) => {
    socket.to(receiverId).emit("stop_typing", { senderId: userId });
  });

  socket.on("disconnect", () => {
    onlineUsers.delete(userId);
    io.emit("online_users", Array.from(onlineUsers.keys()));
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

