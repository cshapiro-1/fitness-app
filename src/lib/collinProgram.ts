import { calculateWorkoutDate } from "@/lib/periodizationEngine";

export const COLLIN_PROGRAM_NAME = "Collin – 3-Day Full Body Training Program";
export const COLLIN_WARMUP_VERSION_MARKER = "ATG Split Squats (BW)";
export const COLLIN_EMAIL = "collin.shapiro1@gmail.com";
export const COLLIN_CLIENT_ID_HINT = "cmu72hiyb000004ignycanesd";
export const JOSE_EMAIL_HINT = "chisailor87@gmail.com";
export const JOSE_TRAINER_ID_HINT = "cmrtjiy4u000004l4cxexlvdz";

export const COLLIN_PROGRAM_START_DATE = "2026-12-14"; // Monday of current training week
export const COLLIN_PROGRAM_END_DATE = "2027-01-10"; // End of Week 4
export const COLLIN_LEGACY_START_DATE = "2026-11-30";
export const COLLIN_PROGRAM_DURATION_WEEKS = 4;

export interface CollinExerciseSpec {
  name: string;
  category: "WARMUP" | "STRENGTH" | "BODYWEIGHT";
  targetSets: number;
  targetReps: string;
  week1Reps: number;
  week2Reps: number;
  week1Weight: number;
  week3Weight: number;
  durationSeconds?: number;
  rpe?: number;
  restSeconds: number;
  coachingCue: string;
  progressionNotes: string;
}

export interface CollinWorkoutDaySpec {
  dayNumber: number;
  name: string;
  cadence: "MON" | "WED" | "FRI";
  dayOfWeek: number; // 1=Mon, 3=Wed, 5=Fri
  restDaysAfter: number;
  warmupTargets: string;
  focus: string;
  exercises: CollinExerciseSpec[];
}

export const COLLIN_PROGRAM_DESCRIPTION =
  "Build strength, improve core stability, develop hip mobility, and strengthen the posterior chain while protecting the lower back. Schedule: Monday / Wednesday / Friday.";

export const COLLIN_PROGRAM_NOTES = `PROGRESSIVE OVERLOAD
• Week 1: Establish working weights. Leave 2–3 reps in reserve.
• Week 2: Add 1–2 reps where possible.
• Week 3: Increase weight 2.5–5% if all sets are completed with good form.
• Week 4: Maintain weights or reduce total sets by 20–30% if recovery is needed.

GENERAL TRAINING RULES
• Rest 2–3 minutes on compound lifts.
• Rest 60–90 seconds on accessories.
• Brace your core before every rep.
• Maintain a neutral spine during loaded movements.
• No forced reps or grinding.
• Prioritize technique over heavier weights.
• Adjust loads if back symptoms develop.
• Stop any movement that causes radiating pain, numbness, or weakness.

RECOVERY / OFF DAYS
• 5–8 minutes of gentle hip mobility and core stability work.
• Light walking as tolerated.
• Avoid prolonged sitting without movement breaks.

Main objective: Continue building strength while improving spinal endurance, hip control, and overall athletic performance.`;

