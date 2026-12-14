import { ALL_EXERCISES, findExerciseMatch } from "@/lib/exerciseDatabase";

export interface ExerciseSubstitute {
  name: string;
  equipment: string;
  tag: string; // e.g. "No Bench Needed", "No Machine", "Spine-Friendly"
  reason: string;
  isBodyweight?: boolean;
}

interface SubstituteRule {
  keywords: string[];
  substitutes: ExerciseSubstitute[];
}

const CURATED_SUBSTITUTE_RULES: SubstituteRule[] = [
  // Horizontal Chest Press (Bench Press, Flat DB Bench Press)
  {
    keywords: ["barbell bench", "flat db bench", "flat dumbbell", "dumbbell bench", "bench press"],
    substitutes: [
      {
        name: "Dumbbell Floor Press",
        equipment: "Dumbbells",
        tag: "No Bench Needed",
        reason: "Lie on the floor with DBs — zero bench needed and naturally limits shoulder depth.",
      },
      {
        name: "Chest Press Machine",
        equipment: "Machine",
        tag: "No Bench Needed",
        reason: "Seated chest press gives stable torso support with zero setup time.",
      },
      {
        name: "Cable Crossover Fly",
        equipment: "Cable",
        tag: "Standing / No Bench",
        reason: "Standing cable press/fly works chest smoothly when all benches are taken.",
      },
      {
        name: "Push-Up",
        equipment: "Bodyweight",
        tag: "Zero Equipment",
        reason: "Elevates core bracing alongside chest pressing; add a plate or slow tempo for load.",
        isBodyweight: true,
      },
      {
        name: "Chest Dip",
        equipment: "Bodyweight",
        tag: "No Bench Needed",
        reason: "Great compound horizontal/lower chest press alternative on parallel bars.",
        isBodyweight: true,
      },
    ],
  },
  // Incline Press
  {
    keywords: ["incline db", "incline dumbbell", "incline bench", "incline barbell"],
    substitutes: [
      {
        name: "Landmine Chest Press",
        equipment: "Barbell",
        tag: "No Bench Needed",
        reason: "Kneeling or standing angled press matches the upper-chest path without a bench.",
      },
      {
        name: "Low-to-High Cable Fly",
        equipment: "Cable",
        tag: "Standing / No Bench",
        reason: "Targets upper pecs and anterior delts cleanly on any open cable tower.",
      },
      {
        name: "Dumbbell Floor Press",
        equipment: "Dumbbells",
        tag: "No Bench Needed",
        reason: "Solid dumbbell pressing substitute when all incline benches are occupied.",
      },
      {
        name: "Chest Press Machine",
        equipment: "Machine",
        tag: "No Bench Needed",
        reason: "Fast seated pressing alternative with locked-in shoulder control.",
      },
      {
        name: "Push-Up",
        equipment: "Bodyweight",
        tag: "Zero Equipment",
        reason: "Feet-elevated push-ups mimic incline pressing with zero equipment.",
        isBodyweight: true,
      },
    ],
  },
  // Trap Bar / Barbell Deadlift & Hip Hinge
  {
    keywords: ["trap bar deadlift", "hex bar", "barbell deadlift", "conventional deadlift", "deadlift"],
    substitutes: [
      {
        name: "Dumbbell Romanian Deadlift",
        equipment: "Dumbbells",
        tag: "No Rack / No Bar",
        reason: "Spine-friendly hip hinge using just a pair of dumbbells anywhere on the floor.",
      },
      {
        name: "Barbell Hip Thrust",
        equipment: "Barbell",
        tag: "Spine-Friendly",
        reason: "Heavy posterior-chain glute/hamstring load with minimal axial spinal shear.",
      },
      {
        name: "Linear Leg Press",
        equipment: "Machine",
        tag: "No Rack Needed",
        reason: "High-foot placement loads glutes and legs while keeping the lower back supported.",
      },
      {
        name: "Bulgarian Split Squat",
        equipment: "Dumbbells",
        tag: "Minimal Space",
        reason: "Heavy unilateral lower-body strength with lighter spinal compression.",
      },
      {
        name: "Glute Drive",
        equipment: "Machine",
        tag: "Spine-Friendly",
        reason: "Machine hip hinge/thrust that loads posterior chain safely when platforms are full.",
      },
    ],
  },
  // Leg Press / Squats
  {
    keywords: ["linear leg press", "leg press", "hack squat", "barbell squat", "back squat", "front squat"],
    substitutes: [
      {
        name: "Goblet Squat",
        equipment: "Dumbbell / KB",
        tag: "No Machine / No Rack",
        reason: "Front-loaded upright squat keeps torso vertical and protects the lower back.",
      },
      {
        name: "Bulgarian Split Squat",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "High quad & glute demand with light dumbbell loads and minimal floor space.",
      },
      {
        name: "Walking Dumbbell Lunge",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "Dynamic lower-body strength alternative requiring only a pair of dumbbells.",
      },
      {
        name: "Reverse Lunge",
        equipment: "Dumbbells",
        tag: "Knee & Back Friendly",
        reason: "Controlled step-back lunge reduces knee shear and needs zero machines.",
      },
      {
        name: "Step-Ups",
        equipment: "Dumbbells",
        tag: "Unilateral",
        reason: "Single-leg quad/glute strength on any plyo box or low step.",
      },
    ],
  },
  // Bulgarian Split Squat / Step-Ups / Lunges
  {
    keywords: ["bulgarian split squat", "split squat", "step-up", "step up", "lunge"],
    substitutes: [
      {
        name: "Reverse Lunge",
        equipment: "Dumbbells",
        tag: "No Bench Needed",
        reason: "Same unilateral quad & glute stimulus without needing a bench or box.",
      },
      {
        name: "Walking Dumbbell Lunge",
        equipment: "Dumbbells",
        tag: "No Bench Needed",
        reason: "Unilateral leg strength and hip stability anywhere you have open floor space.",
      },
      {
        name: "Goblet Squat",
        equipment: "Dumbbell / KB",
        tag: "No Bench Needed",
        reason: "Upright quad-dominant lower body movement with built-in core bracing.",
      },
      {
        name: "Step-Ups",
        equipment: "Dumbbells",
        tag: "Box Alternative",
        reason: "Great hip-stability unilateral swap if a plyo box is open instead of a bench.",
      },
      {
        name: "Leg Press",
        equipment: "Machine",
        tag: "Machine Alternative",
        reason: "Single-leg or bilateral leg press when dumbbells or benches are busy.",
      },
    ],
  },
  // Chest-Supported Rows & Seated Cable Rows
  {
    keywords: ["chest-supported", "chest supported", "seated cable row", "cable row", "barbell row", "t-bar row", "dumbbell row"],
    substitutes: [
      {
        name: "Seated Cable Row",
        equipment: "Cable",
        tag: "No Bench Needed",
        reason: "Smooth horizontal pull with upright posture when incline benches are taken.",
      },
      {
        name: "Single-Arm Dumbbell Row",
        equipment: "Dumbbell",
        tag: "Rack-Supported",
        reason: "Brace your free hand on the dumbbell rack or upright — zero bench required.",
      },
      {
        name: "T-Bar Row",
        equipment: "Machine / Bar",
        tag: "Chest-Supported Option",
        reason: "Heavy mid-back row if the chest-supported T-bar station is open.",
      },
      {
        name: "Chest-Supported DB Row",
        equipment: "Dumbbells",
        tag: "Spine-Friendly",
        reason: "Incline bench support takes all shear off the lower back.",
      },
      {
        name: "Face Pulls",
        equipment: "Cable / Band",
        tag: "Upper Back / Scaps",
        reason: "High-rep upper-back and rear-delt pull if all row stations are full.",
      },
    ],
  },
  // Lat Pulldown / Pull-Up
  {
    keywords: ["lat pulldown", "pulldown", "pull-up", "pull up", "chin-up", "chin up"],
    substitutes: [
      {
        name: "Assisted Pull-Up",
        equipment: "Machine",
        tag: "No Cable Needed",
        reason: "Direct vertical-pull equivalent with adjustable assistance for controlled reps.",
      },
      {
        name: "Pull-Up",
        equipment: "Bodyweight",
        tag: "Any Pull-Up Bar",
        reason: "Pure vertical pull on any open rack bar; adds natural spinal decompression.",
        isBodyweight: true,
      },
      {
        name: "Straight Arm Lat Pulldown",
        equipment: "Cable",
        tag: "Single Cable Stack",
        reason: "Isolates lats and reinforces core bracing on any high pulley.",
      },
      {
        name: "Seated Cable Row",
        equipment: "Cable",
        tag: "Alternate Cable",
        reason: "Pull low toward the hips with a close grip to bias the lats.",
      },
      {
        name: "Single-Arm Dumbbell Row",
        equipment: "Dumbbell",
        tag: "No Machine",
        reason: "Sweep dumbbell back toward hip pocket for strong lat engagement.",
      },
    ],
  },
  // Seated / Lying Hamstring Curl
  {
    keywords: ["hamstring curl", "leg curl"],
    substitutes: [
      {
        name: "Lying Leg Curl",
        equipment: "Machine",
        tag: "Alternate Machine",
        reason: "Direct knee-flexion hamstring swap if the seated curl machine is taken.",
      },
      {
        name: "Dumbbell Romanian Deadlift",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "Loads hamstrings eccentrically with just dumbbells and a neutral spine.",
      },
      {
        name: "Glute Bridge",
        equipment: "Bodyweight / DB",
        tag: "No Machine",
        reason: "Feet slightly further out shifts emphasis directly onto hamstrings.",
        isBodyweight: true,
      },
      {
        name: "45° Back Extensions",
        equipment: "Bodyweight",
        tag: "Posterior Chain",
        reason: "Hip-hinge focus hits hamstrings and glutes with zero leg-curl machine.",
        isBodyweight: true,
      },
    ],
  },
  // Leg Extension
  {
    keywords: ["leg extension", "quad extension"],
    substitutes: [
      {
        name: "Goblet Squat",
        equipment: "Dumbbell / KB",
        tag: "No Machine",
        reason: "Heels slightly elevated on small plates isolates quads cleanly without a machine.",
      },
      {
        name: "Step-Ups",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "Controlled knee extension under load using just a box and dumbbells.",
      },
      {
        name: "Reverse Lunge",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "High quad recruitment with knee-friendly step-back mechanics.",
      },
      {
        name: "Bulgarian Split Squat",
        equipment: "Dumbbells",
        tag: "No Machine",
        reason: "Deep quad stretch and burn when the leg extension machine is occupied.",
      },
    ],
  },
  // Lateral Raise
  {
    keywords: ["lateral raise", "side raise"],
    substitutes: [
      {
        name: "Cable Lateral Raise",
        equipment: "Cable",
        tag: "Constant Tension",
        reason: "Single-arm cable raise hits side delts evenly when light DBs are missing.",
      },
      {
        name: "Dumbbell Shoulder Press",
        equipment: "Dumbbells",
        tag: "Compound Swap",
        reason: "Seated or standing overhead press works lateral and anterior delts together.",
      },
      {
        name: "Arnold Press",
        equipment: "Dumbbells",
        tag: "Shoulder Control",
        reason: "Controlled rotational press challenges medial and front deltoids.",
      },
    ],
  },
  // Face Pulls / Rear Delts
  {
    keywords: ["face pull", "rear delt", "reverse fly", "reverse pec deck"],
    substitutes: [
      {
        name: "Rear Delt Dumbbell Fly",
        equipment: "Dumbbells",
        tag: "No Cable Needed",
        reason: "Hinged or chest-supported rear-delt fly hits the exact same upper-back muscles.",
      },
      {
        name: "Reverse Pec Deck (Rear Delt)",
        equipment: "Machine",
        tag: "Machine Alternative",
        reason: "Seated chest-supported rear delt isolation when cable towers are crowded.",
      },
      {
        name: "Incline Bench Trap-3 Raises (5–10 lb)",
        equipment: "Dumbbells",
        tag: "Lower Traps / Scaps",
        reason: "Targets lower traps and posterior shoulder control with light dumbbells.",
      },
    ],
  },
  // Pallof Press / Anti-Rotation Core
  {
    keywords: ["pallof press"],
    substitutes: [
      {
        name: "Dead Bug",
        equipment: "Bodyweight",
        tag: "No Cable Needed",
        reason: "Zero-equipment anti-extension core stability anywhere on a mat.",
        isBodyweight: true,
      },
      {
        name: "Side Plank",
        equipment: "Bodyweight",
        tag: "Zero Equipment",
        reason: "Direct QL and lateral anti-rotation bracing with no cable stack needed.",
        isBodyweight: true,
      },
      {
        name: "Suitcase Carry",
        equipment: "Dumbbell / KB",
        tag: "No Cable Needed",
        reason: "Loaded anti-lateral-flexion core work using a single dumbbell or kettlebell.",
      },
      {
        name: "Plank",
        equipment: "Bodyweight",
        tag: "Zero Equipment",
        reason: "Strict braced front plank with shoulder taps for anti-rotation control.",
        isBodyweight: true,
      },
    ],
  },
  // Suitcase Carry
  {
    keywords: ["suitcase carry", "farmer"],
    substitutes: [
      {
        name: "Side Plank",
        equipment: "Bodyweight",
        tag: "Zero Space Needed",
        reason: "Same QL & lateral core stability stimulus when gym walkways are packed.",
        isBodyweight: true,
      },
      {
        name: "45° Side QL Holds (or Raises)",
        equipment: "Bodyweight",
        tag: "QL Direct",
        reason: "Targets QLs and obliques directly on a 45° back-extension bench.",
        isBodyweight: true,
      },
      {
        name: "Pallof Press",
        equipment: "Cable / Band",
        tag: "Stationary Core",
        reason: "Anti-rotation bracing without needing open walking space.",
        isBodyweight: true,
      },
      {
        name: "Copenhagen Planks",
        equipment: "Bodyweight",
        tag: "Lateral Core + Adductors",
        reason: "Intense lateral core and hip stabilizer isometric in minimal space.",
        isBodyweight: true,
      },
    ],
  },
  // 45° Back Extensions / Side QL Holds
  {
    keywords: ["back extension", "hyperextension", "side ql"],
    substitutes: [
      {
        name: "Glute Bridges",
        equipment: "Bodyweight",
        tag: "No 45° Bench",
        reason: "Floor posterior-chain endurance without hyperextending the lumbar spine.",
        isBodyweight: true,
      },
      {
        name: "Side Plank",
        equipment: "Bodyweight",
        tag: "No 45° Bench",
        reason: "Directly trains QLs and lateral erectors on any floor mat.",
        isBodyweight: true,
      },
      {
        name: "Bird Dogs",
        equipment: "Bodyweight",
        tag: "No Bench Needed",
        reason: "Builds spinal erector endurance with strict neutral-spine control.",
        isBodyweight: true,
      },
      {
        name: "Dumbbell Romanian Deadlift",
        equipment: "Dumbbells",
        tag: "Light Posterior Chain",
        reason: "Light controlled hip hinges build posterior chain endurance when the Roman chair is taken.",
      },
    ],
  },
  // Warm-Up: Incline Bench Trap-3 Raises
  {
    keywords: ["trap-3", "trap 3"],
    substitutes: [
      {
        name: "Face Pulls",
        equipment: "Cable / Band",
        tag: "No Bench Needed",
        reason: "Standing lower-trap & scapular external-rotation primer with no incline bench.",
      },
      {
        name: "Active Scapular Pull-Ups (hang)",
        equipment: "Bodyweight",
        tag: "No Bench Needed",
        reason: "Lights up lower traps and depresses scapulae on any pull-up bar.",
        isBodyweight: true,
      },
      {
        name: "Rear Delt Dumbbell Fly",
        equipment: "Dumbbells",
        tag: "Standing / No Bench",
        reason: "Light hinged Y/T raises fire up lower traps and thoracic extensors.",
      },
    ],
  },
  // Warm-Up: Active Scapular Pull-Ups
  {
    keywords: ["scapular pull"],
    substitutes: [
      {
        name: "Lat Pulldown",
        equipment: "Cable",
        tag: "No Pull-Up Bar",
        reason: "Straight-arm scapular depressions on a lat pulldown bar replicate hanging scap pull-ups.",
      },
      {
        name: "Incline Bench Trap-3 Raises (5–10 lb)",
        equipment: "Dumbbells",
        tag: "Lower Traps",
        reason: "Activates lower traps and scapular upward rotation before pressing.",
      },
      {
        name: "Face Pulls",
        equipment: "Cable / Band",
        tag: "Scapular Control",
        reason: "Primes scapular retraction and rotator cuff stability cleanly.",
      },
    ],
  },
  // Warm-Up: Windmills / Thoracic
  {
    keywords: ["windmill", "open book", "thoracic"],
    substitutes: [
      {
        name: "Thoracic Open Books",
        equipment: "Bodyweight",
        tag: "No DB/KB Needed",
        reason: "Floor thoracic rotation opener when kettlebells or dumbbells are scarce.",
        isBodyweight: true,
      },
      {
        name: "Side Plank",
        equipment: "Bodyweight",
        tag: "QL & Shoulder Stability",
        reason: "Side plank with top-arm thread-the-needle hits thoracic rotation + QL bracing.",
        isBodyweight: true,
      },
    ],
  },
  // Warm-Up: Copenhagen Plank / Side Plank
  {
    keywords: ["copenhagen", "side plank"],
    substitutes: [
      {
        name: "Side Plank",
        equipment: "Bodyweight",
        tag: "No Bench Needed",
        reason: "Floor side plank hits QLs and lateral core without needing a bench.",
        isBodyweight: true,
      },
      {
        name: "Copenhagen Planks",
        equipment: "Bodyweight",
        tag: "Bench / Box",
        reason: "Adds adductor strength alongside QL bracing.",
        isBodyweight: true,
      },
      {
        name: "Suitcase Carry",
        equipment: "Dumbbell / KB",
        tag: "Standing Lateral Core",
        reason: "Loaded QL & lateral hip stability alternative.",
      },
    ],
  },
  // Warm-Up: Psoas March / Hip Airplanes
  {
    keywords: ["psoas march", "hip airplane"],
    substitutes: [
      {
        name: "Dead Bugs",
        equipment: "Bodyweight",
        tag: "No Band/Rack Needed",
        reason: "Floor hip-flexor & deep core bracing with zero equipment.",
        isBodyweight: true,
      },
      {
        name: "90/90 Hip Switches",
        equipment: "Bodyweight",
        tag: "No Rack Needed",
        reason: "Controlled internal/external hip rotation on the floor.",
        isBodyweight: true,
      },
      {
        name: "ATG Split Squats (BW)",
        equipment: "Bodyweight",
        tag: "Zero Equipment",
        reason: "Active hip flexor length and single-leg control anywhere.",
        isBodyweight: true,
      },
    ],
  },
];

