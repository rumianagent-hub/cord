import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ serverId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { serverId } = await params;

  const server = await prisma.server.findUnique({ where: { id: serverId } });
  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  if (server.ownerId === user.id) {
    return NextResponse.json({ error: "Owner cannot leave. Delete the server instead." }, { status: 400 });
  }

  await prisma.serverMember.delete({
    where: { serverId_userId: { serverId, userId: user.id } },
  });

  return NextResponse.json({ success: true });
}
