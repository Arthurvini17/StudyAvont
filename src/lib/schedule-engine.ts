import {
  addDays,
  differenceInDays,
  format,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";

export interface WeeklyHours {
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
  sun: number;
}

export interface SubjectWeight {
  id: string;
  name: string;
  weight: number;
}

export interface GeneratedSession {
  subjectId: string;
  scheduledDate: Date;
  durationMinutes: number;
  isRevision: boolean;
}

export interface GenerateScheduleInput {
  targetDate: Date;
  weeklyHours: WeeklyHours;
  subjects: SubjectWeight[];
}

export interface GenerateScheduleResult {
  sessions: GeneratedSession[];
  totalHours: number;
  studyDays: number;
  warnings: string[];
}

const DAY_MAP: Record<number, keyof WeeklyHours> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
};

const REVISION_RATIO = 0.2; // 20% for revision
const MIN_SESSION_MINUTES = 30;
const MAX_SESSION_MINUTES = 120;

/**
 * Generates a personalized study schedule based on:
 * - Target exam date
 * - Weekly available hours per day
 * - Subject weights
 *
 * Algorithm:
 * 1. Calculate study days until exam
 * 2. Sum total available hours
 * 3. Reserve 20% for revision sessions
 * 4. Distribute 80% across subjects weighted by importance
 * 5. Generate daily sessions respecting min/max duration
 * 6. Generate revision sessions in the last portion of the schedule
 */
