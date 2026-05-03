const { CAR_TYPES } = require("../../utils/levels")
const { createRunState, placeCar, canPlace } = require("../../utils/runEngine")

const ARROWS = {
  up: "↑",
  right: "→",
  down: "↓",
  left: "←"
}

Page({
  data: {
    score: 0,
    combo: 0,
    maxCombo: 0,
    moveCount: 0,
    stageLabel: "1 区段",
    rows: 6,
    cols: 6,
    cells: [],
    cars: [],
    queueView: [],
    loadError: "",
    hasLoadError: false,
    message: "点空格放车，3 同色同向连成一排自动消除"
  },

  onLoad() {
    this.restartRun()
  },

  onCellTap(event) {
    if (!this.state || this.data.hasLoadError) return
    const dataset = event.currentTarget.dataset
    const row = Number(dataset.row)
    const col = Number(dataset.col)
    if (!canPlace(this.state, row, col)) return

    const wasFailed = this.state.failed
    this.state = placeCar(this.state, row, col)
    this.syncState()

    if (!wasFailed && this.state.failed) {
      this.showFailure()
    }
  },

  showFailure() {
    if (!this.state) return
    const score = this.state.score
    const maxCombo = this.state.maxCombo
    const moves = this.state.moveCount
    wx.showModal({
      title: "Game Over",
      content: `分数 ${score}  最大连 ${maxCombo}  操作 ${moves} 次`,
      confirmText: "重开",
      cancelText: "返回首页",
      success: (result) => {
        if (result.confirm) {
          this.restartRun()
        } else {
          this.leaveRun()
        }
      }
    })
  },

  restartRun() {
    try {
      this.state = createRunState({})
      this.syncState({ initial: true })
    } catch (error) {
      this.state = null
      const detail = error && error.message ? error.message : String(error)
      console.error("Run init failed", error)
      this.setData({
        loadError: `初始化失败：${detail}`,
        hasLoadError: true,
        message: "初始化失败，请看控制台错误",
        cells: [],
        cars: [],
        queueView: []
      })
    }
  },

  abandonRun() {
    this.leaveRun()
  },

  leaveRun() {
    if (getCurrentPages().length > 1) {
      wx.navigateBack()
      return
    }
    this.restartRun()
  },

  syncState(options) {
    const opts = options || {}
    const state = this.state
    if (!state || !state.grid) {
      this.setData({
        loadError: "运行状态为空，请重开",
        hasLoadError: true,
        message: "运行状态为空，请重开",
        cells: [],
        cars: [],
        queueView: []
      })
      return
    }
    const grid = state.grid
    const message = this.buildMessage(state, opts.initial)
    this.setData({
      loadError: "",
      hasLoadError: false,
      score: state.score,
      combo: state.combo,
      maxCombo: state.maxCombo,
      moveCount: state.moveCount,
      stageLabel: `${state.stageIndex + 1} 区段`,
      rows: grid.rows,
      cols: grid.cols,
      cells: this.buildCells(grid),
      cars: this.decorateCars(state.cars, state.lastPlacement),
      queueView: this.buildQueueView(state.spawnQueue),
      message
    })
  },

  buildCells(grid) {
    const cells = []
    for (let r = 0; r < grid.rows; r += 1) {
      for (let c = 0; c < grid.cols; c += 1) {
        cells.push({
          key: `${r}-${c}`,
          row: r,
          col: c,
          className: "",
          style: this.buildBoardItemStyle(r, c, grid)
        })
      }
    }
    return cells
  },

  buildBoardItemStyle(row, col, grid, extraStyles) {
    const width = 100 / grid.cols
    const height = 100 / grid.rows
    const styles = [
      `left: ${col * width}%`,
      `top: ${row * height}%`,
      `width: ${width}%`,
      `height: ${height}%`
    ]
    return styles.concat(extraStyles || []).join("; ")
  },

  decorateCars(cars, lastPlacement) {
    return cars.map((car) => {
      const config = CAR_TYPES[car.type] || {}
      const isLastPlaced = lastPlacement && lastPlacement.carId === car.id
      const className = `car${isLastPlaced ? " just-placed" : ""}`
      const style = this.buildBoardItemStyle(car.row, car.col, this.state.grid, [
        `background: ${config.color || "#888"}`,
        `color: ${config.textColor || "#fff"}`
      ])
      return {
        id: car.id,
        exited: car.exited,
        arrow: ARROWS[car.direction] || "",
        label: config.shortLabel || car.type,
        className,
        style
      }
    })
  },

  buildQueueView(queue) {
    return queue.map((entry, index) => {
      const config = CAR_TYPES[entry.type] || {}
      return {
        key: `queue-${index}`,
        arrow: ARROWS[entry.direction] || "",
        label: config.shortLabel || entry.type,
        color: config.color || "#888",
        textColor: config.textColor || "#fff"
      }
    })
  },

  buildMessage(state, isInitial) {
    if (isInitial) return "点空格放车,3 同色同向连成一排自动消除"
    if (state.failed) return "车场满了——按重开"
    if (state.combo >= 2) return `${state.combo} 段连锁  +${state.lastScoreGain}`
    if (state.combo === 1) return `清场 +${state.lastScoreGain}`
    return "继续放车，凑齐 3 同色同向触发连锁"
  }
})
