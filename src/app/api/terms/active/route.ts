// src/app/api/terms/active/route.ts
// Returns the currently active term (if any). Public — used by the map.

import { NextResponse } from "next/server";
import { getActiveTerm } from "@/lib/terms";

export async function GET() {
  const term = await getActiveTerm();
  if (!term) return NextResponse.json(null, { status: 404 });
  return NextResponse.json(term);
}
