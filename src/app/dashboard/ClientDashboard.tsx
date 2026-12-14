"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  LogOut,
  TrendingUp,
  Dumbbell,
  Camera,
  User,
  Check,
  X,
  ShieldCheck,
  Calendar,
  Award,
  Flame,
  FileText,
  Sparkles,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Search,
  Filter,
  Copy,
  Trash2,
  Edit3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { isDefaultBodyweight } from "./utils/exerciseLibrary";
import { AnalyticsView } from "./components/AnalyticsView";
import { computeAnalytics, getMuscleGroup } from "./utils/analytics";
import { PlateCalculatorModal } from "./components/PlateCalculatorModal";
import { ReleaseNotesModal } from "./components/ReleaseNotesModal";
import { MobilityTab } from "./components/MobilityTab";
import { DashboardTourModal } from "./components/DashboardTourModal";
import { AIChatDrawer } from "./components/AIChatDrawer";
import { MobileNavDrawer } from "./components/MobileNavDrawer";
import { AppHeaderMenu } from "./components/AppHeaderMenu";
import { EditWorkoutModal, EditAssignedWorkoutModal } from "./components/EditAssignedWorkoutModal";
import { LiveWorkoutBanner } from "./components/LiveWorkoutBanner";
import { RepeatWorkoutModal } from "./components/RepeatWorkoutModal";
import { AnatomyGuideModal } from "./components/AnatomyGuideModal";
import { ProgramPlanner } from "./components/ProgramPlanner";
import { TextImportModal } from "./components/TextImportModal";
import { StudioNavTabs, StudioTabType } from "./components/StudioNavTabs";
import { RemoveAssignedWorkoutsModal } from "./components/RemoveAssignedWorkoutsModal";
import { WorkoutBuilder } from "./components/WorkoutBuilder";
import { DraftWorkout, WorkoutSession } from "./types";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { StrkyrLogo } from "@/components/StrkyrLogo";
import { playTimerCompletionBeep, prewarmAudio } from "@/lib/soundAlert";
import { Compass, Menu, Activity, CalendarRange } from "lucide-react";

const CLIENT_PRESETS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
];

