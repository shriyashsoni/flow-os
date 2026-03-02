import AutomationController from 0xAUTOMATION_CONTROLLER

transaction(user: Address) {
  execute {
    AutomationController.triggerRebalance(user: user)
  }
}