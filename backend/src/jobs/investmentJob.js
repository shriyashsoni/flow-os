const env = require("../config/env")
const { triggerInvestment } = require("../services/automationController")
const logger = require("../utils/logger")

const runInvestmentJob = async () => {
  if (env.automationUsers.length === 0) {
    logger.info("Investment skipped: no AUTOMATION_USERS configured")
    return
  }

  logger.info("Investment job started")

  for (const user of env.automationUsers) {
    try {
      const result = await triggerInvestment({ user, amount: env.investmentAmount })
      logger.info("Investment tx sealed", { user, ...result })
    } catch (err) {
      logger.error("Investment tx failed", { user, error: err.message })
    }
  }

  logger.info("Investment job finished")
}

module.exports = {
  runInvestmentJob,
}