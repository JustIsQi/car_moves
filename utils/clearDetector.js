function indexCars(cars, grid) {
  const map = []
  for (let r = 0; r < grid.rows; r += 1) {
    map.push(new Array(grid.cols).fill(null))
  }
  cars.forEach((car) => {
    if (car.exited) return
    if (car.row < 0 || car.row >= grid.rows) return
    if (car.col < 0 || car.col >= grid.cols) return
    map[car.row][car.col] = car
  })
  return map
}

function scanLine(map, axis, fixedIdx, length, threshold) {
  const segments = []
  let i = 0
  while (i < length) {
    const get = (k) => (axis === "row" ? map[fixedIdx][k] : map[k][fixedIdx])
    const start = get(i)
    if (!start) { i += 1; continue }
    let j = i + 1
    while (j < length) {
      const c = get(j)
      if (!c) break
      if (c.type !== start.type) break
      if (c.direction !== start.direction) break
      j += 1
    }
    const len = j - i
    if (len >= threshold) {
      const cells = []
      for (let k = i; k < j; k += 1) {
        const car = get(k)
        cells.push({
          row: axis === "row" ? fixedIdx : k,
          col: axis === "row" ? k : fixedIdx,
          carId: car.id
        })
      }
      segments.push({
        type: start.type,
        direction: start.direction,
        axis,
        cells
      })
    }
    i = j === i ? j + 1 : j
  }
  return segments
}

function detectClears(cars, grid, options) {
  const opts = options || {}
  const threshold = Math.max(2, opts.threshold || 3)
  const map = indexCars(cars, grid)
  const segments = []
  for (let r = 0; r < grid.rows; r += 1) {
    const found = scanLine(map, "row", r, grid.cols, threshold)
    for (let s = 0; s < found.length; s += 1) segments.push(found[s])
  }
  for (let c = 0; c < grid.cols; c += 1) {
    const found = scanLine(map, "col", c, grid.rows, threshold)
    for (let s = 0; s < found.length; s += 1) segments.push(found[s])
  }
  return segments
}

function collectCarIds(segments) {
  const ids = new Set()
  segments.forEach((seg) => {
    seg.cells.forEach((cell) => ids.add(cell.carId))
  })
  return Array.from(ids)
}

module.exports = {
  detectClears,
  collectCarIds
}
