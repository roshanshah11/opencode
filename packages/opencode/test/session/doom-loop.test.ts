import { describe, expect, test } from "bun:test"
import { detectDoomLoop, signature, DOOM_LOOP_THRESHOLD } from "../../src/session/doom-loop"

const a = signature("grep", { pattern: "foo" })
const b = signature("read", { filePath: "/tmp/x" })
const c = signature("grep", { pattern: "bar" })

describe("detectDoomLoop", () => {
  test("returns undefined for empty history", () => {
    expect(detectDoomLoop([])).toBeUndefined()
  })

  test("returns undefined below threshold", () => {
    expect(detectDoomLoop(Array(DOOM_LOOP_THRESHOLD - 1).fill(a))).toBeUndefined()
  })

  test("detects identical repeated calls", () => {
    expect(detectDoomLoop(Array(DOOM_LOOP_THRESHOLD).fill(a))).toBe("repeat")
  })

  test("detects repeat with older varied history", () => {
    expect(detectDoomLoop([b, c, ...Array(DOOM_LOOP_THRESHOLD).fill(a)])).toBe("repeat")
  })

  test("does not flag varied calls", () => {
    expect(detectDoomLoop([a, b, c, a, b, c])).toBeUndefined()
  })

  test("same tool alternating between two inputs is a loop", () => {
    expect(detectDoomLoop([a, c, a, c, a, c])).toBe("alternate")
  })

  test("detects strict A/B alternation over 2x threshold window", () => {
    const sigs = []
    for (let i = 0; i < DOOM_LOOP_THRESHOLD * 2; i++) sigs.push(i % 2 === 0 ? a : b)
    expect(detectDoomLoop(sigs)).toBe("alternate")
  })

  test("alternation shorter than window is not flagged", () => {
    const sigs = []
    for (let i = 0; i < DOOM_LOOP_THRESHOLD * 2 - 1; i++) sigs.push(i % 2 === 0 ? a : b)
    expect(detectDoomLoop(sigs)).toBeUndefined()
  })

  test("broken alternation is not flagged", () => {
    expect(detectDoomLoop([a, b, a, b, c, b, a, b])).toBeUndefined()
  })

  test("signature distinguishes tool name from input", () => {
    expect(signature("grep", { p: 1 })).not.toBe(signature("read", { p: 1 }))
    expect(signature("grep", { p: 1 })).not.toBe(signature("grep", { p: 2 }))
  })
})
