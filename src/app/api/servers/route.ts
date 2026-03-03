import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const servers = await prisma.server.findMany({
    where: {
      members: { some: { userId: user.id } },
    },
    include: {
      channels: { orderBy: { createdAt: "asc" } },
      _count: { select: { members: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(servers);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name } = await request.json();

  if (!name || name.trim().length === 0) {
    return NextResponse.json({ error: "Server name is required" }, { status: 400 });
  }

  const server = await prisma.server.create({
    data: {
      name: name.trim(),
      ownerId: user.id,
      members: {
        create: { userId: user.id, role: "owner" },
      },
      channels: {
        create: { name: "general", type: "text" },
      },
    },
    include: {
      channels: true,
      _count: { select: { members: true } },
    },
  });

  return NextResponse.json(server, { status: 201 });
}
