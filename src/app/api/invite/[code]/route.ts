import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  const server = await prisma.server.findUnique({
    where: { inviteCode: code },
  });

  if (!server) {
    return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
  }

  const existing = await prisma.serverMember.findUnique({
    where: { serverId_userId: { serverId: server.id, userId: user.id } },
  });

  if (existing) {
    return NextResponse.json({ serverId: server.id, alreadyMember: true });
  }

  await prisma.serverMember.create({
    data: { serverId: server.id, userId: user.id },
  });

  return NextResponse.json({ serverId: server.id, joined: true });
}
