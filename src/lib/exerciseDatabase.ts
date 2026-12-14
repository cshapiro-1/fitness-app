import exercisesRaw from "@/data/exercises.json";

export interface ExerciseItem {
  id: string;
  slug: string;
  name: string;
  muscle: string;
  bodyPart: string;
  equipment: string;
  category: string;
  secondaryMuscles: string[];
  instructions: string[];
  file: string;
  gifUrl: string;
  thumbUrl: string;
}

export function normalizeExerciseName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
}

// Full array of 1,323 indexed exercises
export const ALL_EXERCISES: ExerciseItem[] = exercisesRaw as ExerciseItem[];

// Fast Lookup Maps
const byId = new Map<string, ExerciseItem>();
const bySlug = new Map<string, ExerciseItem>();
const byNormalizedName = new Map<string, ExerciseItem>();
const byLowerName = new Map<string, ExerciseItem>();

for (const ex of ALL_EXERCISES) {
  byId.set(ex.id, ex);
  bySlug.set(ex.slug, ex);
  byNormalizedName.set(normalizeExerciseName(ex.name), ex);
  byLowerName.set(ex.name.toLowerCase().trim(), ex);
}

// Canonical Aliases for Common Gym Exercises
export const CANONICAL_ALIASES: Record<string, string> = {
  // Chest / Horizontal Push
  "bench press": "pectorals/barbell-bench-press",
  "barbell bench press": "pectorals/barbell-bench-press",
  "barbell bench": "pectorals/barbell-bench-press",
  "flat barbell bench press": "pectorals/barbell-bench-press",
  "flat bench press": "pectorals/barbell-bench-press",
  "flat bench": "pectorals/barbell-bench-press",
  "incline bench press": "pectorals/barbell-incline-bench-press",
  "incline barbell bench press": "pectorals/barbell-incline-bench-press",
  "incline bench": "pectorals/barbell-incline-bench-press",
  "decline bench press": "pectorals/barbell-decline-bench-press",
  "decline barbell bench press": "pectorals/barbell-decline-bench-press",
  "dumbbell bench press": "pectorals/dumbbell-bench-press",
  "dumbbell bench": "pectorals/dumbbell-bench-press",
  "db bench press": "pectorals/dumbbell-bench-press",
  "db bench": "pectorals/dumbbell-bench-press",
  "flat dumbbell press": "pectorals/dumbbell-bench-press",
  "flat db bench press": "pectorals/dumbbell-bench-press",
  "flat db press": "pectorals/dumbbell-bench-press",
  "dumbbell floor press": "pectorals/kettlebell-one-arm-floor-press",
  "floor press": "pectorals/kettlebell-one-arm-floor-press",
  "landmine chest press": "pectorals/dumbbell-incline-bench-press",
  "incline dumbbell press": "pectorals/dumbbell-incline-bench-press",
  "incline db press": "pectorals/dumbbell-incline-bench-press",
  "incline db bench press": "pectorals/dumbbell-incline-bench-press",
  "incline dumbbell bench press": "pectorals/dumbbell-incline-bench-press",
  "dumbbell incline bench press": "pectorals/dumbbell-incline-bench-press",
  "dumbbell incline press": "pectorals/dumbbell-incline-bench-press",
  "decline dumbbell press": "pectorals/dumbbell-decline-bench-press",
  "push up": "pectorals/push-up",
  "push-up": "pectorals/push-up",
  "pushup": "pectorals/push-up",
  "chest fly": "pectorals/dumbbell-fly",
  "dumbbell fly": "pectorals/dumbbell-fly",
  "dumbbell chest fly": "pectorals/dumbbell-fly",
  "incline dumbbell fly": "pectorals/dumbbell-incline-fly",
  "pec deck": "pectorals/lever-seated-fly",
  "pec deck machine fly": "pectorals/lever-seated-fly",
  "chest press machine": "pectorals/lever-chest-press",
  "dips": "pectorals/chest-dip",
  "chest dip": "pectorals/chest-dip",

  // Lower Body / Squat & Knee Dominant
  "squat": "glutes/barbell-full-squat",
  "barbell squat": "glutes/barbell-full-squat",
  "back squat": "glutes/barbell-full-squat",
  "barbell back squat": "glutes/barbell-full-squat",
  "front squat": "glutes/barbell-front-squat",
  "barbell front squat": "glutes/barbell-front-squat",
  "box squat": "glutes/barbell-full-squat",
  "goblet squat": "quads/dumbbell-goblet-squat",
  "dumbbell goblet squat": "quads/dumbbell-goblet-squat",
  "dumbbell squat": "glutes/dumbbell-squat",
  "bodyweight squat": "glutes/weighted-squat",
  "bodyweight squats": "glutes/weighted-squat",
  "leg press": "glutes/sled-45-leg-press",
  "linear leg press": "glutes/sled-45-leg-press",
  "sled leg press": "glutes/sled-45-leg-press",
  "45 leg press": "glutes/sled-45-leg-press",
  "hack squat": "glutes/sled-hack-squat",
  "sled hack squat": "glutes/sled-hack-squat",
  "barbell hack squat": "glutes/barbell-hack-squat",
  "leg extension": "quads/lever-leg-extension",
  "quad extension": "quads/lever-leg-extension",
  "leg extension machine": "quads/lever-leg-extension",
  "bulgarian split squat": "quads/dumbbell-single-leg-split-squat",
  "split squat": "quads/dumbbell-single-leg-split-squat",
  "dumbbell split squat": "quads/dumbbell-single-leg-split-squat",
  "lunge": "glutes/dumbbell-lunge",
  "lunges": "glutes/dumbbell-lunge",
  "walking lunge": "glutes/dumbbell-lunge",
  "walking lunges": "glutes/dumbbell-lunge",
  "walking dumbbell lunge": "glutes/dumbbell-lunge",
  "reverse lunge": "glutes/dumbbell-lunge",
  "step-up": "glutes/dumbbell-step-up",
  "step-ups": "glutes/dumbbell-step-up",
  "step up": "glutes/dumbbell-step-up",
  "step ups": "glutes/dumbbell-step-up",
  "dumbbell step-up": "glutes/dumbbell-step-up",
  "dumbbell step-ups": "glutes/dumbbell-step-up",

  // Lower Body / Glute Drive, Hip Thrust & Glute Bridges
  "glute drive": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "glute drive machine": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "glutedrive": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "machine glute drive": "glutes/lever-hip-extension-v-2",
  "hip thrust": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "barbell hip thrust": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "dumbbell hip thrust": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "machine hip thrust": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "hip thrust machine": "glutes/barbell-glute-bridge-two-legs-on-bench-male",
  "glute bridge": "glutes/low-glute-bridge-on-floor",
  "glute bridges": "glutes/low-glute-bridge-on-floor",
  "barbell glute bridge": "glutes/barbell-glute-bridge",
  "dumbbell glute bridge": "glutes/barbell-glute-bridge",
  "hip abduction": "abductors/lever-seated-hip-abduction",
  "hip abduction machine": "abductors/lever-seated-hip-abduction",
  "seated hip abduction": "abductors/lever-seated-hip-abduction",
  "hip abductor": "abductors/lever-seated-hip-abduction",
  "hip adduction": "adductors/lever-seated-hip-adduction",
  "hip adduction machine": "adductors/lever-seated-hip-adduction",
  "seated hip adduction": "adductors/lever-seated-hip-adduction",
  "hip adductor": "adductors/lever-seated-hip-adduction",

  // Lower Body / Posterior Chain, Deadlift & Hamstrings
  "deadlift": "glutes/barbell-deadlift",
  "barbell deadlift": "glutes/barbell-deadlift",
  "conventional deadlift": "glutes/barbell-deadlift",
  "sumo deadlift": "glutes/barbell-deadlift",
  "trap bar deadlift": "glutes/trap-bar-deadlift",
  "hex bar deadlift": "glutes/trap-bar-deadlift",
  "romanian deadlift": "glutes/barbell-romanian-deadlift",
  "barbell romanian deadlift": "glutes/barbell-romanian-deadlift",
  "romanian deadlift (rdl)": "glutes/barbell-romanian-deadlift",
  "rdl": "glutes/barbell-romanian-deadlift",
  "barbell rdl": "glutes/barbell-romanian-deadlift",
  "dumbbell rdl": "glutes/dumbbell-romanian-deadlift",
  "dumbbell romanian deadlift": "glutes/dumbbell-romanian-deadlift",
  "db rdl": "glutes/dumbbell-romanian-deadlift",
  "stiff leg deadlift": "hamstrings/barbell-straight-leg-deadlift",
  "straight leg deadlift": "hamstrings/barbell-straight-leg-deadlift",
  "barbell stiff leg deadlift": "hamstrings/barbell-straight-leg-deadlift",
  "leg curl": "hamstrings/lever-lying-leg-curl",
  "hamstring curl": "hamstrings/lever-lying-leg-curl",
  "lying leg curl": "hamstrings/lever-lying-leg-curl",
  "seated leg curl": "hamstrings/lever-seated-leg-curl",
  "seated hamstring curl": "hamstrings/lever-seated-leg-curl",
  "nordic hamstring curl": "hamstrings/lever-lying-leg-curl",
  "calf raise": "calves/barbell-standing-calf-raise",
  "standing calf raise": "calves/barbell-standing-calf-raise",
  "calf raises": "calves/barbell-standing-calf-raise",
  "seated calf raise": "calves/lever-seated-calf-raise",

  // Back / Vertical & Horizontal Pulls
  "pull up": "lats/pull-up",
  "pull-up": "lats/pull-up",
  "pullup": "lats/pull-up",
  "pull ups": "lats/pull-up",
  "pull-ups": "lats/pull-up",
  "chin up": "lats/chin-up",
  "chin-up": "lats/chin-up",
  "chinup": "lats/chin-up",
  "chin ups": "lats/chin-up",
  "assisted pull up": "lats/assisted-pull-up",
  "assisted pull-up": "lats/assisted-pull-up",
  "assisted pullups": "lats/assisted-pull-up",
  "assisted pull-ups": "lats/assisted-pull-up",
  "lat pulldown": "lats/cable-pulldown",
  "cable lat pulldown": "lats/cable-pulldown",
  "pulldown": "lats/cable-pulldown",
  "lat pulldown (wide grip)": "lats/cable-pulldown",
  "lat pulldown (close grip)": "lats/cable-pulldown",
  "straight arm lat pulldown": "lats/cable-straight-arm-pulldown",
  "barbell row": "upper-back/barbell-bent-over-row",
  "bent over row": "upper-back/barbell-bent-over-row",
  "barbell bent over row": "upper-back/barbell-bent-over-row",
  "barbell bent-over row": "upper-back/barbell-bent-over-row",
  "pendlay row": "upper-back/barbell-pendlay-row",
  "barbell pendlay row": "upper-back/barbell-pendlay-row",
  "dumbbell row": "upper-back/dumbbell-one-arm-bent-over-row",
  "db row": "upper-back/dumbbell-one-arm-bent-over-row",
  "single arm dumbbell row": "upper-back/dumbbell-one-arm-bent-over-row",
  "single-arm dumbbell row": "upper-back/dumbbell-one-arm-bent-over-row",
  "one arm dumbbell row": "upper-back/dumbbell-one-arm-bent-over-row",
  "chest supported dumbbell row": "upper-back/dumbbell-incline-row",
  "chest-supported dumbbell row": "upper-back/dumbbell-incline-row",
  "chest-supported db row": "upper-back/dumbbell-incline-row",
  "chest supported db row": "upper-back/dumbbell-incline-row",
  "chest-supported row": "upper-back/dumbbell-incline-row",
  "chest supported row": "upper-back/dumbbell-incline-row",
  "incline dumbbell row": "upper-back/dumbbell-incline-row",
  "cable row": "upper-back/cable-seated-row",
  "seated cable row": "upper-back/cable-seated-row",
  "seated row": "upper-back/cable-seated-row",
  "t-bar row": "upper-back/lever-t-bar-row",
  "t bar row": "upper-back/lever-t-bar-row",
  "face pull": "delts/cable-standing-rear-delt-row-with-rope",
  "face pulls": "delts/cable-standing-rear-delt-row-with-rope",
  "cable face pull": "delts/cable-standing-rear-delt-row-with-rope",
  "cable face pulls": "delts/cable-standing-rear-delt-row-with-rope",
  "shrugs": "traps/barbell-shrug",
  "barbell shrug": "traps/barbell-shrug",
  "dumbbell shrug": "traps/dumbbell-shrug",
  "hyperextension": "spine/hyperextension",
  "hyperextensions": "spine/hyperextension",
  "back extension": "spine/hyperextension",
  "back extensions": "spine/hyperextension",
  "45° back extensions": "spine/hyperextension",
  "45 back extensions": "spine/hyperextension",
  "45 degree back extensions": "spine/hyperextension",
  "hyperextensions (back extension)": "spine/hyperextension",
  "hyperextensions (back extensions)": "spine/hyperextension",

  // Shoulders / Deltoids
  "overhead press": "delts/barbell-seated-overhead-press",
  "barbell overhead press": "delts/barbell-seated-overhead-press",
  "overhead barbell press (ohp)": "delts/barbell-seated-overhead-press",
  "overhead press (ohp)": "delts/barbell-seated-overhead-press",
  "ohp": "delts/barbell-seated-overhead-press",
  "military press": "delts/barbell-standing-close-grip-military-press",
  "shoulder press": "delts/dumbbell-seated-shoulder-press",
  "dumbbell shoulder press": "delts/dumbbell-seated-shoulder-press",
  "db shoulder press": "delts/dumbbell-seated-shoulder-press",
  "seated dumbbell shoulder press": "delts/dumbbell-seated-shoulder-press",
  "arnold press": "delts/dumbbell-arnold-press",
  "lateral raise": "delts/dumbbell-lateral-raise",
  "db lateral raise": "delts/dumbbell-lateral-raise",
  "dumbbell lateral raise": "delts/dumbbell-lateral-raise",
  "standing dumbbell lateral raise": "delts/dumbbell-lateral-raise",
  "side lateral raise": "delts/dumbbell-lateral-raise",
  "side raise": "delts/dumbbell-lateral-raise",
  "front raise": "delts/dumbbell-front-raise",
  "dumbbell front raise": "delts/dumbbell-front-raise",
  "rear delt fly": "delts/dumbbell-reverse-fly",
  "reverse fly": "delts/dumbbell-reverse-fly",
  "rear delt dumbbell fly": "delts/dumbbell-reverse-fly",
  "reverse pec deck": "delts/lever-seated-reverse-fly",
  "reverse pec deck (rear delt)": "delts/lever-seated-reverse-fly",

  // Arms: Biceps & Triceps
  "bicep curl": "biceps/dumbbell-seated-bicep-curl",
  "biceps curl": "biceps/dumbbell-seated-bicep-curl",
  "dumbbell bicep curl": "biceps/dumbbell-seated-bicep-curl",
  "dumbbell curl": "biceps/dumbbell-seated-bicep-curl",
  "dumbbell alternating bicep curl": "biceps/dumbbell-seated-bicep-curl",
  "barbell curl": "biceps/barbell-curl",
  "barbell bicep curl": "biceps/barbell-curl",
  "ez bar curl": "biceps/ez-barbell-curl",
  "ez-bar curl": "biceps/ez-barbell-curl",
  "ez-bar preacher curl": "biceps/barbell-preacher-curl",
  "hammer curl": "biceps/dumbbell-hammer-curl",
  "dumbbell hammer curl": "biceps/dumbbell-hammer-curl",
  "preacher curl": "biceps/barbell-preacher-curl",
  "concentration curl": "biceps/dumbbell-concentration-curl",
  "incline dumbbell curl": "biceps/dumbbell-incline-biceps-curl",
  "tricep pushdown": "triceps/cable-pushdown",
  "cable pushdown": "triceps/cable-pushdown",
  "triceps pushdown": "triceps/cable-pushdown",
  "tricep rope pushdown": "triceps/cable-pushdown",
  "tricep straight bar pushdown": "triceps/cable-pushdown",
  "tricep extension": "triceps/dumbbell-standing-triceps-extension",
  "overhead tricep extension": "triceps/dumbbell-standing-triceps-extension",
  "overhead dumbbell tricep extension": "triceps/dumbbell-standing-triceps-extension",
  "overhead cable tricep extension": "triceps/cable-overhead-triceps-extension-rope-attachment",
  "skull crusher": "triceps/barbell-lying-triceps-extension-skull-crusher",
  "skull crushers": "triceps/barbell-lying-triceps-extension-skull-crusher",
  "skull crusher (lying triceps extension)": "triceps/barbell-lying-triceps-extension-skull-crusher",
  "close-grip barbell bench press": "triceps/barbell-close-grip-bench-press",
  "close grip bench press": "triceps/barbell-close-grip-bench-press",
  "close grip bench": "triceps/barbell-close-grip-bench-press",
  "tricep dip": "triceps/triceps-dip",
  "tricep bench dip": "triceps/bench-dip-on-floor",

  // Core & Abs
  "plank": "abs/weighted-front-plank",
  "front plank": "abs/weighted-front-plank",
  "hanging leg raise": "abs/hanging-leg-raise",
  "leg raise": "abs/hanging-leg-raise",
  "ab wheel": "abs/wheel-rollerout",
  "ab wheel rollout": "abs/wheel-rollerout",
  "rollout": "abs/wheel-rollerout",
  "wheel rollout": "abs/wheel-rollerout",
  "crunch": "abs/cross-body-crunch",
  "crunches": "abs/cross-body-crunch",
  "cable crunch": "abs/cable-kneeling-crunch",
  "russian twist": "abs/russian-twist",
  "cable woodchopper": "abs/cable-twist",
  "side plank": "abs/bodyweight-incline-side-plank",
  "pallof press": "abs/band-horizontal-pallof-press",
  "dead bug": "abs/dead-bug",
  "dead bugs": "abs/dead-bug",
  "bird dog": "abs/dead-bug",
  "bird dogs": "abs/dead-bug",
  "suitcase carry": "quads/farmers-walk",
  "farmer's walk": "quads/farmers-walk",
  "farmers walk": "quads/farmers-walk",

  // Warm-Up & Mobility
  "90/90 hip switches": "glutes/seated-piriformis-stretch",
  "90/90 hip mobility": "glutes/seated-piriformis-stretch",
  "thoracic open books": "abs/spine-twist",
  "open books": "abs/spine-twist",
  "scapular retractions": "traps/scapular-pull-up",
  "active scapular pull-ups": "traps/scapular-pull-up",
  "active scapular pull-ups (hang)": "traps/scapular-pull-up",
  "scapular pull-ups": "traps/scapular-pull-up",
  "scapular pull-up": "traps/scapular-pull-up",
  "atg split squat": "quads/split-squats",
  "atg split squats": "quads/split-squats",
  "atg split squats (bw)": "quads/split-squats",
  "psoas march": "cardio/high-knee-against-wall",
  "banded or kb psoas march": "cardio/high-knee-against-wall",
  "banded psoas march": "cardio/high-knee-against-wall",
  "kb psoas march": "cardio/high-knee-against-wall",
  "hip airplane": "glutes/dumbbell-single-leg-deadlift",
  "hip airplanes": "glutes/dumbbell-single-leg-deadlift",
  "hip airplanes (rack-assisted)": "glutes/dumbbell-single-leg-deadlift",
  "copenhagen plank": "adductors/side-plank-hip-adduction",
  "copenhagen planks": "adductors/side-plank-hip-adduction",
  "windmill": "abs/kettlebell-windmill",
  "windmills": "abs/kettlebell-windmill",
  "kettlebell windmill": "abs/kettlebell-windmill",
  "kb windmill": "abs/kettlebell-windmill",
  "light kb/db windmills": "abs/kettlebell-windmill",
  "light kb/db windmills (15–25 lb)": "abs/kettlebell-windmill",
  "incline bench trap-3 raise": "delts/dumbbell-incline-raise",
  "incline bench trap-3 raises": "delts/dumbbell-incline-raise",
  "incline bench trap-3 raises (5–10 lb)": "delts/dumbbell-incline-raise",
  "trap-3 raise": "delts/dumbbell-incline-raise",
  "trap-3 raises": "delts/dumbbell-incline-raise",
  "45° back extension iso hold": "spine/hyperextension",
  "45 back extension iso hold": "spine/hyperextension",
  "back extension iso hold": "spine/hyperextension",
  "45° side ql holds": "abs/45-side-bend",
  "45° side ql holds (or raises)": "abs/45-side-bend",
  "45 side ql holds": "abs/45-side-bend",
  "side ql holds": "abs/45-side-bend",
  "ql holds": "abs/45-side-bend",
  "cat-camel": "spine/spine-stretch",
  "cat camel": "spine/spine-stretch",
  "cat-cow": "spine/spine-stretch",
  "cat cow": "spine/spine-stretch",
  "hip flexor stretch": "quads/intermediate-hip-flexor-and-quad-stretch",
};

