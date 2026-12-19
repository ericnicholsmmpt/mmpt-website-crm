export const warmupSlug = "dynamic-warm-up-prior-to-throwing";
const endpoint = "https://dashboard.mmptperformance.com/api/public/warm-up-activation";

export type Exercise = {
  name: string;
  sets: number | null;
  reps: string | null;
  load?: string | null;
  rest?: string | null;
  video: string | null;
};

function text(value: unknown) {
  if (value == null) return null;
  if (typeof value !== "string" || value.length > 2000 || /https?:\/\/|www\.|youtu(?:be|\.be)/i.test(value)) {
    throw new Error("Invalid warm-up field");
  }
  return value.trim() || null;
}

function parseExercise(item: unknown): Exercise {
  if (!item || typeof item !== "object") throw new Error("Invalid exercise");
  const data = item as Record<string, unknown>;
  const name = text(data.name);
  const sets = data.sets;
  if (!name || (sets !== null && (typeof sets !== "number" || !Number.isInteger(sets) || sets < 0 || sets > 20))) {
    throw new Error("Invalid exercise prescription");
  }
  const video = typeof data.video === "string" && data.video.length <= 512 &&
    /^(?:exercise-library\/[a-z0-9_-]+\/)?[a-z0-9_-]+\.(?:mp4|m4v)$/i.test(data.video)
    ? data.video : null;
  return {
    name, sets, video,
    reps: text(data.reps)?.replace(/(\d)-(\d)/g, "$1–$2").replace(/\be\/s\b/gi, "each side") ?? null,
    load: text(data.load),
    rest: text(data.rest),
  };
}

export function prescriptionFor(exercise: Exercise) {
  const { sets, reps, load, rest } = exercise;
  return [
    sets !== null && `Sets ${sets}`,
    reps && `Reps ${reps}`,
    load && `Load ${load}`,
    rest && `Rest ${rest}`,
  ].filter(Boolean).join(" • ");
}

// A valid empty list withdraws the routine. A failed read never re-publishes an old prescription.
export async function readWarmup(request: typeof fetch = fetch): Promise<Exercise[] | null> {
  try {
    const res = await request(endpoint, {
      cache: "no-store", redirect: "error", credentials: "omit", signal: AbortSignal.timeout(4000),
    });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return null;
    const { exercises } = await res.json();
    if (!Array.isArray(exercises) || exercises.length > 100) return null;
    return exercises.map(parseExercise);
  } catch {
    return null;
  }
}
