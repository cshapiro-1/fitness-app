import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { WorkoutBuilder } from "@/app/dashboard/components/WorkoutBuilder";
import { getExerciseSubstitutes } from "@/lib/exerciseSubstitutes";
import { DraftWorkout } from "@/app/dashboard/types";

describe("Crowded Gym Swap, Reorder/Later & Up-Next Schedule Features", () => {
  describe("Smart Exercise Substitutes Engine", () => {
    it("returns No-Bench alternatives for Barbell Bench Press", () => {
      const subs = getExerciseSubstitutes("Barbell Bench Press");
      expect(subs.length).toBeGreaterThanOrEqual(4);
      expect(subs.some((s) => s.name === "Dumbbell Floor Press" && s.tag === "No Bench Needed")).toBe(true);
      expect(subs.some((s) => s.name === "Chest Press Machine")).toBe(true);
    });

    it("returns No-Machine alternatives for Linear Leg Press and Seated Hamstring Curl", () => {
      const legPressSubs = getExerciseSubstitutes("Linear Leg Press");
      expect(legPressSubs.some((s) => s.name === "Goblet Squat")).toBe(true);

      const curlSubs = getExerciseSubstitutes("Seated Hamstring Curl");
      expect(curlSubs.some((s) => s.name === "Dumbbell Romanian Deadlift")).toBe(true);
    });

    it("falls back dynamically to same-muscle alternatives from ExerciseDB for unlisted movements", () => {
      const subs = getExerciseSubstitutes("Barbell Preacher Curl");
      expect(subs.length).toBeGreaterThan(0);
      expect(subs.every((s) => s.name.toLowerCase() !== "barbell preacher curl")).toBe(true);
    });
  });

  describe("WorkoutBuilder Interactive Swap & Defer-to-End", () => {
    function StatefulBuilder({ initial }: { initial: DraftWorkout }) {
      const [active, setActive] = useState<DraftWorkout | null>(initial);
      return (
        <WorkoutBuilder
          activeWorkout={active}
          setActiveWorkout={setActive}
          exercisePicker=""
          setExercisePicker={vi.fn()}
          plannedWorkouts={[]}
          historyWorkouts={[]}
          savingPlan={false}
          savingWorkout={false}
          onStartWorkout={vi.fn()}
          onBeginPlannedWorkout={vi.fn()}
          onSaveWorkoutPlan={vi.fn()}
          onCompleteWorkout={vi.fn()}
          clientName="Collin Shapiro"
        />
      );
    }

    it("swaps a taken bench exercise to Dumbbell Floor Press while keeping all sets intact", () => {
      const initial: DraftWorkout = {
        startedAt: "2026-12-14T14:00:00Z",
        notes: "Week 1 Day 1",
        exercises: [
          {
            name: "Barbell Bench Press",
            sets: [
              { weight: "155", reps: "8", notes: "" },
              { weight: "155", reps: "8", notes: "" },
              { weight: "155", reps: "8", notes: "" },
            ],
          },
          {
            name: "Trap Bar Deadlift",
            sets: [{ weight: "185", reps: "5", notes: "" }],
          },
        ],
      };

      render(<StatefulBuilder initial={initial} />);

      fireEvent.click(screen.getByTestId("exercise-swap-btn-0"));
      expect(screen.getByText(/Swap Exercise \(Station Taken\?\)/i)).toBeInTheDocument();

      fireEvent.click(screen.getByText("Dumbbell Floor Press"));

      // Modal closes and Barbell Bench Press is replaced with Dumbbell Floor Press keeping 3 sets
      expect(screen.queryByText(/Swap Exercise \(Station Taken\?\)/i)).not.toBeInTheDocument();
      const inputs = screen.getAllByDisplayValue("Dumbbell Floor Press");
      expect(inputs.length).toBeGreaterThan(0);
      expect(screen.getAllByDisplayValue("155")).toHaveLength(3);
    });

    it("pushes a busy exercise to the end of the workout with the Later button", () => {
      const initial: DraftWorkout = {
        startedAt: "2026-12-14T14:00:00Z",
        notes: "Week 1 Day 1",
        exercises: [
          { name: "Trap Bar Deadlift", sets: [{ weight: "185", reps: "5", notes: "" }] },
          { name: "Barbell Bench Press", sets: [{ weight: "155", reps: "8", notes: "" }] },
          { name: "Bulgarian Split Squat", sets: [{ weight: "35", reps: "8", notes: "" }] },
        ],
      };

      render(<StatefulBuilder initial={initial} />);

      // Push Trap Bar Deadlift (index 0) to the end
      fireEvent.click(screen.getByTestId("exercise-defer-end-0"));

      const exerciseInputs = screen.getAllByPlaceholderText(/Search 120\+ exercise database/i) as HTMLInputElement[];
      expect(exerciseInputs.map((i) => i.value)).toEqual([
        "Barbell Bench Press",
        "Bulgarian Split Squat",
        "Trap Bar Deadlift",
      ]);
    });
  });

  describe("Up Next Highlight & Collapsed Future Weeks", () => {
    it("highlights Week 1 Day 1 as Up Next and collapses future weeks beyond the next 3 sessions", () => {
      const planned = [1, 2, 3, 4].flatMap((week) =>
        [1, 2, 3].map((day) => ({
          id: `w${week}d${day}`,
          clientId: "collin-1",
          status: "PLANNED" as const,
          programWeek: week,
          programDay: day,
          notes: `Week ${week} — DAY ${day} Session`,
          startedAt: new Date(Date.UTC(2026, 11, 14 + (week - 1) * 7 + (day - 1) * 2, 9)).toISOString(),
          createdAt: "2026-12-14T09:00:00.000Z",
          exercises: [
            { id: `ex-${week}-${day}`, workoutSessionId: `w${week}d${day}`, name: "Trap Bar Deadlift", order: 0, sets: [] },
          ],
        }))
      );

      render(
        <WorkoutBuilder
          activeWorkout={null}
          setActiveWorkout={vi.fn()}
          exercisePicker=""
          setExercisePicker={vi.fn()}
          plannedWorkouts={planned as any}
          historyWorkouts={[]}
          savingPlan={false}
          savingWorkout={false}
          onStartWorkout={vi.fn()}
          onBeginPlannedWorkout={vi.fn()}
          onSaveWorkoutPlan={vi.fn()}
          onCompleteWorkout={vi.fn()}
          clientName="Collin Shapiro"
        />
      );

      // Up Next badge is visible on Week 1 Day 1
      expect(screen.getByTestId("up-next-planned-workout")).toBeInTheDocument();
      expect(screen.getByText(/Up Next/i)).toBeInTheDocument();

      // Week 4 is hidden inside Future Weeks drawer by default
      expect(screen.queryByText("Week 4 — DAY 1 Session")).not.toBeInTheDocument();
      const toggleBtn = screen.getByTestId("toggle-future-planned-btn");
      expect(toggleBtn).toHaveTextContent(/Show Future Weeks \(9 upcoming sessions\)/i);

      // Expanding reveals Week 4
      fireEvent.click(toggleBtn);
      expect(screen.getByText("Week 4 — DAY 1 Session")).toBeInTheDocument();
    });
  });
});
