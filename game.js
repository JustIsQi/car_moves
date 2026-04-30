const { CAR_TYPES, LEVELS } = require("./utils/levels")

const DIRECTIONS = {
  up: { row: -1, col: 0, exit: "top", arrow: "^" },
  right: { row: 0, col: 1, exit: "right", arrow: ">" },
  down: { row: 1, col: 0, exit: "bottom", arrow: "v" },
  left: { row: 0, col: -1, exit: "left", arrow: "<" }
}

const COLORS = {
  page: "#f7f1df",
  text: "#1f2933",
  muted: "#687381",
  panel: "#27313d",
  panelText: "#fff8e8",
  lotFrame: "#2f3b46",
  lot: "#59636c",
  grid: "rgba(255,255,255,0.14)",
  exit: "#f8d66d",
  button: "#dc7a30",
  buttonDark: "#485563",
  white: "#ffffff"
}

const canvas = wx.createCanvas()
const ctx = canvas.getContext("2d")
const systemInfo = wx.getSystemInfoSync()
const dpr = systemInfo.pixelRatio || 1

canvas.width = systemInfo.windowWidth * dpr
canvas.height = systemInfo.windowHeight * dpr
ctx.scale(dpr, dpr)

let state = {
  levelIndex: 0,
  level: null,
  cars: [],
  moveCount: 0,
  exitedCount: 0,
  selectedCarId: "",
  message: "点击车辆，让它朝车头方向驶离停车场",
  hitAreas: [],
  board: null
}

function loadLevel(levelIndex) {
  const safeIndex = Math.max(0, Math.min(levelIndex, LEVELS.length - 1))
  const level = LEVELS[safeIndex]

  state = {
    ...state,
    levelIndex: safeIndex,
    level,
    cars: level.cars.map((car) => {
      const config = CAR_TYPES[car.type]
      return {
        ...car,
        length: car.length || config.length,
        steps: config.steps,
        label: config.shortLabel,
        color: config.color,
        textColor: config.textColor,
        arrow: DIRECTIONS[car.direction].arrow,
        exited: false
      }
    }),
    moveCount: 0,
    exitedCount: 0,
    selectedCarId: "",
    message: "点击车辆，让它朝车头方向驶离停车场",
    hitAreas: []
  }

  render()
}

function render() {
  const width = systemInfo.windowWidth
  const height = systemInfo.windowHeight
  state.hitAreas = []

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = COLORS.page
  ctx.fillRect(0, 0, width, height)

  drawHeader(width)
  drawMessage(width)
  drawBoard(width)
  drawControls(width, height)
  drawLegend(width, height)
}

function drawHeader(width) {
  drawText(`第 ${state.levelIndex + 1} / ${LEVELS.length} 关`, 24, 38, 12, COLORS.muted, "bold")
  drawText(state.level.name, 24, 68, 22, COLORS.text, "900")

  drawStatBox(width - 132, 24, `${state.exitedCount}/${state.cars.length}`, "已驶出")
  drawStatBox(width - 68, 24, String(state.moveCount), "操作")
}

function drawStatBox(x, y, value, label) {
  roundRect(x, y, 54, 44, 4, "rgba(255,255,255,0.72)", "rgba(31,41,51,0.08)")
  drawText(value, x + 27, y + 19, 14, COLORS.text, "900", "center")
  drawText(label, x + 27, y + 36, 10, COLORS.muted, "bold", "center")
}

function drawMessage(width) {
  roundRect(18, 94, width - 36, 36, 4, COLORS.panel)
  drawText(state.message, 30, 117, 13, COLORS.panelText, "bold")
}

function drawBoard(width) {
  const top = 146
  const outer = width - 36
  const size = outer - 18
  const left = 18
  const boardLeft = left + 9
  const boardTop = top + 9
  const cell = size / state.level.grid.cols

  roundRect(left, top, outer, outer, 4, COLORS.lotFrame)
  roundRect(boardLeft, boardTop, size, size, 4, COLORS.lot)

  state.board = { left: boardLeft, top: boardTop, size, cell }

  drawCells(boardLeft, boardTop, cell)
  drawCars(boardLeft, boardTop, cell)
}