// Sorted array of alias keys by length descending to match longest phrases first
const SORTED_ALIAS_KEYS = Object.keys(CANONICAL_ALIASES).sort((a, b) => b.length - a.length);

/**
 * Intelligent exercise matcher: Given any exercise string (from workouts, user input, AI, or dropdown),
 * resolves to the most accurate ExerciseItem with animation URL and metadata.
 */
export function findExerciseMatch(rawName: string): ExerciseItem | null {
  if (!rawName || typeof rawName !== "string") return null;

  const trimmed = rawName.trim();
  const lower = trimmed.toLowerCase();
  const normalized = normalizeExerciseName(trimmed);

  // 1. Direct ID match
  if (byId.has(trimmed)) return byId.get(trimmed)!;

  // 2. Direct Slug match
  if (bySlug.has(trimmed)) return bySlug.get(trimmed)!;

  // 3. Exact Canonical Alias match
  if (CANONICAL_ALIASES[lower] && byId.has(CANONICAL_ALIASES[lower])) {
    return byId.get(CANONICAL_ALIASES[lower])!;
  }

  // 4. Exact Lowercase Name match
  if (byLowerName.has(lower)) {
    return byLowerName.get(lower)!;
  }

  // 5. Exact Normalized Name match
  if (byNormalizedName.has(normalized)) {
    return byNormalizedName.get(normalized)!;
  }

  // 6. Strip rep/set/weight suffixes (e.g. "Barbell Bench Press 3x10 @ 225lbs" -> "barbell bench press")
  const stripped = lower
    .replace(/\b\d+\s*x\s*\d+(\s*-\s*\d+)?\b/gi, "")
    .replace(/@\s*\d+(\.\d+)?\s*(lbs|kg)?/gi, "")
    .replace(/\(\d+.*?\)/g, "")
    .trim();

  if (stripped !== lower) {
    if (CANONICAL_ALIASES[stripped] && byId.has(CANONICAL_ALIASES[stripped])) {
      return byId.get(CANONICAL_ALIASES[stripped])!;
    }
    if (byLowerName.has(stripped)) {
      return byLowerName.get(stripped)!;
    }
    const strippedNorm = normalizeExerciseName(stripped);
    if (byNormalizedName.has(strippedNorm)) {
      return byNormalizedName.get(strippedNorm)!;
    }
  }

  // 7. Check if canonical alias is contained inside the string (longest phrases first)
  for (const alias of SORTED_ALIAS_KEYS) {
    if (lower.includes(alias)) {
      const id = CANONICAL_ALIASES[alias];
      if (byId.has(id)) {
        return byId.get(id)!;
      }
    }
  }

  // 8. Word-based token scoring
  const words = lower.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  if (words.length > 0) {
    const candidates = ALL_EXERCISES.filter((ex) => {
      const exName = ex.name.toLowerCase();
      // If the search string specifically mentions glute/thrust/drive/squat/deadlift, do NOT match hip abduction
      if (
        (lower.includes("glute") || lower.includes("thrust") || lower.includes("drive")) &&
        (ex.muscle.toLowerCase() === "abductors" || ex.muscle.toLowerCase() === "adductors")
      ) {
        return false;
      }
      // If user said "back" or "hyperextension", do not match triceps back-of-the-head
      if (lower.includes("back") && ex.muscle.toLowerCase() === "triceps") {
        return false;
      }
      return words.every((w) => exName.includes(w));
    });

    if (candidates.length > 0) {
      // Prioritize standard barbell/dumbbell/bodyweight compound equipment over bands
      candidates.sort((a, b) => {
        const priorityEquipment = ["barbell", "dumbbell", "bodyweight", "lever", "sled", "cable"];
        const aScore = priorityEquipment.indexOf(a.equipment.toLowerCase());
        const bScore = priorityEquipment.indexOf(b.equipment.toLowerCase());
        const aRank = aScore >= 0 ? aScore : 99;
        const bRank = bScore >= 0 ? bScore : 99;
        if (aRank !== bRank) return aRank - bRank;
        return a.name.length - b.name.length;
      });
      return candidates[0];
    }
  }

  // 9. Root category & intent fallback
  if (lower.includes("glute") || lower.includes("thrust") || lower.includes("drive") || lower.includes("bridge")) {
    return byId.get("glutes/barbell-glute-bridge-two-legs-on-bench-male") || null;
  }
  if (lower.includes("abduct")) {
    return byId.get("abductors/lever-seated-hip-abduction") || null;
  }
  if (lower.includes("adduct")) {
    return byId.get("adductors/lever-seated-hip-adduction") || null;
  }
  if (lower.includes("calf") || lower.includes("calves")) {
    return byId.get("calves/barbell-standing-calf-raise") || null;
  }
  if (lower.includes("bench") || lower.includes("chest press")) {
    return byId.get("pectorals/barbell-bench-press") || null;
  }
  if (lower.includes("squat")) {
    return byId.get("glutes/barbell-full-squat") || null;
  }
  if (lower.includes("deadlift") || lower.includes("hinge") || lower.includes("rdl")) {
    return byId.get("glutes/barbell-deadlift") || null;
  }
  if (lower.includes("leg press")) {
    return byId.get("glutes/sled-45-leg-press") || null;
  }
  if (lower.includes("hack squat")) {
    return byId.get("glutes/sled-hack-squat") || null;
  }
  if (lower.includes("leg curl") || lower.includes("hamstring")) {
    return byId.get("hamstrings/lever-lying-leg-curl") || null;
  }
  if (lower.includes("leg ext") || lower.includes("quad")) {
    return byId.get("quads/lever-leg-extension") || null;
  }
  if (lower.includes("pull up") || lower.includes("pullup") || lower.includes("chin up") || lower.includes("chinup")) {
    return byId.get("lats/pull-up") || null;
  }
  if (lower.includes("pulldown")) {
    return byId.get("lats/cable-pulldown") || null;
  }
  if (lower.includes("row")) {
    return byId.get("upper-back/barbell-bent-over-row") || null;
  }
  if (lower.includes("face pull")) {
    return byId.get("delts/cable-standing-rear-delt-row-with-rope") || null;
  }
  if (lower.includes("hyperextension") || lower.includes("back extension")) {
    return byId.get("spine/hyperextension") || null;
  }
  if (lower.includes("shrug")) {
    return byId.get("traps/barbell-shrug") || null;
  }
  if (lower.includes("curl") || lower.includes("bicep")) {
    return byId.get("biceps/dumbbell-seated-bicep-curl") || null;
  }
  if (lower.includes("tricep") || lower.includes("pushdown") || lower.includes("skull crusher")) {
    return byId.get("triceps/cable-pushdown") || null;
  }
  if (lower.includes("overhead") || lower.includes("shoulder") || lower.includes("delt") || lower.includes("military")) {
    return byId.get("delts/barbell-seated-overhead-press") || null;
  }
  if (lower.includes("lateral raise") || lower.includes("side raise")) {
    return byId.get("delts/dumbbell-lateral-raise") || null;
  }
  if (lower.includes("lunge") || lower.includes("split squat")) {
    return byId.get("glutes/dumbbell-lunge") || null;
  }
  if (lower.includes("plank") || lower.includes("ab ") || lower.includes("abs") || lower.includes("crunch") || lower.includes("twist")) {
    return byId.get("abs/weighted-front-plank") || null;
  }

  // 10. Default fallback to Barbell Bench Press if completely unmatchable (NEVER Hip Abduction!)
  return byId.get("pectorals/barbell-bench-press") || ALL_EXERCISES[0] || null;
}

