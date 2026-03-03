import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Find user's first server
  const membership = await prisma.serverMember.findFirst({
    where: { userId: user.id },
    include: {
      server: {
        include: { channels: { orderBy: { createdAt: "asc" }, take: 1 } },
      },
    },
    orderBy: { joinedAt: "asc" },
  });

  if (membership && membership.server.channels[0]) {
    redirect(`/servers/${membership.serverId}/${membership.server.channels[0].id}`);
  }

  redirect("/channels/@me");
}