function drawCells(left, top, cell) {
  const rows = state.level.grid.rows
  const cols = state.level.grid.cols
  ctx.strokeStyle = COLORS.grid
  ctx.lineWidth = 1

  for (let row = 0; row <= rows; row += 1) {
    ctx.beginPath()
    ctx.moveTo(left, top + row * cell)
    ctx.lineTo(left + cols * cell, top + row * cell)
    ctx.stroke()
  }

  for (let col = 0; col <= cols; col += 1) {
    ctx.beginPath()
    ctx.moveTo(left + col * cell, top)
    ctx.lineTo(left + col * cell, top + rows * cell)
    ctx.stroke()
  }

  ctx.strokeStyle = COLORS.exit
  ctx.lineWidth = 5
  if (state.level.exits.indexOf("top") !== -1) line(left, top, left + cols * cell, top)
  if (state.level.exits.indexOf("right") !== -1) line(left + cols * cell, top, left + cols * cell, top + rows * cell)
  if (state.level.exits.indexOf("bottom") !== -1) line(left, top + rows * cell, left + cols * cell, top + rows * cell)
  if (state.level.exits.indexOf("left") !== -1) line(left, top, left, top + rows * cell)
}

function drawCars(left, top, cell) {
  state.cars.forEach((car) => {
    if (car.exited) return

    const horizontal = car.direction === "left" || car.direction === "right"
    const x = left + car.col * cell + 4
    const y = top + car.row * cell + 4
    const width = horizontal ? cell * car.length - 8 : cell - 8
    const height = horizontal ? cell - 8 : cell * car.length - 8
    const selected = state.selectedCarId === car.id

    roundRect(x, y, width, height, 5, car.color, selected ? COLORS.exit : "rgba(255,255,255,0.38)", selected ? 4 : 2)
    drawText(car.arrow, x + width / 2, y + height / 2 - 8, 18, car.textColor, "900", "center")
    drawText(car.label, x + width / 2, y + height / 2 + 12, 12, car.textColor, "900", "center")

    state.hitAreas.push({ type: "car", id: car.id, x, y, width, height })
  })
}

function drawControls(width, height) {
  const y = Math.min(width + 170, height - 136)
  const gap = 10
  const side = 48
  const middle = width - 36 - side * 2 - gap * 2

  drawButton(18, y, side, 44, "<", COLORS.buttonDark, "prev")
  drawButton(18 + side + gap, y, middle, 44, "重玩", COLORS.button, "restart")
  drawButton(width - 18 - side, y, side, 44, ">", COLORS.buttonDark, "next")
}

function drawLegend(width, height) {
  const y = Math.min(width + 230, height - 74)
  let x = 18
  let rowY = y

  Object.keys(CAR_TYPES).forEach((key) => {
    const type = CAR_TYPES[key]
    const itemWidth = 82
    if (x + itemWidth > width - 18) {
      x = 18
      rowY += 30
    }

    roundRect(x, rowY, itemWidth, 24, 4, "rgba(255,255,255,0.72)")
    roundRect(x + 7, rowY + 7, 10, 10, 2, type.color)
    drawText(`${type.label} ${type.steps}格`, x + 23, rowY + 16, 10, "#4a5562", "bold")
    x += itemWidth + 7
  })
}

function drawButton(x, y, width, height, label, color, action) {
  roundRect(x, y, width, height, 4, color)
  drawText(label, x + width / 2, y + 28, 16, COLORS.white, "900", "center")
  state.hitAreas.push({ type: "button", action, x, y, width, height })
}

function onTap(x, y) {
  const hit = state.hitAreas.find((area) => {
    return x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height
  })

  if (!hit) return
  if (hit.type === "button") {
    handleButton(hit.action)
    return
  }

  const car = state.cars.find((item) => item.id === hit.id)
  if (car) moveSelectedCar(car)
}