export const COLLIN_WORKOUT_DAYS: CollinWorkoutDaySpec[] = [
  {
    dayNumber: 1,
    name: "DAY 1 – Lower Body Strength + Push/Pull",
    cadence: "MON",
    dayOfWeek: 1,
    restDaysAfter: 1,
    warmupTargets: "Psoas (long & short range), Upper Glutes, QLs/Adductors, Spine Decompression",
    focus: "Controlled reps, strong bracing, neutral spine. Keep 2–3 reps in reserve on deadlifts.",
    exercises: [
      // Upgraded Warm-Up
      {
        name: "ATG Split Squats (BW)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "6-8/side",
        week1Reps: 6,
        week2Reps: 8,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x6–8/side. Deep psoas/hip flexor length + knee/ankle prep.",
        progressionNotes: "Warm-Up — Psoas (long range) & knee/ankle mobility.",
      },
      {
        name: "Banded or KB Psoas March",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "8/side",
        week1Reps: 8,
        week2Reps: 8,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x8/side. 2s hold at top with knee past 90°; torches short-range psoas + stance-leg upper glute.",
        progressionNotes: "Warm-Up — Short-range psoas & stance-leg upper glute activation.",
      },
      {
        name: "Hip Airplanes (rack-assisted)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "5/side",
        week1Reps: 5,
        week2Reps: 5,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x5/side. Slow, controlled internal/external rotation — crushes glute medius/upper glutes.",
        progressionNotes: "Warm-Up — Glute medius & hip capsule control.",
      },
      {
        name: "Copenhagen Planks",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "20s/side",
        week1Reps: 20,
        week2Reps: 20,
        week1Weight: 0,
        week3Weight: 0,
        durationSeconds: 20,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x20s/side. Adductors + QL/lateral core bracing before Trap Bar DL.",
        progressionNotes: "Warm-Up — Adductors & QL/lateral core bracing.",
      },
      {
        name: "Active Scapular Pull-Ups (hang)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "8-10",
        week1Reps: 8,
        week2Reps: 10,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x8–10. Spinal decompression + real lower-trap/scapular control before Bench.",
        progressionNotes: "Warm-Up — Spine decompression & lower-trap control.",
      },
      // Main Working Lifts
      {
        name: "Trap Bar Deadlift",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "5",
        week1Reps: 5,
        week2Reps: 6,
        week1Weight: 185,
        week3Weight: 195,
        rpe: 7.5,
        restSeconds: 150,
        coachingCue: "Target 185–205 lbs. Controlled reps, strong bracing, neutral spine. Keep 2–3 reps in reserve (RIR). Rest 2–3 min.",
        progressionNotes: "W1: 185–205 lbs (2–3 RIR) | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or -20–30% sets.",
      },
      {
        name: "Barbell Bench Press",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "6-8",
        week1Reps: 6,
        week2Reps: 8,
        week1Weight: 155,
        week3Weight: 160,
        rpe: 8,
        restSeconds: 150,
        coachingCue: "Target 155–165 lbs. Brace core, set shoulder blades, controlled touch and press. Rest 2–3 min.",
        progressionNotes: "W1: 155–165 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or -20–30% sets.",
      },
      {
        name: "Bulgarian Split Squat",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "8/leg",
        week1Reps: 8,
        week2Reps: 10,
        week1Weight: 35,
        week3Weight: 37.5,
        rpe: 8,
        restSeconds: 90,
        coachingCue: "35 lb DBs (each hand), 8 reps/leg. Controlled descent, keep pelvis level and spine neutral. Rest 60–90s.",
        progressionNotes: "W1: 35 lb DBs x 8/leg | W2: +1–2 reps/leg | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Chest-Supported DB Row",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 40,
        week3Weight: 45,
        rpe: 8,
        restSeconds: 75,
        coachingCue: "Target 40–50 lb DBs (each hand). Keep chest firmly supported to offload lower back. Rest 60–90s.",
        progressionNotes: "W1: 40–50 lb DBs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Seated Hamstring Curl",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 120,
        week3Weight: 125,
        rpe: 8,
        restSeconds: 75,
        coachingCue: "Target 120–130 lbs. Controlled knee flexion and slow eccentric lowering. Rest 60–90s.",
        progressionNotes: "W1: 120–130 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Pallof Press",
        category: "BODYWEIGHT",
        targetSets: 3,
        targetReps: "10/side",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 0,
        week3Weight: 0,
        rpe: 7.5,
        restSeconds: 60,
        coachingCue: "3x10/side (cable or band). Anti-rotation core bracing; resist trunk twisting with neutral spine. Rest 60s.",
        progressionNotes: "Focus on strict anti-rotation control and steady breathing.",
      },
    ],
  },
  {
    dayNumber: 2,
    name: "DAY 2 – Upper Body + Unilateral Stability",
    cadence: "WED",
    dayOfWeek: 3,
    restDaysAfter: 1,
    warmupTargets: "Thoracic Rotation, Lower Traps/Scaps, Erector Endurance, QLs, Psoas",
    focus: "Shoulder control, hip stability, upright posture, and controlled tempo.",
    exercises: [
      // Upgraded Warm-Up
      {
        name: "Light KB/DB Windmills (15–25 lb)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "5/side",
        week1Reps: 5,
        week2Reps: 5,
        week1Weight: 15,
        week3Weight: 20,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x5/side @ 15–25 lb. Loaded thoracic rotation + shoulder stability + QL & upper glute load.",
        progressionNotes: "Warm-Up — Replaces open books; thoracic rotation + QL/upper glute prep.",
      },
      {
        name: "Incline Bench Trap-3 Raises (5–10 lb)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "10",
        week1Reps: 10,
        week2Reps: 10,
        week1Weight: 5,
        week3Weight: 7.5,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x10 @ 5–10 lb. Lights up lower traps & thoracic extensors for pressing/pulling.",
        progressionNotes: "Warm-Up — Replaces scap retractions; lower traps & thoracic extensors.",
      },
      {
        name: "ATG Split Squats (BW)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "6-8/side",
        week1Reps: 6,
        week2Reps: 8,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x6–8/side. Hip mobility for Step-Ups + undoes WFH sitting.",
        progressionNotes: "Warm-Up — Deep psoas/hip flexor length.",
      },
      {
        name: "Copenhagen Planks",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "20s/side",
        week1Reps: 20,
        week2Reps: 20,
        week1Weight: 0,
        week3Weight: 0,
        durationSeconds: 20,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x20s/side. Lateral core & hip stability primer for Step-Ups + Suitcase Carries.",
        progressionNotes: "Warm-Up — Adductors & lateral core bracing.",
      },
      {
        name: "45° Back Extension Iso Hold",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "30s",
        week1Reps: 30,
        week2Reps: 30,
        week1Weight: 0,
        week3Weight: 0,
        durationSeconds: 30,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x30s. Neutral spine, hands behind head or light plate — builds erector endurance on non-deadlift day.",
        progressionNotes: "Warm-Up — Spinal erector isometric endurance.",
      },
      // Main Working Lifts
      {
        name: "Incline DB Bench Press",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "8-10",
        week1Reps: 8,
        week2Reps: 10,
        week1Weight: 55,
        week3Weight: 60,
        rpe: 8,
        restSeconds: 150,
        coachingCue: "Target 55–60 lb DBs (each hand). Shoulder control, controlled tempo, braced core. Rest 2–3 min.",
        progressionNotes: "W1: 55–60 lb DBs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Lat Pulldown",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "8-10",
        week1Reps: 8,
        week2Reps: 10,
        week1Weight: 130,
        week3Weight: 135,
        rpe: 8,
        restSeconds: 120,
        coachingCue: "Target 130–140 lbs. Upright posture, pull elbows down toward ribs with controlled return. Rest 2 min.",
        progressionNotes: "W1: 130–140 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Step-Ups",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10/leg",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 25,
        week3Weight: 30,
        rpe: 8,
        restSeconds: 90,
        coachingCue: "Target 25–30 lb DBs (each hand), 10 reps/leg. Drive through lead foot, control lowering with level hips. Rest 60–90s.",
        progressionNotes: "W1: 25–30 lb DBs | W2: +1–2 reps/leg | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Seated Cable Row",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 90,
        week3Weight: 95,
        rpe: 8,
        restSeconds: 90,
        coachingCue: "Target 90–100 lbs. Stay tall with neutral spine; avoid leaning back at lower back. Rest 60–90s.",
        progressionNotes: "W1: 90–100 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "DB Lateral Raise",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "12-15",
        week1Reps: 12,
        week2Reps: 14,
        week1Weight: 15,
        week3Weight: 17.5,
        rpe: 8,
        restSeconds: 60,
        coachingCue: "15 lb DBs (each hand). Smooth tempo with shoulder control, no momentum. Rest 60–90s.",
        progressionNotes: "W1: 15 lbs x 12–15 | W2: +1–2 reps | W3: +2.5–5% or strict 15s | W4: Maintain or 2 sets.",
      },
      {
        name: "Face Pulls",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "15",
        week1Reps: 15,
        week2Reps: 16,
        week1Weight: 0,
        week3Weight: 0,
        rpe: 7.5,
        restSeconds: 60,
        coachingCue: "3x15. Pull rope toward forehead/eyes with external rotation and upright posture. Rest 60–90s.",
        progressionNotes: "Prioritize rear delt & rotator cuff control over load.",
      },
      {
        name: "Suitcase Carry",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "30-40 sec/side",
        week1Reps: 30,
        week2Reps: 40,
        week1Weight: 55,
        week3Weight: 60,
        durationSeconds: 35,
        rpe: 8,
        restSeconds: 60,
        coachingCue: "Target 55–60 lbs (single hand), 30–40 sec/side. Walk tall, resist side-bending for QL & core stability. Rest 60–90s.",
        progressionNotes: "W1: 55 lbs x 30s/side | W2: 40s/side | W3: 60 lbs x 35–40s/side | W4: Maintain or 2 sets.",
      },
    ],
  },
  {
    dayNumber: 3,
    name: "DAY 3 – Posterior Chain + Core Endurance",
    cadence: "FRI",
    dayOfWeek: 5,
    restDaysAfter: 2,
    warmupTargets: "QLs, Upper Glutes, Psoas, Spine Decompression",
    focus: "Posterior chain endurance, QL stability, controlled movement, and avoiding excessive lumbar extension.",
    exercises: [
      // Upgraded Warm-Up
      {
        name: "45° Side QL Holds (or Raises)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "15-20s/side",
        week1Reps: 15,
        week2Reps: 20,
        week1Weight: 0,
        week3Weight: 0,
        durationSeconds: 20,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x15–20s/side (or 2x8/side). On 45° bench turned sideways — directly targets QLs, upper glutes & lateral erectors.",
        progressionNotes: "Warm-Up — QLs, upper glutes & lateral erectors.",
      },
      {
        name: "Hip Airplanes (rack-assisted)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "5/side",
        week1Reps: 5,
        week2Reps: 5,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x5/side. Upper glutes & hip capsule prep before heavy Leg Press.",
        progressionNotes: "Warm-Up — Upper glutes & hip capsule prep.",
      },
      {
        name: "ATG Split Squats (BW)",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "6-8/side",
        week1Reps: 6,
        week2Reps: 8,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x6–8/side. Active hip/knee prep for Leg Press.",
        progressionNotes: "Warm-Up — Deep hip/knee prep.",
      },
      {
        name: "Banded or KB Psoas March",
        category: "WARMUP",
        targetSets: 2,
        targetReps: "8/side",
        week1Reps: 8,
        week2Reps: 8,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 2x8/side. 2s top hold; keeps pelvis level, no lumbar rounding.",
        progressionNotes: "Warm-Up — Short-range psoas & pelvic control.",
      },
      {
        name: "Active Scapular Pull-Ups (hang)",
        category: "WARMUP",
        targetSets: 1,
        targetReps: "10",
        week1Reps: 10,
        week2Reps: 10,
        week1Weight: 0,
        week3Weight: 0,
        restSeconds: 30,
        coachingCue: "[Warm-Up] 1x10. Spinal decompression + shoulder set for Flat DB Bench.",
        progressionNotes: "Warm-Up — Spine decompression & shoulder set.",
      },
      // Main Working Lifts
      {
        name: "Linear Leg Press",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 450,
        week3Weight: 470,
        rpe: 8,
        restSeconds: 150,
        coachingCue: "Target 450–540 lbs. Keep tailbone & lower back flat against seat pad at bottom of every rep. Rest 2–3 min.",
        progressionNotes: "W1: 450–540 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Flat DB Bench Press",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "8-10",
        week1Reps: 8,
        week2Reps: 10,
        week1Weight: 60,
        week3Weight: 65,
        rpe: 8,
        restSeconds: 120,
        coachingCue: "Target 60–65 lb DBs (each hand). Braced core, controlled lowering, smooth press. Rest 2–3 min.",
        progressionNotes: "W1: 60–65 lb DBs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "Chest-Supported Row",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 0,
        week3Weight: 0,
        rpe: 8,
        restSeconds: 75,
        coachingCue: "3x10–12. Keep chest planted on pad to protect lower back; pull smoothly with 2–3 RIR. Rest 60–90s.",
        progressionNotes: "W1: Establish working load | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain or 2 sets.",
      },
      {
        name: "Leg Extension",
        category: "STRENGTH",
        targetSets: 3,
        targetReps: "12-15",
        week1Reps: 12,
        week2Reps: 15,
        week1Weight: 130,
        week3Weight: 140,
        rpe: 8,
        restSeconds: 75,
        coachingCue: "Target 130–155 lbs. Controlled squeeze at top and slow descent. Rest 60–90s.",
        progressionNotes: "W1: 130–155 lbs | W2: +1–2 reps | W3: +2.5–5% load | W4: Maintain weight or 2 sets.",
      },
      {
        name: "45° Back Extensions",
        category: "BODYWEIGHT",
        targetSets: 2,
        targetReps: "10-12",
        week1Reps: 10,
        week2Reps: 12,
        week1Weight: 0,
        week3Weight: 0,
        rpe: 7.5,
        restSeconds: 60,
        coachingCue: "Bodyweight only (2x10–12). Hinge at hips, squeeze glutes, stop at neutral spine — avoid excessive lumbar extension. Rest 60–90s.",
        progressionNotes: "Focus on posterior chain endurance & strict neutral finish.",
      },
      {
        name: "Side Plank",
        category: "BODYWEIGHT",
        targetSets: 3,
        targetReps: "20-30 sec/side",
        week1Reps: 20,
        week2Reps: 30,
        week1Weight: 0,
        week3Weight: 0,
        durationSeconds: 25,
        rpe: 7.5,
        restSeconds: 60,
        coachingCue: "3x20–30 sec/side. QL stability and lateral core endurance; keep ears, shoulders, hips, and ankles aligned. Rest 60s.",
        progressionNotes: "W1: 20–25s/side | W2: 30s/side | W3: 30s/side strict | W4: 2–3 sets as needed.",
      },
      {
        name: "Pallof Press",
        category: "BODYWEIGHT",
        targetSets: 2,
        targetReps: "12/side",
        week1Reps: 12,
        week2Reps: 14,
        week1Weight: 0,
        week3Weight: 0,
        rpe: 7.5,
        restSeconds: 60,
        coachingCue: "2x12/side. Anti-rotation core endurance; slow press out, pause, return with neutral spine. Rest 60s.",
        progressionNotes: "Prioritize spinal endurance & bracing control.",
      },
    ],
  },
];

