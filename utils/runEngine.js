const { createBag, nextCar, peekQueue } = require("./spawnBag")
const { detectClears, collectCarIds } = require("./clearDetector")

const DEFAULT_GRID = { rows: 6, cols: 6 }
const QUEUE_PEEK = 3

const STAGE_CONFIGS = [
  {
    stage: 1,
    types: ["family", "suv", "coupe"],
    directions: ["up", "right", "down", "left"],
    threshold: 3,
    levelGoal: 12
  },
  {
    stage: 2,
    types: ["family", "suv", "coupe", "luxury"],
    directions: ["up", "right", "down", "left"],
    threshold: 3,
    levelGoal: 14
  },
  {
    stage: 3,
    types: ["family", "suv", "coupe", "luxury", "sport"],
    directions: ["up", "right", "down", "left"],
    threshold: 3,
    levelGoal: 16
  }
]

function pullSpawn(bag, depth) {
  return peekQueue(bag, depth).map((entry) => ({
    type: entry.type,
    direction: entry.direction
  }))
}

function isInside(grid, row, col) {
  return row >= 0 && row < grid.rows && col >= 0 && col < grid.cols
}

function isOccupied(cars, row, col) {
  for (let i = 0; i < cars.length; i += 1) {
    const car = cars[i]
    if (car.exited) continue
    if (car.row === row && car.col === col) return true
  }
  return false
}

function hasAnyFreeSpot(cars, grid) {
  for (let r = 0; r < grid.rows; r += 1) {
    for (let c = 0; c < grid.cols; c += 1) {
      if (!isOccupied(cars, r, c)) return true
    }
  }
  return false
}

function getStageConfig(stageIndex) {
  const safeIndex = Math.min(Math.max(0, stageIndex), STAGE_CONFIGS.length - 1)
  return STAGE_CONFIGS[safeIndex]
}

function createRunState(options) {
  const opts = options || {}
  const stageIndex = opts.stageIndex || 0
  const stageConfig = getStageConfig(stageIndex)
  const bagConfig = {
    types: opts.types || stageConfig.types,
    directions: opts.directions || stageConfig.directions
  }
  const bag = createBag(bagConfig)
  return {
    grid: opts.grid || DEFAULT_GRID,
    threshold: opts.threshold || stageConfig.threshold,
    stageIndex,
    stageLevel: 0,
    levelGoal: opts.levelGoal || stageConfig.levelGoal,
    cars: [],
    bag,
    spawnQueue: pullSpawn(bag, QUEUE_PEEK),
    score: 0,
    combo: 0,
    maxCombo: 0,
    moveCount: 0,
    failed: false,
    completed: false,
    relics: [],
    activeRelicCharges: {},
    lastPlacement: null,
    lastClears: [],
    lastScoreGain: 0,
    carCounter: 0
  }
}

function placeCar(state, row, col) {
  if (state.failed || state.completed) return state
  if (!state.spawnQueue.length) return state
  if (!isInside(state.grid, row, col)) return state
  if (isOccupied(state.cars, row, col)) return state

  const head = state.spawnQueue[0]
  const newId = `r-${state.carCounter + 1}`
  const newCar = {
    id: newId,
    type: head.type,
    direction: head.direction,
    row,
    col,
    length: 1,
    exited: false
  }

  let cars = state.cars.concat([newCar])

  const segments = detectClears(cars, state.grid, { threshold: state.threshold })
  let combo = 0
  let scoreGain = 0
  if (segments.length > 0) {
    combo = segments.length
    segments.forEach((seg, idx) => {
      const multiplier = idx + 1
      scoreGain += seg.cells.length * 10 * multiplier
    })
    const exitIds = collectCarIds(segments)
    const exitSet = {}
    exitIds.forEach((id) => { exitSet[id] = true })
    cars = cars.map((car) => {
      if (!exitSet[car.id]) return car
      return Object.assign({}, car, { exited: true, exitedAt: state.moveCount + 1 })
    })
  }

  nextCar(state.bag)
  const newQueue = pullSpawn(state.bag, QUEUE_PEEK)

  const activeCars = cars.filter((car) => !car.exited)
  const hasSpot = hasAnyFreeSpot(activeCars, state.grid)
  const moveCount = state.moveCount + 1
  const levelComplete = moveCount >= state.levelGoal
  const failed = !hasSpot && !levelComplete

  return Object.assign({}, state, {
    cars,
    spawnQueue: newQueue,
    score: state.score + scoreGain,
    combo,
    maxCombo: Math.max(state.maxCombo, combo),
    moveCount,
    failed,
    completed: levelComplete,
    lastPlacement: { carId: newId, row, col },
    lastClears: segments,
    lastScoreGain: scoreGain,
    carCounter: state.carCounter + 1
  })
}

function canPlace(state, row, col) {
  if (state.failed || state.completed) return false
  if (!isInside(state.grid, row, col)) return false
  return !isOccupied(state.cars, row, col)
}

module.exports = {
  createRunState,
  placeCar,
  canPlace,
  isInside,
  isOccupied,
  hasAnyFreeSpot,
  STAGE_CONFIGS,
  QUEUE_PEEK
}