export interface SearchExerciseOptions {
  query?: string;
  muscle?: string;
  equipment?: string;
  bodyPart?: string;
  category?: string;
  limit?: number;
  offset?: number;
}

/**
 * Fast search and filter over the 1,323 exercise catalog
 */
export function searchExercises(options: SearchExerciseOptions = {}) {
  const {
    query = "",
    muscle = "",
    equipment = "",
    bodyPart = "",
    category = "",
    limit = 50,
    offset = 0,
  } = options;

  const q = query.trim().toLowerCase();
  const m = muscle.trim().toLowerCase();
  const eq = equipment.trim().toLowerCase();
  const bp = bodyPart.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  const filtered = ALL_EXERCISES.filter((ex) => {
    if (q && !ex.name.toLowerCase().includes(q) && !ex.muscle.toLowerCase().includes(q) && !ex.equipment.toLowerCase().includes(q)) {
      return false;
    }
    if (m && m !== "all" && ex.muscle.toLowerCase() !== m) {
      return false;
    }
    if (eq && eq !== "all" && ex.equipment.toLowerCase() !== eq) {
      return false;
    }
    if (bp && bp !== "all" && ex.bodyPart.toLowerCase() !== bp) {
      return false;
    }
    if (cat && cat !== "all" && ex.category.toLowerCase() !== cat) {
      return false;
    }
    return true;
  });

  return {
    total: filtered.length,
    exercises: filtered.slice(offset, offset + limit),
    limit,
    offset,
  };
}

// Cached Unique Filters
export function getAvailableMuscles(): string[] {
  return Array.from(new Set(ALL_EXERCISES.map((e) => e.muscle))).sort();
}

export function getAvailableEquipment(): string[] {
  return Array.from(new Set(ALL_EXERCISES.map((e) => e.equipment))).sort();
}

export function getAvailableBodyParts(): string[] {
  return Array.from(new Set(ALL_EXERCISES.map((e) => e.bodyPart))).sort();
}
