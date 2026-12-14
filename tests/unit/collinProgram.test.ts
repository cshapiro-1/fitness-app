import { describe, it, expect, vi } from "vitest";
import {
  COLLIN_PROGRAM_NAME,
  COLLIN_WORKOUT_DAYS,
  buildCollinScheduledSessions,
  ensureCollinTrainingProgram,
} from "@/lib/collinProgram";
import { findExerciseMatch } from "@/lib/exerciseDatabase";

describe("Collin – 3-Day Full Body Training Program (Upgraded Warm-Ups)", () => {
  it("defines 3 Mon/Wed/Fri training days with 5 upgraded warm-ups each and all working exercises", () => {
    expect(COLLIN_WORKOUT_DAYS).toHaveLength(3);
    expect(COLLIN_WORKOUT_DAYS.map((d) => d.cadence)).toEqual(["MON", "WED", "FRI"]);
    expect(COLLIN_WORKOUT_DAYS.map((d) => d.dayOfWeek)).toEqual([1, 3, 5]);

    // Day 1: 5 upgraded warm-ups + 6 working exercises
    const day1 = COLLIN_WORKOUT_DAYS[0];
    expect(day1.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(5);
    expect(day1.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(6);
    expect(day1.exercises.filter((e) => e.category === "WARMUP").map((e) => e.name)).toEqual([
      "ATG Split Squats (BW)",
      "Banded or KB Psoas March",
      "Hip Airplanes (rack-assisted)",
      "Copenhagen Planks",
      "Active Scapular Pull-Ups (hang)",
    ]);

    // Day 2: 5 upgraded warm-ups + 7 working exercises
    const day2 = COLLIN_WORKOUT_DAYS[1];
    expect(day2.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(5);
    expect(day2.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(7);
    expect(day2.exercises.filter((e) => e.category === "WARMUP").map((e) => e.name)).toEqual([
      "Light KB/DB Windmills (15–25 lb)",
      "Incline Bench Trap-3 Raises (5–10 lb)",
      "ATG Split Squats (BW)",
      "Copenhagen Planks",
      "45° Back Extension Iso Hold",
    ]);

    // Day 3: 5 upgraded warm-ups + 7 working exercises
    const day3 = COLLIN_WORKOUT_DAYS[2];
    expect(day3.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(5);
    expect(day3.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(7);
    expect(day3.exercises.filter((e) => e.category === "WARMUP").map((e) => e.name)).toEqual([
      "45° Side QL Holds (or Raises)",
      "Hip Airplanes (rack-assisted)",
      "ATG Split Squats (BW)",
      "Banded or KB Psoas March",
      "Active Scapular Pull-Ups (hang)",
    ]);
  });

  it("matches every single upgraded warm-up and working lift to an accurate ExerciseDB animation", () => {
    for (const day of COLLIN_WORKOUT_DAYS) {
      for (const ex of day.exercises) {
        const matched = findExerciseMatch(ex.name);
        expect(matched, `Expected match for "${ex.name}"`).not.toBeNull();
        expect(matched!.id).not.toBe("abductors/lever-seated-hip-abduction");
        // Only bench press exercises should match barbell bench press
        if (!ex.name.toLowerCase().includes("bench press")) {
          expect(matched!.id, `"${ex.name}" unexpectedly fell back to barbell bench press`).not.toBe(
            "pectorals/barbell-bench-press"
          );
        }
      }
    }

    // Spot-check all 9 upgraded warm-up movements
    expect(findExerciseMatch("ATG Split Squats (BW)")?.id).toBe("quads/split-squats");
    expect(findExerciseMatch("Banded or KB Psoas March")?.id).toBe("cardio/high-knee-against-wall");
    expect(findExerciseMatch("Hip Airplanes (rack-assisted)")?.id).toBe("glutes/dumbbell-single-leg-deadlift");
    expect(findExerciseMatch("Copenhagen Planks")?.id).toBe("adductors/side-plank-hip-adduction");
    expect(findExerciseMatch("Active Scapular Pull-Ups (hang)")?.id).toBe("traps/scapular-pull-up");
    expect(findExerciseMatch("Light KB/DB Windmills (15–25 lb)")?.id).toBe("abs/kettlebell-windmill");
    expect(findExerciseMatch("Incline Bench Trap-3 Raises (5–10 lb)")?.id).toBe("delts/dumbbell-incline-raise");
    expect(findExerciseMatch("45° Back Extension Iso Hold")?.id).toBe("spine/hyperextension");
    expect(findExerciseMatch("45° Side QL Holds (or Raises)")?.id).toBe("abs/45-side-bend");

    // Spot-check working lifts
    expect(findExerciseMatch("Trap Bar Deadlift")?.id).toBe("glutes/trap-bar-deadlift");
    expect(findExerciseMatch("Pallof Press")?.id).toBe("abs/band-horizontal-pallof-press");
    expect(findExerciseMatch("Seated Hamstring Curl")?.id).toBe("hamstrings/lever-seated-leg-curl");
    expect(findExerciseMatch("Chest-Supported DB Row")?.id).toBe("upper-back/dumbbell-incline-row");
    expect(findExerciseMatch("Step-Ups")?.id).toBe("glutes/dumbbell-step-up");
    expect(findExerciseMatch("Suitcase Carry")?.id).toBe("quads/farmers-walk");
    expect(findExerciseMatch("Linear Leg Press")?.id).toBe("glutes/sled-45-leg-press");
    expect(findExerciseMatch("45° Back Extensions")?.id).toBe("spine/hyperextension");
    expect(findExerciseMatch("Side Plank")?.id).toBe("abs/bodyweight-incline-side-plank");
  });

  it("materializes 12 Mon/Wed/Fri sessions with progressive overload and loaded warm-up weights", () => {
    const sessions = buildCollinScheduledSessions("2026-11-30");
    expect(sessions).toHaveLength(12);

    // Verify Week 1 dates are Mon Nov 30, Wed Dec 2, Fri Dec 4
    expect(sessions[0].scheduledDate).toBe("2026-11-30");
    expect(sessions[1].scheduledDate).toBe("2026-12-02");
    expect(sessions[2].scheduledDate).toBe("2026-12-04");

    // Verify loaded Day 2 warm-ups retain weights
    const w1Day2 = sessions.find((s) => s.weekNumber === 1 && s.dayNumber === 2)!;
    const w3Day2 = sessions.find((s) => s.weekNumber === 3 && s.dayNumber === 2)!;
    expect(w1Day2.exercises.find((e) => e.name === "Light KB/DB Windmills (15–25 lb)")!.sets[0].weight).toBe(15);
    expect(w3Day2.exercises.find((e) => e.name === "Light KB/DB Windmills (15–25 lb)")!.sets[0].weight).toBe(20);
    expect(w1Day2.exercises.find((e) => e.name === "Incline Bench Trap-3 Raises (5–10 lb)")!.sets[0].weight).toBe(5);
    expect(w3Day2.exercises.find((e) => e.name === "Incline Bench Trap-3 Raises (5–10 lb)")!.sets[0].weight).toBe(7.5);

    // Verify Trap Bar Deadlift progression across Weeks 1–4
    const getTrapBar = (week: number) =>
      sessions
        .find((s) => s.weekNumber === week && s.dayNumber === 1)!
        .exercises.find((e) => e.name === "Trap Bar Deadlift")!;

    expect(getTrapBar(1).sets[0]).toMatchObject({ weight: 185, reps: 5 });
    expect(getTrapBar(2).sets[0]).toMatchObject({ weight: 185, reps: 6 });
    expect(getTrapBar(3).sets[0]).toMatchObject({ weight: 195, reps: 5 });
    expect(getTrapBar(4).sets).toHaveLength(2);
    expect(getTrapBar(4).sets[0].weight).toBe(195);
  });

  it("idempotently creates Collin's program once and skips when already upgraded", async () => {
    const createProgram = vi.fn().mockResolvedValue({ id: "prog-collin-1" });
    const createSession = vi.fn().mockResolvedValue({ id: "sess-1" });
    const findFirstProgram = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: "prog-collin-1",
        status: "IN_PROGRESS",
        workoutTemplates: [{ exercises: [{ name: "ATG Split Squats (BW)" }] }],
      });

    const mockPrisma = {
      client: {
        findFirst: vi.fn().mockResolvedValue({
          id: "cmu72hiyb000004ignycanesd",
          name: "Collin Shapiro",
          email: "collin.shapiro1@gmail.com",
          userId: "cmrtjiy4u000004l4cxexlvdz",
        }),
      },
      user: {
        findFirst: vi.fn().mockResolvedValue({
          id: "cmrtjiy4u000004l4cxexlvdz",
          name: "Jose Dildine",
        }),
      },
      trainingProgram: {
        findFirst: findFirstProgram,
        create: createProgram,
      },
      workoutSession: {
        create: createSession,
      },
    };

    const first = await ensureCollinTrainingProgram(mockPrisma);
    expect(first).toEqual({
      created: true,
      programId: "prog-collin-1",
      scheduledCount: 12,
    });
    expect(createProgram).toHaveBeenCalledTimes(1);
    expect(createProgram.mock.calls[0][0].data.name).toBe(COLLIN_PROGRAM_NAME);
    expect(createSession).toHaveBeenCalledTimes(12);

    // Second call sees upgraded marker and skips
    const second = await ensureCollinTrainingProgram(mockPrisma);
    expect(second).toEqual({ created: false, programId: "prog-collin-1" });
    expect(createProgram).toHaveBeenCalledTimes(1);
  });

  it("non-destructively upgrades an existing legacy program's templates and PLANNED sessions", async () => {
    const deleteTemplates = vi.fn().mockResolvedValue({ count: 3 });
    const updateProgram = vi.fn().mockResolvedValue({ id: "prog-collin-legacy" });
    const deleteExercises = vi.fn().mockResolvedValue({ count: 10 });
    const updateSession = vi.fn().mockResolvedValue({ id: "sess-planned-w3d1" });

    const mockPrisma = {
      client: {
        findFirst: vi.fn().mockResolvedValue({
          id: "cmu72hiyb000004ignycanesd",
          name: "Collin Shapiro",
          email: "collin.shapiro1@gmail.com",
          userId: "cmrtjiy4u000004l4cxexlvdz",
        }),
      },
      user: {
        findFirst: vi.fn().mockResolvedValue({
          id: "cmrtjiy4u000004l4cxexlvdz",
          name: "Jose Dildine",
        }),
      },
      trainingProgram: {
        findFirst: vi.fn().mockResolvedValue({
          id: "prog-collin-legacy",
          status: "IN_PROGRESS",
          startDate: "2026-12-14",
          workoutTemplates: [{ exercises: [{ name: "90/90 Hip Switches" }, { name: "Bird Dogs" }] }],
        }),
        create: vi.fn(),
        update: updateProgram,
      },
      programWorkoutTemplate: {
        deleteMany: deleteTemplates,
      },
      workoutExercise: {
        deleteMany: deleteExercises,
      },
      workoutSession: {
        findMany: vi.fn().mockResolvedValue([
          { id: "sess-planned-w3d1", programWeek: 3, programDay: 1 },
          { id: "sess-planned-w3d2", programWeek: 3, programDay: 2 },
        ]),
        update: updateSession,
        create: vi.fn(),
      },
    };

    const result = await ensureCollinTrainingProgram(mockPrisma);
    expect(result).toEqual({
      created: false,
      updated: true,
      programId: "prog-collin-legacy",
      scheduledCount: 2,
    });
    expect(deleteTemplates).toHaveBeenCalledTimes(1);
    expect(updateProgram).toHaveBeenCalledTimes(1);
    expect(deleteExercises).toHaveBeenCalledTimes(2);
    expect(updateSession).toHaveBeenCalledTimes(2);
    expect(updateSession.mock.calls[0][0].data.exercises.create[0].name).toBe("ATG Split Squats (BW)");
    expect(updateSession.mock.calls[1][0].data.exercises.create[0].name).toBe("Light KB/DB Windmills (15–25 lb)");
  });
});