export interface CollinScheduledSessionSpec {
  weekNumber: number;
  dayNumber: number;
  scheduledDate: string;
  notes: string;
  exercises: Array<{
    name: string;
    order: number;
    category: string;
    restSeconds: number;
    sets: Array<{
      order: number;
      weight: number;
      reps: number;
      durationSeconds?: number;
      notes: string;
    }>;
  }>;
}

/**
 * Generates all 12 periodized sessions (4 weeks x Mon/Wed/Fri) following the exact trainer rules:
 * - Week 1: Establish working weights (2–3 RIR)
 * - Week 2: Add 1–2 reps where possible
 * - Week 3: Increase weight 2.5–5% if all sets are completed with good form
 * - Week 4: Maintain weights or reduce total sets by 20–30% if recovery is needed
 */
export function buildCollinScheduledSessions(
  startDate: string = COLLIN_PROGRAM_START_DATE
): CollinScheduledSessionSpec[] {
  const sessions: CollinScheduledSessionSpec[] = [];

  const weekSummaryMap: Record<number, string> = {
    1: "Week 1: Establish working weights. Leave 2–3 reps in reserve.",
    2: "Week 2: Add 1–2 reps where possible with strict form.",
    3: "Week 3: +2.5–5% weight progression if all sets are clean.",
    4: "Week 4 (Recovery / Consolidation): Maintain weights; working sets reduced ~25–30% for recovery.",
  };

  for (let week = 1; week <= COLLIN_PROGRAM_DURATION_WEEKS; week++) {
    for (let dayIdx = 0; dayIdx < COLLIN_WORKOUT_DAYS.length; dayIdx++) {
      const day = COLLIN_WORKOUT_DAYS[dayIdx];
      const scheduledDate = calculateWorkoutDate(
        startDate,
        week - 1,
        day.dayOfWeek,
        dayIdx,
        day.restDaysAfter
      );

      const exercises = day.exercises.map((ex, exIdx) => {
        const isWarmup = ex.category === "WARMUP";
        // Week 4 reduces working sets by ~20-30% (e.g. 3 -> 2 sets) if recovery is needed, keeps warm-ups intact
        const effectiveSets =
          week === 4 && !isWarmup && ex.targetSets >= 3
            ? ex.targetSets - 1
            : ex.targetSets;

        const effectiveWeight =
          week >= 3
            ? ex.week3Weight
            : ex.week1Weight;

        const effectiveReps =
          isWarmup
            ? ex.week1Reps
            : week === 2
              ? ex.week2Reps
              : ex.week1Reps;

        const effectiveDuration =
          ex.durationSeconds
            ? week === 2
              ? Math.min(ex.durationSeconds + 5, 40)
              : ex.durationSeconds
            : undefined;

        const setNote = isWarmup
          ? ex.coachingCue
          : `${ex.targetReps} • ${ex.rpe ? `RPE ${ex.rpe} (2–3 RIR)` : "Controlled"} • Rest ${ex.restSeconds}s • ${ex.coachingCue}`;

        return {
          name: ex.name,
          order: exIdx,
          category: ex.category,
          restSeconds: ex.restSeconds,
          sets: Array.from({ length: effectiveSets }).map((_, sIdx) => ({
            order: sIdx + 1,
            weight: effectiveWeight,
            reps: effectiveReps,
            ...(effectiveDuration ? { durationSeconds: effectiveDuration } : {}),
            notes: setNote,
          })),
        };
      });

      sessions.push({
        weekNumber: week,
        dayNumber: day.dayNumber,
        scheduledDate,
        notes: `Week ${week} — ${day.name} • ${weekSummaryMap[week]} • Warm-Up Targets: ${day.warmupTargets} • Focus: ${day.focus}`,
        exercises,
      });
    }
  }

  return sessions;
}

