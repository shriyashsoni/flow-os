import AutomationController from 0xAUTOMATION_CONTROLLER

transaction(user: Address, amount: UFix64) {
  execute {
    AutomationController.triggerAutoSave(user: user, amount: amount)
  }
}