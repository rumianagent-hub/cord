"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000", {
      autoConnect: false,
      auth: {
        token: typeof window !== "undefined" ? localStorage.getItem("socket-token") || "" : "",
      },
    });
  }
  return socket;
}

export function connectSocket(token: string): Socket {
  if (typeof window !== "undefined") {
    localStorage.setItem("socket-token", token);
  }
  if (socket) {
    socket.auth = { token };
    if (!socket.connected) {
      socket.connect();
    }
    return socket;
  }
  socket = io(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000", {
    auth: { token },
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
