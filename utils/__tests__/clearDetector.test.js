const { detectClears, collectCarIds } = require("../clearDetector")

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exit(1)
  }
}

const grid = { rows: 6, cols: 6 }
const car = (id, row, col, type, direction) => ({ id, row, col, type, direction })

// Scenario 1: no clear (only 2 same)
{
  const cars = [
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "family", "right")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 0, `expected no segments, got ${segs.length}`)
  console.log("PASS: scenario 1 — no clear with 2 cars")
}

// Scenario 2: single row clear (3 same in a row)
{
  const cars = [
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "family", "right"),
    car("c", 0, 2, "family", "right")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 1, `expected 1 segment, got ${segs.length}`)
  assert(segs[0].axis === "row", "axis should be row")
  assert(segs[0].cells.length === 3, "should have 3 cells")
  assert(segs[0].type === "family" && segs[0].direction === "right", "type/dir match")
  console.log("PASS: scenario 2 — single row clear")
}

// Scenario 3: two independent clears (row + col, not sharing cells)
{
  const cars = [
    // row clear
    car("r1", 0, 0, "family", "right"),
    car("r2", 0, 1, "family", "right"),
    car("r3", 0, 2, "family", "right"),
    // col clear, different column entirely
    car("c1", 2, 5, "suv", "down"),
    car("c2", 3, 5, "suv", "down"),
    car("c3", 4, 5, "suv", "down")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 2, `expected 2 segments, got ${segs.length}`)
  const axes = segs.map((s) => s.axis).sort().join(",")
  assert(axes === "col,row", `axes ${axes}`)
  console.log("PASS: scenario 3 — two independent clears (row + col)")
}

// Scenario 4: L-shape — row 3 + col 3 sharing the corner car
{
  const cars = [
    // row at row 0, cols 0..2
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "family", "right"),
    car("c", 0, 2, "family", "right"),
    // col at col 0, rows 0..2 — shares "a"
    car("d", 1, 0, "family", "right"),
    car("e", 2, 0, "family", "right")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 2, `expected 2 segments (L), got ${segs.length}`)
  const totalCells = segs.reduce((sum, s) => sum + s.cells.length, 0)
  assert(totalCells === 6, `total cells across segments should be 6 (corner counted twice), got ${totalCells}`)
  const uniqueIds = collectCarIds(segs)
  assert(uniqueIds.length === 5, `unique car ids should be 5, got ${uniqueIds.length}`)
  assert(uniqueIds.indexOf("a") !== -1, "corner car a should be in collected ids")
  console.log("PASS: scenario 4 — L-shape with shared corner")
}

// Scenario 5: full row clear (6 cars in a row)
{
  const cars = [
    car("a", 3, 0, "coupe", "left"),
    car("b", 3, 1, "coupe", "left"),
    car("c", 3, 2, "coupe", "left"),
    car("d", 3, 3, "coupe", "left"),
    car("e", 3, 4, "coupe", "left"),
    car("f", 3, 5, "coupe", "left")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 1, `expected 1 segment, got ${segs.length}`)
  assert(segs[0].cells.length === 6, `should be 6 cells, got ${segs[0].cells.length}`)
  console.log("PASS: scenario 5 — full row clear (6 cars)")
}

// Scenario 6: mixed types in row don't merge
{
  const cars = [
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "suv", "right"),
    car("c", 0, 2, "family", "right"),
    car("d", 0, 3, "family", "right"),
    car("e", 0, 4, "family", "right")
  ]
  const segs = detectClears(cars, grid)
  // Only c, d, e form a 3-segment of family-right
  assert(segs.length === 1, `expected 1 segment, got ${segs.length}`)
  assert(segs[0].cells.length === 3, `should be 3 cells (cde), got ${segs[0].cells.length}`)
  const ids = segs[0].cells.map((c) => c.carId).sort().join(",")
  assert(ids === "c,d,e", `should be c,d,e got ${ids}`)
  console.log("PASS: scenario 6 — different types don't merge")
}

// Scenario 7: same type but different directions don't merge
{
  const cars = [
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "family", "left"),
    car("c", 0, 2, "family", "right")
  ]
  const segs = detectClears(cars, grid)
  assert(segs.length === 0, `expected 0 segments, got ${segs.length}`)
  console.log("PASS: scenario 7 — same type but different directions don't merge")
}

// Scenario 8: threshold option (lower to 2)
{
  const cars = [
    car("a", 0, 0, "family", "right"),
    car("b", 0, 1, "family", "right")
  ]
  const segs = detectClears(cars, grid, { threshold: 2 })
  assert(segs.length === 1, `with threshold=2, 2 cars should clear, got ${segs.length}`)
  console.log("PASS: scenario 8 — threshold option works")
}

console.log("\nAll clearDetector tests passed.")
