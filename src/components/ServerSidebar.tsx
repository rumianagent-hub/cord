"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, LogOut, Compass } from "lucide-react";

interface Server {
  id: string;
  name: string;
  icon: string | null;
  channels: { id: string; name: string }[];
}

interface Props {
  servers: Server[];
  user: { id: string; username: string };
  onLogout: () => void;
  onServersChange: () => void;
}

export function ServerSidebar({ servers, user, onLogout, onServersChange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [serverName, setServerName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);

  const activeServerId = pathname.match(/\/servers\/([^/]+)/)?.[1];

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverName.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: serverName }),
      });

      if (res.ok) {
        const server = await res.json();
        setServerName("");
        setCreateOpen(false);
        onServersChange();
        if (server.channels?.[0]) {
          router.push(`/servers/${server.id}/${server.channels[0].id}`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJoinServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/invite/${inviteCode.trim()}`, {
        method: "POST",
      });

      if (res.ok) {
        const data = await res.json();
        setInviteCode("");
        setJoinOpen(false);
        onServersChange();
        router.push(`/servers/${data.serverId}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const navigateToServer = (server: Server) => {
    const firstChannel = server.channels?.[0];
    if (firstChannel) {
      router.push(`/servers/${server.id}/${firstChannel.id}`);
    } else {
      router.push(`/servers/${server.id}/no-channel`);
    }
  };

  return (
    <div
      className="flex w-[72px] flex-col items-center py-3 space-y-2 overflow-y-auto"
      style={{ backgroundColor: "#1e1f22" }}
    >
      {/* Home / DMs */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => router.push("/channels/@me")}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all hover:rounded-xl ${
              pathname.includes("/channels/@me")
                ? "rounded-xl bg-[#5865f2]"
                : "bg-[#313338] hover:bg-[#5865f2]"
            }`}
          >
            <svg width="28" height="20" viewBox="0 0 28 20" fill="white">
              <path d="M23.0212 1.67671C21.3107 0.879656 19.5079 0.318797 17.6584 0C17.4062 0.461742 17.1749 0.934541 16.9708 1.4184C15.003 1.12145 12.9974 1.12145 11.0295 1.4184C10.8255 0.934541 10.5941 0.461742 10.3416 0C8.49079 0.321427 6.68692 0.884178 4.97561 1.68367C1.32 7.14998 0.345929 12.4733 0.832902 17.7236C2.94886 19.2975 5.33896 20.4479 7.82715 21.1354C8.35285 20.4305 8.82148 19.6839 9.22826 18.9026C8.47598 18.6184 7.75295 18.2661 7.06893 17.8509C7.24557 17.7232 7.41775 17.5911 7.58543 17.4546C12.1035 19.5646 17.0009 19.5646 21.47 17.4546C21.6398 17.5933 21.812 17.7254 21.9851 17.8509C21.299 18.2683 20.5738 18.6227 19.8193 18.9048C20.2279 19.6861 20.6974 20.4327 21.2228 21.1376C23.7132 20.4523 26.1051 19.302 28.2211 17.7258C28.7926 11.6573 27.2016 6.38555 23.5807 1.68367L23.0212 1.67671Z" />
            </svg>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Direct Messages</TooltipContent>
      </Tooltip>

      <div className="mx-auto w-8 border-t border-[#3f4147]" />

      {/* Server list */}
      {servers.map((server) => (
        <Tooltip key={server.id}>
          <TooltipTrigger asChild>
            <button
              onClick={() => navigateToServer(server)}
              className={`flex h-12 w-12 items-center justify-center transition-all ${
                activeServerId === server.id
                  ? "rounded-xl bg-[#5865f2]"
                  : "rounded-2xl bg-[#313338] hover:rounded-xl hover:bg-[#5865f2]"
              }`}
            >
              <span className="text-lg font-semibold text-white">
                {server.name.charAt(0).toUpperCase()}
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{server.name}</TooltipContent>
        </Tooltip>
      ))}

      {/* Create server */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <button className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#313338] text-[#23a55a] transition-all hover:rounded-xl hover:bg-[#23a55a] hover:text-white">
                <Plus size={24} />
              </button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">Add a Server</TooltipContent>
        </Tooltip>
        <DialogContent className="border-0 bg-[#313338] text-[#f2f3f5]">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">Create a server</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateServer} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
                Server Name
              </label>
              <Input
                value={serverName}
                onChange={(e) => setServerName(e.target.value)}
                placeholder={`${user.username}'s server`}
                className="border-0 bg-[#1e1f22] text-[#f2f3f5]"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5865f2] hover:bg-[#4752c4]"
            >
              Create
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Join server */}
      <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <button className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#313338] text-[#23a55a] transition-all hover:rounded-xl hover:bg-[#23a55a] hover:text-white">
                <Compass size={24} />
              </button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">Join a Server</TooltipContent>
        </Tooltip>
        <DialogContent className="border-0 bg-[#313338] text-[#f2f3f5]">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">Join a server</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleJoinServer} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
                Invite Code
              </label>
              <Input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Enter an invite code"
                className="border-0 bg-[#1e1f22] text-[#f2f3f5]"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5865f2] hover:bg-[#4752c4]"
            >
              Join Server
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="flex-1" />

      {/* Logout */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onLogout}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#313338] text-[#f23f43] transition-all hover:rounded-xl hover:bg-[#f23f43] hover:text-white"
          >
            <LogOut size={20} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Log Out</TooltipContent>
      </Tooltip>
    </div>
  );
}
