function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = a[i]
    a[i] = a[j]
    a[j] = tmp
  }
  return a
}

function refillBag(config) {
  const cars = config.types.map((type) => ({
    type,
    direction: config.directions[Math.floor(Math.random() * config.directions.length)]
  }))
  return shuffle(cars)
}

function createBag(config) {
  const internalConfig = {
    types: config.types.slice(),
    directions: config.directions.slice()
  }
  return {
    config: internalConfig,
    upcoming: refillBag(internalConfig),
    seq: 0
  }
}

function ensureUpcoming(bag, n) {
  while (bag.upcoming.length < n) {
    bag.upcoming = bag.upcoming.concat(refillBag(bag.config))
  }
}

function nextCar(bag) {
  ensureUpcoming(bag, 1)
  const car = bag.upcoming.shift()
  bag.seq += 1
  return Object.assign({}, car, { id: `r-${bag.seq}` })
}

function peekQueue(bag, n) {
  ensureUpcoming(bag, n)
  return bag.upcoming.slice(0, n).map((car, index) =>
    Object.assign({}, car, { id: `peek-${bag.seq + index + 1}` })
  )
}

module.exports = {
  createBag,
  nextCar,
  peekQueue
}
