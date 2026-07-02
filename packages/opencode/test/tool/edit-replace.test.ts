import { describe, expect, test } from "bun:test"
import { replace, closestMatch } from "../../src/tool/edit"

describe("replace not-found recovery hint", () => {
  const content = [
    "function configure() {",
    "  const enabled = true",
    "  const retries = 3",
    "  return { enabled, retries }",
    "}",
  ].join("\n")

  test("includes closest match location and snippet when a near miss exists", () => {
    const find = ["function setup() {", "  const enabled = false", "  const retries = 5"].join("\n")
    let message = ""
    try {
      replace(content, find, "x")
    } catch (error) {
      message = (error as Error).message
    }
    expect(message).toContain("Could not find oldString")
    expect(message).toContain("line 1")
    expect(message).toContain("const enabled = true")
  })

  test("omits hint when nothing is remotely similar", () => {
    let message = ""
    try {
      replace(content, "completely unrelated text that matches nothing at all", "x")
    } catch (error) {
      message = (error as Error).message
    }
    expect(message).toContain("Could not find oldString")
    expect(message).not.toContain("Closest match")
  })
})

describe("replace multiple-match line numbers", () => {
  test("reports the line numbers of each occurrence", () => {
    const content = ["let x = 1", "const value = 0", "let y = 2", "const value = 0", "let z = 3"].join("\n")
    let message = ""
    try {
      replace(content, "const value = 0", "const value = 1")
    } catch (error) {
      message = (error as Error).message
    }
    expect(message).toContain("Found multiple matches")
    expect(message).toContain("2")
    expect(message).toContain("4")
  })
})

describe("closestMatch", () => {
  test("finds best window by line similarity", () => {
    const content = ["alpha", "beta", "gamma", "delta"].join("\n")
    const result = closestMatch(content, ["beta", "gamme"].join("\n"))
    expect(result).toBeDefined()
    expect(result!.line).toBe(2)
    expect(result!.snippet).toBe(["beta", "gamma"].join("\n"))
  })

  test("returns undefined when similarity is too low", () => {
    const content = ["alpha", "beta"].join("\n")
    expect(closestMatch(content, "zzzzqqqq\nxxxxwwww")).toBeUndefined()
  })
})
