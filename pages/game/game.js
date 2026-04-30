const { CAR_TYPES, LEVELS } = require("../../utils/levels")

const DIRECTIONS = {
  up: { row: -1, col: 0, exit: "top", arrow: "↑" },
  right: { row: 0, col: 1, exit: "right", arrow: "→" },
  down: { row: 1, col: 0, exit: "bottom", arrow: "↓" },
  left: { row: 0, col: -1, exit: "left", arrow: "←" }
}

Page({
  data: {
    levelIndex: 0,
    levelCount: LEVELS.length,
    levelName: "",
    rows: 0,
    cols: 0,
    cells: [],
    cars: [],
    moveCount: 0,
    exitedCount: 0,
    totalCars: 0,
    selectedCarId: "",
    message: "点击车辆，让它朝车头方向驶离停车场",
    typeLegend: [],
    boardStyle: ""
  },

  onLoad(options) {
    const levelIndex = Number(options.level || 0)
    this.loadLevel(levelIndex)
  },

  loadLevel(levelIndex) {
    const safeIndex = Math.max(0, Math.min(levelIndex, LEVELS.length - 1))
    const level = LEVELS[safeIndex]
    const cars = level.cars.map((car) => {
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
    })

    this.level = level
    this.setData({
      levelIndex: safeIndex,
      levelName: level.name,
      rows: level.grid.rows,
      cols: level.grid.cols,
      cells: this.createCells(level.grid.rows, level.grid.cols, level.exits),
      cars: this.decorateCars(cars, level.grid, ""),
      moveCount: 0,
      exitedCount: 0,
      totalCars: cars.length,
      selectedCarId: "",
      message: "点击车辆，让它朝车头方向驶离停车场",
      typeLegend: Object.keys(CAR_TYPES).map((key) => ({
        key,
        label: CAR_TYPES[key].label,
        steps: CAR_TYPES[key].steps,
        color: CAR_TYPES[key].color
      })),
      boardStyle: `grid-template-columns: repeat(${level.grid.cols}, 1fr); grid-template-rows: repeat(${level.grid.rows}, 1fr);`
    })
  },

  createCells(rows, cols, exits) {
    const cells = []
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const edgeClasses = []
        if (row === 0 && exits.indexOf("top") !== -1) edgeClasses.push("exit-top")
        if (row === rows - 1 && exits.indexOf("bottom") !== -1) edgeClasses.push("exit-bottom")
        if (col === 0 && exits.indexOf("left") !== -1) edgeClasses.push("exit-left")
        if (col === cols - 1 && exits.indexOf("right") !== -1) edgeClasses.push("exit-right")
        cells.push({
          key: `${row}-${col}`,
          className: edgeClasses.join(" ")
        })
      }
    }
    return cells
  },

  onCarTap(event) {
    const id = event.currentTarget.dataset.id
    const car = this.data.cars.find((item) => item.id === id)
    if (!car || car.exited) return

    const result = this.moveCar(car, this.data.cars)
    if (result.blocked && result.stepsMoved === 0) {
      this.setData({
        selectedCarId: car.id,
        cars: this.decorateCars(this.data.cars, this.level.grid, car.id),
        message: result.reason || "前方被挡住了"
      })
      return
    }

    const cars = this.data.cars.map((item) => {
      if (item.id !== car.id) return item
      return {
        ...item,
        row: result.row,
        col: result.col,
        exited: result.exited
      }
    })
    const exitedCount = cars.filter((item) => item.exited).length
    const levelComplete = exitedCount === cars.length

    this.setData({
      cars: this.decorateCars(cars, this.level.grid, result.exited ? "" : car.id),
      moveCount: this.data.moveCount + 1,
      exitedCount,
      selectedCarId: result.exited ? "" : car.id,
      message: result.exited ? `${car.label}驶出停车场` : `${car.label}前进了 ${result.stepsMoved} 格`
    })

    if (levelComplete) {
      wx.showModal({
        title: "通关成功",
        content: `用了 ${this.data.moveCount + 1} 次操作清空停车场`,
        confirmText: this.data.levelIndex < LEVELS.length - 1 ? "下一关" : "再玩一次",
        cancelText: "返回首页",
        success: (modalResult) => {
          if (modalResult.confirm) {
            const nextIndex = this.data.levelIndex < LEVELS.length - 1 ? this.data.levelIndex + 1 : 0
            this.loadLevel(nextIndex)
          } else {
            wx.navigateBack()
          }
        }
      })
    }
  },

  moveCar(car, cars) {
    const direction = DIRECTIONS[car.direction]
    let row = car.row
    let col = car.col
    let stepsMoved = 0

    for (let step = 0; step < car.steps; step += 1) {
      const nextHead = this.getNextHeadCell({ ...car, row, col })
      if (!this.isInside(nextHead.row, nextHead.col)) {
        if (this.level.exits.indexOf(direction.exit) !== -1) {
          return { row, col, stepsMoved: stepsMoved + 1, exited: true, blocked: false }
        }
        return { row, col, stepsMoved, exited: false, blocked: true, reason: "这边没有出口" }
      }

      if (this.isBlocked(nextHead.row, nextHead.col, car.id, cars)) {
        return { row, col, stepsMoved, exited: false, blocked: true, reason: "前方被挡住了" }
      }

      row += direction.row
      col += direction.col
      stepsMoved += 1
    }

    return { row, col, stepsMoved, exited: false, blocked: false }
  },

  getNextHeadCell(car) {
    const direction = DIRECTIONS[car.direction]
    if (car.direction === "up") {
      return { row: car.row - 1, col: car.col }
    }
    if (car.direction === "down") {
      return { row: car.row + car.length, col: car.col }
    }
    if (car.direction === "left") {
      return { row: car.row, col: car.col - 1 }
    }
    return { row: car.row, col: car.col + car.length }
  },

  isInside(row, col) {
    return row >= 0 && row < this.level.grid.rows && col >= 0 && col < this.level.grid.cols
  },

  isBlocked(row, col, movingCarId, cars) {
    return cars.some((car) => {
      if (car.id === movingCarId || car.exited) return false
      return this.getOccupiedCells(car).some((cell) => cell.row === row && cell.col === col)
    })
  },

  getOccupiedCells(car) {
    const cells = []
    for (let offset = 0; offset < car.length; offset += 1) {
      if (car.direction === "up" || car.direction === "down") {
        cells.push({ row: car.row + offset, col: car.col })
      } else {
        cells.push({ row: car.row, col: car.col + offset })
      }
    }
    return cells
  },

  decorateCars(cars, grid, selectedCarId) {
    return cars
      .map((car) => {
        const horizontal = car.direction === "left" || car.direction === "right"
        const rowStart = car.row + 1
        const colStart = car.col + 1
        const rowEnd = horizontal ? rowStart + 1 : rowStart + car.length
        const colEnd = horizontal ? colStart + car.length : colStart + 1
        const selectedClass = car.id === selectedCarId ? " selected" : ""
        return {
          ...car,
          className: `car ${horizontal ? "horizontal" : "vertical"} dir-${car.direction}${selectedClass}`,
          style: [
            `grid-row: ${rowStart} / ${rowEnd}`,
            `grid-column: ${colStart} / ${colEnd}`,
            `background: ${car.color}`,
            `color: ${car.textColor}`
          ].join("; ")
        }
      })
  },

  restartLevel() {
    this.loadLevel(this.data.levelIndex)
  },

  previousLevel() {
    if (this.data.levelIndex === 0) return
    this.loadLevel(this.data.levelIndex - 1)
  },

  nextLevel() {
    if (this.data.levelIndex >= LEVELS.length - 1) return
    this.loadLevel(this.data.levelIndex + 1)
  }
})
