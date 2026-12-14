export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, RATE_LIMIT_PRESETS } from "@/lib/rateLimit";
import { calculateWorkoutDate, materializeProgramSchedule } from "@/lib/periodizationEngine";
import { COLLIN_PROGRAM_NAME, buildCollinScheduledSessions } from "@/lib/collinProgram";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const rateCheck = checkRateLimit(req, RATE_LIMIT_PRESETS.MUTATION);
    if (rateCheck.limited && rateCheck.response) return rateCheck.response;

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const mode: "shift_remaining" | "restart" =
      body?.mode === "restart" ? "restart" : "shift_remaining";
    const resolvedStartDate =
      (body?.startDate ? String(body.startDate).split("T")[0] : null) ||
      new Date().toISOString().split("T")[0];

    const program = await prisma.trainingProgram.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true, email: true } },
        trainer: { select: { id: true, name: true } },
        workoutTemplates: {
          include: {
            exercises: { orderBy: { order: "asc" } },
          },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    // Authorize: program's trainer, admin, or the assigned athlete (by clientProfileId or email)
    const isTrainerOwner = program.trainerId === session.user.id;
    const isAdmin = Boolean((session.user as any).isAdmin);
    let isAssignedAthlete = false;

    if (!isTrainerOwner && !isAdmin && program.clientId) {
      const dbUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { clientProfileId: true, email: true },
      });
      if (dbUser?.clientProfileId && dbUser.clientProfileId === program.clientId) {
        isAssignedAthlete = true;
      } else if (
        dbUser?.email &&
        program.client?.email &&
        dbUser.email.toLowerCase() === program.client.email.toLowerCase()
      ) {
        isAssignedAthlete = true;
      }
    }

    if (!isTrainerOwner && !isAdmin && !isAssignedAthlete) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!program.clientId) {
      return NextResponse.json({ error: "Program is not assigned to a client" }, { status: 400 });
    }

    const startObj = new Date(resolvedStartDate + "T00:00:00");
    if (isNaN(startObj.getTime())) {
      return NextResponse.json({ error: "Invalid startDate format (expected YYYY-MM-DD)" }, { status: 400 });
    }

    const effectiveRestDays = program.restDaysBetween ?? 1;

    if (mode === "restart") {
      // Delete ONLY uncompleted PLANNED sessions — preserve every COMPLETED and IN_PROGRESS workout!
      await prisma.workoutSession.deleteMany({
        where: {
          programId: id,
          status: "PLANNED",
        },
      });

      const endObj = new Date(startObj);
      endObj.setDate(startObj.getDate() + program.durationWeeks * 7 - 1);
      const resolvedEndDate = endObj.toISOString().split("T")[0];

      let scheduledCount = 0;

      if (program.name === COLLIN_PROGRAM_NAME) {
        const collinSessions = buildCollinScheduledSessions(resolvedStartDate);
        for (const spec of collinSessions) {
          await prisma.workoutSession.create({
            data: {
              clientId: program.clientId,
              programId: id,
              programWeek: spec.weekNumber,
              programDay: spec.dayNumber,
              status: "PLANNED",
              sessionType: "WORKOUT",
              notes: spec.notes,
              loggedByRole: "TRAINER",
              loggedById: program.trainerId,
              loggedByName: program.trainer?.name || "Coach",
              startedAt: new Date(spec.scheduledDate + "T09:00:00Z"),
              exercises: {
                create: spec.exercises.map((ex) => ({
                  name: ex.name,
                  order: ex.order,
                  category: ex.category,
                  supersetGroup: null,
                  restSeconds: ex.restSeconds,
                  sets: {
                    create: ex.sets,
                  },
                })),
              },
            },
          });
          scheduledCount++;
        }
      } else {
        const schedule = materializeProgramSchedule(
          program.workoutTemplates.map((wt) => ({
            name: wt.name,
            order: wt.order,
            cadence: wt.cadence,
            dayOfWeek: wt.dayOfWeek,
            restDaysAfter: wt.restDaysAfter,
            exercises: wt.exercises.map((ex) => ({
              name: ex.name,
              order: ex.order,
              category: ex.category || "STRENGTH",
              targetSets: ex.targetSets,
              targetReps: ex.targetReps,
              suggestedWeight: ex.suggestedWeight || 0,
              rpe: ex.rpe || undefined,
              supersetGroup: ex.supersetGroup,
              restSeconds: ex.restSeconds || undefined,
              coachingCue: ex.coachingCue || undefined,
              progressionNotes: ex.progressionNotes || undefined,
            })),
          })),
          {
            durationWeeks: program.durationWeeks,
            startDate: resolvedStartDate,
            progressionType: (program.progressionType as any) || "LINEAR_OVERLOAD",
            progressionRate: program.progressionRate ?? 2.5,
            deloadFrequency: program.deloadFrequency ?? 4,
            restDaysBetween: effectiveRestDays,
          }
        );

        for (const pw of schedule) {
          await prisma.workoutSession.create({
            data: {
              clientId: program.clientId,
              programId: id,
              programWeek: pw.weekNumber,
              programDay: pw.dayNumber,
              status: "PLANNED",
              sessionType: "WORKOUT",
              notes: `${pw.name} • ${pw.notes}`,
              loggedByRole: "TRAINER",
              loggedById: program.trainerId,
              loggedByName: program.trainer?.name || "Coach",
              startedAt: new Date(pw.scheduledDate + "T09:00:00Z"),
              exercises: {
                create: pw.exercises.map((ex) => ({
                  name: ex.name,
                  order: ex.order,
                  category: ex.category || "STRENGTH",
                  supersetGroup: ex.supersetGroup || null,
                  restSeconds: ex.restSeconds || 90,
                  sets: {
                    create: Array.from({ length: ex.targetSets }).map((_, sIdx) => ({
                      order: sIdx + 1,
                      weight: ex.suggestedWeight || 0,
                      reps: parseInt(ex.targetReps.split("-")[0], 10) || 8,
                      notes: `${ex.targetReps} reps • RPE ${ex.rpe || 8}${ex.supersetGroup ? ` • Superset ${ex.supersetGroup}` : ""}${ex.restSeconds ? ` • Rest ${ex.restSeconds}s` : ""}`,
                    })),
                  },
                })),
              },
            },
          });
          scheduledCount++;
        }
      }

      const updatedProgram = await prisma.trainingProgram.update({
        where: { id },
        data: {
          status: "IN_PROGRESS",
          startDate: resolvedStartDate,
          endDate: resolvedEndDate,
        },
      });

      return NextResponse.json({
        success: true,
        mode: "restart",
        scheduledCount,
        startDate: resolvedStartDate,
        endDate: resolvedEndDate,
        message: `Program restarted cleanly from ${resolvedStartDate} (${scheduledCount} workouts scheduled). Your completed workout history is safe.`,
        program: updatedProgram,
      });
    }

    // Mode: "shift_remaining" — keep progress, re-date remaining PLANNED sessions cleanly forward from startDate
    const plannedSessions = await prisma.workoutSession.findMany({
      where: {
        programId: id,
        status: "PLANNED",
        deletedAt: null,
      },
      orderBy: [{ programWeek: "asc" }, { programDay: "asc" }, { startedAt: "asc" }],
      select: { id: true, programWeek: true, programDay: true },
    });

    if (plannedSessions.length === 0) {
      return NextResponse.json(
        { error: "No remaining planned workouts to shift. Choose 'Start Fresh from Week 1' instead." },
        { status: 400 }
      );
    }

    const templates = program.workoutTemplates;
    const minWeek = Math.min(...plannedSessions.map((s) => s.programWeek || 1));
    let lastDateStr = resolvedStartDate;

    // Shift remaining sessions forward while preserving their relative weekly cadence and ensuring no past dates
    for (let idx = 0; idx < plannedSessions.length; idx++) {
      const ps = plannedSessions[idx];
      const relWeekIdx = Math.max(0, (ps.programWeek || 1) - minWeek);
      const dayIdx = Math.max(0, (ps.programDay || 1) - 1);
      const template = templates[dayIdx];

      let targetDateStr = calculateWorkoutDate(
        resolvedStartDate,
        relWeekIdx,
        template?.dayOfWeek,
        dayIdx,
        template?.restDaysAfter ?? effectiveRestDays
      );

      // Never place a shifted workout earlier than resolvedStartDate
      if (targetDateStr < resolvedStartDate) {
        const d = new Date(targetDateStr + "T00:00:00");
        while (d.toISOString().split("T")[0] < resolvedStartDate) {
          d.setDate(d.getDate() + 7);
        }
        targetDateStr = d.toISOString().split("T")[0];
      }

      if (targetDateStr > lastDateStr) {
        lastDateStr = targetDateStr;
      }

      await prisma.workoutSession.update({
        where: { id: ps.id },
        data: {
          startedAt: new Date(targetDateStr + "T09:00:00Z"),
        },
      });
    }

    const updatedProgram = await prisma.trainingProgram.update({
      where: { id },
      data: {
        status: "IN_PROGRESS",
        startDate: resolvedStartDate,
        endDate: lastDateStr,
      },
    });

    return NextResponse.json({
      success: true,
      mode: "shift_remaining",
      scheduledCount: plannedSessions.length,
      startDate: resolvedStartDate,
      endDate: lastDateStr,
      message: `Shifted ${plannedSessions.length} remaining workouts forward starting ${resolvedStartDate}.`,
      program: updatedProgram,
    });
  } catch (error: any) {
    console.error("Error rescheduling training program:", error);
    return NextResponse.json({ error: error.message || "Failed to reschedule program" }, { status: 500 });
  }
}