/**
 * Returns 3–5 smart, biomechanically equivalent substitutes for any exercise when a gym
 * machine, bench, or rack is occupied. Falls back dynamically to ExerciseDB same-muscle matches.
 */
export function getExerciseSubstitutes(exerciseName: string): ExerciseSubstitute[] {
  const clean = (exerciseName || "").trim();
  const lower = clean.toLowerCase();
  if (!lower) return [];

  // 1. Check curated high-precision rules first
  for (const rule of CURATED_SUBSTITUTE_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      const filtered = rule.substitutes.filter(
        (sub) => sub.name.toLowerCase() !== lower
      );
      if (filtered.length > 0) {
        return filtered.slice(0, 5);
      }
    }
  }

  // 2. Dynamic fallback using ExerciseDB: find same primary muscle with different equipment
  const matched = findExerciseMatch(clean);
  if (!matched) return [];

  const targetMuscle = matched.muscle.toLowerCase();
  const currentEquipment = matched.equipment.toLowerCase();
  const seen = new Set<string>([lower, matched.name.toLowerCase()]);

  const sameMuscle = ALL_EXERCISES.filter(
    (ex) => ex.muscle.toLowerCase() === targetMuscle && !seen.has(ex.name.toLowerCase())
  );

  // Prefer different equipment first (e.g. if machine is taken, surface dumbbell/bodyweight/cable)
  sameMuscle.sort((a, b) => {
    const aDiff = a.equipment.toLowerCase() !== currentEquipment ? 0 : 1;
    const bDiff = b.equipment.toLowerCase() !== currentEquipment ? 0 : 1;
    if (aDiff !== bDiff) return aDiff - bDiff;
    const priority = ["dumbbell", "bodyweight", "cable", "barbell", "kettlebell", "lever"];
    const aP = priority.indexOf(a.equipment.toLowerCase());
    const bP = priority.indexOf(b.equipment.toLowerCase());
    return (aP >= 0 ? aP : 99) - (bP >= 0 ? bP : 99);
  });

  const results: ExerciseSubstitute[] = [];
  const usedEquip = new Set<string>();

  for (const ex of sameMuscle) {
    if (results.length >= 5) break;
    const eq = ex.equipment || "Other";
    // Encourage equipment variety across the top 5
    if (results.length < 3 && usedEquip.has(eq.toLowerCase())) continue;
    usedEquip.add(eq.toLowerCase());
    const isBW = eq.toLowerCase().includes("body");
    results.push({
      name: ex.name,
      equipment: eq,
      tag: isBW ? "Zero Equipment" : eq.toLowerCase() !== currentEquipment ? `${eq} Swap` : "Same Muscle",
      reason: `Targets ${ex.muscle} using ${eq.toLowerCase()} instead.`,
      isBodyweight: isBW,
    });
  }

  return results;
}
