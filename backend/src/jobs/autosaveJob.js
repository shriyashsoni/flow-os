const env = require("../config/env")
const { triggerAutoSave } = require("../services/automationController")
const logger = require("../utils/logger")

const runAutoSaveJob = async () => {
  if (env.automationUsers.length === 0) {
    logger.info("AutoSave skipped: no AUTOMATION_USERS configured")
    return
  }

  logger.info("AutoSave job started")

  for (const user of env.automationUsers) {
    try {
      const result = await triggerAutoSave({ user, amount: env.autosaveAmount })
      logger.info("AutoSave tx sealed", { user, ...result })
    } catch (err) {
      logger.error("AutoSave tx failed", { user, error: err.message })
    }
  }

  logger.info("AutoSave job finished")
}

module.exports = {
  runAutoSaveJob,
}