const cron = require("node-cron")
const schedules = require("./config/schedules")
const logger = require("./utils/logger")
const { runAutoSaveJob } = require("./jobs/autosaveJob")
const { runInvestmentJob } = require("./jobs/investmentJob")
const { runRebalanceJob } = require("./jobs/rebalanceJob")
const { runSubscriptionJob } = require("./jobs/subscriptionJob")
const { startApiServer } = require("./api/server")

const start = async () => {
  startApiServer()
  logger.info("Backend automation engine started")
  logger.info("Schedules loaded", schedules)

  cron.schedule(schedules.autosave, () => {
    runAutoSaveJob()
  })

  cron.schedule(schedules.invest, () => {
    runInvestmentJob()
  })

  cron.schedule(schedules.rebalance, () => {
    runRebalanceJob()
  })

  cron.schedule(schedules.subscriptions, () => {
    runSubscriptionJob()
  })
}

start().catch((err) => {
  logger.error("Automation engine failed to start", { error: err.message })
  process.exit(1)
})