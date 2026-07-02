export const DOOM_LOOP_THRESHOLD = 3

export type DoomLoopKind = "repeat" | "alternate"

export function signature(tool: string, input: unknown): string {
  return tool + "\u0000" + JSON.stringify(input)
}

/**
 * Detects unproductive tool-call loops over consecutive call signatures:
 * - "repeat": last `threshold` calls identical
 * - "alternate": last `2 * threshold` calls bounce between two distinct
 *   signatures (A/B/A/B/...), which same-call checks miss
 */
export function detectDoomLoop(signatures: string[], threshold = DOOM_LOOP_THRESHOLD): DoomLoopKind | undefined {
  if (threshold < 2) return undefined

  if (signatures.length >= threshold) {
    const tail = signatures.slice(-threshold)
    if (tail.every((item) => item === tail[0])) return "repeat"
  }

  const window = threshold * 2
  if (signatures.length < window) return undefined

  const tail = signatures.slice(-window)
  const a = tail[tail.length - 1]
  const b = tail[tail.length - 2]
  if (a === b) return undefined

  return tail.every((item, index) => item === ((tail.length - 1 - index) % 2 === 0 ? a : b))
    ? "alternate"
    : undefined
}

export * as DoomLoop from "./doom-loop"
