const env = require("../config/env")
const { triggerRebalance } = require("../services/automationController")
const logger = require("../utils/logger")

const runRebalanceJob = async () => {
  if (env.automationUsers.length === 0) {
    logger.info("Rebalance skipped: no AUTOMATION_USERS configured")
    return
  }

  logger.info("Rebalance job started")

  for (const user of env.automationUsers) {
    try {
      const result = await triggerRebalance({ user })
      logger.info("Rebalance tx sealed", { user, ...result })
    } catch (err) {
      logger.error("Rebalance tx failed", { user, error: err.message })
    }
  }

  logger.info("Rebalance job finished")
}

module.exports = {
  runRebalanceJob,
}