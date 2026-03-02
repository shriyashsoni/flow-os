const { sendTransaction, t } = require("./flowClient")

const triggerAutoSave = async ({ user, amount }) => {
  return sendTransaction({
    cadenceFile: "trigger_autosave.cdc",
    args: (arg) => [arg(user, t.Address), arg(amount, t.UFix64)],
  })
}

const triggerInvestment = async ({ user, amount }) => {
  return sendTransaction({
    cadenceFile: "trigger_investment.cdc",
    args: (arg) => [arg(user, t.Address), arg(amount, t.UFix64)],
  })
}

const triggerRebalance = async ({ user }) => {
  return sendTransaction({
    cadenceFile: "trigger_rebalance.cdc",
    args: (arg) => [arg(user, t.Address)],
  })
}

const triggerPayments = async ({ user }) => {
  return sendTransaction({
    cadenceFile: "trigger_subscriptions.cdc",
    args: (arg) => [arg(user, t.Address)],
  })
}

module.exports = {
  triggerAutoSave,
  triggerInvestment,
  triggerRebalance,
  triggerPayments,
}