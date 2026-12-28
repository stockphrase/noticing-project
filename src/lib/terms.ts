import { prisma } from "@/lib/prisma";

export function getActiveTerm() {
  return prisma.term.findFirst({ where: { status: "active" } });
}

export function getBrowsableTerms() {
  return prisma.term.findMany({
    where: { status: { in: ["active", "archived"] } },
    orderBy: { createdAt: "desc" },
  });
}