export function generateSchedule(
  input: GenerateScheduleInput
): GenerateScheduleResult {
  const { targetDate, weeklyHours, subjects } = input;
  const warnings: string[] = [];
  const today = startOfDay(new Date());
  const target = startOfDay(targetDate);

  // Validation: date must be in the future
  if (isBefore(target, today) || differenceInDays(target, today) < 1) {
    throw new Error("A data da prova deve ser no futuro");
  }

  if (subjects.length === 0) {
    throw new Error("Selecione pelo menos uma matéria");
  }

  // 1. Build list of available study days with their hours
  const studyDays: { date: Date; availableMinutes: number }[] = [];
  let currentDate = addDays(today, 1); // Start from tomorrow

  while (isBefore(currentDate, target)) {
    const dayOfWeek = currentDate.getDay();
    const dayKey = DAY_MAP[dayOfWeek];
    const hoursAvailable = weeklyHours[dayKey] || 0;

    if (hoursAvailable > 0) {
      studyDays.push({
        date: new Date(currentDate),
        availableMinutes: Math.round(hoursAvailable * 60),
      });
    }

    currentDate = addDays(currentDate, 1);
  }

  if (studyDays.length === 0) {
    throw new Error(
      "Nenhum dia disponível para estudo. Defina pelo menos um dia com horas > 0"
    );
  }

  // 2. Total available minutes
  const totalMinutes = studyDays.reduce(
    (sum, d) => sum + d.availableMinutes,
    0
  );
  const totalHours = totalMinutes / 60;

  // 3. Split: study vs revision
  const studyMinutes = Math.round(totalMinutes * (1 - REVISION_RATIO));
  const revisionMinutes = totalMinutes - studyMinutes;

  // 4. Calculate total weight
  const totalWeight = subjects.reduce((sum, s) => sum + s.weight, 0);

  if (totalWeight === 0) {
    throw new Error("Os pesos das matérias devem ser maiores que 0");
  }

  // 5. Allocate minutes per subject
  const subjectAllocations = subjects.map((subject) => ({
    ...subject,
    allocatedMinutes: Math.round(
      (subject.weight / totalWeight) * studyMinutes
    ),
    usedMinutes: 0,
  }));

  // Warn if any subject would have too few minutes
  for (const alloc of subjectAllocations) {
    if (alloc.allocatedMinutes < MIN_SESSION_MINUTES) {
      warnings.push(
        `"${alloc.name}" tem tempo insuficiente (${alloc.allocatedMinutes}min). Considere aumentar as horas ou reduzir matérias.`
      );
    }
  }

  // 6. Generate study sessions
  const sessions: GeneratedSession[] = [];

  // Split study days: first 80% for study, last 20% for revision
  const studyDayCount = Math.ceil(studyDays.length * (1 - REVISION_RATIO));
  const regularDays = studyDays.slice(0, studyDayCount);
  const revisionDays = studyDays.slice(studyDayCount);

  // Distribute subjects across regular study days using round-robin
  let subjectIndex = 0;

  for (const day of regularDays) {
    let remainingMinutes = day.availableMinutes;

    while (remainingMinutes >= MIN_SESSION_MINUTES) {
      // Find next subject that still needs study time
      let attempts = 0;
      while (
        attempts < subjectAllocations.length &&
        subjectAllocations[subjectIndex].usedMinutes >=
          subjectAllocations[subjectIndex].allocatedMinutes
      ) {
        subjectIndex = (subjectIndex + 1) % subjectAllocations.length;
        attempts++;
      }

      if (attempts >= subjectAllocations.length) break; // All subjects fully allocated

      const subject = subjectAllocations[subjectIndex];
      const remainingForSubject =
        subject.allocatedMinutes - subject.usedMinutes;

      // Determine session duration
      let sessionDuration = Math.min(
        remainingMinutes,
        remainingForSubject,
        MAX_SESSION_MINUTES
      );

      if (sessionDuration < MIN_SESSION_MINUTES) {
        subjectIndex = (subjectIndex + 1) % subjectAllocations.length;
        break;
      }

      sessions.push({
        subjectId: subject.id,
        scheduledDate: day.date,
        durationMinutes: sessionDuration,
        isRevision: false,
      });

      subject.usedMinutes += sessionDuration;
      remainingMinutes -= sessionDuration;
      subjectIndex = (subjectIndex + 1) % subjectAllocations.length;
    }
  }

  // 7. Generate revision sessions — cover all subjects in revision days
  subjectIndex = 0;
  for (const day of revisionDays) {
    let remainingMinutes = day.availableMinutes;

    while (remainingMinutes >= MIN_SESSION_MINUTES) {
      const subject = subjectAllocations[subjectIndex % subjectAllocations.length];

      const sessionDuration = Math.min(
        remainingMinutes,
        MAX_SESSION_MINUTES,
        Math.max(MIN_SESSION_MINUTES, Math.round(remainingMinutes / 2))
      );

      if (sessionDuration < MIN_SESSION_MINUTES) break;

      sessions.push({
        subjectId: subject.id,
        scheduledDate: day.date,
        durationMinutes: sessionDuration,
        isRevision: true,
      });

      remainingMinutes -= sessionDuration;
      subjectIndex++;
    }
  }

  // Check if schedule is feasible
  if (sessions.length === 0) {
    warnings.push(
      "Não foi possível gerar sessões suficientes. Considere adicionar mais dias ou horas."
    );
  }

  const daysUsed = differenceInDays(target, today);

  if (totalHours < subjects.length * 2) {
    warnings.push(
      "O tempo disponível é muito curto para cobrir todas as matérias adequadamente."
    );
  }

  return {
    sessions,
    totalHours,
    studyDays: daysUsed,
    warnings,
  };
}

/**
 * Recalculates a schedule preserving completed sessions and
 * redistributing remaining time among pending subjects.
 */
export function recalculateSchedule(
  input: GenerateScheduleInput,
  completedSubjectMinutes: Record<string, number>
): GenerateScheduleResult {
  // Adjust allocated time based on what's already been completed
  const adjustedSubjects = input.subjects.map((subject) => {
    const completed = completedSubjectMinutes[subject.id] || 0;
    // Reduce effective weight proportionally to completion
    const totalExpected =
      (subject.weight /
        input.subjects.reduce((sum, s) => sum + s.weight, 0)) *
      100;
    const completionRatio = Math.min(completed / (totalExpected * 60), 1);
    const adjustedWeight = Math.max(
      1,
      Math.round(subject.weight * (1 - completionRatio * 0.5))
    );

    return { ...subject, weight: adjustedWeight };
  });

  return generateSchedule({
    ...input,
    subjects: adjustedSubjects,
  });
}