function handleButton(action) {
  if (action === "restart") loadLevel(state.levelIndex)
  if (action === "prev" && state.levelIndex > 0) loadLevel(state.levelIndex - 1)
  if (action === "next" && state.levelIndex < LEVELS.length - 1) loadLevel(state.levelIndex + 1)
}

function moveSelectedCar(car) {
  if (car.exited) return

  const result = moveCar(car)
  if (result.blocked && result.stepsMoved === 0) {
    state.selectedCarId = car.id
    state.message = result.reason || "前方被挡住了"
    render()
    return
  }

  state.cars = state.cars.map((item) => {
    if (item.id !== car.id) return item
    return { ...item, row: result.row, col: result.col, exited: result.exited }
  })

  state.moveCount += 1
  state.exitedCount = state.cars.filter((item) => item.exited).length
  state.selectedCarId = result.exited ? "" : car.id
  state.message = result.exited ? `${car.label}驶出停车场` : `${car.label}前进了 ${result.stepsMoved} 格`

  if (state.exitedCount === state.cars.length) {
    state.message = state.levelIndex < LEVELS.length - 1 ? "通关成功，点击下一关继续" : "全部通关，点击重玩再来一次"
  }

  render()
}

function moveCar(car) {
  const direction = DIRECTIONS[car.direction]
  let row = car.row
  let col = car.col
  let stepsMoved = 0

  for (let step = 0; step < car.steps; step += 1) {
    const nextHead = getNextHeadCell({ ...car, row, col })
    if (!isInside(nextHead.row, nextHead.col)) {
      if (state.level.exits.indexOf(direction.exit) !== -1) {
        return { row, col, stepsMoved: stepsMoved + 1, exited: true, blocked: false }
      }
      return { row, col, stepsMoved, exited: false, blocked: true, reason: "这边没有出口" }
    }

    if (isBlocked(nextHead.row, nextHead.col, car.id)) {
      return { row, col, stepsMoved, exited: false, blocked: true, reason: "前方被挡住了" }
    }

    row += direction.row
    col += direction.col
    stepsMoved += 1
  }

  return { row, col, stepsMoved, exited: false, blocked: false }
}

function getNextHeadCell(car) {
  if (car.direction === "up") return { row: car.row - 1, col: car.col }
  if (car.direction === "down") return { row: car.row + car.length, col: car.col }
  if (car.direction === "left") return { row: car.row, col: car.col - 1 }
  return { row: car.row, col: car.col + car.length }
}

function isInside(row, col) {
  return row >= 0 && row < state.level.grid.rows && col >= 0 && col < state.level.grid.cols
}

function isBlocked(row, col, movingCarId) {
  return state.cars.some((car) => {
    if (car.id === movingCarId || car.exited) return false
    return getOccupiedCells(car).some((cell) => cell.row === row && cell.col === col)
  })
}

function getOccupiedCells(car) {
  const cells = []
  for (let offset = 0; offset < car.length; offset += 1) {
    if (car.direction === "up" || car.direction === "down") {
      cells.push({ row: car.row + offset, col: car.col })
    } else {
      cells.push({ row: car.row, col: car.col + offset })
    }
  }
  return cells
}

function roundRect(x, y, width, height, radius, fill, stroke, strokeWidth) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()

  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }

  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = strokeWidth || 1
    ctx.stroke()
  }
}

function drawText(text, x, y, size, color, weight, align) {
  ctx.fillStyle = color
  ctx.font = `${weight || "normal"} ${size}px sans-serif`
  ctx.textAlign = align || "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillText(text, x, y)
}

function line(x1, y1, x2, y2) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

wx.onTouchEnd((event) => {
  const touch = event.changedTouches && event.changedTouches[0]
  if (!touch) return
  onTap(touch.clientX, touch.clientY)
})

wx.onWindowResize((res) => {
  canvas.width = res.size.windowWidth * dpr
  canvas.height = res.size.windowHeight * dpr
  ctx.scale(dpr, dpr)
  render()
})

loadLevel(0)
