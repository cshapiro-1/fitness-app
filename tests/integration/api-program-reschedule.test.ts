import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as rescheduleProgram } from "@/app/api/programs/[id]/reschedule/route";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  authOptions: {},
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    trainingProgram: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    workoutSession: {
      findMany: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe("POST /api/programs/[id]/reschedule", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const sampleProgram = {
    id: "prog-collin",
    trainerId: "trainer-jose",
    clientId: "client-collin",
    name: "Collin – 3-Day Full Body Training Program",
    durationWeeks: 4,
    restDaysBetween: 1,
    progressionType: "CUSTOM",
    progressionRate: 2.5,
    deloadFrequency: 4,
    client: { id: "client-collin", name: "Collin Shapiro", email: "collin.shapiro1@gmail.com" },
    trainer: { id: "trainer-jose", name: "Jose Dildine" },
    workoutTemplates: [
      { id: "t1", name: "Day 1", order: 0, cadence: "MON", dayOfWeek: 1, restDaysAfter: 1, exercises: [] },
      { id: "t2", name: "Day 2", order: 1, cadence: "WED", dayOfWeek: 3, restDaysAfter: 1, exercises: [] },
      { id: "t3", name: "Day 3", order: 2, cadence: "FRI", dayOfWeek: 5, restDaysAfter: 2, exercises: [] },
    ],
  };

  it("allows assigned athlete (CLIENT) to shift remaining workouts forward from today", async () => {
    (getServerSession as any).mockResolvedValue({
      user: { id: "user-collin", role: "CLIENT", email: "collin.shapiro1@gmail.com" },
    });
    (prisma.trainingProgram.findUnique as any).mockResolvedValue(sampleProgram);
    (prisma.user.findUnique as any).mockResolvedValue({
      clientProfileId: "client-collin",
      email: "collin.shapiro1@gmail.com",
    });
    (prisma.workoutSession.findMany as any).mockResolvedValue([
      { id: "s1", programWeek: 2, programDay: 1 },
      { id: "s2", programWeek: 2, programDay: 2 },
      { id: "s3", programWeek: 2, programDay: 3 },
    ]);
    (prisma.workoutSession.update as any).mockResolvedValue({});
    (prisma.trainingProgram.update as any).mockResolvedValue({ id: "prog-collin", startDate: "2026-12-14" });

    const req = new NextRequest("http://localhost:3000/api/programs/prog-collin/reschedule", {
      method: "POST",
      body: JSON.stringify({ mode: "shift_remaining", startDate: "2026-12-14" }),
    });

    const res = await rescheduleProgram(req, { params: Promise.resolve({ id: "prog-collin" }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.scheduledCount).toBe(3);
    expect(prisma.workoutSession.update).toHaveBeenCalledTimes(3);
    // Never deletes sessions in shift_remaining mode
    expect(prisma.workoutSession.deleteMany).not.toHaveBeenCalled();
  });

  it("allows assigned athlete to restart cleanly from Week 1 without deleting COMPLETED workouts", async () => {
    (getServerSession as any).mockResolvedValue({
      user: { id: "user-collin", role: "CLIENT", email: "collin.shapiro1@gmail.com" },
    });
    (prisma.trainingProgram.findUnique as any).mockResolvedValue(sampleProgram);
    (prisma.user.findUnique as any).mockResolvedValue({
      clientProfileId: "client-collin",
      email: "collin.shapiro1@gmail.com",
    });
    (prisma.workoutSession.deleteMany as any).mockResolvedValue({ count: 6 });
    (prisma.workoutSession.create as any).mockResolvedValue({ id: "new-s" });
    (prisma.trainingProgram.update as any).mockResolvedValue({ id: "prog-collin", startDate: "2026-12-14" });

    const req = new NextRequest("http://localhost:3000/api/programs/prog-collin/reschedule", {
      method: "POST",
      body: JSON.stringify({ mode: "restart", startDate: "2026-12-14" }),
    });

    const res = await rescheduleProgram(req, { params: Promise.resolve({ id: "prog-collin" }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.scheduledCount).toBe(12);
    // Only PLANNED sessions deleted — COMPLETED logs stay intact!
    expect(prisma.workoutSession.deleteMany).toHaveBeenCalledWith({
      where: { programId: "prog-collin", status: "PLANNED" },
    });
    expect(prisma.workoutSession.create).toHaveBeenCalledTimes(12);
  });

  it("blocks unrelated users with 403 Forbidden", async () => {
    (getServerSession as any).mockResolvedValue({
      user: { id: "user-stranger", role: "CLIENT", email: "other@example.com" },
    });
    (prisma.trainingProgram.findUnique as any).mockResolvedValue(sampleProgram);
    (prisma.user.findUnique as any).mockResolvedValue({
      clientProfileId: "client-stranger",
      email: "other@example.com",
    });

    const req = new NextRequest("http://localhost:3000/api/programs/prog-collin/reschedule", {
      method: "POST",
      body: JSON.stringify({ mode: "restart", startDate: "2026-12-14" }),
    });

    const res = await rescheduleProgram(req, { params: Promise.resolve({ id: "prog-collin" }) });
    expect(res.status).toBe(403);
  });
});
