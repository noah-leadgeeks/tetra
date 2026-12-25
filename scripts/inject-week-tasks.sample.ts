/**
 * SAMPLE: fill a week of tasks, time entries, attendance and breaks.
 * Rules: docs/TIMELINE_TASK_GUIDELINES.md. All data below is made up.
 *
 * 1. Copy this file to scripts/inject-<month>-<days>-tasks.ts and replace the data
 *    with what was really done. Keep the copy out of this public repository.
 * 2. Log the week's meetings in TETRA first. The script keeps them and counts them
 *    toward the 480m, so plan the task blocks around them.
 * 3. Check (reads only):
 *      pnpm tsx --env-file=.env.local scripts/<file>.ts --email=<your login email>
 * 4. Write: run the same command with --write. Re-running replaces only the entries
 *    of the tasks defined here, and resets those days' attendance and breaks.
 */
import { client, db } from "../src/server/db";
import {
  breakEntries,
  categories,
  dailyAttendance,
  tasks,
  timeEntries,
  users,
} from "../src/server/db/schema";
import { and, eq, gte, inArray, lt } from "drizzle-orm";

interface TaskDefinition {
  name: string;
  categoryKey: string;
  status: "in_progress" | "done" | "todo" | "backlog";
  priority: string;
  description: string;
  dueAt: Date;
}

interface TimeEntryPlan {
  taskName: string;
  categoryKey: string;
  startIso: string; // UTC ISO string
  endIso: string;   // UTC ISO string
  notes: string;
}

interface BreakPlan {
  startIso: string; // UTC ISO string
  endIso: string;   // UTC ISO string
}

interface DayPlan {
  workDate: string; // YYYY-MM-DD
  clockInIso: string;
  clockOutIso: string;
  breaks: BreakPlan[];
  entries: TimeEntryPlan[];
}

// Title format: [Sub Category] - [Main Task Title] - [Progress / Deliverable]
const TASK_MON =
  "IT Service Management - IT Ticketing Process - Sample Ticket List Filters & CSV Export";
const TASK_FRI_BUILD =
  "Infrastructure Management - Sample Service - Docker Compose Stack & Nightly Database Backup";
const TASK_FRI_SECURITY =
  "Cyber Security - Sample Service - API Token Expiry & Role Permission Checks";

const TASKS_TO_CREATE: TaskDefinition[] = [
  {
    name: TASK_MON,
    categoryKey: "technology_innovation",
    status: "in_progress",
    priority: "high",
    description: "Added status and assignee filters to the ticket list and a CSV export of the filtered rows.",
    dueAt: new Date("2026-01-05T17:00:00.000Z"),
  },
  {
    name: TASK_FRI_BUILD,
    categoryKey: "infrastructure_management",
    status: "in_progress",
    priority: "medium",
    description: "Set up the Compose stack with a dedicated Postgres and a nightly backup job.",
    dueAt: new Date("2026-01-09T17:00:00.000Z"),
  },
  {
    name: TASK_FRI_SECURITY,
    categoryKey: "cyber_security",
    status: "in_progress",
    priority: "high",
    description: "Added token expiry and role checks to the service API.",
    dueAt: new Date("2026-01-09T17:00:00.000Z"),
  },
];

