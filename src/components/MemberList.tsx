"use client";

interface Member {
  userId: string;
  role: string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
    status: string;
  };
}

interface Props {
  members: Member[];
}

const statusColors: Record<string, string> = {
  online: "#23a55a",
  idle: "#f0b132",
  dnd: "#f23f43",
  offline: "#80848e",
};

export function MemberList({ members }: Props) {
  const owners = members.filter((m) => m.role === "owner");
  const regular = members.filter((m) => m.role !== "owner");

  const renderMember = (member: Member) => (
    <button
      key={member.userId}
      className="flex w-full items-center gap-3 rounded px-2 py-1.5 text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]"
    >
      <div className="relative">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5865f2] text-xs font-bold text-white">
          {member.user.username.charAt(0).toUpperCase()}
        </div>
        <div
          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[3px]"
          style={{
            borderColor: "#2b2d31",
            backgroundColor: statusColors[member.user.status] || statusColors.offline,
          }}
        />
      </div>
      <span className="truncate text-sm">{member.user.username}</span>
    </button>
  );

  return (
    <div
      className="w-60 overflow-y-auto px-2 pt-4"
      style={{ backgroundColor: "#2b2d31" }}
    >
      {owners.length > 0 && (
        <>
          <div className="px-2 pb-1 text-xs font-semibold uppercase text-[#949ba4]">
            Owner — {owners.length}
          </div>
          {owners.map(renderMember)}
        </>
      )}

      {regular.length > 0 && (
        <>
          <div className="mt-4 px-2 pb-1 text-xs font-semibold uppercase text-[#949ba4]">
            Members — {regular.length}
          </div>
          {regular.map(renderMember)}
        </>
      )}
    </div>
  );
}
