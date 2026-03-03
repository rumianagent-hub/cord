const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";
const PORT = parseInt(process.env.PORT || "3000", 10);

// Track online users
const onlineUsers = new Map(); // socketId -> { userId, username }

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("No token provided"));
    }
    try {
      const user = jwt.verify(token, JWT_SECRET);
      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (err) {
      next(new Error("Unauthorized: " + err.message));
    }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.username, `(${socket.userId})`);

    // Track online status
    onlineUsers.set(socket.id, {
      userId: socket.userId,
      username: socket.username,
    });

    // Broadcast user online
    io.emit("user-status", { userId: socket.userId, status: "online" });

    socket.on("join-channel", (channelId) => {
      socket.join(`channel:${channelId}`);
    });

    socket.on("leave-channel", (channelId) => {
      socket.leave(`channel:${channelId}`);
    });

    socket.on("send-message", (data) => {
      // Broadcast to channel room
      io.to(`channel:${data.channelId}`).emit("new-message", {
        id: data.id,
        channelId: data.channelId,
        content: data.content,
        userId: socket.userId,
        user: {
          id: socket.userId,
          username: data.username || socket.username,
          avatar: data.avatar || null,
        },
        createdAt: new Date().toISOString(),
      });
    });

    socket.on("typing", (channelId) => {
      socket.to(`channel:${channelId}`).emit("user-typing", {
        userId: socket.userId,
        username: socket.username,
      });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.username);
      onlineUsers.delete(socket.id);

      // Check if user still has other connections
      const stillConnected = Array.from(onlineUsers.values()).some(
        (u) => u.userId === socket.userId
      );

      if (!stillConnected) {
        io.emit("user-status", { userId: socket.userId, status: "offline" });
      }
    });
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`> Cord is ready on http://localhost:${PORT}`);
  });
});