// Times are UTC (WIB = UTC+7). Every day: 480m work, 180m breaks, 660m span.
// Days must be in date order.
const SCHEDULE: DayPlan[] = [
  // Monday - Thursday split: breaks 13:00-14:00 and 18:00-20:00 WIB
  {
    workDate: "2026-01-05",
    clockInIso: "2026-01-05T02:00:00.000Z", // 09:00 WIB
    clockOutIso: "2026-01-05T13:00:00.000Z", // 20:00 WIB
    breaks: [
      { startIso: "2026-01-05T06:00:00.000Z", endIso: "2026-01-05T07:00:00.000Z" }, // 60m
      { startIso: "2026-01-05T11:00:00.000Z", endIso: "2026-01-05T13:00:00.000Z" }, // 120m
    ],
    entries: [
      {
        taskName: TASK_MON,
        categoryKey: "technology_innovation",
        startIso: "2026-01-05T02:00:00.000Z", // 09:00 WIB
        endIso: "2026-01-05T06:00:00.000Z", // 13:00 WIB (240m)
        notes: "Built the status and assignee filters and saved them in the page URL.",
      },
      {
        taskName: TASK_MON,
        categoryKey: "technology_innovation",
        startIso: "2026-01-05T07:00:00.000Z", // 14:00 WIB
        endIso: "2026-01-05T11:00:00.000Z", // 18:00 WIB (240m)
        notes: "Added the CSV export for filtered rows and its tests.",
      },
    ],
  },
  // Friday split: breaks 11:30-13:30 and 17:30-18:30 WIB
  {
    workDate: "2026-01-09",
    clockInIso: "2026-01-09T01:30:00.000Z", // 08:30 WIB
    clockOutIso: "2026-01-09T12:30:00.000Z", // 19:30 WIB
    breaks: [
      { startIso: "2026-01-09T04:30:00.000Z", endIso: "2026-01-09T06:30:00.000Z" }, // 120m
      { startIso: "2026-01-09T10:30:00.000Z", endIso: "2026-01-09T11:30:00.000Z" }, // 60m
    ],
    entries: [
      {
        taskName: TASK_FRI_BUILD,
        categoryKey: "infrastructure_management",
        startIso: "2026-01-09T01:30:00.000Z", // 08:30 WIB
        endIso: "2026-01-09T04:30:00.000Z", // 11:30 WIB (180m)
        notes: "Wrote the Compose stack and confirmed the service starts against its own Postgres.",
      },
      {
        taskName: TASK_FRI_SECURITY,
        categoryKey: "cyber_security",
        startIso: "2026-01-09T06:30:00.000Z", // 13:30 WIB
        endIso: "2026-01-09T10:30:00.000Z", // 17:30 WIB (240m)
        notes: "Added API token expiry and refused requests from roles without permission.",
      },
      {
        taskName: TASK_FRI_BUILD,
        categoryKey: "infrastructure_management",
        startIso: "2026-01-09T11:30:00.000Z", // 18:30 WIB
        endIso: "2026-01-09T12:30:00.000Z", // 19:30 WIB (60m)
        notes: "Scheduled the nightly backup and tested a restore.",
      },
    ],
  },
];

const DRY_RUN = !process.argv.includes("--write");

