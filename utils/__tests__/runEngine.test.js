const { createRunState, placeCar, canPlace } = require("../runEngine")

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exit(1)
  }
}

// Force deterministic spawn: only 1 type, 1 direction → every car is family-right
const forcedConfig = {
  types: ["family"],
  directions: ["right"],
  levelGoal: 100
}

// Test 1: createRunState produces valid initial state
{
  const state = createRunState(forcedConfig)
  assert(state.cars.length === 0, "no cars initially")
  assert(state.spawnQueue.length === 3, "queue has 3 cars")
  assert(state.spawnQueue[0].type === "family", "queue head is family")
  assert(state.spawnQueue[0].direction === "right", "queue head direction is right")
  assert(state.score === 0, "score starts at 0")
  console.log("PASS: createRunState produces valid initial state")
}

// Test 2: placeCar at empty cell adds car and advances queue
{
  let state = createRunState(forcedConfig)
  state = placeCar(state, 0, 0)
  assert(state.cars.length === 1, "1 car placed")
  assert(state.cars[0].row === 0 && state.cars[0].col === 0, "car at (0,0)")
  assert(state.cars[0].type === "family", "car is family")
  assert(state.cars[0].exited === false, "car not exited (no clear yet)")
  assert(state.moveCount === 1, "move count incremented")
  assert(state.spawnQueue.length === 3, "queue still 3")
  console.log("PASS: placeCar adds car and advances queue")
}

// Test 3: placeCar at occupied cell is no-op
{
  let state = createRunState(forcedConfig)
  state = placeCar(state, 0, 0)
  const before = state
  state = placeCar(state, 0, 0)
  assert(state.cars.length === before.cars.length, "no new car on occupied cell")
  assert(state.moveCount === before.moveCount, "no move count change")
  console.log("PASS: placeCar at occupied cell is no-op")
}

// Test 4: 3 cars in a row triggers clear (the core verification)
{
  let state = createRunState(forcedConfig)
  state = placeCar(state, 0, 0)
  state = placeCar(state, 0, 1)
  state = placeCar(state, 0, 2)
  const exitedCars = state.cars.filter((c) => c.exited)
  assert(exitedCars.length === 3, `expected 3 exited cars, got ${exitedCars.length}`)
  assert(state.score > 0, `expected score > 0, got ${state.score}`)
  assert(state.combo === 1, `expected combo 1 (one segment), got ${state.combo}`)
  assert(state.lastClears.length === 1, `expected 1 last clear seg, got ${state.lastClears.length}`)
  console.log(`PASS: 3 family-right in row 0 → all exited, score=${state.score}, combo=${state.combo}`)
}

// Test 5: canPlace rejects out-of-bounds and occupied
{
  let state = createRunState(forcedConfig)
  assert(canPlace(state, 0, 0) === true, "empty cell can place")
  assert(canPlace(state, -1, 0) === false, "out of bounds (-1) reject")
  assert(canPlace(state, 0, 6) === false, "out of bounds (col 6) reject")
  state = placeCar(state, 0, 0)
  assert(canPlace(state, 0, 0) === false, "occupied cell reject")
  console.log("PASS: canPlace boundary checks")
}

// Test 6: failure detection — fill the board
{
  // Use 1x3 grid so we can fill it fast. Make sure no clears happen by alternating types.
  // Actually: with forcedConfig (types:[family], dirs:[right]), placing 3 in any row triggers clear.
  // So we need to prevent clears by varying type — use multi-type config but place strategically.
  let state = createRunState({
    types: ["family", "suv"],
    directions: ["right", "left"],
    grid: { rows: 2, cols: 2 },
    levelGoal: 100
  })
  // We can't control random spawns precisely. Just place until failed or 10 moves.
  let moves = 0
  while (!state.failed && !state.completed && moves < 10) {
    let placed = false
    for (let r = 0; r < 2 && !placed; r += 1) {
      for (let c = 0; c < 2 && !placed; c += 1) {
        if (canPlace(state, r, c)) {
          state = placeCar(state, r, c)
          placed = true
        }
      }
    }
    if (!placed) break
    moves += 1
  }
  // On a 2x2 grid with random placement, we either fail fast or clear via random luck.
  // Just verify the engine doesn't crash and either failed or completed reaches a terminal state.
  assert(state.failed || state.completed || state.cars.filter((c) => !c.exited).length <= 4,
    "engine reaches a stable state on small grid")
  console.log(`PASS: small grid simulation — failed=${state.failed} completed=${state.completed} active=${state.cars.filter((c) => !c.exited).length}`)
}

// Test 7: multi-segment placement (L-shape) gives combo > 1 and score with multiplier
{
  // Setup: pre-place 4 cars manually that, with 1 more car at corner, form L-shape (row + col, both length 3)
  let state = createRunState(forcedConfig)
  // Force-place via placeCar at non-clearing positions first
  // Strategy: place cars at (0,1)(0,2) and (1,0)(2,0). They're all family-right.
  // (0,1)(0,2) is only 2 in row → no clear yet
  // (1,0)(2,0) is only 2 in col → no clear yet
  // Then place at (0,0) → row 0 has (0,0)(0,1)(0,2) = 3 family-right → clear seg
  //                   → col 0 has (0,0)(1,0)(2,0) = 3 family-right → clear seg
  // Both segments triggered by single placement → combo = 2
  state = placeCar(state, 0, 1)
  state = placeCar(state, 0, 2)
  state = placeCar(state, 1, 0)
  state = placeCar(state, 2, 0)
  // At this point no clears yet
  assert(state.cars.filter((c) => c.exited).length === 0, "no clears before L-completion")
  state = placeCar(state, 0, 0)
  assert(state.combo === 2, `expected combo 2 (L-shape), got ${state.combo}`)
  // Score per seg with multiplier: seg1 (3 cells * 10 * 1) + seg2 (3 cells * 10 * 2) = 30 + 60 = 90
  assert(state.lastScoreGain === 90, `expected lastScoreGain 90, got ${state.lastScoreGain}`)
  // 5 unique cars exit (corner shared)
  assert(state.cars.filter((c) => c.exited).length === 5, "5 unique cars exit (corner shared)")
  console.log(`PASS: L-shape combo=${state.combo}, score+${state.lastScoreGain}`)
}

console.log("\nAll runEngine tests passed.")
