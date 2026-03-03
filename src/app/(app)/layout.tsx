"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ServerSidebar } from "@/components/ServerSidebar";
import { connectSocket, disconnectSocket } from "@/lib/socket";

interface User {
  id: string;
  username: string;
  email: string;
}

interface Server {
  id: string;
  name: string;
  icon: string | null;
  inviteCode: string;
  channels: { id: string; name: string }[];
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);

        const serversRes = await fetch("/api/servers");
        if (serversRes.ok) {
          const serversData = await serversRes.json();
          setServers(serversData);
        }

        // Connect socket
        const token = localStorage.getItem("socket-token");
        if (token) {
          connectSocket(token);
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    init();

    return () => {
      disconnectSocket();
    };
  }, [router]);

  const refreshServers = useCallback(async () => {
    const res = await fetch("/api/servers");
    if (res.ok) {
      const data = await res.json();
      setServers(data);
    }
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("socket-token");
    disconnectSocket();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ backgroundColor: "#313338" }}>
        <div className="text-[#b5bac1]">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <ServerSidebar
        servers={servers}
        user={user}
        onLogout={handleLogout}
        onServersChange={refreshServers}
      />
      <div className="flex flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
