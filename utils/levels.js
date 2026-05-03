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
    name: "一波散场",
    intro: "点钥匙车打开右侧闸口，触发整排车辆自动疏散",
    goal: "用 1 次点击打出 5 连清场",
    bestMoves: 1,
    comboTarget: 5,
    multiplierTarget: 5,
    congestionLimit: 3,
    grid: { rows: 6, cols: 6 },
    exits: ["right", "left"],
    priorityCars: ["l1-key"],
    autoExitIds: ["l1-a", "l1-b", "l1-c", "l1-d"],
    gates: [
      {
        side: "right",
        label: "右侧连锁闸",
        lockedBy: "l1-key",
        lockedReason: "右侧连锁闸关闭，先让钥匙车离场",
        unlockMessage: "钥匙车离场，右侧车流开始疏散"
      }
    ],
    cars: [
      { id: "l1-key", type: "family", label: "钥匙", row: 0, col: 1, direction: "left", steps: 2 },
      { id: "l1-a", type: "family", row: 1, col: 4, direction: "right" },
      { id: "l1-b", type: "suv", row: 2, col: 4, direction: "right" },
      { id: "l1-c", type: "coupe", row: 3, col: 4, direction: "right", gold: true },
      { id: "l1-d", type: "sport", row: 4, col: 4, direction: "right" }
    ]
  },
  {
    name: "货车专用口",
    intro: "找准突破口，一辆车离场会带出整片车流",
    goal: "用 1 次点击打出 7 连疏散",
    bestMoves: 1,
    comboTarget: 7,
    multiplierTarget: 10,
    congestionLimit: 3,
    autoChain: true,
    grid: { rows: 7, cols: 7 },
    exits: ["top", "right", "bottom", "left"],
    gates: [
      {
        side: "right",
        label: "右侧快车口",
        allowTypes: ["suv", "sport"],
        denyReason: "右侧快车口只放行 SUV 和跑车"
      }
    ],
    cars: [
      { id: "l2-a", type: "family", row: 0, col: 0, direction: "left" },
      { id: "l2-b", type: "suv", row: 0, col: 3, direction: "down" },
      { id: "l2-c", type: "coupe", row: 2, col: 4, direction: "left" },
      { id: "l2-d", type: "luxury", row: 5, col: 1, direction: "up" },
      { id: "l2-e", type: "sport", row: 4, col: 0, direction: "right", gold: true },
      { id: "l2-f", type: "family", row: 2, col: 2, direction: "down" },
      { id: "l2-g", type: "suv", row: 6, col: 4, direction: "left" }
    ]
  },
  {
    name: "钥匙车开闸",
    intro: "钥匙车要挪到出口，最后一次会打开整场车流",
    goal: "3 次内触发 9 连清场",
    bestMoves: 3,
    comboTarget: 9,
    multiplierTarget: 16,
    congestionLimit: 3,
    autoChain: true,
    grid: { rows: 8, cols: 8 },
    exits: ["top", "right", "bottom", "left"],
    priorityCars: ["l3-key"],
    gates: [
      {
        side: "right",
        label: "右侧电子闸",
        lockedBy: "l3-key",
        lockedReason: "右侧电子闸关闭，先让钥匙车离场",
        unlockMessage: "钥匙车已离场，右侧电子闸开放"
      }
    ],
    cars: [
      { id: "l3-key", type: "family", label: "钥匙", row: 0, col: 2, direction: "left" },
      { id: "l3-a", type: "suv", row: 0, col: 5, direction: "down" },
      { id: "l3-b", type: "coupe", row: 2, col: 2, direction: "left" },
      { id: "l3-c", type: "luxury", row: 4, col: 6, direction: "up" },
      { id: "l3-d", type: "sport", row: 6, col: 0, direction: "right" },
      { id: "l3-e", type: "family", row: 4, col: 2, direction: "down" },
      { id: "l3-f", type: "suv", row: 7, col: 4, direction: "left" },
      { id: "l3-g", type: "coupe", row: 3, col: 4, direction: "right", gold: true },
      { id: "l3-h", type: "luxury", row: 6, col: 7, direction: "up" }
    ]
  },
  {
    name: "夜航接驳",
    intro: "点对钥匙车，接驳快线会一次性放行",
    goal: "用 1 次点击打出 8 连清场",
    bestMoves: 1,
    comboTarget: 8,
    multiplierTarget: 16,
    congestionLimit: 2,
    autoChain: true,
    grid: { rows: 8, cols: 8 },
    exits: ["top", "right", "bottom", "left"],
    priorityCars: ["l4-key"],
    gates: [
      {
        side: "right",
        label: "接驳快线口",
        lockedBy: "l4-key",
        allowTypes: ["suv", "luxury", "sport"],
        lockedReason: "接驳快线口未开放，先让钥匙车离场",
        denyReason: "接驳快线口只放行 SUV、豪华车和跑车",
        unlockMessage: "钥匙车放行，接驳快线口开放"
      }
    ],
    cars: [
      { id: "l4-key", type: "coupe", label: "钥匙", row: 0, col: 1, direction: "left" },
      { id: "l4-a", type: "family", row: 0, col: 4, direction: "up" },
      { id: "l4-b", type: "suv", row: 1, col: 6, direction: "right" },
      { id: "l4-c", type: "luxury", row: 5, col: 4, direction: "up", gold: true },
      { id: "l4-d", type: "sport", row: 6, col: 0, direction: "right" },
      { id: "l4-e", type: "family", row: 3, col: 1, direction: "down" },
      { id: "l4-f", type: "coupe", row: 2, col: 5, direction: "left" },
      { id: "l4-g", type: "suv", row: 7, col: 3, direction: "right" }
    ]
  },
  {
    name: "中心岛排队",
    intro: "中心钥匙车一走，外圈车队会自动疏散",
    goal: "用 1 次点击打出 9 连清场",
    bestMoves: 1,
    comboTarget: 9,
    multiplierTarget: 16,
    congestionLimit: 2,
    autoChain: true,
    grid: { rows: 8, cols: 8 },
    exits: ["top", "right", "bottom", "left"],
    priorityCars: ["l5-key"],
    gates: [
      {
        side: "bottom",
        label: "南侧闸口",
        lockedBy: "l5-key",
        lockedReason: "南侧闸口关闭，先让钥匙车离场",
        unlockMessage: "南侧闸口开启，外圈车队可以疏散"
      }
    ],
    cars: [
      { id: "l5-key", type: "family", label: "钥匙", row: 2, col: 0, direction: "left" },
      { id: "l5-a", type: "suv", row: 0, col: 2, direction: "down" },
      { id: "l5-b", type: "coupe", row: 1, col: 5, direction: "right" },
      { id: "l5-c", type: "luxury", row: 5, col: 5, direction: "up" },
      { id: "l5-d", type: "sport", row: 6, col: 1, direction: "right", gold: true },
      { id: "l5-e", type: "family", row: 4, col: 3, direction: "down" },
      { id: "l5-f", type: "suv", row: 7, col: 4, direction: "left" },
      { id: "l5-g", type: "coupe", row: 3, col: 6, direction: "up" },
      { id: "l5-h", type: "luxury", row: 0, col: 6, direction: "up" }
    ]
  },
  {
    name: "双闸调度",
    intro: "两个出口分流，找对贵宾车可以带走全场",
    goal: "用 1 次点击打出 9 连清场",
    bestMoves: 1,
    comboTarget: 9,
    multiplierTarget: 16,
    congestionLimit: 2,
    autoChain: true,
    grid: { rows: 8, cols: 8 },
    exits: ["top", "right", "bottom", "left"],
    gates: [
      {
        side: "right",
        label: "右侧贵宾口",
        allowTypes: ["luxury", "sport"],
        denyReason: "右侧贵宾口只放行豪华车和跑车"
      },
      {
        side: "left",
        label: "左侧普通口",
        allowTypes: ["family", "suv", "coupe"],
        denyReason: "左侧普通口不放行贵宾车"
      }
    ],
    cars: [
      { id: "l6-a", type: "family", row: 0, col: 1, direction: "left" },
      { id: "l6-b", type: "suv", row: 0, col: 4, direction: "down" },
      { id: "l6-c", type: "coupe", row: 2, col: 5, direction: "left" },
      { id: "l6-d", type: "luxury", row: 4, col: 6, direction: "right" },
      { id: "l6-e", type: "sport", row: 6, col: 0, direction: "right", gold: true },
      { id: "l6-f", type: "family", row: 5, col: 3, direction: "down" },
      { id: "l6-g", type: "suv", row: 7, col: 4, direction: "left" },
      { id: "l6-h", type: "coupe", row: 3, col: 2, direction: "up" },
      { id: "l6-i", type: "luxury", row: 6, col: 7, direction: "up" }
    ]
  }
]

module.exports = {
  CAR_TYPES,
  LEVELS
}
