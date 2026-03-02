const path = require("path")
const dotenv = require("dotenv")

dotenv.config({ path: path.resolve(process.cwd(), ".env") })

const required = [
  "FLOW_ACCESS_NODE",
  "FLOW_ACCOUNT_ADDRESS",
  "FLOW_ACCOUNT_PRIVATE_KEY",
  "FLOW_ACCOUNT_KEY_ID",
  "AUTOMATION_CONTROLLER_ADDRESS",
]

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`)
  }
}

const parseUsers = (value) =>
  (value || "")
    .split(",")
    .map((user) => user.trim())
    .filter(Boolean)

module.exports = {
  flowNetwork: process.env.FLOW_NETWORK || "testnet",
  flowAccessNode: process.env.FLOW_ACCESS_NODE,
  flowAccountAddress: process.env.FLOW_ACCOUNT_ADDRESS,
  flowAccountPrivateKey: process.env.FLOW_ACCOUNT_PRIVATE_KEY,
  flowAccountKeyId: Number(process.env.FLOW_ACCOUNT_KEY_ID),
  automationControllerAddress: process.env.AUTOMATION_CONTROLLER_ADDRESS,
  automationUsers: parseUsers(process.env.AUTOMATION_USERS),
  autosaveAmount: process.env.AUTOSAVE_AMOUNT || "10.0",
  investmentAmount: process.env.INVESTMENT_AMOUNT || "5.0",
  cronAutosave: process.env.CRON_AUTOSAVE || "0 9 * * *",
  cronInvest: process.env.CRON_INVEST || "0 10 * * *",
  cronRebalance: process.env.CRON_REBALANCE || "0 11 * * 0",
  cronSubscriptions: process.env.CRON_SUBSCRIPTIONS || "0 12 * * *",
}