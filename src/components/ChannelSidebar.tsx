"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Hash, Plus, Settings, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  server: {
    id: string;
    name: string;
    inviteCode: string;
    ownerId: string;
    channels: { id: string; name: string; type: string }[];
  };
  activeChannelId: string;
}

export function ChannelSidebar({ server, activeChannelId }: Props) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [channelName, setChannelName] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/servers/${server.id}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: channelName }),
      });

      if (res.ok) {
        const channel = await res.json();
        setChannelName("");
        setCreateOpen(false);
        router.push(`/servers/${server.id}/${channel.id}`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(server.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeaveServer = async () => {
    const res = await fetch(`/api/servers/${server.id}/leave`, { method: "POST" });
    if (res.ok) {
      router.push("/channels/@me");
      router.refresh();
    }
  };

  return (
    <div
      className="flex w-60 flex-col"
      style={{ backgroundColor: "#2b2d31" }}
    >
      {/* Server header */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex h-12 items-center justify-between border-b px-4 font-semibold text-[#f2f3f5] transition-colors hover:bg-[#35373c]"
            style={{ borderColor: "#1e1f22" }}
          >
            <span className="truncate">{server.name}</span>
            <Settings size={16} className="text-[#b5bac1]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 border-0 bg-[#111214] text-[#b5bac1]">
          <DropdownMenuItem onClick={copyInviteCode} className="cursor-pointer text-[#949cf7] hover:bg-[#5865f2] hover:text-white">
            Invite People
            {copied ? <Check size={16} className="ml-auto" /> : <Copy size={16} className="ml-auto" />}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-[#3f4147]" />
          <DropdownMenuItem
            onClick={handleLeaveServer}
            className="cursor-pointer text-[#f23f43] hover:bg-[#f23f43] hover:text-white"
          >
            Leave Server
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto px-2 pt-4">
        <div className="mb-1 flex items-center justify-between px-1">
          <span className="text-xs font-semibold uppercase text-[#949ba4]">
            Text Channels
          </span>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="text-[#949ba4] hover:text-[#f2f3f5]">
                <Plus size={16} />
              </button>
            </DialogTrigger>
            <DialogContent className="border-0 bg-[#313338] text-[#f2f3f5]">
              <DialogHeader>
                <DialogTitle>Create Channel</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateChannel} className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
                    Channel Name
                  </label>
                  <Input
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    placeholder="new-channel"
                    className="border-0 bg-[#1e1f22] text-[#f2f3f5]"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#5865f2] hover:bg-[#4752c4]"
                >
                  Create Channel
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {server.channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => router.push(`/servers/${server.id}/${channel.id}`)}
            className={`flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-sm transition-colors ${
              activeChannelId === channel.id
                ? "bg-[#404249] text-[#f2f3f5]"
                : "text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]"
            }`}
          >
            <Hash size={18} className="shrink-0 text-[#949ba4]" />
            <span className="truncate">{channel.name}</span>
          </button>
        ))}
      </div>

      {/* User panel */}
      <div
        className="flex h-[52px] items-center gap-2 px-2"
        style={{ backgroundColor: "#232428" }}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5865f2] text-xs font-bold text-white">
          {/* Avatar placeholder */}
          {server.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="truncate text-sm font-medium text-[#f2f3f5]">
            {server.name}
          </div>
        </div>
      </div>
    </div>
  );
}
