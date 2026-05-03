const { CAR_TYPES } = require("./utils/levels")
const { createRunState, placeCar, canPlace } = require("./utils/runEngine")

const COLORS = {
  page: "#f7f1df",
  text: "#1f2933",
  muted: "#687381",
  panel: "#27313d",
  panelText: "#fff8e8",
  lotFrame: "#2f3b46",
  lot: "#59636c",
  grid: "rgba(255,255,255,0.14)",
  button: "#dc7a30",
  buttonDark: "#485563",
  white: "#ffffff",
  error: "#8a1f1f"
}

const ARROWS = {
  up: "^",
  right: ">",
  down: "v",
  left: "<"
}

const canvas = wx.createCanvas()
const ctx = canvas.getContext("2d")
const systemInfo = wx.getSystemInfoSync()
const dpr = systemInfo.pixelRatio || 1

let viewport = {
  width: systemInfo.windowWidth,
  height: systemInfo.windowHeight
}

let state = null
let board = null
let message = "点空格放车，3 同色同向连成一排自动消除"
let loadError = ""

function resizeCanvas(width, height) {
  viewport = { width, height }
  canvas.width = width * dpr
  canvas.height = height * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function startRun() {
  try {
    state = createRunState({})
    loadError = ""
    message = "点空格放车，3 同色同向连成一排自动消除"
  } catch (error) {
    state = null
    loadError = error && error.message ? error.message : String(error)
    message = "初始化失败，请看控制台错误"
    console.error("Game init failed", error)
  }
  render()
}

function render() {
  ctx.clearRect(0, 0, viewport.width, viewport.height)
  ctx.fillStyle = COLORS.page
  ctx.fillRect(0, 0, viewport.width, viewport.height)

  drawHeader()
  drawMessage()

  if (loadError || !state) {
    drawError()
  } else {
    drawQueue()
    drawBoard()
  }

  drawControls()
}

function drawHeader() {
  drawText("Run 模式", 24, 38, 13, COLORS.muted, "bold")
  drawText("反向调度", 24, 70, 24, COLORS.text, "900")

  const score = state ? state.score : 0
  const maxCombo = state ? state.maxCombo : 0
  const moves = state ? state.moveCount : 0
  drawStatBox(viewport.width - 198, 24, String(score), "分数")
  drawStatBox(viewport.width - 132, 24, String(maxCombo), "最大连")
  drawStatBox(viewport.width - 66, 24, String(moves), "操作")
}

function drawStatBox(x, y, value, label) {
  roundRect(x, y, 56, 44, 4, "rgba(255,255,255,0.72)", "rgba(31,41,51,0.08)")
  drawText(value, x + 28, y + 19, 14, COLORS.text, "900", "center")
  drawText(label, x + 28, y + 36, 10, COLORS.muted, "bold", "center")
}

function drawMessage() {
  roundRect(18, 94, viewport.width - 36, 38, 4, COLORS.panel)
  drawText(message, 30, 118, 13, COLORS.panelText, "bold")
}

function drawError() {
  roundRect(18, 150, viewport.width - 36, 92, 4, "#fff2f0", "#d64545", 1)
  drawText("初始化失败", 30, 180, 16, COLORS.error, "900")
  drawText(loadError || "运行状态为空", 30, 210, 12, COLORS.error, "bold")
}

function drawQueue() {
  const y = 150
  drawText("即将进场", 24, y + 20, 12, COLORS.muted, "900")
  state.spawnQueue.forEach((entry, index) => {
    const config = CAR_TYPES[entry.type] || {}
    const x = 92 + index * 74
    roundRect(x, y, 64, 32, 4, config.color || "#888", "rgba(255,255,255,0.38)", 2)
    drawText(`${ARROWS[entry.direction] || ""} ${config.shortLabel || entry.type}`, x + 32, y + 21, 11, config.textColor || COLORS.white, "900", "center")
  })
}

function drawBoard() {
  const grid = state.grid
  const outer = Math.min(viewport.width - 36, viewport.height - 250)
  const size = Math.max(220, outer - 18)
  const left = (viewport.width - outer) / 2
  const top = 196
  const boardLeft = left + 9
  const boardTop = top + 9
  const cell = size / grid.cols

  board = { left: boardLeft, top: boardTop, size, cell }

  roundRect(left, top, outer, outer, 4, COLORS.lotFrame)
  roundRect(boardLeft, boardTop, size, size, 4, COLORS.lot)
  drawCells(grid, boardLeft, boardTop, cell)
  drawCars(boardLeft, boardTop, cell)
}

function drawCells(grid, left, top, cell) {
  ctx.strokeStyle = COLORS.grid
  ctx.lineWidth = 1
  for (let row = 0; row <= grid.rows; row += 1) line(left, top + row * cell, left + grid.cols * cell, top + row * cell)
  for (let col = 0; col <= grid.cols; col += 1) line(left + col * cell, top, left + col * cell, top + grid.rows * cell)
}

function drawCars(left, top, cell) {
  state.cars.forEach((car) => {
    if (car.exited) return
    const config = CAR_TYPES[car.type] || {}
    const x = left + car.col * cell + 4
    const y = top + car.row * cell + 4
    const size = cell - 8
    roundRect(x, y, size, size, 5, config.color || "#888", "rgba(255,255,255,0.38)", 2)
    drawText(ARROWS[car.direction] || "", x + size / 2, y + size / 2 - 5, 17, config.textColor || COLORS.white, "900", "center")
    drawText(config.shortLabel || car.type, x + size / 2, y + size / 2 + 13, 10, config.textColor || COLORS.white, "900", "center")
  })
}

function drawControls() {
  const y = viewport.height - 70
  drawButton(18, y, viewport.width / 2 - 24, 46, "放弃", COLORS.buttonDark, "restart")
  drawButton(viewport.width / 2 + 6, y, viewport.width / 2 - 24, 46, "重开 Run", COLORS.button, "restart")
}

function drawButton(x, y, width, height, label, color, action) {
  roundRect(x, y, width, height, 4, color)
  drawText(label, x + width / 2, y + 29, 15, COLORS.white, "900", "center")
  return { action, x, y, width, height }
}

function handleTap(x, y) {
  if (!state || loadError) {
    startRun()
    return
  }

  if (y >= viewport.height - 70) {
    startRun()
    return
  }

  if (!board) return
  const col = Math.floor((x - board.left) / board.cell)
  const row = Math.floor((y - board.top) / board.cell)
  if (!canPlace(state, row, col)) return

  const wasFailed = state.failed
  state = placeCar(state, row, col)
  message = buildMessage()
  render()

  if (!wasFailed && state.failed) {
    message = `车场满了 分数 ${state.score} 最大连 ${state.maxCombo}`
    render()
  }
}

function buildMessage() {
  if (state.failed) return "车场满了，点重开"
  if (state.combo >= 2) return `${state.combo} 段连锁 +${state.lastScoreGain}`
  if (state.combo === 1) return `清场 +${state.lastScoreGain}`
  return "继续放车，凑齐 3 同色同向触发连锁"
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
  handleTap(touch.clientX, touch.clientY)
})

wx.onWindowResize((res) => {
  resizeCanvas(res.size.windowWidth, res.size.windowHeight)
  render()
})

resizeCanvas(viewport.width, viewport.height)
startRun()