/**
 * Idempotently ensures Collin Shapiro's 3-Day Full Body Training Program and its 12 Mon/Wed/Fri
 * scheduled workout sessions exist in Postgres. Never duplicates or overwrites completed workouts.
 */
export async function ensureCollinTrainingProgram(
  prisma: any,
  options?: { forceResetPlanned?: boolean; startDate?: string }
): Promise<{ created: boolean; updated?: boolean; programId?: string; scheduledCount?: number; skippedReason?: string } | null> {
  try {
    if (
      !prisma?.trainingProgram ||
      typeof prisma.trainingProgram.findFirst !== "function" ||
      typeof prisma.trainingProgram.create !== "function" ||
      !prisma?.client ||
      typeof prisma.client.findFirst !== "function" ||
      !prisma?.user ||
      typeof prisma.user.findFirst !== "function"
    ) {
      return null;
    }

    // 1. Locate Collin Shapiro's client profile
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
      return { created: false, skippedReason: "Collin client profile not found" };
    }

    // 2. Check if the program already exists for Collin (fast indexed lookup)
    const existingProgram = await prisma.trainingProgram.findFirst({
      where: {
        clientId: collinClient.id,
        name: COLLIN_PROGRAM_NAME,
      },
      select: {
        id: true,
        status: true,
        startDate: true,
        workoutTemplates: {
          select: {
            exercises: {
              select: { name: true },
            },
          },
        },
      },
    });

    const existingExerciseNames: string[] = Array.isArray(existingProgram?.workoutTemplates)
      ? existingProgram.workoutTemplates.flatMap((wt: any) =>
          (wt.exercises || []).map((e: any) => String(e.name || ""))
        )
      : [];

    // Detect if existing live program still uses legacy warm-ups (before ATG Split Squats upgrade)
    const needsWarmupUpgrade =
      !!existingProgram &&
      Array.isArray(existingProgram.workoutTemplates) &&
      existingProgram.workoutTemplates.length > 0 &&
      !existingExerciseNames.includes(COLLIN_WARMUP_VERSION_MARKER);

    // Detect if existing live program is still on the legacy Nov 30 schedule and needs a clean restart from Mon Dec 14
    const needsScheduleShift =
      !!existingProgram && existingProgram.startDate === COLLIN_LEGACY_START_DATE;

    if (existingProgram && !options?.forceResetPlanned && !needsWarmupUpgrade && !needsScheduleShift) {
      return { created: false, programId: existingProgram.id };
    }

    // 2a. Clean restart from Mon Dec 14 (preserves all COMPLETED/IN_PROGRESS logs, replaces uncompleted PLANNED sessions)
    if (
      existingProgram &&
      needsScheduleShift &&
      !options?.forceResetPlanned &&
      typeof prisma.workoutSession?.deleteMany === "function" &&
      typeof prisma.programWorkoutTemplate?.deleteMany === "function" &&
      typeof prisma.trainingProgram?.update === "function"
    ) {
      const programId = existingProgram.id;
      const joseTrainer = await prisma.user.findFirst({
        where: {
          OR: [
            { id: JOSE_TRAINER_ID_HINT },
            { email: { equals: JOSE_EMAIL_HINT, mode: "insensitive" } },
            { name: { contains: "Jose Dildine", mode: "insensitive" } },
          ],
        },
        select: { id: true, name: true },
      });
      const trainerId = joseTrainer?.id || collinClient.userId;
      const trainerName = joseTrainer?.name || "Jose Dildine";

      await prisma.workoutSession.deleteMany({
        where: { programId, status: "PLANNED" },
      });
      await prisma.programWorkoutTemplate.deleteMany({
        where: { programId },
      });
      await prisma.trainingProgram.update({
        where: { id: programId },
        data: {
          startDate: COLLIN_PROGRAM_START_DATE,
          endDate: COLLIN_PROGRAM_END_DATE,
          status: "IN_PROGRESS",
          description: COLLIN_PROGRAM_DESCRIPTION,
          notes: COLLIN_PROGRAM_NOTES,
          workoutTemplates: {
            create: COLLIN_WORKOUT_DAYS.map((day, idx) => ({
              name: day.name,
              order: idx,
              cadence: day.cadence,
              dayOfWeek: day.dayOfWeek,
              restDaysAfter: day.restDaysAfter,
              exercises: {
                create: day.exercises.map((ex, exIdx) => ({
                  name: ex.name,
                  order: exIdx,
                  category: ex.category,
                  targetSets: ex.targetSets,
                  targetReps: ex.targetReps,
                  suggestedWeight: ex.week1Weight,
                  rpe: ex.rpe ?? null,
                  supersetGroup: null,
                  restSeconds: ex.restSeconds,
                  coachingCue: ex.coachingCue,
                  progressionNotes: ex.progressionNotes,
                })),
              },
            })),
          },
        },
      });

      const freshSessions = buildCollinScheduledSessions(COLLIN_PROGRAM_START_DATE);
      for (const sessionSpec of freshSessions) {
        await prisma.workoutSession.create({
          data: {
            clientId: collinClient.id,
            programId,
            programWeek: sessionSpec.weekNumber,
            programDay: sessionSpec.dayNumber,
            status: "PLANNED",
            sessionType: "WORKOUT",
            notes: sessionSpec.notes,
            loggedByRole: "TRAINER",
            loggedById: trainerId,
            loggedByName: trainerName,
            startedAt: new Date(sessionSpec.scheduledDate + "T09:00:00Z"),
            exercises: {
              create: sessionSpec.exercises.map((ex) => ({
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
      }

      return {
        created: false,
        updated: true,
        programId,
        scheduledCount: freshSessions.length,
      };
    }

    // 2b. Non-destructive in-place upgrade of templates + uncompleted PLANNED sessions
    if (
      existingProgram &&
      needsWarmupUpgrade &&
      !options?.forceResetPlanned &&
      typeof prisma.programWorkoutTemplate?.deleteMany === "function" &&
      typeof prisma.trainingProgram?.update === "function"
    ) {
      const programId = existingProgram.id;
      const effectiveStart = existingProgram.startDate || COLLIN_PROGRAM_START_DATE;

      await prisma.programWorkoutTemplate.deleteMany({
        where: { programId },
      });

      await prisma.trainingProgram.update({
        where: { id: programId },
        data: {
          description: COLLIN_PROGRAM_DESCRIPTION,
          notes: COLLIN_PROGRAM_NOTES,
          workoutTemplates: {
            create: COLLIN_WORKOUT_DAYS.map((day, idx) => ({
              name: day.name,
              order: idx,
              cadence: day.cadence,
              dayOfWeek: day.dayOfWeek,
              restDaysAfter: day.restDaysAfter,
              exercises: {
                create: day.exercises.map((ex, exIdx) => ({
                  name: ex.name,
                  order: exIdx,
                  category: ex.category,
                  targetSets: ex.targetSets,
                  targetReps: ex.targetReps,
                  suggestedWeight: ex.week1Weight,
                  rpe: ex.rpe ?? null,
                  supersetGroup: null,
                  restSeconds: ex.restSeconds,
                  coachingCue: ex.coachingCue,
                  progressionNotes: ex.progressionNotes,
                })),
              },
            })),
          },
        },
      });

      let updatedSessions = 0;
      if (
        typeof prisma.workoutSession?.findMany === "function" &&
        typeof prisma.workoutSession?.update === "function" &&
        typeof prisma.workoutExercise?.deleteMany === "function"
      ) {
        const plannedSessions = await prisma.workoutSession.findMany({
          where: {
            programId,
            status: "PLANNED",
            deletedAt: null,
          },
          select: { id: true, programWeek: true, programDay: true },
        });

        const freshSpecs = buildCollinScheduledSessions(effectiveStart);
        for (const ps of plannedSessions) {
          const matchingSpec = freshSpecs.find(
            (s) => s.weekNumber === (ps.programWeek || 1) && s.dayNumber === (ps.programDay || 1)
          );
          if (!matchingSpec) continue;

          await prisma.workoutExercise.deleteMany({
            where: { workoutSessionId: ps.id },
          });

          await prisma.workoutSession.update({
            where: { id: ps.id },
            data: {
              notes: matchingSpec.notes,
              exercises: {
                create: matchingSpec.exercises.map((ex) => ({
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
          updatedSessions++;
        }
      }

      return {
        created: false,
        updated: true,
        programId,
        scheduledCount: updatedSessions,
      };
    }

    // 3. Locate Coach Jose Dildine (or fallback to client's owner trainerId)
    const joseTrainer = await prisma.user.findFirst({
      where: {
        OR: [
          { id: JOSE_TRAINER_ID_HINT },
          { email: { equals: JOSE_EMAIL_HINT, mode: "insensitive" } },
          { name: { contains: "Jose Dildine", mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true },
    });

    const trainerId = joseTrainer?.id || collinClient.userId;
    const trainerName = joseTrainer?.name || "Jose Dildine";
    const startDate = options?.startDate || COLLIN_PROGRAM_START_DATE;

    const startObj = new Date(startDate + "T00:00:00");
    const endObj = new Date(startObj);
    endObj.setDate(startObj.getDate() + COLLIN_PROGRAM_DURATION_WEEKS * 7 - 1);
    const endDate = endObj.toISOString().split("T")[0];

    let programId: string;

    if (existingProgram && options?.forceResetPlanned) {
      programId = existingProgram.id;
      await prisma.workoutSession.deleteMany({
        where: { programId, status: "PLANNED" },
      });
      await prisma.programWorkoutTemplate.deleteMany({
        where: { programId },
      });
      await prisma.trainingProgram.update({
        where: { id: programId },
        data: {
          trainerId,
          description: COLLIN_PROGRAM_DESCRIPTION,
          durationWeeks: COLLIN_PROGRAM_DURATION_WEEKS,
          startDate,
          endDate,
          status: "IN_PROGRESS",
          progressionType: "CUSTOM",
          progressionRate: 2.5,
          deloadFrequency: 4,
          restDaysBetween: 1,
          notes: COLLIN_PROGRAM_NOTES,
          workoutTemplates: {
            create: COLLIN_WORKOUT_DAYS.map((day, idx) => ({
              name: day.name,
              order: idx,
              cadence: day.cadence,
              dayOfWeek: day.dayOfWeek,
              restDaysAfter: day.restDaysAfter,
              exercises: {
                create: day.exercises.map((ex, exIdx) => ({
                  name: ex.name,
                  order: exIdx,
                  category: ex.category,
                  targetSets: ex.targetSets,
                  targetReps: ex.targetReps,
                  suggestedWeight: ex.week1Weight,
                  rpe: ex.rpe ?? null,
                  supersetGroup: null,
                  restSeconds: ex.restSeconds,
                  coachingCue: ex.coachingCue,
                  progressionNotes: ex.progressionNotes,
                })),
              },
            })),
          },
        },
      });
    } else {
      const createdProgram = await prisma.trainingProgram.create({
        data: {
          trainerId,
          clientId: collinClient.id,
          name: COLLIN_PROGRAM_NAME,
          description: COLLIN_PROGRAM_DESCRIPTION,
          durationWeeks: COLLIN_PROGRAM_DURATION_WEEKS,
          startDate,
          endDate,
          status: "IN_PROGRESS",
          progressionType: "CUSTOM",
          progressionRate: 2.5,
          deloadFrequency: 4,
          restDaysBetween: 1,
          notes: COLLIN_PROGRAM_NOTES,
          workoutTemplates: {
            create: COLLIN_WORKOUT_DAYS.map((day, idx) => ({
              name: day.name,
              order: idx,
              cadence: day.cadence,
              dayOfWeek: day.dayOfWeek,
              restDaysAfter: day.restDaysAfter,
              exercises: {
                create: day.exercises.map((ex, exIdx) => ({
                  name: ex.name,
                  order: exIdx,
                  category: ex.category,
                  targetSets: ex.targetSets,
                  targetReps: ex.targetReps,
                  suggestedWeight: ex.week1Weight,
                  rpe: ex.rpe ?? null,
                  supersetGroup: null,
                  restSeconds: ex.restSeconds,
                  coachingCue: ex.coachingCue,
                  progressionNotes: ex.progressionNotes,
                })),
              },
            })),
          },
        },
        select: { id: true },
      });
      programId = createdProgram.id;
    }

    // 4. Materialize all 12 scheduled Mon/Wed/Fri workout sessions across Weeks 1–4
    const scheduledSessions = buildCollinScheduledSessions(startDate);
    for (const sessionSpec of scheduledSessions) {
      await prisma.workoutSession.create({
        data: {
          clientId: collinClient.id,
          programId,
          programWeek: sessionSpec.weekNumber,
          programDay: sessionSpec.dayNumber,
          status: "PLANNED",
          sessionType: "WORKOUT",
          notes: sessionSpec.notes,
          loggedByRole: "TRAINER",
          loggedById: trainerId,
          loggedByName: trainerName,
          startedAt: new Date(sessionSpec.scheduledDate + "T09:00:00Z"),
          exercises: {
            create: sessionSpec.exercises.map((ex) => ({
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
    }

    return {
      created: true,
      programId,
      scheduledCount: scheduledSessions.length,
    };
  } catch (err) {
    console.warn("ensureCollinTrainingProgram warning:", err);
    return null;
  }
}