const MUSCLE_GROUPS = ["ALL", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Other"];

export function ClientDashboard({
  userName,
  userImage,
  isAdmin,
}: {
  userName: string;
  userImage: string | null;
  isAdmin?: boolean;
}) {
  const { data: session } = useSession();
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"assigned" | "programs" | "history" | "analytics" | "mobility">("assigned");

  const [currentImage, setCurrentImage] = useState<string | null>(userImage);
  const [editingWorkout, setEditingWorkout] = useState<any | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showPlateModal, setShowPlateModal] = useState(false);
  const [showTextImportModal, setShowTextImportModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [showTourModal, setShowTourModal] = useState(false);
  const [showAIChatModal, setShowAIChatModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);

  // Workout Builder State for Solo Athlete Workouts
  const [activeWorkout, setActiveWorkout] = useState<DraftWorkout | null>(null);
  const [exercisePicker, setExercisePicker] = useState("");
  const [savingWorkout, setSavingWorkout] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [draftRestoredNotice, setDraftRestoredNotice] = useState(false);
  const [clientProfileId, setClientProfileId] = useState<string | null>(null);

  const athleteClientId =
    clientProfileId ||
    (session?.user as any)?.clientProfileId ||
    workouts.find((w) => w.clientId)?.clientId ||
    "self";

  const hasUnsavedWorkout = !!(activeWorkout && activeWorkout.exercises && activeWorkout.exercises.length > 0);

  // Anatomy Guide Modal State
  const [selectedAnatomyExercise, setSelectedAnatomyExercise] = useState<string | null>(null);
  const [anatomyChartData, setAnatomyChartData] = useState<any | null>(null);
  const [loadingAnatomy, setLoadingAnatomy] = useState(false);

  const handleOpenAnatomyGuide = async (exerciseName: string) => {
    setSelectedAnatomyExercise(exerciseName);
    setLoadingAnatomy(true);
    try {
      const res = await fetch("/api/ai/anatomy-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exerciseName }),
      });
      if (res.ok) {
        const data = await res.json();
        setAnatomyChartData(data.chart);
      }
    } catch {
      console.error("Failed to load anatomy chart");
    } finally {
      setLoadingAnatomy(false);
    }
  };

  useEffect(() => {
    if (session?.user?.image && !currentImage) {
      setCurrentImage(session.user.image);
    }
  }, [session, currentImage]);

  // Sync profile details on mount
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          if (data.user?.image) {
            setCurrentImage(data.user.image);
          }
          if (data.user?.clientProfileId) {
            setClientProfileId(data.user.clientProfileId);
          }
        }
      } catch (err) {
        console.error("Failed to load profile image", err);
      }
    }
    loadProfile();
  }, []);

  // Restore workout draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("strkyr_athlete_active_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.exercises) && parsed.exercises.length > 0) {
          setActiveWorkout(parsed);
          setDraftRestoredNotice(true);
        }
      }
    } catch (e) {
      console.error("Failed to restore athlete workout draft", e);
    }
  }, []);

  // Auto-save active workout draft
  useEffect(() => {
    try {
      if (activeWorkout && activeWorkout.exercises && activeWorkout.exercises.length > 0) {
        localStorage.setItem("strkyr_athlete_active_draft", JSON.stringify(activeWorkout));
      } else {
        localStorage.removeItem("strkyr_athlete_active_draft");
      }
    } catch (e) {
      console.error("Failed to auto-save athlete workout draft", e);
    }
  }, [activeWorkout]);

  // Auto-launch athlete tour on first join
  useEffect(() => {
    try {
      const seen = localStorage.getItem("strkyr_tour_seen_client");
      if (!seen) {
        const timer = setTimeout(() => setShowTourModal(true), 800);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  // Listen for direct muscle workout from Anatomy Explorer
  useEffect(() => {
    try {
      const draftMuscle = localStorage.getItem("strkyr_draft_muscle_workout");
      if (draftMuscle) {
        const parsed = JSON.parse(draftMuscle);
        localStorage.removeItem("strkyr_draft_muscle_workout");
        if (parsed.exercises && parsed.exercises.length > 0) {
          setActiveWorkout({
            startedAt: new Date().toISOString(),
            notes: parsed.name || "Targeted Muscle Workout",
            exercises: parsed.exercises.map((exName: string) => ({
              name: exName,
              sets: [{ weight: "", reps: "10", notes: "" }],
            })),
          });
          setTab("assigned");
        }
      }

      const directPick = localStorage.getItem("strkyr_direct_exercise_pick");
      if (directPick) {
        const parsed = JSON.parse(directPick);
        localStorage.removeItem("strkyr_direct_exercise_pick");
        if (parsed.name) {
          setActiveWorkout((prev) => {
            const base = prev || {
              startedAt: new Date().toISOString(),
              notes: "",
              exercises: [],
            };
            return {
              ...base,
              exercises: [
                ...base.exercises,
                {
                  name: parsed.name,
                  sets: [{ weight: "", reps: "10", notes: "" }],
                },
              ],
            };
          });
          setTab("assigned");
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // History Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState("ALL");
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Rest Timer State
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Timer Tick Effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && restSeconds !== null && restSeconds > 0) {
      interval = setInterval(() => {
        setRestSeconds((prev) => {
          if (prev === null || prev <= 1) {
            setIsTimerRunning(false);
            playTimerCompletionBeep();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, restSeconds]);

  // Set Document Title
  useEffect(() => {
    document.title = "STRKYR Fitness — Client Portal";
  }, []);

  // Dismissible Banner State (Persisted in localStorage)
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    try {
      const isDismissed = localStorage.getItem("fitcoach_free_portal_banner_dismissed");
      if (isDismissed === "true") {
        setBannerDismissed(true);
      }
    } catch {
      // Ignore local storage errors
    }
  }, []);

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem("fitcoach_free_portal_banner_dismissed", "true");
    } catch {
      // Ignore local storage errors
    }
  };

  const fetchWorkouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/workouts/client");
      if (res.ok) {
        const data = await res.json();
        setWorkouts(data);
        const hasPlanned = Array.isArray(data) && data.some((w: any) => !w.deletedAt && (w.status === "PLANNED" || w.status === "IN_PROGRESS"));
        if (!hasPlanned && Array.isArray(data) && data.length > 0) {
          setTab("history");
        }
      }
    } catch (e) {
      console.error("Failed to load workouts", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkouts();
  }, [fetchWorkouts]);

  const handleUpdatePhoto = async (newImage: string) => {
    setSavingPhoto(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: newImage }),
      });
      if (res.ok) {
        setCurrentImage(newImage);
        setShowPhotoModal(false);
      }
    } catch {
      alert("Failed to update photo.");
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image must be under 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          handleUpdatePhoto(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [repeatingWorkoutId, setRepeatingWorkoutId] = useState<string | null>(null);
  const [repeatingWorkoutForModal, setRepeatingWorkoutForModal] = useState<any | null>(null);
  const [showRemoveAllModal, setShowRemoveAllModal] = useState(false);

  const handleDeleteWorkout = async (workoutId: string) => {
    const targetWorkout = workouts.find((w) => w.id === workoutId);
    const isPlanned = targetWorkout?.status === "PLANNED" || targetWorkout?.status === "IN_PROGRESS";
    const confirmPrompt = isPlanned
      ? "Are you sure you want to delete this planned workout?"
      : "Are you sure you want to delete this workout log? A deletion record will be saved.";

    if (!confirm(confirmPrompt)) return;
    try {
      const res = await fetch(`/api/workouts/${workoutId}`, { method: "DELETE" });
      if (res.ok) {
        setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete workout.");
      }
    } catch {
      alert("Network error while deleting workout.");
    }
  };

  const handleRepeatWorkout = (workout: any) => {
    setRepeatingWorkoutForModal(workout);
  };

  const handleConfirmRepeatAction = async (
    repeatedExercises: any[],
    mode: "same" | "overload" | "custom",
    desc: string
  ) => {
    if (!repeatingWorkoutForModal) return;
    const workout = repeatingWorkoutForModal;
    setRepeatingWorkoutId(workout.id);
    try {
      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: athleteClientId,
          status: "PLANNED",
          notes: desc ? `Repeat (${desc}): ${workout.notes || "Workout"}` : `Repeat session from ${new Date(workout.completedAt || workout.createdAt).toLocaleDateString()}`,
          exercises: repeatedExercises.map((ex: any, exIdx: number) => ({
            name: ex.name,
            order: exIdx,
            category: ex.category || (ex.isBodyweight ? "BODYWEIGHT" : "STRENGTH"),
            isBodyweight: !!ex.isBodyweight,
            sets: (ex.sets || []).map((s: any, sIdx: number) => ({
              order: sIdx,
              weight: parseFloat(s.weight) || 0,
              reps: parseInt(String(s.reps), 10) || 10,
              notes: s.notes || "",
            })),
          })),
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setWorkouts((prev) => [created, ...prev]);
        setTab("assigned");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to repeat workout.");
      }
    } catch {
      alert("Network error while repeating workout.");
    } finally {
      setRepeatingWorkoutId(null);
      setRepeatingWorkoutForModal(null);
    }
  };

  const startWorkout = () => {
    setActiveWorkout({
      startedAt: new Date().toISOString(),
      notes: "",
      exercises: [{ name: "Barbell Bench Press", sets: [{ weight: "", reps: "", notes: "" }] }],
    });
    setDraftRestoredNotice(false);
  };

  const beginPlannedWorkout = (workout: WorkoutSession) => {
    setActiveWorkout({
      plannedWorkoutId: workout.id,
      clientId: workout.clientId,
      startedAt: new Date().toISOString(),
      notes: workout.notes || "",
      exercises: (workout.exercises || []).map((ex) => ({
        name: ex.name,
        isBodyweight: ex.isBodyweight || ex.category === "BODYWEIGHT",
        category: ex.category || (ex.isBodyweight ? "BODYWEIGHT" : "STRENGTH"),
        sets: (ex.sets || []).map((s) => ({
          weight: String(s.weight),
          reps: String(s.reps),
          notes: s.notes || "",
        })),
      })),
    });
    setDraftRestoredNotice(false);
  };

  const discardActiveWorkout = () => {
    if (!confirm("Are you sure you want to discard this in-progress workout draft?")) return;
    try {
      localStorage.removeItem("strkyr_athlete_active_draft");
    } catch {}
    setActiveWorkout(null);
    setDraftRestoredNotice(false);
  };

  const saveWorkoutPlan = async () => {
    if (!activeWorkout) return;
    setSavingPlan(true);
    try {
      const resolvedClientId =
        activeWorkout.clientId ||
        (activeWorkout.plannedWorkoutId ? workouts.find((w) => w.id === activeWorkout.plannedWorkoutId)?.clientId : undefined) ||
        athleteClientId;

      const payload = {
        clientId: resolvedClientId,
        status: "PLANNED",
        notes: activeWorkout.notes || null,
        exercises: (activeWorkout.exercises || []).map((ex, exIndex) => ({
          name: ex.name,
          order: exIndex,
          isBodyweight: !!ex.isBodyweight,
          category: ex.isBodyweight ? "BODYWEIGHT" : "STRENGTH",
          sets: (ex.sets || []).map((s, sIndex) => ({
            order: sIndex,
            weight: parseFloat(s.weight) || 0,
            reps: parseInt(s.reps, 10) || 0,
            notes: s.notes || null,
          })),
        })),
      };

      if (activeWorkout.plannedWorkoutId) {
        const res = await fetch(`/api/workouts/${activeWorkout.plannedWorkoutId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setWorkouts((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
          try {
            localStorage.removeItem("strkyr_athlete_active_draft");
          } catch {}
          setActiveWorkout(null);
          setDraftRestoredNotice(false);
        } else {
          const err = await res.json().catch(() => null);
          alert(err?.error || "Failed to update workout plan.");
        }
      } else {
        const res = await fetch("/api/workouts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const saved = await res.json();
          setWorkouts((prev) => [saved, ...prev]);
          try {
            localStorage.removeItem("strkyr_athlete_active_draft");
          } catch {}
          setActiveWorkout(null);
          setDraftRestoredNotice(false);
        } else {
          const err = await res.json().catch(() => null);
          alert(err?.error || "Failed to save workout plan.");
        }
      }
    } catch (err: any) {
      alert(err?.message || "Error saving workout plan.");
    } finally {
      setSavingPlan(false);
    }
  };

  const completeWorkout = async () => {
    if (!activeWorkout) return;
    setSavingWorkout(true);
    try {
      const resolvedClientId =
        activeWorkout.clientId ||
        (activeWorkout.plannedWorkoutId ? workouts.find((w) => w.id === activeWorkout.plannedWorkoutId)?.clientId : undefined) ||
        athleteClientId;

      const payload = {
        clientId: resolvedClientId,
        status: "COMPLETED",
        startedAt: activeWorkout.startedAt,
        completedAt: new Date().toISOString(),
        notes: activeWorkout.notes || null,
        plannedWorkoutId: activeWorkout.plannedWorkoutId || null,
        exercises: (activeWorkout.exercises || []).map((ex, exIndex) => ({
          name: ex.name,
          order: exIndex,
          isBodyweight: !!ex.isBodyweight,
          category: ex.isBodyweight ? "BODYWEIGHT" : "STRENGTH",
          sets: (ex.sets || []).map((s, sIndex) => ({
            order: sIndex,
            weight: parseFloat(s.weight) || 0,
            reps: parseInt(s.reps, 10) || 0,
            notes: s.notes || null,
          })),
        })),
      };

      const res = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const saved = await res.json();
        setWorkouts((prev) => {
          if (activeWorkout.plannedWorkoutId) {
            return prev.map((w) => (w.id === activeWorkout.plannedWorkoutId ? saved : w));
          }
          return [saved, ...prev];
        });
        try {
          localStorage.removeItem("strkyr_athlete_active_draft");
        } catch {}
        setActiveWorkout(null);
        setDraftRestoredNotice(false);
        setTab("history");
      } else {
        const err = await res.json().catch(() => null);
        alert(err?.error || "Failed to log workout.");
      }
    } catch (err: any) {
      alert(err?.message || "Error logging workout.");
    } finally {
      setSavingWorkout(false);
    }
  };

  const completed = useMemo(() => {
    return workouts
      .filter((w) => {
        if (w.deletedAt) return false;
        const s = (w.status || "").toUpperCase();
        return s === "COMPLETED" || (!["PLANNED", "IN_PROGRESS"].includes(s) && (!!w.completedAt || !!w.createdAt));
      })
      .sort((a, b) => {
        const timeA = a.completedAt ? new Date(a.completedAt).getTime() : new Date(a.createdAt).getTime();
        const timeB = b.completedAt ? new Date(b.completedAt).getTime() : new Date(b.createdAt).getTime();
        return timeB - timeA;
      });
  }, [workouts]);

  const planned = useMemo(() => {
    return workouts
      .filter((w) => {
        if (w.deletedAt) return false;
        const s = (w.status || "").toUpperCase();
        return s === "PLANNED" || s === "IN_PROGRESS";
      })
      .sort((a, b) => {
        const timeA = a.startedAt ? new Date(a.startedAt).getTime() : new Date(a.createdAt).getTime();
        const timeB = b.startedAt ? new Date(b.startedAt).getTime() : new Date(b.createdAt).getTime();
        if (timeA !== timeB) return timeA - timeB;
        if ((a.programWeek ?? 0) !== (b.programWeek ?? 0)) return (a.programWeek ?? 0) - (b.programWeek ?? 0);
        return (a.programDay ?? 0) - (b.programDay ?? 0);
      });
  }, [workouts]);

  const inProgressWorkout = useMemo(() => {
    return workouts.find(
      (w) => !w.deletedAt && w.status === "IN_PROGRESS"
    );
  }, [workouts]);

  // Real-time live polling synchronization (polls every 3.5s when an active workout is in progress)
  useEffect(() => {
    if (!inProgressWorkout) return;
    const interval = setInterval(() => {
      fetch("/api/workouts/client")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setWorkouts(data);
        })
        .catch(() => {});
    }, 3500);
    return () => clearInterval(interval);
  }, [inProgressWorkout]);

  const fullAnalytics = useMemo(() => computeAnalytics(workouts), [workouts]);

  // Extract all unique exercises from completed history
  const allCompletedExercises = useMemo(() => {
    const set = new Set<string>();
    completed.forEach((w) => {
      (w.exercises || []).forEach((ex: any) => {
        if (ex.name) set.add(ex.name);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [completed]);

  // Available exercises filtered by muscle group
  const availableExercises = useMemo(() => {
    if (selectedMuscleGroup === "ALL") return allCompletedExercises;
    return allCompletedExercises.filter((ex) => getMuscleGroup(ex) === selectedMuscleGroup);
  }, [allCompletedExercises, selectedMuscleGroup]);

  // Quick Date Preset
  const applyDatePreset = (days: number | null) => {
    if (days === null) {
      setStartDate("");
      setEndDate("");
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setStartDate(start.toISOString().split("T")[0]);
    setEndDate(end.toISOString().split("T")[0]);
  };

  // Filtered completed workouts based on search, exercise, muscle group, and dates
  const filteredCompletedWorkouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return completed
      .map((workout) => {
        const workoutDate = new Date(workout.completedAt || workout.createdAt);

        // Date Range
        if (startDate) {
          const s = new Date(startDate);
          s.setHours(0, 0, 0, 0);
          if (workoutDate < s) return null;
        }
        if (endDate) {
          const e = new Date(endDate);
          e.setHours(23, 59, 59, 999);
          if (workoutDate > e) return null;
        }

        // Search text matching (notes, exercise names, set notes)
        if (q) {
          const notesMatch = workout.notes?.toLowerCase().includes(q);
          const exNameMatch = (workout.exercises || []).some((ex: any) =>
            ex.name?.toLowerCase().includes(q)
          );
          const setNotesMatch = (workout.exercises || []).some((ex: any) =>
            (ex.sets || []).some((s: any) => s.notes?.toLowerCase().includes(q))
          );
          if (!notesMatch && !exNameMatch && !setNotesMatch) return null;
        }

        // Exercise and Muscle Group Hierarchy
        const matchingExercises = (workout.exercises || []).filter((ex: any) => {
          const mg = getMuscleGroup(ex.name);
          if (selectedMuscleGroup !== "ALL" && mg !== selectedMuscleGroup) return false;
          if (selectedExercise !== "ALL" && ex.name !== selectedExercise) return false;
          return true;
        });

        if ((workout.exercises || []).length === 0 && selectedMuscleGroup === "ALL" && selectedExercise === "ALL") {
          return {
            ...workout,
            exercises: [],
          };
        }

        if (matchingExercises.length === 0) return null;

        return {
          ...workout,
          exercises: matchingExercises,
        };
      })
      .filter((w): w is any => w !== null)
      .sort(
        (a: any, b: any) =>
          new Date(b.completedAt || b.createdAt).getTime() -
          new Date(a.completedAt || a.createdAt).getTime()
      );
  }, [completed, searchQuery, selectedExercise, selectedMuscleGroup, startDate, endDate]);

  const hasActiveFilters = startDate || endDate || selectedMuscleGroup !== "ALL" || selectedExercise !== "ALL" || searchQuery.trim() !== "";

  const [collapsedWorkoutIds, setCollapsedWorkoutIds] = useState<Set<string>>(new Set());
  const [collapsedExerciseIds, setCollapsedExerciseIds] = useState<Set<string>>(new Set());

  const toggleWorkoutCollapse = (id: string) => {
    setCollapsedWorkoutIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExerciseCollapse = (workoutId: string, exerciseId: string) => {
    const key = `${workoutId}-${exerciseId}`;
    setCollapsedExerciseIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const areAllWorkoutsCollapsed = useMemo(() => {
    if (filteredCompletedWorkouts.length === 0) return false;
    return filteredCompletedWorkouts.every((w: any) => collapsedWorkoutIds.has(w.id));
  }, [filteredCompletedWorkouts, collapsedWorkoutIds]);

  const toggleAllWorkouts = () => {
    if (areAllWorkoutsCollapsed) {
      setCollapsedWorkoutIds(new Set());
    } else {
      setCollapsedWorkoutIds(new Set(filteredCompletedWorkouts.map((w: any) => w.id)));
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedExercise("ALL");
    setSelectedMuscleGroup("ALL");
    setStartDate("");
    setEndDate("");
  };

  const copyWorkoutToClipboard = (workout: any) => {
    const dateStr = workout.completedAt
      ? new Date(workout.completedAt).toLocaleDateString(undefined, { dateStyle: "full" })
      : "Workout";

    let text = `💪 Workout - ${dateStr}\n`;
    if (workout.notes) text += `Notes: ${workout.notes}\n`;
    text += `\n`;

    (workout.exercises || []).forEach((ex: any) => {
      const mg = getMuscleGroup(ex.name);
      text += `• ${ex.name} (${mg}):\n`;
      (ex.sets || []).forEach((s: any, idx: number) => {
        text += `   Set ${idx + 1}: ${s.weight} lbs × ${s.reps} reps${s.notes ? ` (${s.notes})` : ""}\n`;
      });
      text += `\n`;
    });

    navigator.clipboard.writeText(text.trim());
    setCopiedId(workout.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="app">
      {/* App Header */}
      <header className="header">
        <div className="header-left" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <StrkyrLogo size={32} />
          <span className="header-title" style={{ fontWeight: 900, letterSpacing: "-0.03em", color: "#0f172a" }}>
            STRKYR Athlete
          </span>
        </div>

        <div className="header-right" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Mobile Hamburger Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="mobile-menu-btn"
            title="Open Mobile Navigation Menu"
          >
            <Menu size={18} />
          </button>

          {/* AI Performance Assistant Primary CTA */}
          <button
            type="button"
            onClick={() => setShowAIChatModal(true)}
            className="nav-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#1e40af",
              fontWeight: 700,
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              cursor: "pointer",
              padding: "6px 12px",
              borderRadius: "8px",
            }}
            title="Ask AI about Your Workout Logs, PRs & Science"
            data-tour="ai-copilot"
          >
            <Sparkles size={15} style={{ color: "#2563eb" }} />
            <span className="hide-mobile">Ask AI</span>
          </button>

          {/* Unified Athlete Studio Menu & Profile */}
          <div data-tour="header-menu">
            <AppHeaderMenu
              role="CLIENT"
              userName={userName || "Athlete"}
              userImage={currentImage || userImage || session?.user?.image}
              isAdmin={isAdmin}
              onOpenTour={() => setShowTourModal(true)}
              onOpenReleaseNotes={() => setShowReleaseModal(true)}
              onOpenProfile={() => setShowPhotoModal(true)}
              onOpenPlateCalculator={() => setShowPlateModal(true)}
              onOpenTextImport={() => setShowTextImportModal(true)}
              onNavigateTab={(t) => setTab(t === "log" ? "assigned" : t)}
              onSwitchToClientView={isAdmin ? async () => {
                await fetch("/api/user/role", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ role: "TRAINER" }),
                });
                window.location.href = "/dashboard";
              } : undefined}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main" style={{ maxWidth: "860px", margin: "16px auto", padding: "0 14px 60px" }}>
        {/* Dismissible Free Portal Access Banner */}
        {!bannerDismissed && (
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              padding: "10px 14px",
              borderRadius: "10px",
              marginBottom: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              fontSize: "12px",
              boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Sparkles size={16} style={{ color: "#16a34a", flexShrink: 0 }} />
              <span>
                <b>Client Portal Active:</b> 100% free access to all coach routines &amp; nutrition.
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => setShowPhotoModal(true)}
                className="btn-secondary"
                style={{ padding: "4px 8px", fontSize: "11px", borderRadius: "6px", height: "auto" }}
              >
                Photo
              </button>

              <button
                type="button"
                onClick={handleDismissBanner}
                className="btn-ghost"
                style={{ padding: "4px", color: "#166534", height: "auto" }}
                title="Dismiss banner"
                aria-label="Dismiss banner"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Gym Floor Rest Timer Bar */}
        <div
          data-tour="client-timer-bar"
          style={{
            background: restSeconds !== null && restSeconds > 0 ? "#eff6ff" : "#f8fafc",
            border: "1px solid",
            borderColor: restSeconds !== null && restSeconds > 0 ? "#bfdbfe" : "#e2e8f0",
            borderRadius: "12px",
            padding: "10px 14px",
            marginBottom: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Timer size={16} style={{ color: restSeconds !== null && restSeconds > 0 ? "#2563eb" : "#64748b" }} />
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a" }}>
              Rest Timer:
            </span>
            {restSeconds !== null ? (
              <span style={{ fontSize: "16px", fontWeight: 800, color: restSeconds <= 10 && restSeconds > 0 ? "#dc2626" : "#2563eb", minWidth: "40px" }}>
                {Math.floor(restSeconds / 60)}:{(restSeconds % 60).toString().padStart(2, "0")}
              </span>
            ) : (
              <span style={{ fontSize: "12px", color: "#64748b" }}>Ready</span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", flexWrap: "wrap" }}>
            {[30, 60, 90, 120, 180].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  prewarmAudio();
                  setRestSeconds(sec);
                  setIsTimerRunning(true);
                }}
                style={{
                  padding: "4px 7px",
                  fontSize: "11px",
                  fontWeight: 600,
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#1e293b",
                  cursor: "pointer",
                }}
              >
                {sec}s
              </button>
            ))}

            {restSeconds !== null && (
              <>
                <button
                  type="button"
                  onClick={() => setIsTimerRunning((r) => !r)}
                  style={{
                    padding: "4px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                    borderRadius: "6px",
                    border: "none",
                    background: isTimerRunning ? "#f59e0b" : "#2563eb",
                    color: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  {isTimerRunning ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestSeconds(null);
                    setIsTimerRunning(false);
                  }}
                  style={{
                    padding: "4px 8px",
                    fontSize: "11px",
                    borderRadius: "6px",
                    border: "1px solid #e2e8f0",
                    background: "#ffffff",
                    color: "#64748b",
                    cursor: "pointer",
                  }}
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {/* Live In-Progress Workout Collaboration Banner */}
        {inProgressWorkout && (
          <LiveWorkoutBanner
            workoutId={inProgressWorkout.id}
            workoutTitle={inProgressWorkout.notes || "Live Workout Session"}
            startedAt={inProgressWorkout.startedAt || inProgressWorkout.createdAt}
            startedByName={inProgressWorkout.loggedByName || "Coach"}
            exerciseCount={inProgressWorkout.exercises?.length || 0}
            onResume={() => {
              setEditingWorkout(inProgressWorkout);
            }}
            onComplete={async () => {
              try {
                const res = await fetch(`/api/workouts/${inProgressWorkout.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    status: "COMPLETED",
                    completedAt: new Date().toISOString(),
                  }),
                });
                if (res.ok) {
                  const saved = await res.json();
                  setWorkouts((prev) => prev.map((w) => (w.id === saved.id ? saved : w)));
                  setTab("history");
                } else {
                  const errData = await res.json().catch(() => ({}));
                  alert(errData.error || "Failed to complete workout.");
                }
              } catch (err: any) {
                alert(err?.message || "Failed to complete workout.");
              }
            }}
          />
        )}

        {/* Elevated Studio Navigation Tabs Flow */}
        <StudioNavTabs
          activeTab={tab === "assigned" ? "log" : (tab as any)}
          onSelectTab={(t) => setTab(t === "log" ? "assigned" : t)}
          plannedCount={planned.length}
          completedCount={completed.length}
          hasActiveWorkout={hasUnsavedWorkout || !!inProgressWorkout}
        />

        {/* TAB: Program Planner View for Athlete */}
        {tab === "programs" && (
          <ProgramPlanner
            isTrainer={false}
            onProgramUpdated={() => fetchWorkouts()}
            onStartPlannedWorkout={(wId) => {
              const found = planned.find((pw: any) => pw.id === wId);
              if (found) {
                beginPlannedWorkout(found);
                setTab("assigned");
              }
            }}
          />
        )}

        {/* TAB 1: Solo Workout Builder & Assigned Routines */}
        {tab === "assigned" && (
          <WorkoutBuilder
            activeWorkout={activeWorkout}
            setActiveWorkout={setActiveWorkout}
            exercisePicker={exercisePicker}
            setExercisePicker={setExercisePicker}
            plannedWorkouts={planned}
            historyWorkouts={completed}
            savingPlan={savingPlan}
            savingWorkout={savingWorkout}
            draftRestored={draftRestoredNotice}
            onClearDraftNotice={() => setDraftRestoredNotice(false)}
            onStartWorkout={startWorkout}
            onBeginPlannedWorkout={beginPlannedWorkout}
            onEditPlannedWorkout={beginPlannedWorkout}
            onSaveWorkoutPlan={saveWorkoutPlan}
            onCompleteWorkout={completeWorkout}
            onDiscardWorkout={discardActiveWorkout}
            onDeleteWorkout={handleDeleteWorkout}
            onOpenTextImport={() => setShowTextImportModal(true)}
            clientId={athleteClientId}
            clientName={userName || "You"}
            onClearAllPlanned={() => fetchWorkouts()}
          />
        )}

        {/* TAB 2: Workout History with Interactive Search & Filter */}
        {tab === "history" && (
          <div className="card" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 800 }}>Completed Workout History</h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                  Search specific exercises, sessions, or coach cues across your training log.
                </p>
              </div>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#16a34a", background: "#f0fdf4", padding: "3px 8px", borderRadius: "10px" }}>
                {completed.length} Total Sessions
              </span>
            </div>

            {/* Filter & Search Bar */}
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {/* Top Search Input */}
              <div style={{ position: "relative" }}>
                <Search size={15} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
                <input
                  type="text"
                  className="input"
                  placeholder="Search specific workout (e.g. Bench Press, Squat, Leg Day, heavy, smooth)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: "100%", paddingLeft: "36px", fontSize: "13px" }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Multi-tier Dropdown Filters */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "8px" }}>
                {/* Specific Exercise Dropdown */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#475569", display: "block", marginBottom: "4px" }}>
                    Specific Exercise
                  </label>
                  <select
                    className="input"
                    value={selectedExercise}
                    onChange={(e) => setSelectedExercise(e.target.value)}
                    style={{ width: "100%", fontSize: "12px", padding: "6px 8px" }}
                  >
                    <option value="ALL">All Exercises ({allCompletedExercises.length})</option>
                    {availableExercises.map((exName) => (
                      <option key={exName} value={exName}>
                        {exName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Muscle Group Filter */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#475569", display: "block", marginBottom: "4px" }}>
                    Muscle Group
                  </label>
                  <select
                    className="input"
                    value={selectedMuscleGroup}
                    onChange={(e) => {
                      setSelectedMuscleGroup(e.target.value);
                      if (e.target.value !== "ALL" && selectedExercise !== "ALL") {
                        const inGroup = allCompletedExercises.find((ex) => ex === selectedExercise && getMuscleGroup(ex) === e.target.value);
                        if (!inGroup) setSelectedExercise("ALL");
                      }
                    }}
                    style={{ width: "100%", fontSize: "12px", padding: "6px 8px" }}
                  >
                    {MUSCLE_GROUPS.map((mg) => (
                      <option key={mg} value={mg}>
                        {mg === "ALL" ? "All Muscle Groups" : mg}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Presets */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: 600, color: "#475569", display: "block", marginBottom: "4px" }}>
                    Timeframe
                  </label>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {[
                      { label: "All", days: null },
                      { label: "30D", days: 30 },
                      { label: "90D", days: 90 },
                      { label: "6M", days: 180 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyDatePreset(p.days)}
                        style={{
                          flex: 1,
                          padding: "6px 4px",
                          fontSize: "11px",
                          fontWeight: 600,
                          borderRadius: "6px",
                          border: "1px solid",
                          borderColor: (!startDate && !endDate && p.days === null) ? "#2563eb" : "#cbd5e1",
                          background: (!startDate && !endDate && p.days === null) ? "#eff6ff" : "#ffffff",
                          color: (!startDate && !endDate && p.days === null) ? "#1e40af" : "#475569",
                          cursor: "pointer",
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Filter Summary & Clear */}
              {hasActiveFilters && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "6px", borderTop: "1px dashed #cbd5e1" }}>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>
                    Showing <b>{filteredCompletedWorkouts.length}</b> of <b>{completed.length}</b> workouts
                  </span>
                  <button
                    type="button"
                    onClick={clearFilters}
                    style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontWeight: 600 }}
                  >
                    <RotateCcw size={12} /> Clear Filters
                  </button>
                </div>
              )}
            </div>

            {loading && (
              <div className="empty-state">
                <div className="spin-inline" /> Loading history...
              </div>
            )}

            {!loading && !filteredCompletedWorkouts.length && (
              <div className="empty-state" style={{ padding: "32px 16px" }}>
                <p style={{ margin: 0, fontWeight: 600, color: "#334155" }}>
                  {hasActiveFilters ? "No workouts found matching your search criteria." : "No completed workouts logged yet."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="btn-secondary"
                    style={{ marginTop: "12px", fontSize: "12px" }}
                  >
                    Reset Search Filters
                  </button>
                )}
              </div>
            )}

            {!loading && filteredCompletedWorkouts.length > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 2px" }}>
                <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>
                  {filteredCompletedWorkouts.length} workout{filteredCompletedWorkouts.length !== 1 ? "s" : ""} logged
                </span>
                <button
                  type="button"
                  onClick={toggleAllWorkouts}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#2563eb",
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  title={areAllWorkoutsCollapsed ? "Expand all workouts" : "Collapse all workouts"}
                >
                  {areAllWorkoutsCollapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
                  <span>{areAllWorkoutsCollapsed ? "Expand All Workouts" : "Collapse All Workouts"}</span>
                </button>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {filteredCompletedWorkouts.map((workout: any) => {
                const isWorkoutCollapsed = collapsedWorkoutIds.has(workout.id);
                const totalWorkoutSets = (workout.exercises || []).reduce((sum: number, ex: any) => sum + (ex.sets || []).length, 0);
                const totalWorkoutVolume = (workout.exercises || []).reduce(
                  (sum: number, ex: any) => sum + (ex.sets || []).reduce((sSum: number, s: any) => sSum + ((parseFloat(s.weight) || 0) * (parseInt(s.reps, 10) || 0)), 0),
                  0
                );

                return (
                  <div
                    key={workout.id}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "14px 16px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                    }}
                  >
                    {/* Card Top Row: Date, Status Badge & Collapse Toggle */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "10px",
                        marginBottom: isWorkoutCollapsed ? "4px" : "8px",
                        cursor: "pointer",
                        userSelect: "none",
                      }}
                      onClick={() => toggleWorkoutCollapse(workout.id)}
                      title={isWorkoutCollapsed ? "Click to expand workout" : "Click to collapse workout"}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                          <Calendar size={14} style={{ color: "#2563eb", flexShrink: 0 }} />
                          <span style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}>
                            {new Date(workout.completedAt || workout.createdAt).toLocaleDateString(undefined, {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>
                            · {new Date(workout.completedAt || workout.createdAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", fontSize: "11px", color: "#64748b", fontWeight: 500, marginTop: "1px" }}>
                          <span>
                            {workout.loggedByRole === "CLIENT"
                              ? `👤 Logged by You${workout.loggedByName ? ` (${workout.loggedByName})` : ""}`
                              : `🏋️ Logged by Coach${workout.loggedByName ? ` (${workout.loggedByName})` : ""}`}
                          </span>
                          <span>· {(workout.exercises || []).length} exercises ({totalWorkoutSets} sets)</span>
                          {totalWorkoutVolume > 0 && (
                            <span style={{ fontWeight: 600 }}>· {totalWorkoutVolume.toLocaleString()} lbs vol</span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                        {workout.deletedAt ? (
                          <span style={{ fontSize: "10px", fontWeight: 700, color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", padding: "3px 7px", borderRadius: "6px", display: "inline-block" }}>
                            🗑️ Deleted
                          </span>
                        ) : (
                          <span style={{ fontSize: "10px", fontWeight: 700, color: "#16a34a", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 7px", borderRadius: "6px", display: "inline-block" }}>
                            ✓ Finished
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWorkoutCollapse(workout.id);
                          }}
                          aria-label={isWorkoutCollapsed ? "Expand workout" : "Collapse workout"}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "28px",
                            height: "28px",
                            borderRadius: "6px",
                            border: "1px solid #cbd5e1",
                            background: "#ffffff",
                            color: "#334155",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {isWorkoutCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                        </button>
                      </div>
                    </div>

                    {isWorkoutCollapsed ? (
                      /* Collapsed Workout Summary & Toolbar */
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", alignItems: "center" }}>
                          {(workout.exercises || []).map((ex: any) => (
                            <span
                              key={ex.id}
                              style={{
                                fontSize: "11px",
                                background: "#f8fafc",
                                color: "#334155",
                                padding: "2px 8px",
                                borderRadius: "6px",
                                border: "1px solid #e2e8f0",
                                fontWeight: 600,
                              }}
                            >
                              {ex.name} <span style={{ color: "#64748b", fontWeight: 500 }}>({(ex.sets || []).length})</span>
                            </span>
                          ))}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px", background: "#f8fafc", padding: "5px 8px", borderRadius: "6px", border: "1px solid #f1f5f9", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                            {!workout.deletedAt && (
                              <button
                                type="button"
                                onClick={() => setEditingWorkout(workout)}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "3px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  background: "#ffffff",
                                  color: "#0f172a",
                                  border: "1px solid #cbd5e1",
                                  padding: "3px 7px",
                                  borderRadius: "5px",
                                  cursor: "pointer",
                                }}
                                title="Edit workout"
                              >
                                <Edit3 size={11} style={{ color: "#2563eb" }} />
                                <span>Edit</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRepeatWorkout(workout)}
                              disabled={repeatingWorkoutId === workout.id}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                                fontSize: "11px",
                                fontWeight: 700,
                                background: "#ffffff",
                                color: "#2563eb",
                                border: "1px solid #bfdbfe",
                                padding: "3px 7px",
                                borderRadius: "5px",
                                cursor: "pointer",
                              }}
                              title="Repeat workout"
                            >
                              <RotateCcw size={11} className={repeatingWorkoutId === workout.id ? "spin" : ""} />
                              <span>{repeatingWorkoutId === workout.id ? "Repeating..." : "Repeat"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => copyWorkoutToClipboard(workout)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                                fontSize: "11px",
                                fontWeight: 600,
                                background: copiedId === workout.id ? "#dcfce7" : "#ffffff",
                                color: copiedId === workout.id ? "#16a34a" : "#475569",
                                border: "1px solid",
                                borderColor: copiedId === workout.id ? "#bbf7d0" : "#cbd5e1",
                                padding: "3px 7px",
                                borderRadius: "5px",
                                cursor: "pointer",
                              }}
                            >
                              {copiedId === workout.id ? <Check size={11} /> : <Copy size={11} />}
                              <span>{copiedId === workout.id ? "Copied!" : "Copy"}</span>
                            </button>
                          </div>

                          {!workout.deletedAt && (
                            <button
                              type="button"
                              onClick={() => handleDeleteWorkout(workout.id)}
                              className="btn-ghost-danger"
                              title="Delete workout from history"
                              style={{ padding: "3px 6px", borderRadius: "5px", marginLeft: "auto" }}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Expanded Workout Content */
                      <>
                        {/* Actions Toolbar - Never overflows */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", background: "#f8fafc", padding: "6px 10px", borderRadius: "8px", marginBottom: "10px", border: "1px solid #f1f5f9", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                            {!workout.deletedAt && (
                              <button
                                type="button"
                                onClick={() => setEditingWorkout(workout)}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  background: "#ffffff",
                                  color: "#0f172a",
                                  border: "1px solid #cbd5e1",
                                  padding: "4px 8px",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  transition: "all 0.15s ease",
                                }}
                                title="Edit exercises, weights, sets, or date for this workout"
                              >
                                <Edit3 size={12} style={{ color: "#2563eb" }} />
                                <span>Edit</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRepeatWorkout(workout)}
                              disabled={repeatingWorkoutId === workout.id}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "11px",
                                fontWeight: 700,
                                background: "#ffffff",
                                color: "#2563eb",
                                border: "1px solid #bfdbfe",
                                padding: "4px 8px",
                                borderRadius: "6px",
                                cursor: "pointer",
                              }}
                              title="Re-assign this workout to your assigned list"
                            >
                              <RotateCcw size={12} className={repeatingWorkoutId === workout.id ? "spin" : ""} />
                              <span>{repeatingWorkoutId === workout.id ? "Repeating..." : "Repeat"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => copyWorkoutToClipboard(workout)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "11px",
                                fontWeight: 600,
                                background: copiedId === workout.id ? "#dcfce7" : "#ffffff",
                                color: copiedId === workout.id ? "#16a34a" : "#475569",
                                border: "1px solid",
                                borderColor: copiedId === workout.id ? "#bbf7d0" : "#cbd5e1",
                                padding: "4px 8px",
                                borderRadius: "6px",
                                cursor: "pointer",
                              }}
                              title="Copy session details to clipboard"
                            >
                              {copiedId === workout.id ? <Check size={12} /> : <Copy size={12} />}
                              <span>{copiedId === workout.id ? "Copied!" : "Copy"}</span>
                            </button>
                          </div>

                          {!workout.deletedAt && (
                            <button
                              type="button"
                              onClick={() => handleDeleteWorkout(workout.id)}
                              className="btn-ghost-danger"
                              title="Delete workout from history"
                              style={{ padding: "4px 8px", borderRadius: "6px" }}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>

                        {workout.deletedAt && (
                          <div
                            style={{
                              background: "#fef2f2",
                              border: "1px solid #fecaca",
                              borderRadius: "8px",
                              padding: "8px 12px",
                              marginBottom: "10px",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              color: "#991b1b",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            <Trash2 size={13} style={{ color: "#dc2626", flexShrink: 0 }} />
                            <span>
                              Workout deleted by <b>{workout.deletedByName || "User"}</b> on{" "}
                              {new Date(workout.deletedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                            </span>
                          </div>
                        )}

                        {workout.notes && (
                          <div style={{ fontSize: "12px", color: "#64748b", fontStyle: "italic", marginBottom: "8px" }}>
                            &ldquo;{workout.notes}&rdquo;
                          </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          {(workout.exercises || []).map((ex: any) => {
                            const isBW = ex.isBodyweight || ex.category === "BODYWEIGHT" || isDefaultBodyweight(ex.name);
                            const mg = getMuscleGroup(ex.name);
                            const isHighlighted = selectedExercise === ex.name;
                            const isExCollapsed = collapsedExerciseIds.has(`${workout.id}-${ex.id}`);

                            const topWeight = Math.max(...(ex.sets || []).map((s: any) => parseFloat(s.weight) || 0), 0);
                            const topReps = Math.max(...(ex.sets || []).map((s: any) => parseInt(s.reps, 10) || 0), 0);

                            return (
                              <div
                                key={ex.id}
                                style={{
                                  background: isHighlighted ? "#eff6ff" : "#fafafa",
                                  borderRadius: "8px",
                                  padding: isExCollapsed ? "6px 10px" : "8px 10px",
                                  border: "1px solid",
                                  borderColor: isHighlighted ? "#bfdbfe" : "#f1f5f9",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginBottom: isExCollapsed ? "0" : "4px",
                                    cursor: "pointer",
                                    userSelect: "none",
                                  }}
                                  onClick={() => toggleExerciseCollapse(workout.id, ex.id)}
                                  title={isExCollapsed ? "Click to expand exercise" : "Click to collapse exercise"}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                    <span style={{ fontWeight: 700, fontSize: "12px", color: isHighlighted ? "#1e40af" : "#0f172a" }}>
                                      {ex.name}
                                    </span>
                                    <span style={{ fontSize: "10px", color: "#64748b" }}>({mg})</span>
                                    {isBW && (
                                      <span
                                        style={{
                                          fontSize: "9px",
                                          fontWeight: 700,
                                          background: "#f0fdf4",
                                          color: "#166534",
                                          border: "1px solid #bbf7d0",
                                          padding: "1px 5px",
                                          borderRadius: "4px",
                                        }}
                                      >
                                        Bodyweight
                                      </span>
                                    )}
                                    {isExCollapsed && (
                                      <span style={{ fontSize: "11px", color: "#64748b", marginLeft: "4px" }}>
                                        · {(ex.sets || []).length} sets
                                        {topWeight > 0 ? ` · Top: ${topWeight} lbs${topReps > 0 ? ` × ${topReps}` : ""}` : ""}
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                    {!isExCollapsed && (
                                      <span style={{ fontSize: "11px", color: "#64748b" }}>
                                        {(ex.sets || []).length} sets
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleExerciseCollapse(workout.id, ex.id);
                                      }}
                                      aria-label={isExCollapsed ? "Expand exercise" : "Collapse exercise"}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "20px",
                                        height: "20px",
                                        borderRadius: "4px",
                                        border: "1px solid #e2e8f0",
                                        background: "#ffffff",
                                        color: "#475569",
                                        cursor: "pointer",
                                      }}
                                    >
                                      {isExCollapsed ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
                                    </button>
                                  </div>
                                </div>

                                {!isExCollapsed && (
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "4px" }}>
                                    {(ex.sets || []).map((st: any) => (
                                      <span
                                        key={st.id}
                                        style={{
                                          background: "#ffffff",
                                          border: "1px solid #e2e8f0",
                                          padding: "2px 6px",
                                          borderRadius: "4px",
                                          fontSize: "11px",
                                          color: "#334155",
                                        }}
                                      >
                                        Set {st.order + 1}:{" "}
                                        {ex.category === "STRETCHING" || ex.name.toLowerCase().includes("stretch") || ex.name.toLowerCase().includes("warm") || ex.name.toLowerCase().includes("pose") || ex.name.toLowerCase().includes("roll") ? (
                                          <><b>{st.reps}s</b> hold</>
                                        ) : isBW ? (
                                          st.weight > 0 ? (
                                            <><b>BW + {st.weight} lbs</b> × <b>{st.reps}</b></>
                                          ) : (
                                            <><b>BW</b> × <b>{st.reps}</b></>
                                          )
                                        ) : (
                                          <><b>{st.weight}</b> lbs × <b>{st.reps}</b></>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Analytics & PRs */}
        {tab === "analytics" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <AnalyticsView analytics={fullAnalytics} />
          </div>
        )}

        {/* TAB 4: Mobility & Recovery */}
        {tab === "mobility" && (
          <MobilityTab
            clientId={workouts[0]?.clientId || (session?.user as any)?.id || ""}
            clientName={userName}
            isTrainer={false}
            onLogCompletedRoutine={(newWorkout) => {
              setWorkouts((prev) => [newWorkout, ...prev]);
            }}
            recentWorkoutExercises={
              completed.length > 0
                ? completed[0].exercises?.map((ex: any) => ({ name: ex.name, category: ex.category }))
                : undefined
            }
          />
        )}
      </main>

      {/* Photo Change Modal */}
      {showPhotoModal && (
        <div className="client-modal-backdrop" onClick={() => setShowPhotoModal(false)}>
          <div className="client-modal-card" style={{ maxWidth: "420px" }} onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h2 className="client-modal-title">Update Profile Photo</h2>
              <button className="client-modal-close" onClick={() => setShowPhotoModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: "16px 0", display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ textAlign: "center" }}>
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt="Preview"
                    style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", margin: "0 auto 8px auto", border: "2px solid #2563eb" }}
                  />
                ) : (
                  <div
                    style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#eff6ff", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px auto", fontSize: "32px" }}
                  >
                    👤
                  </div>
                )}
              </div>

              <div>
                <label className="btn-secondary" style={{ width: "100%", justifyContent: "center", cursor: "pointer", padding: "10px" }}>
                  <Camera size={16} />
                  <span>Upload from Device</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
                </label>
              </div>

              <div>
                <span style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
                  Or pick a preset avatar:
                </span>
                <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                  {CLIENT_PRESETS.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Preset ${idx + 1}`}
                      onClick={() => handleUpdatePhoto(url)}
                      style={{ width: "36px", height: "36px", borderRadius: "50%", cursor: "pointer", border: currentImage === url ? "2px solid #2563eb" : "1px solid #cbd5e1" }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="client-modal-footer">
              <button type="button" onClick={() => setShowPhotoModal(false)} className="btn-secondary" style={{ width: "100%" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barbell Plate Math Calculator Modal */}
      {showPlateModal && (
        <PlateCalculatorModal
          initialWeight={135}
          onClose={() => setShowPlateModal(false)}
        />
      )}

      {/* Release Notes Modal */}
      <ReleaseNotesModal
        isOpen={showReleaseModal}
        onClose={() => setShowReleaseModal(false)}
      />

      {/* Graphical Athlete Dashboard Tour Modal */}
      <DashboardTourModal
        role="CLIENT"
        isOpen={showTourModal}
        onClose={() => setShowTourModal(false)}
      />

      {/* Athlete AI Performance Assistant Drawer */}
      <AIChatDrawer
        role="CLIENT"
        isOpen={showAIChatModal}
        onClose={() => setShowAIChatModal(false)}
      />

      {/* Edit Assigned Workout Modal */}
      <EditAssignedWorkoutModal
        isOpen={!!editingWorkout}
        workout={editingWorkout}
        onClose={() => setEditingWorkout(null)}
        onSaved={(updated) => {
          setWorkouts((prev) => {
            const idx = prev.findIndex((w) => w.id === updated.id);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = updated;
              return next;
            }
            return [updated, ...prev];
          });
          if (updated.status === "COMPLETED") {
            setTab("history");
          }
        }}
      />

      {/* Repeat Workout with Progressive Overload Modal */}
      <RepeatWorkoutModal
        isOpen={!!repeatingWorkoutForModal}
        workout={repeatingWorkoutForModal}
        athleteName={userName}
        onClose={() => setRepeatingWorkoutForModal(null)}
        onConfirmRepeat={handleConfirmRepeatAction}
      />

      {/* SMS / Text Message Workout Importer Modal */}
      <TextImportModal
        isOpen={showTextImportModal}
        onClose={() => setShowTextImportModal(false)}
        role="CLIENT"
        onImportComplete={fetchWorkouts}
      />

      {/* 3D Medical Anatomy & Form Guide Modal */}
      <AnatomyGuideModal
        isOpen={!!selectedAnatomyExercise}
        onClose={() => {
          setSelectedAnatomyExercise(null);
          setAnatomyChartData(null);
        }}
        exerciseName={selectedAnatomyExercise || ""}
        chartData={anatomyChartData}
        loading={loadingAnatomy}
      />

      {/* Mobile Slide-Out Navigation Drawer */}
      <MobileNavDrawer
        role="CLIENT"
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        userName={userName}
        userImage={currentImage || userImage || session?.user?.image}
        isAdmin={isAdmin}
        onOpenTour={() => setShowTourModal(true)}
        onOpenReleaseNotes={() => setShowReleaseModal(true)}
        onOpenTextImport={() => setShowTextImportModal(true)}
        onNavigateTab={(t) => setTab(t === "log" ? "assigned" : t)}
      />

      {/* Mobile Bottom Navigation Bar (Thumb Optimized) */}
      <MobileBottomNav
        currentTab={tab === "assigned" ? "log" : tab}
        onSelectTab={(t) => setTab(t === "log" ? "assigned" : t)}
        role="CLIENT"
        hasActiveWorkout={!!inProgressWorkout}
      />

      {/* Remove All Assigned Workouts Warning Modal */}
      <RemoveAssignedWorkoutsModal
        isOpen={showRemoveAllModal}
        onClose={() => setShowRemoveAllModal(false)}
        clientId={planned[0]?.clientId || (workouts[0] as any)?.clientId || ""}
        clientName={userName || "You"}
        assignedCount={planned.length}
        onSuccess={() => {
          fetchWorkouts();
        }}
      />
    </div>
  );
}
