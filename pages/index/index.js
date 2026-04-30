const { CAR_TYPES } = require("../../utils/levels")

Page({
  data: {
    rules: []
  },

  onLoad() {
    this.setData({
      rules: Object.keys(CAR_TYPES).map((key) => ({
        key,
        label: CAR_TYPES[key].label,
        steps: CAR_TYPES[key].steps,
        color: CAR_TYPES[key].color
      }))
    })
  },

  startGame() {
    wx.navigateTo({
      url: "/pages/game/game?level=0"
    })
  }
})
