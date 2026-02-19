import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import { createMessage } from "../models/chat.model.js";
import { createGroupMessage } from "../models/group.model.js";

let io;
const onlineUsers = new Map();

export function initSocket(server) {
  io = new Server(server, { cors: { origin: "*" } });

  // JWT middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Unauthorized"));
    try {
      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("🔌 User connected:", socket.user.id);

    // Online presence
    onlineUsers.set(socket.user.id, socket.id);
    io.emit("user_online", { user_id: socket.user.id });

    // Join personal room
    socket.join(socket.user.id);

    // Join group rooms dynamically
    socket.on("join_group", (groupId) => socket.join(groupId));

    // 1-to-1 messaging
    socket.on("send_message", async ({ receiver_id, content }) => {
      const msg = await createMessage(socket.user.id, receiver_id, content);
      io.to(socket.user.id).to(receiver_id).emit("new_message", msg);
      socket.to(receiver_id).emit("notification", {
        type: "message",
        text: `New message from ${socket.user.username}`,
      });
    });

    // Group messaging
    socket.on("send_group_message", async ({ group_id, content }) => {
      const msg = await createGroupMessage(socket.user.id, group_id, content);
      io.to(group_id).emit("new_group_message", msg);
      socket.to(group_id).emit("notification", {
        type: "group_message",
        text: `New message in group ${group_id}`,
      });
    });

    // Typing indicators
    socket.on("typing", ({ receiver_id }) => {
      socket.to(receiver_id).emit("typing", { sender_id: socket.user.id });
    });
    socket.on("group_typing", ({ group_id }) => {
      socket.to(group_id).emit("group_typing", { sender_id: socket.user.id });
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.user.id);
      onlineUsers.delete(socket.user.id);
      io.emit("user_offline", { user_id: socket.user.id });
    });
  });

  return io;
}

export function getIO() {
  if (!io) throw new Error("Socket not initialized");
  return io;
}
