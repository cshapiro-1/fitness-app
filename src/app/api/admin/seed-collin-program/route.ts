export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminAccess } from "@/lib/adminGuard";
import {
  COLLIN_PROGRAM_NAME,
  COLLIN_CLIENT_ID_HINT,
  COLLIN_EMAIL,
  ensureCollinTrainingProgram,
} from "@/lib/collinProgram";

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminAccess(req);
    if (!auth.authorized) {
      return auth.response || NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const collinClient = await prisma.client.findFirst({
      where: {
        OR: [
          { id: COLLIN_CLIENT_ID_HINT },
          { email: { equals: COLLIN_EMAIL, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, email: true, userId: true },
    });

    if (!collinClient) {
      return NextResponse.json({ exists: false, error: "Collin client record not found" }, { status: 404 });
    }

    const program = await prisma.trainingProgram.findFirst({
      where: { clientId: collinClient.id, name: COLLIN_PROGRAM_NAME },
      include: {
        workoutTemplates: {
          include: { exercises: { orderBy: { order: "asc" } } },
          orderBy: { order: "asc" },
        },
        workoutSessions: {
          where: { deletedAt: null },
          select: { id: true, status: true, startedAt: true, programWeek: true, programDay: true, notes: true },
          orderBy: [{ programWeek: "asc" }, { programDay: "asc" }],
        },
      },
    });

    return NextResponse.json({
      exists: !!program,
      client: collinClient,
      program,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to inspect program" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminAccess(req);
    if (!auth.authorized) {
      return auth.response || NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const result = await ensureCollinTrainingProgram(prisma, {
      forceResetPlanned: Boolean(body?.forceResetPlanned),
      startDate: typeof body?.startDate === "string" ? body.startDate : undefined,
    });

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to seed Collin's program" }, { status: 500 });
  }
}
