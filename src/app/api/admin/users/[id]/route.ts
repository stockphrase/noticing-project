// src/app/api/admin/users/[id]/route.ts
// Admin-only. PATCH edits a student's displayName; DELETE hard-deletes a student account and all associated data.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { isValidDisplayName } from "@/lib/validateDisplayName";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    await prisma.user.delete({ where: { id: (await params).id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (err.code === "P2025") {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { displayName } = await req.json();
    if (!isValidDisplayName(displayName)) {
      return NextResponse.json(
        { error: "Please enter a first and last name." },
        { status: 400 }
      );
    }
    const user = await prisma.user.update({
      where: { id: (await params).id },
      data: { displayName: displayName.trim().replace(/\s+/g, " ") },
      select: { id: true, displayName: true },
    });
    return NextResponse.json(user);
  } catch (err: any) {
    if (err.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (err.code === "P2025") {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
