import { prisma } from "@/lib/prisma";

// Spots belonging to a single term. Deliberately omits `username` (NetID):
// this feeds public pages.
export function getTermSpots(
  termId: string,
  opts: { search?: string; order?: "asc" | "desc" } = {}
) {
  const { search, order = "desc" } = opts;
  return prisma.spot.findMany({
    where: {
      termId,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { user: { displayName: { contains: search } } },
            ],
          }
        : {}),
    },
    include: {
      user: { select: { displayName: true } },
      _count: { select: { entries: true } },
      entries: {
        take: 1,
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      },
    },
    orderBy: { createdAt: order },
  });
}
