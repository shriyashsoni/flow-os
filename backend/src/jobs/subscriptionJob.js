const env = require("../config/env")
const { triggerPayments } = require("../services/automationController")
const logger = require("../utils/logger")

const runSubscriptionJob = async () => {
  if (env.automationUsers.length === 0) {
    logger.info("Subscriptions skipped: no AUTOMATION_USERS configured")
    return
  }

  logger.info("Subscription job started")

  for (const user of env.automationUsers) {
    try {
      const result = await triggerPayments({ user })
      logger.info("Subscription tx sealed", { user, ...result })
    } catch (err) {
      logger.error("Subscription tx failed", { user, error: err.message })
    }
  }

  logger.info("Subscription job finished")
}

module.exports = {
  runSubscriptionJob,
}