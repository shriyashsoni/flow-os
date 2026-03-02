import AutomationController from 0x5b0ab25edd18b4a1

access(all) fun main(user: Address): UFix64 {
  return AutomationController.getInvestedAmount(user: user)
}
