// Deterministic scan scoring derived from image bytes + user profile.
// Same image + same profile → same scores. Different images vary realistically.

function fnv1a(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h >>> 0;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

interface ProfileLike {
  age?: number | null;
  gender?: string | null;
  hair_concerns?: string[] | null;
}

export interface ScanScores {
  hair_density: number;
  scalp_health: number;
  follicle_activity: number;
}

export async function computeScanScores(
  file: File,
  profile: ProfileLike,
): Promise<ScanScores> {
  // Sample bytes from the image — first 64KB is enough for a stable hash
  const buf = new Uint8Array(await file.slice(0, 64 * 1024).arrayBuffer());
  const h = fnv1a(buf);

  // Three independent pseudo-random values from the same hash
  const r1 = (h & 0xff) / 255;
  const r2 = ((h >>> 8) & 0xff) / 255;
  const r3 = ((h >>> 16) & 0xff) / 255;

  // Profile modifiers
  const age = profile.age ?? 30;
  const ageDip = clamp((age - 25) * 0.4, 0, 18); // older = lower density baseline
  const concerns = profile.hair_concerns ?? [];
  const concernPenalty = Math.min(concerns.length * 3, 12);
  const stressBonus = concerns.includes("stress") ? -4 : 0;
  const dietBonus = concerns.includes("diet") ? -3 : 0;

  // Density: 45-92 range
  const density = Math.round(
    clamp(58 + r1 * 34 - ageDip - concernPenalty * 0.6 + stressBonus, 35, 95),
  );
  // Scalp health: 50-95
  const scalp = Math.round(
    clamp(62 + r2 * 30 - concernPenalty * 0.5 + dietBonus, 40, 96),
  );
  // Follicle activity: 40-90
  const follicle = Math.round(
    clamp(55 + r3 * 32 - ageDip * 0.6 - concernPenalty * 0.4, 35, 92),
  );

  return {
    hair_density: density,
    scalp_health: scalp,
    follicle_activity: follicle,
  };
}
