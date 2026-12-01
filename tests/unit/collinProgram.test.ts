import { describe, it, expect, vi } from "vitest";
import {
  COLLIN_PROGRAM_NAME,
  COLLIN_WORKOUT_DAYS,
  buildCollinScheduledSessions,
  ensureCollinTrainingProgram,
} from "@/lib/collinProgram";
import { findExerciseMatch } from "@/lib/exerciseDatabase";

describe("Collin – 3-Day Full Body Training Program", () => {
  it("defines 3 Mon/Wed/Fri training days with complete warm-ups and working exercises", () => {
    expect(COLLIN_WORKOUT_DAYS).toHaveLength(3);
    expect(COLLIN_WORKOUT_DAYS.map((d) => d.cadence)).toEqual(["MON", "WED", "FRI"]);
    expect(COLLIN_WORKOUT_DAYS.map((d) => d.dayOfWeek)).toEqual([1, 3, 5]);

    // Day 1: 4 warm-ups + 6 working exercises
    const day1 = COLLIN_WORKOUT_DAYS[0];
    expect(day1.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(4);
    expect(day1.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(6);

    // Day 2: 4 warm-ups + 7 working exercises
    const day2 = COLLIN_WORKOUT_DAYS[1];
    expect(day2.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(4);
    expect(day2.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(7);

    // Day 3: 4 warm-ups + 7 working exercises
    const day3 = COLLIN_WORKOUT_DAYS[2];
    expect(day3.exercises.filter((e) => e.category === "WARMUP")).toHaveLength(4);
    expect(day3.exercises.filter((e) => e.category !== "WARMUP")).toHaveLength(7);
  });

  it("matches every single exercise and warm-up to an accurate ExerciseDB animation", () => {
    for (const day of COLLIN_WORKOUT_DAYS) {
      for (const ex of day.exercises) {
        const matched = findExerciseMatch(ex.name);
        expect(matched, `Expected match for "${ex.name}"`).not.toBeNull();
        expect(matched!.id).not.toBe("abductors/lever-seated-hip-abduction");
        // Only bench press exercises should match barbell bench press
        if (!ex.name.toLowerCase().includes("bench")) {
          expect(matched!.id, `"${ex.name}" unexpectedly fell back to barbell bench press`).not.toBe(
            "pectorals/barbell-bench-press"
          );
        }
      }
    }

    // Spot-check critical movements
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

  it("materializes 12 Mon/Wed/Fri sessions across 4 weeks following the trainer's progressive overload protocol", () => {
    const sessions = buildCollinScheduledSessions("2026-11-30");
    expect(sessions).toHaveLength(12);

    // Verify Week 1 dates are Mon Nov 30, Wed Dec 2, Fri Dec 4
    expect(sessions[0].scheduledDate).toBe("2026-11-30");
    expect(sessions[1].scheduledDate).toBe("2026-12-02");
    expect(sessions[2].scheduledDate).toBe("2026-12-04");

    // Verify Trap Bar Deadlift progression across Weeks 1–4
    const getTrapBar = (week: number) =>
      sessions
        .find((s) => s.weekNumber === week && s.dayNumber === 1)!
        .exercises.find((e) => e.name === "Trap Bar Deadlift")!;

    const w1 = getTrapBar(1);
    const w2 = getTrapBar(2);
    const w3 = getTrapBar(3);
    const w4 = getTrapBar(4);

    // Week 1: 3x5 @ 185 lbs
    expect(w1.sets).toHaveLength(3);
    expect(w1.sets[0].weight).toBe(185);
    expect(w1.sets[0].reps).toBe(5);

    // Week 2: Add 1–2 reps at same working weight (3x6 @ 185 lbs)
    expect(w2.sets).toHaveLength(3);
    expect(w2.sets[0].weight).toBe(185);
    expect(w2.sets[0].reps).toBe(6);

    // Week 3: +2.5–5% load increase (3x5 @ 195 lbs)
    expect(w3.sets).toHaveLength(3);
    expect(w3.sets[0].weight).toBe(195);
    expect(w3.sets[0].reps).toBe(5);

    // Week 4: Maintain weight, reduce working sets by ~20–30% (2x5 @ 195 lbs)
    expect(w4.sets).toHaveLength(2);
    expect(w4.sets[0].weight).toBe(195);
  });

  it("idempotently creates Collin's program once and skips on subsequent calls", async () => {
    const createProgram = vi.fn().mockResolvedValue({ id: "prog-collin-1" });
    const createSession = vi.fn().mockResolvedValue({ id: "sess-1" });
    const findFirstProgram = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: "prog-collin-1", status: "IN_PROGRESS" });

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

    // Second call should see existing program and skip creation
    const second = await ensureCollinTrainingProgram(mockPrisma);
    expect(second).toEqual({ created: false, programId: "prog-collin-1" });
    expect(createProgram).toHaveBeenCalledTimes(1);
    expect(createSession).toHaveBeenCalledTimes(12);
  });
});
