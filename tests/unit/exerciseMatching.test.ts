import { describe, it, expect } from "vitest";
import {
  ALL_EXERCISES,
  CANONICAL_ALIASES,
  findExerciseMatch,
  normalizeExerciseName,
} from "@/lib/exerciseDatabase";

describe("Exercise Matching Engine & Form Animations", () => {
  const idSet = new Set(ALL_EXERCISES.map((e) => e.id));

  it("should have 100% valid exercise IDs across all CANONICAL_ALIASES", () => {
    const invalid: { alias: string; id: string }[] = [];
    for (const [alias, id] of Object.entries(CANONICAL_ALIASES)) {
      if (!idSet.has(id)) {
        invalid.push({ alias, id });
      }
    }
    expect(invalid).toEqual([]);
  });

  describe("Glute Drive vs Hip Abduction disambiguation", () => {
    it("matches 'Glute Drive' to barbell hip thrust/glute bridge on bench and NOT hip abduction", () => {
      const match = findExerciseMatch("Glute Drive");
      expect(match).not.toBeNull();
      expect(match!.id).toBe("glutes/barbell-glute-bridge-two-legs-on-bench-male");
      expect(match!.id).not.toContain("abduction");
    });

    it("matches 'Glute Drive Machine' to glute bridge on bench and NOT hip abduction", () => {
      const match = findExerciseMatch("Glute Drive Machine");
      expect(match).not.toBeNull();
      expect(match!.id).toBe("glutes/barbell-glute-bridge-two-legs-on-bench-male");
      expect(match!.id).not.toContain("abduction");
    });

    it("matches 'Hip Thrust' and 'Barbell Hip Thrust' to bench glute bridge/thrust", () => {
      const ht = findExerciseMatch("Hip Thrust");
      expect(ht?.id).toBe("glutes/barbell-glute-bridge-two-legs-on-bench-male");

      const bht = findExerciseMatch("Barbell Hip Thrust");
      expect(bht?.id).toBe("glutes/barbell-glute-bridge-two-legs-on-bench-male");
    });

    it("matches 'Hip Abduction Machine' accurately to lever seated hip abduction", () => {
      const match = findExerciseMatch("Hip Abduction Machine");
      expect(match).not.toBeNull();
      expect(match!.id).toBe("abductors/lever-seated-hip-abduction");
    });

    it("matches 'Hip Adduction Machine' accurately to lever seated hip adduction", () => {
      const match = findExerciseMatch("Hip Adduction Machine");
      expect(match).not.toBeNull();
      expect(match!.id).toBe("adductors/lever-seated-hip-adduction");
    });
  });

  describe("Common Gym Compound & Isolation Exercises", () => {
    it("matches Leg Press correctly", () => {
      const lp = findExerciseMatch("Leg Press");
      expect(lp?.id).toBe("glutes/sled-45-leg-press");

      const lpWithWeight = findExerciseMatch("Leg Press 540lbs");
      expect(lpWithWeight?.id).toBe("glutes/sled-45-leg-press");
    });

    it("matches Hack Squat variations correctly", () => {
      const hs = findExerciseMatch("Hack Squat");
      expect(hs?.id).toBe("glutes/sled-hack-squat");

      const sledHs = findExerciseMatch("Sled Hack Squat");
      expect(sledHs?.id).toBe("glutes/sled-hack-squat");
    });

    it("matches Romanian Deadlift / RDL correctly", () => {
      const rdl = findExerciseMatch("Romanian Deadlift");
      expect(rdl?.id).toBe("glutes/barbell-romanian-deadlift");

      const rdlShort = findExerciseMatch("RDL");
      expect(rdlShort?.id).toBe("glutes/barbell-romanian-deadlift");
    });

    it("matches Back Extensions without matching tricep extensions", () => {
      const be = findExerciseMatch("Back Extension");
      expect(be?.id).toBe("spine/hyperextension");
      expect(be?.muscle).not.toBe("triceps");

      const hyper = findExerciseMatch("Hyperextensions (Back Extensions)");
      expect(hyper?.id).toBe("spine/hyperextension");
    });

    it("matches Face Pull correctly to rear delt cable pull", () => {
      const fp = findExerciseMatch("Face Pull");
      expect(fp?.id).toBe("delts/cable-standing-rear-delt-row-with-rope");

      const cfp = findExerciseMatch("Cable Face Pull");
      expect(cfp?.id).toBe("delts/cable-standing-rear-delt-row-with-rope");
    });

    it("matches Ab Wheel Rollout correctly", () => {
      const abw = findExerciseMatch("Ab Wheel Rollout");
      expect(abw?.id).toBe("abs/wheel-rollerout");
    });

    it("matches Standing Calf Raise correctly", () => {
      const cr = findExerciseMatch("Standing Calf Raise");
      expect(cr?.id).toBe("calves/barbell-standing-calf-raise");
    });
  });

  describe("Fallback Behavior", () => {
    it("never falls back to hip abduction for unrecognized movements", () => {
      const fallback = findExerciseMatch("Super Unrecognized Space Movement 9000");
      expect(fallback).not.toBeNull();
      expect(fallback!.id).not.toBe("abductors/lever-seated-hip-abduction");
      expect(fallback!.id).toBe("pectorals/barbell-bench-press");
    });
  });
});
