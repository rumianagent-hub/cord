"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ChannelSidebar } from "@/components/ChannelSidebar";
import { ChatArea } from "@/components/ChatArea";
import { MemberList } from "@/components/MemberList";

interface ServerData {
  id: string;
  name: string;
  inviteCode: string;
  ownerId: string;
  channels: { id: string; name: string; type: string }[];
  members: {
    userId: string;
    role: string;
    user: { id: string; username: string; avatar: string | null; status: string };
  }[];
}

export default function ChannelPage() {
  const params = useParams();
  const serverId = params.serverId as string;
  const channelId = params.channelId as string;
  const [server, setServer] = useState<ServerData | null>(null);
  const [showMembers, setShowMembers] = useState(true);

  useEffect(() => {
    const fetchServer = async () => {
      const res = await fetch(`/api/servers/${serverId}`);
      if (res.ok) {
        const data = await res.json();
        setServer(data);
      }
    };
    fetchServer();
  }, [serverId]);

  const currentChannel = server?.channels.find((c) => c.id === channelId);

  if (!server) {
    return (
      <div className="flex flex-1 items-center justify-center" style={{ backgroundColor: "#313338" }}>
        <div className="text-[#b5bac1]">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <ChannelSidebar
        server={server}
        activeChannelId={channelId}
      />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ backgroundColor: "#313338" }}>
        {/* Channel header */}
        <div
          className="flex h-12 items-center border-b px-4"
          style={{ borderColor: "#1e1f22" }}
        >
          <span className="mr-2 text-[#949ba4]">#</span>
          <span className="font-semibold text-[#f2f3f5]">
            {currentChannel?.name || "unknown"}
          </span>
          <div className="flex-1" />
          <button
            onClick={() => setShowMembers(!showMembers)}
            className="rounded p-1 text-[#b5bac1] hover:text-[#f2f3f5]"
            title="Toggle member list"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14 8.00598C14 10.211 12.206 12.006 10 12.006C7.795 12.006 6 10.211 6 8.00598C6 5.80098 7.794 4.00598 10 4.00598C12.206 4.00598 14 5.80098 14 8.00598ZM2 19.006C2 15.473 5.29 13.006 10 13.006C14.711 13.006 18 15.473 18 19.006V20.006H2V19.006ZM20 20.006H22V19.006C22 16.165 19.833 14.201 16.576 13.398C18.456 14.67 20 16.559 20 19.006V20.006Z" />
              <path d="M14 8.00598C14 10.211 12.206 12.006 10 12.006C7.795 12.006 6 10.211 6 8.00598C6 5.80098 7.794 4.00598 10 4.00598C12.206 4.00598 14 5.80098 14 8.00598ZM18 8.00598C18 9.11098 17.111 10.006 16 10.006C14.895 10.006 14 9.11098 14 8.00598C14 6.90098 14.895 6.00598 16 6.00598C17.105 6.00598 18 6.90098 18 8.00598Z" />
            </svg>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <ChatArea channelId={channelId} />
          {showMembers && <MemberList members={server.members} />}
        </div>
      </div>
    </>
  );
}
