const CAR_TYPES = {
  family: {
    label: "家用车",
    shortLabel: "家用",
    steps: 1,
    length: 2,
    color: "#4f9d69",
    textColor: "#ffffff"
  },
  suv: {
    label: "SUV",
    shortLabel: "SUV",
    steps: 2,
    length: 2,
    color: "#2f7f95",
    textColor: "#ffffff"
  },
  coupe: {
    label: "轿跑",
    shortLabel: "轿跑",
    steps: 3,
    length: 2,
    color: "#b54b4b",
    textColor: "#ffffff"
  },
  luxury: {
    label: "豪华车",
    shortLabel: "豪华",
    steps: 4,
    length: 2,
    color: "#6e5aa8",
    textColor: "#ffffff"
  },
  sport: {
    label: "跑车",
    shortLabel: "跑车",
    steps: 5,
    length: 2,
    color: "#d6862d",
    textColor: "#ffffff"
  }
}

const LEVELS = [
  {
    name: "周末商场",
    grid: { rows: 6, cols: 6 },
    exits: ["top", "right", "bottom", "left"],
    cars: [
      { id: "l1-a", type: "family", row: 0, col: 0, direction: "right" },
      { id: "l1-b", type: "suv", row: 1, col: 4, direction: "down" },
      { id: "l1-c", type: "coupe", row: 3, col: 2, direction: "left" },
      { id: "l1-d", type: "luxury", row: 4, col: 1, direction: "up" },
      { id: "l1-e", type: "sport", row: 5, col: 3, direction: "right" }
    ]
  },
  {
    name: "地库晚高峰",
    grid: { rows: 7, cols: 7 },
    exits: ["top", "right", "bottom", "left"],
    cars: [
      { id: "l2-a", type: "family", row: 0, col: 0, direction: "right" },
      { id: "l2-b", type: "suv", row: 0, col: 3, direction: "down" },
      { id: "l2-c", type: "coupe", row: 2, col: 4, direction: "left" },
      { id: "l2-d", type: "luxury", row: 5, col: 1, direction: "up" },
      { id: "l2-e", type: "sport", row: 4, col: 0, direction: "right" },
      { id: "l2-f", type: "family", row: 2, col: 2, direction: "down" },
      { id: "l2-g", type: "suv", row: 6, col: 4, direction: "left" }
    ]
  },
  {
    name: "机场停车楼",
    grid: { rows: 8, cols: 8 },
    exits: ["top", "right", "bottom", "left"],
    cars: [
      { id: "l3-a", type: "family", row: 0, col: 1, direction: "right" },
      { id: "l3-b", type: "suv", row: 0, col: 5, direction: "down" },
      { id: "l3-c", type: "coupe", row: 2, col: 2, direction: "left" },
      { id: "l3-d", type: "luxury", row: 4, col: 6, direction: "up" },
      { id: "l3-e", type: "sport", row: 6, col: 0, direction: "right" },
      { id: "l3-f", type: "family", row: 4, col: 2, direction: "down" },
      { id: "l3-g", type: "suv", row: 7, col: 4, direction: "left" },
      { id: "l3-h", type: "coupe", row: 3, col: 4, direction: "right" },
      { id: "l3-i", type: "luxury", row: 6, col: 7, direction: "up" }
    ]
  }
]

module.exports = {
  CAR_TYPES,
  LEVELS
}