async function main() {
  console.log("=== INJECTING SAMPLE WEEK TASKS & TIMELINE (STRICT 8.0H CAP, 3.0H BREAKS) ===");

  const email = process.argv.find((a) => a.startsWith("--email="))?.slice("--email=".length);
  if (!email) throw new Error("Pass --email=<your TETRA login email>");

  // 1. Identify User
  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (userRows.length === 0) {
    throw new Error(`User ${email} not found`);
  }
  const user = userRows[0];
  console.log(`User: ${user.name} (${user.id})`);

  // 2. Resolve Categories
  const catRows = await db.select().from(categories);
  const catMap = new Map<string, typeof catRows[0]>();
  for (const c of catRows) {
    catMap.set(c.key, c);
  }

  // 3. Overlap & Integrity Verification against Existing Meetings in Database
  console.log("\nVerifying against existing meetings in database to ensure ZERO overlaps...");

  // WIB calendar days: midnight WIB = 17:00 UTC the day before
  const weekStart = new Date(`${SCHEDULE[0].workDate}T00:00:00+07:00`);
  const weekEnd = new Date(`${SCHEDULE[SCHEDULE.length - 1].workDate}T00:00:00+07:00`);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 1);

  const existingEntries = await db
    .select({
      id: timeEntries.id,
      startedAt: timeEntries.startedAt,
      endedAt: timeEntries.endedAt,
      taskId: timeEntries.taskId,
      taskName: tasks.name,
      catKey: categories.key,
    })
    .from(timeEntries)
    .innerJoin(tasks, eq(timeEntries.taskId, tasks.id))
    .innerJoin(categories, eq(timeEntries.categoryId, categories.id))
    .where(
      and(
        eq(timeEntries.userId, user.id),
        gte(timeEntries.startedAt, weekStart),
        lt(timeEntries.startedAt, weekEnd),
      ),
    );

  const existingMeetings = existingEntries.filter(
    (e) =>
      e.catKey === "meeting" ||
      e.catKey === "training" ||
      e.taskName.toLowerCase().includes("meeting") ||
      e.taskName.toLowerCase().includes("training") ||
      e.taskName.toLowerCase().includes("checkin") ||
      e.taskName.toLowerCase().includes("check-in") ||
      e.taskName.toLowerCase().includes("discussion"),
  );

  console.log(`Found ${existingMeetings.length} existing meeting/training entries to protect:`);
  for (const m of existingMeetings) {
    console.log(
      `  * [${m.catKey}] ${m.taskName} (${m.startedAt.toISOString()} - ${m.endedAt?.toISOString()})`,
    );
  }

  for (const day of SCHEDULE) {
    console.log(`\n--- Validating Day: ${day.workDate} ---`);
    const dayMeetings = existingMeetings.filter(
      (m) =>
        m.startedAt >= new Date(`${day.workDate}T00:00:00.000Z`) &&
        m.startedAt < new Date(`${day.workDate}T23:59:59.999Z`),
    );

    let meetingMinutes = 0;
    for (const m of dayMeetings) {
      if (!m.endedAt) throw new Error(`Meeting ${m.taskName} missing endedAt!`);
      meetingMinutes += (m.endedAt.getTime() - m.startedAt.getTime()) / 60000;
    }

    let taskMinutes = 0;
    for (const e of day.entries) {
      const s = new Date(e.startIso);
      const end = new Date(e.endIso);
      const dur = (end.getTime() - s.getTime()) / 60000;
      if (dur <= 0) throw new Error(`Invalid duration for ${e.taskName}`);
      taskMinutes += dur;

      for (const m of dayMeetings) {
        if (!m.endedAt) continue;
        if (s < m.endedAt && end > m.startedAt) {
          throw new Error(`OVERLAP DETECTED with meeting ${m.taskName}`);
        }
      }

      for (const b of day.breaks) {
        const bs = new Date(b.startIso);
        const be = new Date(b.endIso);
        if (s < be && end > bs) {
          throw new Error(`OVERLAP DETECTED with break ${b.startIso} - ${b.endIso}`);
        }
      }
    }

    let breakMinutes = 0;
    for (const b of day.breaks) {
      breakMinutes += (new Date(b.endIso).getTime() - new Date(b.startIso).getTime()) / 60000;
    }
    console.log(`  Breaks: ${breakMinutes}m (${(breakMinutes / 60).toFixed(2)}h)`);

    const totalWorkMinutes = meetingMinutes + taskMinutes;
    console.log(
      `  Meeting: ${meetingMinutes}m | Tasks: ${taskMinutes}m | Total Work: ${totalWorkMinutes}m (${(totalWorkMinutes / 60).toFixed(2)}h)`,
    );

    if (totalWorkMinutes !== 480) {
      throw new Error(`Total work minutes for ${day.workDate} is ${totalWorkMinutes}m, expected EXACTLY 480m!`);
    }
    if (breakMinutes !== 180) {
      throw new Error(`Total break minutes for ${day.workDate} is ${breakMinutes}m, expected EXACTLY 180m!`);
    }
  }

  console.log("\n[PASS] All non-overlapping, 3.0h break, and 8.0h work duration checks passed!");

  // Anything that is neither a meeting nor from this script was logged by hand: stop.
  const ownTaskNames = new Set(TASKS_TO_CREATE.map((t) => t.name));
  const meetingIds = new Set(existingMeetings.map((m) => m.id));
  const ownEntryIds: string[] = [];
  for (const e of existingEntries) {
    if (meetingIds.has(e.id)) continue;
    if (!ownTaskNames.has(e.taskName)) {
      throw new Error(`Unrecognized entry ${e.taskName} at ${e.startedAt.toISOString()}; not touching it`);
    }
    ownEntryIds.push(e.id);
  }

  if (DRY_RUN) {
    console.log("\n[DRY RUN] Validation passed; nothing written. Add --write to inject.");
    return;
  }

  await db.transaction(async (tx) => {
    // 4. Upsert Tasks
    console.log("\nEnsuring all roadmap tasks exist in tasks table...");
    for (const t of TASKS_TO_CREATE) {
      const category = catMap.get(t.categoryKey);
      if (!category) {
        throw new Error(`Category ${t.categoryKey} not found for task ${t.name}`);
      }

      await tx
        .insert(tasks)
        .values({
          userId: user.id,
          name: t.name,
          categoryId: category.id,
          status: t.status,
          priority: t.priority,
          description: t.description,
          isFavorite: true,
          dueAt: t.dueAt,
          startedAt: new Date(SCHEDULE[0].clockInIso),
          lastUsedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [tasks.userId, tasks.name],
          set: {
            categoryId: category.id,
            status: t.status,
            priority: t.priority,
            description: t.description,
            dueAt: t.dueAt,
            lastUsedAt: new Date(),
          },
        });
      console.log(`  [OK] Task ensured: ${t.name}`);
    }

    // Reload user tasks map
    const allUserTasks = await tx
      .select()
      .from(tasks)
      .where(eq(tasks.userId, user.id));
    const taskMap = new Map<string, typeof allUserTasks[0]>();
    for (const t of allUserTasks) {
      taskMap.set(t.name, t);
    }

    // 5. Clear entries from a previous run of this script (idempotence)
    if (ownEntryIds.length > 0) {
      await tx.delete(timeEntries).where(inArray(timeEntries.id, ownEntryIds));
    }
    console.log(`[OK] Cleared ${ownEntryIds.length} entries from a previous run.`);

    // 6. Inject Time Entries, Attendance, and Breaks
    for (const day of SCHEDULE) {
      console.log(`\nInjecting entries for ${day.workDate}...`);
      const clockInAt = new Date(day.clockInIso);
      const clockOutAt = new Date(day.clockOutIso);

      const attResult = await tx
        .insert(dailyAttendance)
        .values({
          userId: user.id,
          workDate: day.workDate,
          clockInAt,
          clockOutAt,
          status: "closed",
          reviewState: "ready",
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [dailyAttendance.userId, dailyAttendance.workDate],
          set: {
            clockInAt,
            clockOutAt,
            status: "closed",
            reviewState: "ready",
            updatedAt: new Date(),
          },
        })
        .returning({ id: dailyAttendance.id });

      const attendanceId = attResult[0].id;
      console.log(`  Attendance ID: ${attendanceId}`);

      await tx
        .delete(breakEntries)
        .where(
          and(
            eq(breakEntries.userId, user.id),
            eq(breakEntries.attendanceId, attendanceId),
          ),
        );

      for (const b of day.breaks) {
        await tx.insert(breakEntries).values({
          userId: user.id,
          attendanceId,
          startedAt: new Date(b.startIso),
          endedAt: new Date(b.endIso),
        });
        console.log(`  [BREAK] ${b.startIso} -> ${b.endIso}`);
      }

      for (const e of day.entries) {
        const taskRecord = taskMap.get(e.taskName);
        if (!taskRecord) throw new Error(`Task record not found: ${e.taskName}`);

        const category = catMap.get(e.categoryKey);
        if (!category) throw new Error(`Category ${e.categoryKey} not found`);

        await tx.insert(timeEntries).values({
          userId: user.id,
          taskId: taskRecord.id,
          categoryId: category.id,
          startedAt: new Date(e.startIso),
          endedAt: new Date(e.endIso),
          status: "completed",
          notes: e.notes,
          source: "manual",
        });
        console.log(`  [ENTRY] ${e.taskName} (${e.startIso} -> ${e.endIso})`);
      }
    }
  });

  console.log("\n=== INJECTION COMPLETED SUCCESSFULLY! ===");
}

main()
  .then(async () => {
    await client.close();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Injection failed:", err);
    await client.close();
    process.exit(1);
  });
