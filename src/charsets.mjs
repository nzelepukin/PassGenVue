// Default character groups and generation helpers.

export const DEFAULT_GROUPS = [
  { id: "upper", label: "ABC", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", enabled: true },
  { id: "lower", label: "abc", chars: "abcdefghijklmnopqrstuvwxyz", enabled: true },
  { id: "digits", label: "123", chars: "0123456789", enabled: true },
  { id: "symbols", label: "$^*", chars: "!@#$%^&*()-_=+[]{}|;:,.<>?/~", enabled: false },
];

// Characters that are easy to confuse visually.
export const SIMILAR_CHARS = "Il1|O0o";

export function uniqueChars(str) {
  return Array.from(new Set(Array.from(str || ""))).join("");
}

// Uniform random integer in [0, max) using the Web Crypto API (rejection sampling).
export function randomInt(max) {
  if (max <= 0) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Returns the character sets actually used for generation, after exclusions.
// Each set is an array of characters (code points), so emoji and other
// multi-unit characters are never split in half.
export function effectiveSets(groups, { excludeSimilar, exclude }) {
  const banned = new Set(Array.from((exclude || "") + (excludeSimilar ? SIMILAR_CHARS : "")));
  return groups
    .filter((g) => g.enabled)
    .map((g) => Array.from(uniqueChars(g.chars)).filter((c) => !banned.has(c)))
    .filter((set) => set.length > 0);
}

// All distinct characters across the given sets.
export function poolOf(sets) {
  return Array.from(new Set(sets.flat()));
}

export function generatePassword(length, sets, requireEach) {
  const pool = poolOf(sets);
  if (!pool.length || length <= 0) return "";
  const out = [];
  if (requireEach) {
    for (const set of sets.slice(0, length)) out.push(set[randomInt(set.length)]);
  }
  while (out.length < length) out.push(pool[randomInt(pool.length)]);
  return shuffle(out).join("");
}
