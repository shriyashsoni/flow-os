const env = require("./env")

module.exports = {
  autosave: env.cronAutosave,
  invest: env.cronInvest,
  rebalance: env.cronRebalance,
  subscriptions: env.cronSubscriptions,
}