const { createBag, nextCar, peekQueue } = require("../spawnBag")

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exit(1)
  }
}

const types = ["family", "suv", "coupe"]
const directions = ["up", "right", "down", "left"]

// Test 1: nextCar returns valid car
{
  const bag = createBag({ types, directions })
  const car = nextCar(bag)
  assert(types.indexOf(car.type) !== -1, "type should be from config")
  assert(directions.indexOf(car.direction) !== -1, "direction should be from config")
  assert(car.id, "id should be set")
  console.log("PASS: nextCar returns valid car")
}

// Test 2: 7-bag fairness — within each bag (size = types.length), each type appears exactly once
{
  const bag = createBag({ types, directions })
  const drawn = []
  for (let i = 0; i < types.length; i += 1) drawn.push(nextCar(bag).type)
  const sorted = drawn.slice().sort().join(",")
  assert(sorted === types.slice().sort().join(","), `bag should yield each type once, got ${drawn}`)
  console.log("PASS: 7-bag fairness within single bag")
}

// Test 3: 50 draws, distribution roughly even (each type ~16-17 times)
{
  const bag = createBag({ types, directions })
  const counts = {}
  types.forEach((t) => { counts[t] = 0 })
  for (let i = 0; i < 50; i += 1) {
    const car = nextCar(bag)
    counts[car.type] += 1
  }
  const expected = 50 / types.length
  types.forEach((t) => {
    const diff = Math.abs(counts[t] - expected)
    assert(diff <= 2, `type ${t} count ${counts[t]} too far from expected ${expected}`)
  })
  console.log(`PASS: 50-draw distribution: ${JSON.stringify(counts)}`)
}

// Test 4: peekQueue is consistent with subsequent nextCar
{
  const bag = createBag({ types, directions })
  const peeked = peekQueue(bag, 5)
  for (let i = 0; i < 5; i += 1) {
    const next = nextCar(bag)
    assert(next.type === peeked[i].type, `peek[${i}].type ${peeked[i].type} != next.type ${next.type}`)
    assert(next.direction === peeked[i].direction, `peek[${i}].direction mismatch`)
  }
  console.log("PASS: peekQueue matches subsequent nextCar")
}

// Test 5: peekQueue does not consume bag
{
  const bag = createBag({ types, directions })
  const beforeLen = bag.upcoming.length
  peekQueue(bag, 10)
  // Length may have grown to satisfy peek, but not shrunk
  assert(bag.upcoming.length >= beforeLen, "peekQueue should not shrink upcoming")
  assert(bag.seq === 0, "peekQueue should not advance seq")
  console.log("PASS: peekQueue does not consume bag")
}

// Test 6: direction distribution roughly even over 200 draws
{
  const bag = createBag({ types, directions })
  const counts = {}
  directions.forEach((d) => { counts[d] = 0 })
  for (let i = 0; i < 200; i += 1) {
    const car = nextCar(bag)
    counts[car.direction] += 1
  }
  const expected = 200 / directions.length
  directions.forEach((d) => {
    const diff = Math.abs(counts[d] - expected)
    assert(diff <= 20, `direction ${d} count ${counts[d]} too far from ${expected}`)
  })
  console.log(`PASS: direction distribution: ${JSON.stringify(counts)}`)
}

console.log("\nAll spawnBag tests passed.")
